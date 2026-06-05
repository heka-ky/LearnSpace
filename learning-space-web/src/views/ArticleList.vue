<template>
  <div class="article-list-page">
    <div class="page-header">
      <h1>{{ pageTitle }}</h1>
      <p v-if="pageDescription" class="page-description">{{ pageDescription }}</p>
    </div>

    <div class="page-container">
      <div class="main-content">
        <ArticleList
          ref="articleListRef"
          :category-id="categoryId"
          :tag-slug="tagSlug"
        />
      </div>

      <aside class="sidebar">
        <CategoryNav />
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import ArticleList from '@/components/article/ArticleList.vue'
import CategoryNav from '@/components/common/CategoryNav.vue'
import { getCategoryBySlug } from '@/api/category'
import { getTagBySlug } from '@/api/tag'

const route = useRoute()
const articleListRef = ref()
const categoryId = ref<number | undefined>()
const tagSlug = ref<string | undefined>()
const categoryName = ref('')
const tagName = ref('')

const pageTitle = computed(() => {
  if (route.name === 'CategoryArticles') {
    return categoryName.value || '分类文章'
  }
  if (route.name === 'TagArticles') {
    return tagName.value ? `#${tagName.value}` : '标签文章'
  }
  return '文章列表'
})

const pageDescription = computed(() => {
  if (route.name === 'CategoryArticles') {
    return `查看 ${categoryName.value} 分类下的所有文章`
  }
  if (route.name === 'TagArticles') {
    return `查看标签为 ${tagName.value} 的所有文章`
  }
  return ''
})

async function fetchCategoryInfo(slug: string) {
  // 设置为加载中状态
  categoryId.value = -2
  categoryName.value = '加载中...'

  try {
    const res = await getCategoryBySlug(slug)
    categoryName.value = res.data.name
    categoryId.value = res.data.id
  } catch (error) {
    console.error('Failed to fetch category:', error)
    // 设置一个无效的ID，确保不显示文章
    categoryId.value = -1
    categoryName.value = '未知分类'
  }
}

async function fetchTagInfo(slug: string) {
  try {
    const res = await getTagBySlug(slug)
    tagName.value = res.data.name
    tagSlug.value = slug
  } catch (error) {
    console.error('Failed to fetch tag:', error)
  }
}

function resetFilters() {
  categoryId.value = undefined
  tagSlug.value = undefined
  categoryName.value = ''
  tagName.value = ''
}

watch(
  () => route.params.slug,
  async (slug) => {
    if (slug) {
      if (route.name === 'CategoryArticles') {
        await fetchCategoryInfo(slug as string)
      } else if (route.name === 'TagArticles') {
        await fetchTagInfo(slug as string)
      }
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.article-list-page {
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

.page-description {
  font-size: 14px;
  color: var(--text-secondary);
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
