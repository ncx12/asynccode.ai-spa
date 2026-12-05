#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NGINX_SNIPPET="${REPO_ROOT}/deploy/nginx/chatwoot-config.conf"
NODE_PROXY="${REPO_ROOT}/server/chatwoot-config.mjs"
PROXY_PORT=8787

NGINX_BIN="$(PATH="${PATH}:/usr/sbin:/sbin" command -v nginx || true)"
if [[ -z "${NGINX_BIN}" ]]; then
  echo "ERROR: nginx binary not found in PATH, /usr/sbin, or /sbin" >&2
  exit 1
fi
command -v node >/dev/null 2>&1 || { echo "ERROR: node binary not found" >&2; exit 1; }
command -v curl >/dev/null 2>&1 || { echo "ERROR: curl binary not found" >&2; exit 1; }

if [[ ! -f "${NGINX_SNIPPET}" ]]; then
  echo "ERROR: missing nginx snippet at ${NGINX_SNIPPET}" >&2
  exit 1
fi

# Ensure 127.0.0.1:8787 is free before starting the local Node proxy
node -e '
  const net = require("node:net");
  const s = net.createServer();
  s.once("error", (err) => {
    console.error("ERROR: 127.0.0.1:'"${PROXY_PORT}"' is already in use:", err.message);
    process.exit(1);
  });
  s.listen('"${PROXY_PORT}"', "127.0.0.1", () => s.close());
'

TMP_DIR="$(mktemp -d)"
UPSTREAM_PID=""
PROXY_PID=""
NGINX_PID=""

cleanup() {
  local exit_code=$?
  set +e
  if [[ -n "${NGINX_PID}" ]] && kill -0 "${NGINX_PID}" 2>/dev/null; then
    kill -TERM "${NGINX_PID}" 2>/dev/null || true
    wait "${NGINX_PID}" 2>/dev/null || true
  fi
  if [[ -n "${PROXY_PID}" ]] && kill -0 "${PROXY_PID}" 2>/dev/null; then
    kill -TERM "${PROXY_PID}" 2>/dev/null || true
    wait "${PROXY_PID}" 2>/dev/null || true
  fi
  if [[ -n "${UPSTREAM_PID}" ]] && kill -0 "${UPSTREAM_PID}" 2>/dev/null; then
    kill -TERM "${UPSTREAM_PID}" 2>/dev/null || true
    wait "${UPSTREAM_PID}" 2>/dev/null || true
  fi
  rm -rf "${TMP_DIR}"
  exit "${exit_code}"
}
trap cleanup EXIT INT TERM

wait_for_port() {
  local port="$1"
  local label="$2"
  node -e '
    const net = require("node:net");
    const port = Number(process.argv[1]);
    const label = process.argv[2];
    const deadline = Date.now() + 5000;
    function probe() {
      const sock = net.connect({ host: "127.0.0.1", port });
      sock.once("connect", () => { sock.destroy(); process.exit(0); });
      sock.once("error", () => {
        sock.destroy();
        if (Date.now() > deadline) {
          console.error(`ERROR: timed out waiting for ${label} on 127.0.0.1:${port}`);
          process.exit(1);
        }
        setTimeout(probe, 50);
      });
    }
    probe();
  ' "${port}" "${label}"
}

pick_free_port() {
  node -e '
    const net = require("node:net");
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      console.log(s.address().port);
      s.close();
    });
  '
}

# 1. Start local upstream fixture
UPSTREAM_MODE_FILE="${TMP_DIR}/upstream.mode"
UPSTREAM_PORT_FILE="${TMP_DIR}/upstream.port"
printf 'ok' > "${UPSTREAM_MODE_FILE}"

cat > "${TMP_DIR}/upstream.mjs" <<'EOF'
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';

const [modeFile, portFile] = process.argv.slice(2);
const server = createServer((req, res) => {
  const mode = readFileSync(modeFile, 'utf8').trim();
  if (mode === 'drop') {
    req.socket.destroy();
    return;
  }
  if (req.url === '/api/integrations/chatwoot/config?surface=marketing' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Set-Cookie': 'session=should-not-leak; Path=/',
    });
    res.end(JSON.stringify({
      enabled: true,
      baseUrl: 'https://chat.example.com',
      websiteToken: 'public-smoke-token',
    }));
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found' }));
});

server.listen(0, '127.0.0.1', () => {
  const address = server.address();
  writeFileSync(portFile, String(address.port), 'utf8');
});
EOF

