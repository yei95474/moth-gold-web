<script setup lang="ts">
import {
  readCookieConsent,
  saveCookieConsent,
  type CookieConsent,
} from '~/utils/cookie-consent'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: []; saved: [consent: CookieConsent] }>()
const site = useSiteDetails()
const dialog = ref<HTMLElement | null>(null)
const functional = ref(false)
const analytics = ref(false)
const marketing = ref(false)

watch(() => props.open, async (isOpen: boolean) => {
  if (!isOpen) return
  const saved = readCookieConsent()
  functional.value = saved?.functional ?? false
  analytics.value = saved?.analytics ?? false
  marketing.value = saved?.marketing ?? false
  await nextTick()
  dialog.value?.focus()
})

function close() {
  emit('close')
}

function save() {
  const consent = saveCookieConsent({
    functional: functional.value,
    analytics: analytics.value,
    marketing: marketing.value,
  })
  emit('saved', consent)
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
  if (event.key !== 'Tab' || !dialog.value) return

  const focusable = Array.from(dialog.value.querySelectorAll(
    'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
  )) as HTMLElement[]
  if (!focusable.length) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <div v-if="open" class="dialog-backdrop" @click.self="close">
    <section
      ref="dialog"
      class="cookie-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-dialog-title"
      aria-describedby="cookie-dialog-description"
      tabindex="-1"
      @keydown="onKeydown"
    >
      <h2 id="cookie-dialog-title">Cookie preferences</h2>
      <p id="cookie-dialog-description" class="cookie-dialog-intro">
        Choose whether {{ site.appName }} may use optional browser storage in the future.
        No optional analytics or marketing integrations are currently active.
        Your choice stays in this browser; no preference API is connected yet.
      </p>

      <div class="cookie-choice">
        <input id="cookie-necessary" type="checkbox" checked disabled>
        <label for="cookie-necessary">
          <strong>Necessary</strong>
          <span>Always on. Supports site operation and the cookie notice/preferences.</span>
        </label>
      </div>
      <div class="cookie-choice">
        <input id="cookie-functional" v-model="functional" type="checkbox">
        <label for="cookie-functional">
          <strong>Functional</strong>
          <span>Optional preferences beyond the necessary site settings.</span>
        </label>
      </div>
      <div class="cookie-choice">
        <input id="cookie-analytics" v-model="analytics" type="checkbox">
        <label for="cookie-analytics">
          <strong>Analytics</strong>
          <span>Optional usage measurement. No analytics provider is installed.</span>
        </label>
      </div>
      <div class="cookie-choice">
        <input id="cookie-marketing" v-model="marketing" type="checkbox">
        <label for="cookie-marketing">
          <strong>Marketing</strong>
          <span>Optional advertising or personalization. No advertising provider is installed.</span>
        </label>
      </div>

      <div class="dialog-actions">
        <button class="dialog-secondary" type="button" @click="close">Cancel</button>
        <button class="dialog-primary" type="button" @click="save">Save preferences</button>
      </div>
    </section>
  </div>
</template>
