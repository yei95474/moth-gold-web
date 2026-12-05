<script setup lang="ts">
import { dismissCookieNotice, isCookieNoticeDismissed } from '~/utils/cookie-consent'

const emit = defineEmits<{ manage: [] }>()
const site = useSiteDetails()
const visible = useState<boolean>('cookie-notice-visible', () => false)

onMounted(() => {
  visible.value = !isCookieNoticeDismissed()
})

function closeNotice() {
  dismissCookieNotice()
  visible.value = false
}

function openPreferences() {
  closeNotice()
  emit('manage')
}
</script>

<template>
  <aside v-if="visible" class="cookie-notice" aria-label="Cookie notice">
    <p>
      {{ site.appName }} uses browser storage only to remember this notice and your cookie
      preferences. No advertising or analytics cookies are active.
    </p>
    <div class="cookie-notice-actions">
      <button class="button-primary" type="button" @click="closeNotice">Understood</button>
      <button class="button-secondary" type="button" @click="openPreferences">Manage cookies</button>
    </div>
  </aside>
</template>
