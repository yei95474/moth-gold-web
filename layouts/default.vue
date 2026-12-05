<script setup lang="ts">
const cookieSettingsOpen = ref(false)
const noticeVisible = useState<boolean>('cookie-notice-visible', () => false)
const footerRef = ref<{ focusManageCookies: () => void } | null>(null)
const openerElement = ref<HTMLElement | null>(null)

function openCookieSettings() {
  openerElement.value = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null
  cookieSettingsOpen.value = true
}

function onPreferencesSaved() {
  noticeVisible.value = false
}

async function closeCookieSettings() {
  cookieSettingsOpen.value = false
  await nextTick()

  if (openerElement.value && openerElement.value.isConnected) {
    openerElement.value.focus()
  } else {
    footerRef.value?.focusManageCookies()
  }
  openerElement.value = null
}
</script>

<template>
  <div class="site-shell">
    <SiteHeader />
    <main id="main-content" class="site-main">
      <slot />
    </main>
    <SiteFooter ref="footerRef" @manage-cookies="openCookieSettings" />
    <CookieNotice @manage="openCookieSettings" />
    <CookiePreferencesDialog
      :open="cookieSettingsOpen"
      @saved="onPreferencesSaved"
      @close="closeCookieSettings"
    />
  </div>
</template>
