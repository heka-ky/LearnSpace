<template>
  <div class="favorites-list">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>

    <template v-else>
      <div v-if="favorites.length === 0" class="empty-container">
        <div class="empty-icon">⭐</div>
        <p class="empty-title">暂无收藏</p>
        <p class="empty-desc">浏览文章时点击「收藏」按钮，收藏的文章会出现在这里</p>
      </div>

      <template v-else>
        <ArticleCard
          v-for="article in favorites"
          :key="article.id"
          :article="article"
          :show-status="false"
        />

        <Pagination
          :total="total"
          :page="page"
          :size="size"
          @update:page="page = $event"
          @update:size="size = $event"
          @change="fetchFavorites"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ArticleCard from './ArticleCard.vue'
import Pagination from '@/components/common/Pagination.vue'
import { getUserFavorites } from '@/api/user'

const props = defineProps<{
  userId: number
}>()

const favorites = ref<any[]>([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const size = ref(10)

async function fetchFavorites() {
  loading.value = true
  try {
    const res = await getUserFavorites(props.userId, {
      page: page.value,
      size: size.value,
    })
    favorites.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    console.error('Failed to fetch favorites:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchFavorites()
})

defineExpose({
  refresh: fetchFavorites,
})
</script>

<style scoped>
.favorites-list {
  min-height: 400px;
}

.loading-container {
  padding: 20px;
}

.empty-container {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.4;
}

.empty-title {
  font-size: 16px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 13px;
  color: var(--text-muted);
}
</style>
