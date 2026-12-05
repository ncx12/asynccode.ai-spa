# asyncode.ai spa

Repository initialized automatically by SFaaS.

## Chatwoot on the marketing site

The SPA requests public Chatwoot configuration only after the visitor accepts
chat cookies. It first queries the same-origin proxy at `GET /api/chatwoot/config`
with `credentials: 'omit'` and `cache: 'no-store'`. Only when the local proxy
route is unavailable (network error, non-proxy 404/405, or SPA `text/html`) does
it fall back once to `VITE_SFAAS_ORIGIN` (default `https://panel.asyncode.ai`)
at `/api/integrations/chatwoot/config?surface=marketing`.

The enabled response provides `enabled: true`, an HTTPS `baseUrl`, and a public
`websiteToken` for the Chatwoot SDK.

### Local proxy run

```sh
SFAAS_ORIGIN=https://panel.asyncode.ai PORT=8787 node server/chatwoot-config.mjs
```

The process listens on `127.0.0.1:8787`, always fetches the marketing
configuration from `SFAAS_ORIGIN` without forwarding cookies or credentials,
sets `X-Chatwoot-Proxy: 1` and `Cache-Control: no-store`, enforces a 5 s
upstream timeout, and returns `502` on upstream transport/read failures or `405`
with `Allow: GET` for non-GET methods.

## Google Tag Manager (GTM) integration

GTM is optional and configured at Vite build time using the public
`VITE_GTM_CONTAINER_ID` variable. For production, set it in `.env.production`
(or in the build environment) before running `npm run build`:

```dotenv
VITE_GTM_CONTAINER_ID=GTM-PZK28L6G
```

For local development, set the same variable in `.env.local` before starting
`npm run dev` if analytics are needed. Leave it empty or unset for development,
tests, or self-hosted deployments without analytics. Invalid IDs are ignored;
valid IDs match `GTM-` followed by letters or digits. Without a valid ID, Vite
injects neither the GTM script nor the noscript iframe. `npm run preview` serves
the already-built output: changing the variable requires rebuilding, and the dev
server must be restarted after changing env files. This repository covers the
landing SPA, not the separate dashboard.

Configure the existing reverse proxy or CDN Content Security Policy to allow
GTM and GA4 before deploying an enabled build. `deploy/nginx/csp-google.conf`
provides example sources; merge them into the existing directives instead of
adding a second CSP header or replacing existing Chatwoot and other integration
sources. The inline bootstrap needs an exact CSP hash or a nonce; the example
hash applies only to the current bootstrap and `GTM-PZK28L6G`. Recalculate it
from the built inline script whenever the container ID or bootstrap changes.
Do not broadly enable `unsafe-inline` or `unsafe-eval` for GTM. Additional tags
configured in GTM may require their own CSP sources. Verify the deployed policy
and Google requests in browser DevTools, including the noscript fallback.

## Production deployment (nginx + systemd)

Deployment artifacts:
- `server/chatwoot-config.mjs` — Node HTTP proxy handler (loopback `127.0.0.1:8787`)
- `deploy/systemd/asyncode-chatwoot-config.service` — unprivileged `systemd` service (`www-data`)
- `deploy/nginx/chatwoot-config.conf` — exact-match nginx snippet (`location = /api/chatwoot/config`)

### 1. Install handler, systemd unit, and nginx snippet

```sh
sudo install -d -m 0755 /opt/asyncode-chatwoot-config
sudo install -m 0644 server/chatwoot-config.mjs /opt/asyncode-chatwoot-config/chatwoot-config.mjs
sudo install -m 0644 deploy/systemd/asyncode-chatwoot-config.service /etc/systemd/system/asyncode-chatwoot-config.service
sudo install -m 0644 deploy/nginx/chatwoot-config.conf /etc/nginx/snippets/chatwoot-config.conf
```

### 2. Verify and start the Node proxy service

```sh
systemd-analyze verify /etc/systemd/system/asyncode-chatwoot-config.service
sudo systemctl daemon-reload
sudo systemctl enable --now asyncode-chatwoot-config.service
sudo systemctl status --no-pager asyncode-chatwoot-config.service
```

### 3. Include the snippet and verify nginx vhost configuration

Back up the current `asyncode.ai` vhost before editing, then add
`include /etc/nginx/snippets/chatwoot-config.conf;` inside the HTTPS `server`
block **before** the SPA fallback (`location / { try_files ... /index.html; }`):

```sh
sudo cp /etc/nginx/sites-available/asyncode.ai /etc/nginx/sites-available/asyncode.ai.bak
# Add inside the asyncode.ai HTTPS server { ... } block:
#   include /etc/nginx/snippets/chatwoot-config.conf;
sudo nginx -t
```

### 4. Reload nginx and run external HTTP smoke check

Reload nginx first, verify the live proxy route with a timeout (without printing
configuration values or tokens), and only after the smoke check passes promote
the new SPA `dist/` build:

```sh
sudo systemctl reload nginx

curl --silent --show-error --fail --max-time 7 --dump-header /tmp/chatwoot-smoke.headers \
  https://asyncode.ai/api/chatwoot/config --output /tmp/chatwoot-smoke.body && \
node -e '
  const fs = require("node:fs");
  const headers = fs.readFileSync("/tmp/chatwoot-smoke.headers", "utf8");
  const cc = headers.match(/^cache-control:\s*(.+)$/gim) || [];
  if (cc.length !== 1 || cc[0].split(":")[1].trim().toLowerCase() !== "no-store") {
    throw new Error("Expected single Cache-Control: no-store header");
  }
  if (!/^x-chatwoot-proxy:\s*1\r?$/im.test(headers)) {
    throw new Error("Missing X-Chatwoot-Proxy: 1 header");
  }
  const data = JSON.parse(fs.readFileSync("/tmp/chatwoot-smoke.body", "utf8"));
  if (data?.enabled !== true) throw new Error("Chatwoot config not enabled");
  const baseUrl = new URL(data.baseUrl);
  if (baseUrl.protocol !== "https:") throw new Error("baseUrl must use https:");
  if (typeof data.websiteToken !== "string" || data.websiteToken.trim() === "") {
    throw new Error("Missing websiteToken");
  }
  console.log("Chatwoot proxy smoke check passed.");
' && rm -f /tmp/chatwoot-smoke.headers /tmp/chatwoot-smoke.body
```

After the smoke check succeeds, build and promote the SPA release:

```sh
npm run build
# Deploy dist/ to the asyncode.ai document root using your host release procedure
```

### 5. Local end-to-end nginx smoke test

To verify the real `deploy/nginx/chatwoot-config.conf` snippet locally against a
mock upstream, the Node proxy process, and a temporary nginx instance with an
SPA fallback:

```sh
bash tests/chatwoot-nginx-smoke.sh
```

### 6. Rollback

If the smoke check or release fails, restore the previous vhost configuration
and SPA release, verify nginx, and reload:

```sh
sudo cp /etc/nginx/sites-available/asyncode.ai.bak /etc/nginx/sites-available/asyncode.ai
sudo nginx -t && sudo systemctl reload nginx
# Restore previous SPA dist/ release if it was already promoted
# Optional: stop the proxy service if reverting the whole integration
sudo systemctl disable --now asyncode-chatwoot-config.service
```
