<template>
  <div class="article-detail-page" v-loading="loading">
    <template v-if="article">
      <div class="article-container">
        <article class="article-main">
          <header class="article-header">
            <h1 class="article-title">{{ article.title }}</h1>

            <div class="article-meta">
              <div class="author-info" @click="goToUserSpace">
                <el-avatar :size="40" :src="article.authorAvatar || undefined">
                  {{ article.authorName?.charAt(0).toUpperCase() }}
                </el-avatar>
                <div class="author-detail">
                  <span class="author-name">{{ article.authorName }}</span>
                  <div class="meta-line">
                    <span class="publish-time">发布于 {{ formatTime(article.createdAt) }}</span>
                    <span class="meta-dot">·</span>
                    <span class="stat-item">
                      <el-icon><View /></el-icon>
                      {{ article.viewCount }} 阅读
                    </span>
                    <span class="meta-dot">·</span>
                    <span class="stat-item">
                      <el-icon><ChatDotRound /></el-icon>
                      {{ article.commentCount }} 评论
                    </span>
                    <span class="meta-dot">·</span>
                    <span class="stat-item reading-time">
                      <el-icon><Timer /></el-icon>
                      {{ readingTime }} 分钟阅读
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="article-tags" v-if="article.tags?.length">
              <span
                v-for="tag in article.tags"
                :key="tag.id"
                class="tag-chip"
                @click="goToTag(tag.slug)"
              >
                #{{ tag.name }}
              </span>
            </div>
          </header>

          <div class="article-content markdown-body" v-html="renderedContent"></div>


          <footer class="article-footer">
            <div class="article-actions">
              <button
                class="action-btn"
                :class="{ active: article.isLiked, liking: liking }"
                @click="handleLike"
              >
                <el-icon><Pointer /></el-icon>
                <span>{{ article.isLiked ? '已点赞' : '点赞' }}</span>
                <span class="action-count">{{ article.likeCount }}</span>
              </button>

              <button
                class="action-btn"
                :class="{ active: article.isFavorited }"
                @click="handleFavorite"
              >
                <el-icon><Star /></el-icon>
                <span>{{ article.isFavorited ? '已收藏' : '收藏' }}</span>
              </button>

              <button v-if="isOwner" class="action-btn" @click="goToEdit">
                <el-icon><Edit /></el-icon>
                <span>编辑</span>
              </button>

              <button v-if="isOwner" class="action-btn danger" @click="handleDelete">
                <el-icon><Delete /></el-icon>
                <span>删除</span>
              </button>

              <div class="share-group">
                <button class="action-btn share" @click="handleCopyLink">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                  <span>{{ copied ? '已复制' : '复制链接' }}</span>
                </button>
                <a class="action-btn share" :href="`https://service.weibo.com/share/share.php?url=${encodeURIComponent(currentUrl)}&title=${encodeURIComponent(article.title)}`" target="_blank" rel="noopener">
                  <span>微博</span>
                </a>
              </div>
            </div>
          </footer>
        </article>

        <aside class="article-sidebar">
          <div class="toc-container" v-if="tocItems.length">
            <h3 class="toc-title">📑 目录</h3>
            <nav class="toc-list">
              <a
                v-for="item in tocItems"
                :key="item.id"
                :href="`#${item.id}`"
                class="toc-item"
                :class="[`toc-level-${item.level}`, { active: activeTocId === item.id }]"
                @click.prevent="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </a>
            </nav>
          </div>
        </aside>
      </div>

      <CommentList :article-id="article.id" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, ChatDotRound, Pointer, Star, Edit, Delete, Timer } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getArticleBySlug, likeArticle, favoriteArticle, deleteArticle } from '@/api/article'
import { sanitizeHtml } from '@/utils/sanitize'
import { usePageHead } from '@/composables/usePageHead'
import type { Article } from '@/api/article'
import CommentList from '@/components/comment/CommentList.vue'
import { marked } from 'marked'

// 配置 marked
marked.setOptions({
  breaks: true,  // 支持换行符
  gfm: true,     // 支持 GitHub Flavored Markdown
})

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const article = ref<Article | null>(null)
const loading = ref(false)
const liking = ref(false)
const favoriting = ref(false)
const activeTocId = ref('')
const copied = ref(false)
const currentUrl = ref(window.location.href)

