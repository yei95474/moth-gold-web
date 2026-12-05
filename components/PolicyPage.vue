<script setup lang="ts">
import type { PolicyPageContent } from '~/utils/legal-content'
import { EFFECTIVE_DATE_FALLBACK } from '~/utils/site-details'

const props = defineProps<{
  policy: PolicyPageContent
  effectiveDate: string
  hasPlaceholderDetails: boolean
}>()

const site = useSiteDetails()
const effectiveDateLabel = computed(() =>
  props.effectiveDate === EFFECTIVE_DATE_FALLBACK
    ? props.effectiveDate
    : `Effective ${props.effectiveDate}`,
)
</script>

<template>
  <article>
    <p class="page-kicker">{{ site.appName }} · Public policy</p>
    <h1>{{ policy.title }}</h1>
    <p class="page-intro">{{ policy.intro }}</p>
    <p class="effective-date">{{ effectiveDateLabel }}</p>

    <aside v-if="hasPlaceholderDetails" class="review-notice" role="note">
      <strong>Publication detail needs confirmation</strong>
      <p>
        One or more publication details (app URL, support email, or effective
        date) are still temporary placeholders. Confirm and update the values in
        the deployment environment before public launch.
      </p>
    </aside>

    <div class="legal-content">
      <section v-for="section in policy.sections" :key="section.heading">
        <h2>{{ section.heading }}</h2>
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
        <ul v-if="section.bullets?.length">
          <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
        </ul>
      </section>
    </div>

    <slot />
  </article>
</template>
