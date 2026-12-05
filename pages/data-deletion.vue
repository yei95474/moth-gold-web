<script setup lang="ts">
import { createPolicyPages } from '~/utils/legal-content'

const site = useSiteDetails()
const policy = createPolicyPages(site.appName, site.appUrl, site.contactEmail, {
  hasPlaceholderDetails: site.hasPlaceholderDetails,
}).deletion
const emailSubject = encodeURIComponent(`${site.appName} account deletion request`)
const emailBody = encodeURIComponent(
  `Hello ${site.appName} support,\n\nI would like to request deletion of my ${site.appName} account and associated personal data.\n\nAccount display name or identifier (if known):\n\nPlease let me know how to verify ownership and what information, if any, must be retained.\n\nThank you,`,
)
const deletionEmailLink = `mailto:${site.contactEmail}?subject=${emailSubject}&body=${emailBody}`
useSeoMeta({ title: `Data deletion — ${site.appName}`, description: policy.intro })
</script>

<template>
  <PolicyPage :policy="policy" :effective-date="site.effectiveDate" :has-placeholder-details="site.hasPlaceholderDetails">
    <div class="action-row">
      <a class="button-primary" :href="deletionEmailLink">Email a deletion request</a>
    </div>
  </PolicyPage>
</template>