node "${TMP_DIR}/upstream.mjs" "${UPSTREAM_MODE_FILE}" "${UPSTREAM_PORT_FILE}" &
UPSTREAM_PID=$!

for _ in $(seq 1 100); do
  [[ -s "${UPSTREAM_PORT_FILE}" ]] && break
  sleep 0.05
done
if [[ ! -s "${UPSTREAM_PORT_FILE}" ]]; then
  echo "ERROR: upstream fixture failed to write its listening port" >&2
  exit 1
fi
UPSTREAM_PORT="$(cat "${UPSTREAM_PORT_FILE}")"
wait_for_port "${UPSTREAM_PORT}" "upstream fixture"

# 2. Start the existing Node proxy process on 127.0.0.1:8787
SFAAS_ORIGIN="http://127.0.0.1:${UPSTREAM_PORT}" PORT="${PROXY_PORT}" node "${NODE_PROXY}" &
PROXY_PID=$!
wait_for_port "${PROXY_PORT}" "Node chatwoot proxy"

# 3. Prepare temporary SPA root and nginx configuration including the real snippet
mkdir -p "${TMP_DIR}/html" "${TMP_DIR}/client_body_temp" "${TMP_DIR}/proxy_temp" \
  "${TMP_DIR}/fastcgi_temp" "${TMP_DIR}/uwsgi_temp" "${TMP_DIR}/scgi_temp"
cat > "${TMP_DIR}/html/index.html" <<'EOF'
<!doctype html>
<html lang="en"><body>SPA_FALLBACK_OK</body></html>
EOF

NGINX_PORT="$(pick_free_port)"
cat > "${TMP_DIR}/nginx.conf" <<EOF
daemon off;
worker_processes 1;
pid ${TMP_DIR}/nginx.pid;
error_log ${TMP_DIR}/error.log warn;

events {
    worker_connections 128;
}

http {
    default_type application/octet-stream;
    access_log off;

    client_body_temp_path ${TMP_DIR}/client_body_temp;
    proxy_temp_path ${TMP_DIR}/proxy_temp;
    fastcgi_temp_path ${TMP_DIR}/fastcgi_temp;
    uwsgi_temp_path ${TMP_DIR}/uwsgi_temp;
    scgi_temp_path ${TMP_DIR}/scgi_temp;

    server {
        listen 127.0.0.1:${NGINX_PORT};
        server_name _;
        root ${TMP_DIR}/html;

        include ${NGINX_SNIPPET};

        location / {
            try_files \$uri \$uri/ /index.html;
        }
    }
}
EOF

"${NGINX_BIN}" -t -p "${TMP_DIR}" -e "${TMP_DIR}/error.log" -c "${TMP_DIR}/nginx.conf" >/dev/null 2>&1
"${NGINX_BIN}" -p "${TMP_DIR}" -e "${TMP_DIR}/error.log" -c "${TMP_DIR}/nginx.conf" &
NGINX_PID=$!
wait_for_port "${NGINX_PORT}" "temporary nginx"

assert_response() {
  local name="$1"
  local method="$2"
  local path="$3"
  local expected_status="$4"
  local headers_file="${TMP_DIR}/resp.headers"
  local body_file="${TMP_DIR}/resp.body"

  local status
  status="$(curl --silent --show-error --max-time 7 -X "${method}" \
    --dump-header "${headers_file}" --output "${body_file}" \
    --write-out '%{http_code}' "http://127.0.0.1:${NGINX_PORT}${path}")"

  if [[ "${status}" != "${expected_status}" ]]; then
    echo "FAIL [${name}]: expected HTTP ${expected_status}, got ${status}" >&2
    cat "${headers_file}" >&2
    exit 1
  fi
}

assert_single_no_store() {
  local name="$1"
  node -e '
    const fs = require("node:fs");
    const name = process.argv[1];
    const headers = fs.readFileSync(process.argv[2], "utf8");
    const matches = headers.match(/^cache-control:\s*(.+)$/gim) || [];
    if (matches.length !== 1) {
      console.error(`FAIL [${name}]: expected exactly 1 Cache-Control header, found ${matches.length}`);
      process.exit(1);
    }
    const value = matches[0].split(":").slice(1).join(":").trim().toLowerCase();
    if (value !== "no-store") {
      console.error(`FAIL [${name}]: expected Cache-Control: no-store, got "${value}"`);
      process.exit(1);
    }
  ' "${name}" "${TMP_DIR}/resp.headers"
}