const isOwner = computed(() => userStore.userInfo?.id === article.value?.userId)

// 阅读时间估算（按每分钟 300 字计算）
const readingTime = computed(() => {
  const content = article.value?.contentMd || ''
  const wordCount = content.replace(/\s/g, '').length
  return Math.max(1, Math.ceil(wordCount / 300))
})

// 渲染 Markdown 内容
const renderedContent = computed(() => {
  const content = article.value?.contentMd || article.value?.contentHtml || ''
  if (!content) return ''

  // 使用 marked 渲染 Markdown
  try {
    const html = marked.parse(content, { async: false }) as string
    return sanitizeHtml(html)
  } catch (error) {
    console.error('Markdown render error:', error)
    return content
  }
})

// 动态设置页面 SEO 信息
usePageHead({
  title: computed(() => article.value?.title || '文章详情'),
  description: computed(() => article.value?.summary || undefined),
  ogType: 'article',
})

interface TocItem {
  id: string
  text: string
  level: number
}

const tocItems = ref<TocItem[]>([])

async function fetchArticle() {
  loading.value = true
  try {
    const slug = route.params.slug as string
    const res = await getArticleBySlug(slug)
    article.value = res.data

    nextTick(() => {
      extractToc()
      setupScrollSpy()
      addCopyButtons()
    })
  } catch (error) {
    console.error('Failed to fetch article:', error)
    ElMessage.error('文章不存在或已被删除')
    router.push('/')
  } finally {
    loading.value = false
  }
}

function extractToc() {
  nextTick(() => {
    const content = document.querySelector('.article-content')
    if (!content) return

    const headings = content.querySelectorAll('h1, h2, h3, h4, h5, h6')
    tocItems.value = Array.from(headings).map((heading, index) => {
      const id = `heading-${index}`
      heading.id = id
      return {
        id,
        text: heading.textContent || '',
        level: parseInt(heading.tagName.charAt(1)),
      }
    })
  })
}

function scrollToHeading(id: string) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    activeTocId.value = id
  }
}

function setupScrollSpy() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          activeTocId.value = entry.target.id
        }
      }
    },
    { rootMargin: '-80px 0px -70% 0px' }
  )

  tocItems.value.forEach((item) => {
    const el = document.getElementById(item.id)
    if (el) observer.observe(el)
  })
}

// 为代码块添加复制按钮
function addCopyButtons() {
  const codeBlocks = document.querySelectorAll('.article-content pre')
  codeBlocks.forEach((pre) => {
    // 避免重复添加
    if (pre.querySelector('.code-copy-btn')) return

    const btn = document.createElement('button')
    btn.className = 'code-copy-btn'
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> 复制'
    btn.title = '复制代码'

    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code')
      if (!code) return
      try {
        await navigator.clipboard.writeText(code.textContent || '')
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg> 已复制'
        btn.classList.add('copied')
        setTimeout(() => {
          btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> 复制'
          btn.classList.remove('copied')
        }, 2000)
      } catch {
        // Fallback
        const textarea = document.createElement('textarea')
        textarea.value = code?.textContent || ''
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        btn.textContent = '已复制'
        setTimeout(() => { btn.textContent = '复制' }, 2000)
      }
    })

    // 设置 pre 为 relative 定位
    ;(pre as HTMLElement).style.position = 'relative'
    pre.appendChild(btn)
  })
}

function formatTime(time: string): string {
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function goToUserSpace() {
  router.push(`/@${article.value?.authorName}`)
}

function goToTag(slug: string) {
  router.push(`/tag/${slug}`)
}

function goToEdit() {
  router.push(`/editor/${article.value?.id}`)
}

async function handleLike() {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  liking.value = true
  try {
    await likeArticle(article.value!.id)
    article.value!.isLiked = !article.value!.isLiked
    article.value!.likeCount += article.value!.isLiked ? 1 : -1
  } catch (error) {
    console.error('Failed to like article:', error)
  } finally {
    liking.value = false
  }
}

async function handleFavorite() {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  favoriting.value = true
  try {
    await favoriteArticle(article.value!.id)
    article.value!.isFavorited = !article.value!.isFavorited
  } catch (error) {
    console.error('Failed to favorite article:', error)
  } finally {
    favoriting.value = false
  }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm('确定要删除这篇文章吗？删除后无法恢复。', '提示', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteArticle(article.value!.id)
    ElMessage.success('删除成功')
    router.push('/')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('Failed to delete article:', error)
    }
  }
}

