<template>
  <div class="search-result-page">
    <div class="page-header">
      <h1>搜索结果</h1>
      <p class="search-info">
        搜索 "<span class="keyword">{{ keyword }}</span>" 的结果
      </p>
    </div>

    <div class="page-container">
      <div class="main-content">
        <ArticleList ref="articleListRef" :keyword="keyword" />
      </div>

      <aside class="sidebar">
        <CategoryNav />
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import ArticleList from '@/components/article/ArticleList.vue'
import CategoryNav from '@/components/common/CategoryNav.vue'

const route = useRoute()
const articleListRef = ref()

const keyword = computed(() => (route.query.q as string) || '')

watch(keyword, () => {
  articleListRef.value?.refresh()
})
</script>

<style scoped>
.search-result-page {
  padding: 20px 0;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.search-info {
  font-size: 14px;
  color: var(--text-muted);
}

.keyword {
  color: var(--primary);
  font-weight: 500;
}

.page-container {
  display: flex;
  gap: 24px;
}

.main-content {
  flex: 1;
  min-width: 0;
}

.sidebar {
  width: 300px;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .page-container {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
  }
}
</style>
