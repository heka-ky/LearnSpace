<template>
  <div class="category-nav">
    <h3 class="nav-title">📂 文章分类</h3>
    <div class="nav-list">
      <div
        v-for="category in categories"
        :key="category.id"
        class="nav-group"
        :class="{ expanded: expandedIds.has(category.id), active: activeSlug === category.slug }"
      >
        <div class="group-header" @click="toggleGroup(category)">
          <div class="group-left" @click.stop="goToCategory(category.slug)">
            <span class="group-name">{{ category.name }}</span>
            <span class="group-count" v-if="getTotalCount(category)">{{ getTotalCount(category) }}</span>
          </div>
          <div
            class="group-arrow"
            v-if="category.children?.length"
            @click.stop="toggleExpand(category.id)"
          >
            <el-icon :size="14">
              <ArrowDown v-if="expandedIds.has(category.id)" />
              <ArrowRight v-else />
            </el-icon>
          </div>
        </div>

        <transition name="slide">
          <div class="sub-list" v-if="expandedIds.has(category.id) && category.children?.length">
            <div
              v-for="child in category.children"
              :key="child.id"
              class="sub-item"
              :class="{ active: activeSlug === child.slug }"
              @click="goToCategory(child.slug)"
            >
              <span class="sub-name">{{ child.name }}</span>
              <span class="sub-count" v-if="child.articleCount">{{ child.articleCount }}</span>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowDown, ArrowRight } from '@element-plus/icons-vue'
import { getCategories } from '@/api/category'
import type { Category } from '@/api/category'

const router = useRouter()
const route = useRoute()
const categories = ref<Category[]>([])
const activeSlug = ref<string>('')
const expandedIds = ref<Set<number>>(new Set())

async function fetchCategories() {
  try {
    const res = await getCategories()
    categories.value = res.data
    // 默认展开第一个分类
    if (categories.value.length > 0) {
      expandedIds.value.add(categories.value[0].id)
    }
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

function toggleExpand(id: number) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id)
  } else {
    expandedIds.value.add(id)
  }
}

function toggleGroup(category: Category) {
  goToCategory(category.slug)
  if (category.children?.length) {
    toggleExpand(category.id)
  }
}

function goToCategory(slug: string) {
  activeSlug.value = slug
  router.push(`/category/${slug}`)
}

function getTotalCount(category: Category): number {
  if (!category.children?.length) return category.articleCount || 0
  return category.children.reduce((sum, child) => sum + (child.articleCount || 0), 0)
}

onMounted(() => {
  fetchCategories()
  if (route.params.slug) {
    activeSlug.value = route.params.slug as string
  }
})
</script>

<style scoped>
.category-nav {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 16px;
}

.nav-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-light);
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* Category group */
.nav-group {
  border-radius: var(--radius-base);
  overflow: hidden;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  cursor: pointer;
  border-radius: var(--radius-base);
  transition: background var(--transition-fast);
}

.group-header:hover {
  background: var(--bg-tertiary);
}

.nav-group.active > .group-header {
  background: var(--primary-lighter);
}

.group-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.group-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-group.active > .group-header .group-name {
  color: var(--primary);
  font-weight: 600;
}

.group-count {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--bg-tertiary);
  padding: 1px 6px;
  border-radius: var(--radius-round);
  flex-shrink: 0;
}

.nav-group.active .group-count {
  background: var(--primary);
  color: var(--text-inverse);
}

.group-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.group-arrow:hover {
  background: var(--bg-hover);
  color: var(--text-secondary);
}

.nav-group.expanded .group-arrow {
  color: var(--primary);
}

/* Sub list */
.sub-list {
  padding: 2px 0 4px 12px;
  overflow: hidden;
}

.sub-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.sub-item:hover {
  background: var(--bg-tertiary);
}

.sub-item.active {
  background: var(--primary-lighter);
}

.sub-name {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sub-item.active .sub-name {
  color: var(--primary);
  font-weight: 500;
}

.sub-count {
  font-size: 10px;
  color: var(--text-muted);
  flex-shrink: 0;
}

/* Slide transition */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.25s ease;
  max-height: 500px;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}
</style>
