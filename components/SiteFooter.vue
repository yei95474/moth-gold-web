<script setup lang="ts">
defineEmits<{ manageCookies: [] }>()
const site = useSiteDetails()
const manageButton = ref<HTMLButtonElement | null>(null)

defineExpose({
  focusManageCookies() {
    manageButton.value?.focus()
  },
})
</script>

<template>
  <footer class="site-footer">
    <nav class="footer-links" aria-label="Legal and privacy">
      <NuxtLink to="/privacy">Privacy</NuxtLink>
      <NuxtLink to="/terms">Terms</NuxtLink>
      <NuxtLink to="/cookies">Cookies</NuxtLink>
      <NuxtLink to="/data-deletion">Data deletion</NuxtLink>
      <button ref="manageButton" type="button" @click="$emit('manageCookies')">Manage cookies</button>
    </nav>
    <p class="copyright">© {{ site.copyrightYear }} {{ site.appName }}. All rights reserved.</p>
  </footer>
</template>
