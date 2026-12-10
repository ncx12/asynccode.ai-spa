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

## Contact form endpoint (POST /api/contact)

The contact modal sends requests to the same-origin endpoint. The Node service
listens on loopback and delivers messages over SMTP.

| Variable | Purpose and default |
| --- | --- |
| `SMTP_HOST` | Required SMTP hostname. |
| `SMTP_PORT`, `SMTP_SECURE` | Defaults to port 587. Set `SMTP_SECURE=true` for implicit TLS on port 465. Port 465 also enables implicit TLS by default. |
| `SMTP_REQUIRE_TLS` | Requires STARTTLS unless implicit TLS is enabled. Defaults to `true` on port 587. Set it to `true` for providers requiring STARTTLS on other ports. |
| `SMTP_USER`, `SMTP_PASS` | Optional SMTP credentials. Set both if the provider requires authentication. |
| `CONTACT_FROM` | Sender address authorized by the provider. Defaults to `SMTP_USER` when set, otherwise `no-reply@asyncode.ai`. |
| `CONTACT_TO` | Destination mailbox. Defaults to `hello@asyncode.ai`. |
| `PORT` | Loopback HTTP port. Defaults to `8788`. Keep it in sync with the nginx upstream. |
| `CONTACT_SMTP_TIMEOUT_MS` | SMTP timeout in milliseconds. Defaults to `8000`. |
| `CONTACT_MAX_BODY_BYTES` | Service request body limit. Defaults to `16384` bytes. nginx caps requests at 32 KiB. |
| `CONTACT_RATE_LIMIT_MAX`, `CONTACT_RATE_LIMIT_WINDOW_MS` | Per-IP request limit. Defaults to 5 requests per 900000 ms (15 minutes). |
| `CONTACT_TRUST_PROXY` | Trusts client IP headers from the loopback proxy by default. Set to `false` for direct local requests. |

Run the service locally with Node.js. Replace the example SMTP hostname and
export any other variables your provider requires before starting it.

```sh
SMTP_HOST=smtp.example.com CONTACT_TRUST_PROXY=false node server/contact.mjs
```

### Install nginx and systemd configuration

From the repository root on the deployment host, install the service files and
create an empty, root-owned environment file if one does not already exist.

```sh
sudo install -d -m 0755 /opt/asyncode-contact /etc/asyncode
sudo install -m 0644 server/contact.mjs server/contact-smtp.mjs /opt/asyncode-contact/
sudo install -m 0644 deploy/systemd/asyncode-contact.service /etc/systemd/system/
sudo install -m 0644 deploy/nginx/contact.conf /etc/nginx/snippets/
sudo test -f /etc/asyncode/contact.env || sudo install -m 0600 /dev/null /etc/asyncode/contact.env
sudo chmod 0600 /etc/asyncode/contact.env
sudoedit /etc/asyncode/contact.env
```

Use one `KEY=value` entry per line in `/etc/asyncode/contact.env`. Set
`SMTP_HOST` and the credentials and sender address required by your provider.
Keep SMTP credentials in that file on the deployment host.

Add `include /etc/nginx/snippets/contact.conf;` inside the `asyncode.ai`
HTTPS `server` block before the SPA fallback. Then start the service and reload
nginx after validating the configuration.

```sh
sudo systemd-analyze verify /etc/systemd/system/asyncode-contact.service
sudo systemctl daemon-reload
sudo systemctl enable asyncode-contact.service
sudo systemctl restart asyncode-contact.service
sudo nginx -t && sudo systemctl reload nginx
```

Submit a message through the contact modal and confirm both the **Message sent**
state and delivery to the configured mailbox.
