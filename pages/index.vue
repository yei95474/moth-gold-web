<script setup lang="ts">
const site = useSiteDetails()

useSeoMeta({
  title: `${site.appName} — A marketplace for your community`,
  description: `Public information and policies for the ${site.appName} community marketplace.`,
})
</script>

<template>
  <section class="hero-card">
    <p class="page-kicker">A little closer to home</p>
    <h1>Good things grow in a connected community.</h1>
    <p>
      {{ site.appName }} is being designed as a community marketplace for finding,
      offering, and requesting local goods and services. This public site keeps
      the policies and support information easy to find.
    </p>
    <p>
      The full marketplace is not available on this website yet. Current
      policies describe which features are live and which remain planned.
    </p>
    <div class="action-row">
      <NuxtLink class="button-primary" to="/privacy">Read our privacy notice</NuxtLink>
      <NuxtLink class="button-secondary" to="/data-deletion">Request data deletion</NuxtLink>
    </div>
    <p class="home-address">Public website: {{ site.appUrl }}</p>
  </section>
</template>
