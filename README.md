# asyncode.ai spa

Repository initialized automatically by SFaaS.

## Chatwoot on the marketing site

The SPA requests public Chatwoot configuration only after the visitor accepts
chat cookies. The default SFaaS origin is `https://panel.asyncode.ai`. Set
`VITE_SFAAS_ORIGIN` at build time to use a different deployment. SFaaS must return
`Access-Control-Allow-Origin: https://asyncode.ai` on the public marketing GET
`/api/integrations/chatwoot/config?surface=marketing`. The browser sends no
credentials. The enabled response provides `baseUrl` and a public
`websiteToken` for the Chatwoot SDK.

When CORS is unavailable, run the optional proxy on the same host as the
reverse proxy:

```sh
SFAAS_ORIGIN=https://panel.asyncode.ai PORT=8787 node server/chatwoot-config.mjs
```

The process listens on loopback and defaults to port 8787. Route the exact
path before static files and the SPA fallback. For example, in nginx:

```nginx
location = /api/chatwoot/config {
    proxy_pass http://127.0.0.1:8787;
}
```

The proxy always requests the marketing configuration from the configured
SFaaS origin. It forwards the upstream status, content type and response body
with caching disabled.
