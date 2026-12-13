<script setup lang="ts">
const site = useSiteDetails()
</script>

<template>
  <header class="site-header">
    <nav aria-label="Primary">
      <NuxtLink class="brand-link" to="/" :aria-label="`${site.appName} home`">
        <span class="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M16 8.3c-1.6-2.8-4.9-3.8-7.3-2.7 1.5 2.2 3.8 3.2 6.2 3.1-3.6.1-6.5 2.3-7.1 5.3 2.7.4 5.4-.7 7-2.8-.2 1.4-.3 2.7-.3 4.1-4.1 1-6.8 4.4-6.2 7.7 3.2-.5 5.7-2.9 6.4-5.8.2 1.9.4 3.7 1.3 5.8.9-2.1 1.1-3.9 1.3-5.8.7 2.9 3.2 5.3 6.4 5.8.6-3.3-2.1-6.7-6.2-7.7 0-1.4-.1-2.7-.3-4.1 1.6 2.1 4.3 3.2 7 2.8-.6-3-3.5-5.2-7.1-5.3 2.4.1 4.7-.9 6.2-3.1-2.4-1.1-5.7-.1-7.3 2.7Z" fill="currentColor" />
          </svg>
        </span>
        <span>{{ site.appName }}</span>
      </NuxtLink>
      <NuxtLink class="button-secondary" to="/contributor">Contributor sign-in</NuxtLink>
    </nav>
  </header>
</template>
