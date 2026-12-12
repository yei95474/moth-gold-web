import { getRouterParam, readRawBody, sendRedirect, setResponseHeaders, setResponseStatus } from 'h3'

const allowedRoutes: Record<string, string[]> = {
  'health': ['GET'],
  'offers': ['GET'],
  'requests': ['GET'],
  'offers/batch': ['POST'],
  'requests/batch': ['POST'],
  'policies/privacy_notice': ['GET'],
  'policies/community_rules': ['GET'],
  'policies/terms': ['GET'],
  'policies/support_contact': ['GET'],
  'sync/offer': ['GET', 'POST'],
  'sync/request': ['GET', 'POST'],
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
  const apiBase = process.env.CODE_NAME_API_BASE ?? config.CODE_NAME_API_BASE
  const webProxyKey = process.env.MOTH_GOLD_WEB_PROXY_KEY ?? process.env.CODE_NAME_WEB_PROXY_KEY ?? config.CODE_NAME_WEB_PROXY_KEY
  const apiProxyKey = process.env.MOTH_GOLD_API_PROXY_KEY ?? process.env.CODE_NAME_API_PROXY_KEY ?? config.CODE_NAME_API_PROXY_KEY
  const path = getRouterParam(event, 'path') || ''
  const method = event.node.req.method || 'GET'
  if (!apiBase || !allowedRoutes[path]?.includes(method)) {
    return sendRedirect(event, '/', 302)
  }

  if (process.env.VERCEL_ENV === 'production' && (!webProxyKey || !apiProxyKey)) {
    setResponseStatus(event, 502)
    return unavailable()
  }

  const incomingHeaders = event.node.req.headers
  const headers = new Headers()
  for (const [name, value] of Object.entries(incomingHeaders)) {
    const lower = name.toLowerCase()
    if (value && !hopByHopHeaders.has(lower) && lower !== 'origin' && lower !== 'host' &&
        lower !== 'x-code-name-web-proxy-key' && lower !== 'x-code-name-api-proxy-key' && lower !== 'x-forwarded-for') {
      headers.set(name, Array.isArray(value) ? value.join(', ') : value)
    }
  }
  headers.set('X-Code-Name-Web-Proxy-Key', webProxyKey)
  const forwardedFor = event.node.req.socket.remoteAddress || 'unknown'
  headers.set('X-Forwarded-For', forwardedFor)

  try {
    const url = new URL(`/api/${path}`, apiBase)
    const query = event.node.req.url?.split('?')[1]
    if (query) url.search = query

    const upstream = await fetch(url, {
      method,
      signal: AbortSignal.timeout(6000),
      redirect: "error",
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : await readRawBody(event),
    })

    if ((upstream.headers.get('X-Code-Name-Api-Proxy-Key') ?? '') !== apiProxyKey) {
      setResponseStatus(event, 502)
      return unavailable()
    }

    const body = upstream.status === 204 ? null : await upstream.text()
    const responseHeaders = Object.fromEntries(upstream.headers.entries())
    delete responseHeaders['x-code-name-api-proxy-key']
    delete responseHeaders['content-encoding']
    delete responseHeaders['content-length']
    for (const name of hopByHopHeaders) delete responseHeaders[name]
    setResponseStatus(event, upstream.status)
    setResponseHeaders(event, responseHeaders)
    return body
  } catch {
    setResponseStatus(event, 502)
    return unavailable()
  }
})
