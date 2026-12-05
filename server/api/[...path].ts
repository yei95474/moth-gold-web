import { getRouterParam, readRawBody, sendRedirect, setResponseHeaders, setResponseStatus } from 'h3'

const allowedRoutes: Record<string, string[]> = {
  'health': ['GET'],
  'offers': ['GET'],
  'requests': ['GET'],
  'offers/batch': ['POST'],
  'requests/batch': ['POST'],
}

const hopByHopHeaders = new Set([
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'transfer-encoding', 'upgrade',
])

function unavailable() {
  return {
    data: null,
    feedback: { opCode: 'MG-502', message: 'Back-end unavailable.' },
  }
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const path = getRouterParam(event, 'path') || ''
  const method = event.node.req.method || 'GET'
  if (!config.CODE_NAME_API_BASE || !allowedRoutes[path]?.includes(method)) {
    return sendRedirect(event, '/', 302)
  }

  const incomingHeaders = event.node.req.headers
  const headers = new Headers()
  for (const [name, value] of Object.entries(incomingHeaders)) {
    const lower = name.toLowerCase()
    if (value && !hopByHopHeaders.has(lower) && lower !== 'origin' && lower !== 'host' &&
        lower !== 'x-code-name-web-proxy-key' && lower !== 'x-forwarded-for') {
      headers.set(name, Array.isArray(value) ? value.join(', ') : value)
    }
  }
  headers.set('X-Code-Name-Web-Proxy-Key', config.CODE_NAME_WEB_PROXY_KEY)
  const forwardedFor = event.node.req.socket.remoteAddress || 'unknown'
  headers.set('X-Forwarded-For', forwardedFor)

  const url = new URL(`/api/${path}`, config.CODE_NAME_API_BASE)
  const query = event.node.req.url?.split('?')[1]
  if (query) url.search = query
  let upstream: Response
  try {
    upstream = await fetch(url, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : await readRawBody(event),
    })
  } catch {
    setResponseStatus(event, 502)
    return unavailable()
  }

  if (upstream.headers.get('X-Code-Name-Api-Proxy-Key') !== config.CODE_NAME_API_PROXY_KEY) {
    setResponseStatus(event, 502)
    return unavailable()
  }
  setResponseStatus(event, upstream.status)
  const responseHeaders = Object.fromEntries(upstream.headers.entries())
  delete responseHeaders['x-code-name-api-proxy-key']
  setResponseHeaders(event, responseHeaders)
  return upstream.status === 204 ? null : await upstream.text()
})