# Check 1: Healthy GET /api/chatwoot/config
assert_response "GET config (healthy)" "GET" "/api/chatwoot/config" "200"
assert_single_no_store "GET config (healthy)"
node -e '
  const fs = require("node:fs");
  const headers = fs.readFileSync(process.argv[1], "utf8");
  const body = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  if (!/^x-chatwoot-proxy:\s*1\r?$/im.test(headers)) {
    throw new Error("Missing X-Chatwoot-Proxy: 1 header");
  }
  if (!/^content-type:\s*application\/json/im.test(headers)) {
    throw new Error("Expected application/json Content-Type");
  }
  if (/^set-cookie:/im.test(headers)) {
    throw new Error("Upstream Set-Cookie header must not be forwarded");
  }
  if (body.enabled !== true || body.baseUrl !== "https://chat.example.com" || body.websiteToken !== "public-smoke-token") {
    throw new Error("Unexpected config payload: " + JSON.stringify(body));
  }
' "${TMP_DIR}/resp.headers" "${TMP_DIR}/resp.body"
echo "PASS: GET /api/chatwoot/config (200 JSON, X-Chatwoot-Proxy: 1, single Cache-Control: no-store)"

# Check 2: Upstream failure -> 502 from Node proxy
printf 'drop' > "${UPSTREAM_MODE_FILE}"
assert_response "GET config (upstream drop)" "GET" "/api/chatwoot/config" "502"
assert_single_no_store "GET config (upstream drop)"
node -e '
  const fs = require("node:fs");
  const headers = fs.readFileSync(process.argv[1], "utf8");
  if (!/^x-chatwoot-proxy:\s*1\r?$/im.test(headers)) {
    throw new Error("Missing X-Chatwoot-Proxy: 1 header on proxy 502");
  }
' "${TMP_DIR}/resp.headers"
echo "PASS: upstream failure returns 502 with X-Chatwoot-Proxy: 1 and single Cache-Control: no-store"

# Check 3: Non-GET method -> 405 with Allow: GET
printf 'ok' > "${UPSTREAM_MODE_FILE}"
assert_response "POST config (405)" "POST" "/api/chatwoot/config" "405"
assert_single_no_store "POST config (405)"
node -e '
  const fs = require("node:fs");
  const headers = fs.readFileSync(process.argv[1], "utf8");
  if (!/^allow:\s*GET\r?$/im.test(headers)) {
    throw new Error("Missing Allow: GET header on 405 response");
  }
' "${TMP_DIR}/resp.headers"
echo "PASS: POST /api/chatwoot/config returns 405 with Allow: GET and single Cache-Control: no-store"

# Check 4: Regular SPA page routing (root and fallback route)
assert_response "GET / (SPA root)" "GET" "/" "200"
grep -q "SPA_FALLBACK_OK" "${TMP_DIR}/resp.body"
assert_response "GET /privacy (SPA fallback)" "GET" "/privacy" "200"
grep -q "SPA_FALLBACK_OK" "${TMP_DIR}/resp.body"
node -e '
  const fs = require("node:fs");
  const headers = fs.readFileSync(process.argv[1], "utf8");
  if (!/^content-type:\s*text\/html/im.test(headers)) {
    throw new Error("Expected text/html Content-Type for SPA route");
  }
  if (/^x-chatwoot-proxy:/im.test(headers)) {
    throw new Error("SPA route must not include X-Chatwoot-Proxy header");
  }
' "${TMP_DIR}/resp.headers"
echo "PASS: SPA routes (/ and /privacy) serve index.html without proxy header"

# Check 5: Inactive Node service -> 502 from nginx with single Cache-Control: no-store
kill -TERM "${PROXY_PID}"
wait "${PROXY_PID}" 2>/dev/null || true
PROXY_PID=""
assert_response "GET config (service down)" "GET" "/api/chatwoot/config" "502"
assert_single_no_store "GET config (service down)"
node -e '
  const fs = require("node:fs");
  const headers = fs.readFileSync(process.argv[1], "utf8");
  if (/^x-chatwoot-proxy:/im.test(headers)) {
    throw new Error("Inactive service 502 from nginx must not include X-Chatwoot-Proxy header");
  }
' "${TMP_DIR}/resp.headers"
echo "PASS: inactive Node service returns 502 from nginx with single Cache-Control: no-store"

echo "All nginx Chatwoot proxy smoke checks passed."
