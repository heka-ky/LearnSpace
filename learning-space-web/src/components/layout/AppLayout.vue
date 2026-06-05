<template>
  <div class="app-layout">
    <AppHeader />
    <ReadingProgress />
    <main class="main-content" id="main-content">
      <router-view />
    </main>
    <AppFooter />
    <BackToTop />
  </div>
</template>

<script setup lang="ts">
import AppHeader from './AppHeader.vue'
import AppFooter from './AppFooter.vue'
import BackToTop from '@/components/common/BackToTop.vue'
import ReadingProgress from '@/components/common/ReadingProgress.vue'
</script>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  padding-top: 60px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  padding-left: 20px;
  padding-right: 20px;
}
</style>
