<script setup lang="ts">
import { createPolicyPages } from '~/utils/legal-content'

const site = useSiteDetails()
const policy = createPolicyPages(site.appName, site.appUrl, site.contactEmail, {
  hasPlaceholderDetails: site.hasPlaceholderDetails,
}).terms
useSeoMeta({ title: `Terms of use — ${site.appName}`, description: policy.intro })
</script>

<template>
  <PolicyPage :policy="policy" :effective-date="site.effectiveDate" :has-placeholder-details="site.hasPlaceholderDetails" />
</template>