async function handleCopyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    ElMessage.success('链接已复制到剪贴板')
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // Fallback for older browsers
    const input = document.createElement('input')
    input.value = window.location.href
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    copied.value = true
    ElMessage.success('链接已复制到剪贴板')
    setTimeout(() => { copied.value = false }, 2000)
  }
}

onMounted(() => {
  fetchArticle()
})
</script>

<style scoped>
.article-detail-page {
  padding: 20px 0;
  min-height: 60vh;
}

.article-container {
  display: flex;
  gap: 24px;
}

/* Main article */
.article-main {
  flex: 1;
  min-width: 0;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 36px 40px;
}

/* Header */
.article-header {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-light);
}

.article-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.4;
  margin-bottom: 24px;
  letter-spacing: -0.5px;
}

.article-meta {
  margin-bottom: 16px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px;
  margin: -8px;
  border-radius: var(--radius-base);
  transition: background var(--transition-fast);
}

.author-info:hover {
  background: var(--bg-secondary);
}

.author-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.author-name:hover {
  color: var(--primary);
}

.meta-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-muted);
}

.meta-dot {
  color: var(--text-placeholder);
}

.stat-item {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.reading-time {
  color: var(--primary);
  opacity: 0.8;
}

/* Tags */
.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-chip {
  padding: 4px 14px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-round);
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tag-chip:hover {
  color: var(--primary);
  background: var(--primary-lighter);
}

/* Content */
.article-content {
  margin-bottom: 32px;
}

/* Footer actions */
.article-footer {
  padding-top: 24px;
  border-top: 1px solid var(--border-light);
}

.article-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: 1px solid var(--border-base);
  background: var(--bg-primary);
  border-radius: var(--radius-round);
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-family: inherit;
}

.action-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-lighter);
}

.action-btn.active {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-lighter);
  font-weight: 500;
}

.action-btn.danger:hover {
  border-color: var(--color-danger);
  color: var(--color-danger);
  background: rgba(245, 108, 108, 0.1);
}

/* Share buttons */
.share-group {
  display: flex;
  gap: 6px;
  margin-left: auto;
}

.action-btn.share {
  padding: 8px 14px;
  font-size: 13px;
  border-color: var(--border-light);
}

.action-btn.share:hover {
  color: var(--primary);
  border-color: var(--primary);
  background: var(--primary-lighter);
}

.action-icon {
  width: 16px;
  height: 16px;
}

a.action-btn {
  text-decoration: none;
}

.action-count {
  font-weight: 600;
}

/* Code copy button */
:deep(.code-copy-btn) {
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.6);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
  z-index: 1;
  backdrop-filter: blur(4px);
}

:deep(.code-copy-btn:hover) {
  background: rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.9);
  border-color: rgba(255, 255, 255, 0.3);
}

:deep(.code-copy-btn.copied) {
  color: #52c41a;
  border-color: rgba(82, 196, 26, 0.3);
  background: rgba(82, 196, 26, 0.1);
}

/* Sidebar TOC */
.article-sidebar {
  width: var(--toc-width);
  flex-shrink: 0;
}

.toc-container {
  position: sticky;
  top: 80px;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 20px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;
}

.toc-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
}

.toc-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toc-item {
  display: block;
  font-size: 13px;
  color: var(--text-muted);
  text-decoration: none;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
  line-height: 1.4;
  border-left: 2px solid transparent;
}

.toc-item:hover {
  color: var(--primary);
  background: var(--primary-lighter);
}

.toc-item.active {
  color: var(--primary);
  background: var(--primary-lighter);
  border-left-color: var(--primary);
  font-weight: 500;
}

.toc-level-2 {
  padding-left: 22px;
}

.toc-level-3 {
  padding-left: 34px;
}

.toc-level-4 {
  padding-left: 46px;
}

/* Responsive */
@media (max-width: 768px) {
  .article-container {
    flex-direction: column;
  }

  .article-main {
    padding: 24px;
  }

  .article-title {
    font-size: 22px;
  }

  .article-sidebar {
    width: 100%;
  }

  .toc-container {
    position: static;
    max-height: none;
  }
}
</style>
