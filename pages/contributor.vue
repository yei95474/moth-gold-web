<script setup lang="ts">
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

type Table = 'offer' | 'request'
type Listing = { uuid: string, title: string, status: string, expires_at: string, archived_at: string | null }
type ListingPage = { items: Listing[], hasMore: boolean }
type Envelope<T> = { data: T, feedback: { opCode: string, message: string } }

useSeoMeta({ title: 'Contributor sign-in — SaBai', robots: 'noindex' })
const config = useRuntimeConfig()
const route = useRoute()
const client = shallowRef<SupabaseClient>()
const signedIn = ref(false)
const ready = ref(false)
const busy = ref(true)
const notice = ref('')
const table = ref<Table>('offer')
const page = ref(1)
const data = ref<ListingPage>()
const editing = ref('')
const title = ref('')

function showError(error: unknown) {
  const status = (error as { statusCode?: number } | null)?.statusCode
  notice.value = status === 403 ? 'Contributor access requires an approved account linked to this Google sign-in.'
    : status === 401 ? 'Your session is no longer valid. Sign out and sign in again.'
    : 'The request could not be completed. Try again.'
}

async function sessionHeaders() {
  if (!client.value) throw new Error('Sign-in is unavailable')
  const { data, error } = await client.value.auth.getSession()
  if (error || !data.session) throw new Error('No sign-in session')
  return { Authorization: `Bearer ${data.session.access_token}` }
}

async function readListings() {
  const result = await $fetch<Envelope<ListingPage>>(`/api/sync/${table.value}`, {
    headers: await sessionHeaders(),
    query: { page: page.value, pageSize: 20 },
  })
  data.value = result.data
}

async function run(task: () => Promise<void>) {
  notice.value = ''
  busy.value = true
  try {
    await task()
  } catch (error) {
    showError(error)
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  const { supabaseUrl, supabasePublishableKey } = config.public
  if (!supabaseUrl || !supabasePublishableKey) {
    notice.value = 'Contributor sign-in is currently unavailable.'
    busy.value = false
    return
  }
  await run(async () => {
    const auth = createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        flowType: 'pkce', detectSessionInUrl: false,
        storage: window.sessionStorage, storageKey: 'sabai.contributor-auth',
      },
    })
    client.value = auth
    await restoreSession(auth)
  })
})

async function restoreSession(auth: SupabaseClient) {
  const url = new URL(document.URL)
  const code = url.searchParams.get('code')
  if (code || url.searchParams.has('error')) {
    window.history.replaceState(window.history.state, '', url.pathname)
    if (!code) throw new Error('Google sign-in was not completed')
    const { error } = await auth.auth.exchangeCodeForSession(code)
    if (error) throw error
  }

  const session = await auth.auth.getSession()
  if (session.error) throw session.error
  signedIn.value = !!session.data.session
  if (!signedIn.value) return
  await $fetch('/api/auth/contributor', { headers: await sessionHeaders() })
  ready.value = true
  await readListings()
}

function resumeCallback() {
  const auth = client.value
  const { searchParams } = new URL(document.URL)
  if (auth && !busy.value && !signedIn.value && (searchParams.has('code') || searchParams.has('error'))) {
    void run(() => restoreSession(auth))
  }
}

onNuxtReady(resumeCallback)
watch(() => route.fullPath, resumeCallback)

function signIn() {
  return run(async () => {
    const auth = client.value!
    // The callback URL can arrive after the page mounts during client navigation.
    if (new URL(document.URL).searchParams.has('code')) {
      await restoreSession(auth)
      return
    }
    const settings = await $fetch<{ external?: { google?: boolean } }>(
      new URL('/auth/v1/settings', config.public.supabaseUrl).href,
      { headers: { apikey: config.public.supabasePublishableKey }, timeout: 5000, retry: 0 },
    )
    if (!settings.external?.google) {
      notice.value = 'Google sign-in is currently unavailable. Please try again later.'
      return
    }
    const { error } = await auth.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: new URL('/contributor', window.location.origin).href },
    })
    if (error) throw error
  })
}

