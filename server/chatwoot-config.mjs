import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const proxyPath = '/api/chatwoot/config';
const configPath = '/api/integrations/chatwoot/config?surface=marketing';

/**
 * @param {string} origin
 * @returns {import('node:http').RequestListener}
 */
export function createChatwootConfigHandler(origin) {
  const upstream = new URL(configPath, origin);
  if (!['http:', 'https:'].includes(upstream.protocol) || upstream.username || upstream.password) {
    throw new Error('SFAAS_ORIGIN must be an HTTP(S) origin without credentials.');
  }

  return async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (request.url?.split('?')[0] !== proxyPath) {
      response.writeHead(404).end();
      return;
    }
    if (request.method !== 'GET') {
      response.writeHead(405, { Allow: 'GET' }).end();
      return;
    }

    response.setHeader('X-Chatwoot-Proxy', '1');
    try {
      const result = await fetch(upstream, {
        redirect: 'manual',
        signal: AbortSignal.timeout(5000),
      });
      const body = Buffer.from(await result.arrayBuffer());
      const contentType = result.headers.get('content-type');
      if (contentType !== null) response.setHeader('Content-Type', contentType);
      response.writeHead(result.status).end(body);
    } catch {
      response.writeHead(502).end();
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { SFAAS_ORIGIN, PORT = '8787' } = process.env;
  if (!SFAAS_ORIGIN) throw new Error('Set SFAAS_ORIGIN to the public SFaaS origin.');
  createServer(createChatwootConfigHandler(SFAAS_ORIGIN)).listen(Number(PORT), '127.0.0.1');
}
