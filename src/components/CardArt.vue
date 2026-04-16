<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  src: string
  alt: string
}>()

const failed = ref(false)

function onError() {
  failed.value = true
}
</script>

<template>
  <img
    v-if="!failed"
    class="card-art"
    :src="src"
    :alt="alt"
    loading="lazy"
    decoding="async"
    @error="onError"
  />
  <div v-else class="card-art card-art--fallback" role="img" :aria-label="alt">{{ alt.slice(0, 2) }}</div>
</template>
