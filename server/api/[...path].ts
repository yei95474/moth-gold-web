import { getRouterParam, readRawBody, sendRedirect, setResponseHeaders, setResponseStatus } from 'h3'

const allowedRoutes: Record<string, string[]> = {
  'health': ['GET'],
  'offers': ['GET'],
  'categories': ['GET'],
  'requests': ['GET'],
  'offers/batch': ['POST'],
  'requests/batch': ['POST'],
  'policies/privacy_notice': ['GET'],
  'policies/community_rules': ['GET'],
  'policies/terms': ['GET'],
  'policies/support_contact': ['GET'],
  'sync/offer': ['GET', 'POST'],
  'sync/request': ['GET', 'POST'],
  'sync/conversation': ['GET'],
  'sync/message': ['GET'],
  'sync/exchange': ['GET'],
  'sync/exchange_confirmation': ['GET'],
  'sync/report': ['GET'],
  'auth/contributor': ['GET'],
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
  const apiBase = process.env.MOTH_GOLD_API_BASE ?? process.env.CODE_NAME_API_BASE ?? config.MOTH_GOLD_API_BASE ?? config.CODE_NAME_API_BASE
  const webProxyKey = process.env.MOTH_GOLD_WEB_PROXY_KEY ?? process.env.CODE_NAME_WEB_PROXY_KEY ?? config.CODE_NAME_WEB_PROXY_KEY
  const apiProxyKey = process.env.MOTH_GOLD_API_PROXY_KEY ?? process.env.CODE_NAME_API_PROXY_KEY ?? config.CODE_NAME_API_PROXY_KEY
  const path = getRouterParam(event, 'path') || ''
  const method = event.node.req.method || 'GET'
  const acceptsPolicy = method === 'POST' && /^policies\/[0-9a-f-]{36}\/accept$/i.test(path)
  const readsReviews = method === 'GET' && /^members\/[0-9a-f-]{36}\/reviews$/i.test(path)
  const submitsReview = method === 'POST' && /^exchanges\/[0-9a-f-]{36}\/review$/i.test(path)
  const readsOffer = method === 'GET' && /^offers\/[0-9a-f-]{36}$/i.test(path)
  const renewsOffer = method === 'POST' && /^offers\/[0-9a-f-]{36}\/renew$/i.test(path)
  const linksOffer = method === 'POST' && /^requests\/[0-9a-f-]{36}\/replies$/i.test(path)
  const sendsMessage = method === 'POST' && /^conversations\/[0-9a-f-]{36}\/messages$/i.test(path)
  const opensConversation = method === 'POST' && /^offers\/[0-9a-f-]{36}\/conversation$/i.test(path)
  const marksMessageRead = method === 'POST' && /^messages\/[0-9a-f-]{36}\/read$/i.test(path)
  const changesExchange = method === 'POST' && (
    /^conversations\/[0-9a-f-]{36}\/exchanges$/i.test(path) ||
    /^exchanges\/[0-9a-f-]{36}\/(confirm|cancel)$/i.test(path)
  )
  const operates = method === 'POST' && /^actions\/(block|unblock|report|claim|dismiss|remove|suspend|reinstate|category|expiry|role|support|publish|backup|deletion|process)\/[0-9a-f-]{36}$/i.test(path)
  const readsAction = method === 'GET' && /^actions\/(inbox|evidence|replies)\/[0-9a-f-]{36}$/i.test(path)
  const readsSync = method === 'GET' && /^sync\/(full|account|credential|consent|policy|policy_acceptance|pilot_area|staff_role_assignment|category|setting|backup_run|account_deletion_request|photo|request_reply|review|moderation_action|account_block)$/.test(path)
  const photo = ['GET', 'POST'].includes(method) && /^offers\/[0-9a-f-]{36}\/photo$/i.test(path)
  const pushesCommands = method === 'POST' && /^sync\/(account|consent|policy|policy_acceptance|pilot_area|staff_role_assignment|category|setting|backup_run|account_deletion_request|request_reply|conversation|message|exchange|exchange_confirmation|review|report|moderation_action|account_block)$/.test(path)
  const routeAllowed = readsOffer || pushesCommands || photo || operates || readsAction || readsSync || allowedRoutes[path]?.includes(method) || acceptsPolicy || readsReviews ||
    submitsReview || renewsOffer || linksOffer || sendsMessage || opensConversation ||
    marksMessageRead || changesExchange
  if (!apiBase || !routeAllowed) {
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