function signOut() {
  return run(async () => {
    const { error } = await client.value!.auth.signOut({ scope: 'local' })
    if (error) throw error
    signedIn.value = false
    ready.value = false
    data.value = undefined
  })
}

function showListings(next: Table, nextPage = 1) {
  return run(async () => {
    editing.value = ''
    data.value = undefined
    table.value = next
    page.value = nextPage
    await readListings()
  })
}

function applyChange(listing: Listing, action: 'edit' | 'close') {
  if (action === 'close' && !window.confirm('Close this listing?')) return
  return run(async () => {
    const result = await $fetch<Envelope<{ accepted: Listing[] }>>(`/api/sync/${table.value}`, {
      method: 'POST',
      headers: await sessionHeaders(),
      body: { items: [{
        uuid: listing.uuid, action, updated_at: new Date().toISOString(),
        ...(action === 'edit' ? { title: title.value } : {}),
      }] },
    })
    editing.value = ''
    await readListings()
    notice.value = result.data.accepted.length ? (action === 'edit' ? 'Offer updated.' : 'Listing closed.')
      : 'The change was skipped. The latest listing is shown.'
  })
}
</script>

<template>
  <section class="hero-card">
    <h1>Contributor account</h1>
    <div class="action-row">
      <button v-if="!signedIn" type="button" class="button-primary" :disabled="busy || !client" @click="signIn">
        Continue with Google
      </button>
      <button v-else type="button" class="button-secondary" :disabled="busy" @click="signOut">Sign out</button>
    </div>
    <p v-if="notice" role="status">{{ notice }}</p>
    <template v-if="ready">
      <div class="action-row" aria-label="Listing type">
        <button type="button" class="button-secondary" :aria-pressed="table === 'offer'" :disabled="busy" @click="showListings('offer')">My offers</button>
        <button type="button" class="button-secondary" :aria-pressed="table === 'request'" :disabled="busy" @click="showListings('request')">My requests</button>
      </div>
      <p v-if="busy" role="status">Loading…</p>
      <p v-else-if="data && !data.items.length">No {{ table }}s on this page.</p>
      <ul v-if="data" class="contributor-list">
        <li v-for="listing in data.items" :key="listing.uuid">
          <strong>{{ listing.title }}</strong>
          <p>{{ listing.archived_at ? 'Archived' : listing.status }}</p>
          <form v-if="editing === listing.uuid" class="action-row" @submit.prevent="applyChange(listing, 'edit')">
            <label :for="`title-${listing.uuid}`">Offer title</label>
            <input :id="`title-${listing.uuid}`" v-model="title" maxlength="200" required>
            <button type="submit" class="button-primary" :disabled="busy">Save title</button>
            <button type="button" class="button-secondary" :disabled="busy" @click="editing = ''">Cancel</button>
          </form>
          <div v-else-if="!listing.archived_at && ['active', 'open'].includes(listing.status)" class="action-row">
            <button
              v-if="table === 'offer' && Date.parse(listing.expires_at) > Date.now()"
              type="button" class="button-secondary" :disabled="busy" @click="editing = listing.uuid; title = listing.title"
            >Edit title</button>
            <button type="button" class="button-secondary" :disabled="busy" @click="applyChange(listing, 'close')">Close listing</button>
          </div>
        </li>
      </ul>
      <div v-if="page > 1 || data?.hasMore" class="action-row">
        <button type="button" class="button-secondary" :disabled="busy || page === 1" @click="showListings(table, page - 1)">Previous</button>
        <button type="button" class="button-secondary" :disabled="busy || !data?.hasMore" @click="showListings(table, page + 1)">Next</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.contributor-list {
  display: grid;
  gap: 1rem;
  padding-inline-start: 1.25rem;
}
</style>
