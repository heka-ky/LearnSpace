<template>
  <div class="article-list">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>

    <template v-else>
      <div v-if="articles.length === 0" class="empty-container">
        <el-empty description="暂无文章" />
      </div>

      <template v-else>
        <ArticleCard
          v-for="article in articles"
          :key="article.id"
          :article="article"
          :show-status="showStatus"
        />

        <Pagination
          :total="total"
          :page="page"
          :size="size"
          @update:page="page = $event"
          @update:size="size = $event"
          @change="fetchArticles"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import ArticleCard from './ArticleCard.vue'
import Pagination from '@/components/common/Pagination.vue'
import { getArticles } from '@/api/article'
import type { Article } from '@/api/article'

const props = defineProps<{
  categoryId?: number
  tagSlug?: string
  userId?: number
  keyword?: string
  status?: number
  showStatus?: boolean
}>()

const articles = ref<Article[]>([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const size = ref(10)

async function fetchArticles() {
  loading.value = true
  try {
    const res = await getArticles({
      page: page.value,
      size: size.value,
      categoryId: props.categoryId,
      tagSlug: props.tagSlug,
      userId: props.userId,
      keyword: props.keyword,
      status: props.status,
    })
    articles.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    console.error('Failed to fetch articles:', error)
  } finally {
    loading.value = false
  }
}

watch(() => [props.categoryId, props.tagSlug, props.userId, props.keyword, props.status], () => {
  page.value = 1
  fetchArticles()
}, { immediate: true })

onMounted(() => {
  // fetchArticles will be called by the watch with immediate: true
})

defineExpose({
  refresh: fetchArticles,
})
</script>

<style scoped>
.article-list {
  min-height: 400px;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.loading-container {
  padding: 20px;
}

.empty-container {
  padding: 60px 0;
}
</style>
