<template>
  <ErrorBoundary>
    <main id="main-content" role="main">
      <router-view />
    </main>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import ErrorBoundary from '@/components/common/ErrorBoundary.vue'
</script>

<style>
#app {
  width: 100%;
  min-height: 100vh;
}
</style>
