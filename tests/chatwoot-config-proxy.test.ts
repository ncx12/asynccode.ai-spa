// @vitest-environment node

import { createServer, type RequestListener, type Server } from 'node:http';
import { once } from 'node:events';
import { afterEach, expect, it, vi } from 'vitest';
import { createChatwootConfigHandler } from '../server/chatwoot-config.mjs';

const servers: Server[] = [];

async function listen(listener: RequestListener): Promise<string> {
  const server = createServer(listener).listen(0, '127.0.0.1');
  servers.push(server);
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing server address');
  return `http://127.0.0.1:${address.port}`;
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  })));
});

it('uses the fixed upstream route and forwards the status, type and exact body without credentials', async () => {
  const type = 'application/problem+json; charset=utf-8';
  const body = ' { "message": "Usługa niedostępna" }\n';
  const upstreamHandler = vi.fn<RequestListener>((_, res) => res.writeHead(429, {
    'Content-Type': type,
  }).end(body));
  const upstream = await listen(upstreamHandler);
  const proxy = await listen(createChatwootConfigHandler(upstream));
  const response = await fetch(`${proxy}/api/chatwoot/config?surface=other`, {
    headers: { Cookie: 'session=private', Authorization: 'Bearer private' },
  });

  expect(upstreamHandler).toHaveBeenCalledTimes(1);
  const request = upstreamHandler.mock.calls[0][0];
  expect(request.method).toBe('GET');
  expect(request.url).toBe('/api/integrations/chatwoot/config?surface=marketing');
  expect(request.headers.cookie).toBeUndefined();
  expect(request.headers.authorization).toBeUndefined();
  expect(response.status).toBe(429);
  expect(response.headers.get('content-type')).toBe(type);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(Buffer.from(await response.arrayBuffer())).toEqual(Buffer.from(body));
});

it.each([200, 404, 405])('identifies an upstream %i without forwarding Set-Cookie', async (status) => {
  const body = JSON.stringify({ enabled: true, baseUrl: 'https://chat.example', websiteToken: 'public' });
  const upstream = await listen((_, res) => res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=600',
    'Set-Cookie': 'session=private',
  }).end(body));
  const proxy = await listen(createChatwootConfigHandler(upstream));
  const response = await fetch(`${proxy}/api/chatwoot/config`);

  expect(response.status).toBe(status);
  expect(response.headers.get('x-chatwoot-proxy')).toBe('1');
  expect(response.headers.get('content-type')).toBe('application/json');
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(response.headers.has('set-cookie')).toBe(false);
  expect(await response.text()).toBe(body);
});

it('rejects other paths and methods before fetching, and does not follow redirects', async () => {
  const upstreamHandler = vi.fn<RequestListener>((_, res) => res.writeHead(302, {
    Location: '/redirect',
    'Content-Type': 'text/plain',
  }).end('redirect body'));
  const proxy = await listen(createChatwootConfigHandler(await listen(upstreamHandler)));

  const wrongPath = await fetch(`${proxy}/api/chatwoot/config/other`);
  const post = await fetch(`${proxy}/api/chatwoot/config`, { method: 'POST' });
  expect(wrongPath.status).toBe(404);
  expect(wrongPath.headers.has('x-chatwoot-proxy')).toBe(false);
  expect(post.status).toBe(405);
  expect(post.headers.has('x-chatwoot-proxy')).toBe(false);
  expect(post.headers.get('allow')).toBe('GET');
  expect(upstreamHandler).not.toHaveBeenCalled();

  const response = await fetch(`${proxy}/api/chatwoot/config`);
  expect(response.status).toBe(302);
  expect(response.headers.has('location')).toBe(false);
  expect(await response.text()).toBe('redirect body');
  expect(upstreamHandler).toHaveBeenCalledTimes(1);
});

it('returns 502 when the upstream connection fails', async () => {
  const upstream = await listen((req) => req.socket.destroy());
  const proxy = await listen(createChatwootConfigHandler(upstream));
  const response = await fetch(`${proxy}/api/chatwoot/config`);
  expect(response.status).toBe(502);
  expect(response.headers.get('x-chatwoot-proxy')).toBe('1');
  expect(response.headers.get('cache-control')).toBe('no-store');
});

it('returns a marked 502 when the upstream body exceeds the timeout', async () => {
  const upstream = await listen((_, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.write('{');
  });
  const proxy = await listen(createChatwootConfigHandler(upstream));
  const response = await fetch(`${proxy}/api/chatwoot/config`);

  expect(response.status).toBe(502);
  expect(response.headers.get('x-chatwoot-proxy')).toBe('1');
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.text()).toBe('');
}, 10_000);
