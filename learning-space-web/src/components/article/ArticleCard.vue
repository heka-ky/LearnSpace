<template>
  <article
    class="article-card"
    :class="{ 'is-pinned': article.isPinned }"
    @click="goToArticle"
    @keydown.enter="goToArticle"
    role="link"
    tabindex="0"
    :aria-label="`文章: ${article.title}`"
  >
    <div class="card-body">
      <!-- Top: author + time + category -->
      <div class="card-meta">
        <span class="author-name" @click.stop="goToUserSpace">{{ article.authorName }}</span>
        <span class="meta-dot">·</span>
        <span class="time">{{ formatTime(article.createdAt) }}</span>
        <span v-for="cat in article.categories?.slice(0, 1)" :key="cat.id" class="cat-tag">
          {{ cat.name }}
        </span>
      </div>

      <!-- Title + optional cover -->
      <div class="card-main">
        <div class="card-text">
          <h3 class="article-title">
            <span v-if="article.isPinned" class="pin-icon">📌</span>
            <span v-if="showStatus && article.status === 0" class="status-badge draft">草稿</span>
            <span v-if="showStatus && article.status === 2" class="status-badge private">私密</span>
            {{ article.title }}
          </h3>
          <p class="article-summary" v-if="article.summary">
            {{ article.summary }}
          </p>
        </div>
        <div class="card-cover" v-if="article.cover">
          <img :src="article.cover" :alt="article.title" loading="lazy" />
        </div>
      </div>

      <!-- Bottom: stats + tags -->
      <div class="card-footer">
        <div class="stats">
          <span class="stat" :class="{ liked: article.isLiked }">
            <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
            {{ article.likeCount || '' }}
          </span>
          <span class="stat">
            <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            {{ article.commentCount || '' }}
          </span>
          <span class="stat">
            <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            {{ formatCount(article.viewCount) }}
          </span>
        </div>
        <div class="tags" v-if="article.tags?.length">
          <span v-for="tag in article.tags.slice(0, 2)" :key="tag.id" class="tag-label">
            #{{ tag.name }}
          </span>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Article } from '@/api/article'

const props = defineProps<{
  article: Article
  showStatus?: boolean
}>()

const router = useRouter()

function goToArticle() {
  router.push(`/article/${props.article.slug}`)
}

function goToUserSpace() {
  router.push(`/@${props.article.authorName}`)
}

function formatTime(time: string): string {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (hours < 24) return `${hours} 小时前`
  if (days < 30) return `${days} 天前`
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatCount(count: number): string {
  if (count >= 10000) return (count / 10000).toFixed(1) + 'w'
  if (count >= 1000) return (count / 1000).toFixed(1) + 'k'
  return String(count || '')
}
</script>

<style scoped>
.article-card {
  background: var(--card-bg);
  border-radius: var(--radius-lg);
  margin-bottom: 8px;
  cursor: pointer;
  transition: all var(--transition-spring);
  border: 1px solid var(--border-light);
  overflow: hidden;
}

.article-card:hover {
  background: var(--bg-hover);
  box-shadow: var(--shadow-card-hover);
  transform: translateY(-1px);
  border-color: transparent;
}

.article-card.is-pinned {
  background: linear-gradient(to right, var(--primary-lighter), var(--card-bg));
  border-color: var(--primary-lighter);
}

[data-theme="dark"] .article-card.is-pinned {
  background: linear-gradient(to right, rgba(30, 128, 255, 0.12), var(--card-bg));
}

.card-body {
  padding: 16px 18px;
}

/* Meta line */
.card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  font-size: 12px;
}

.author-name {
  color: var(--text-secondary);
  font-weight: 500;
  transition: color var(--transition-fast);
}

.author-name:hover {
  color: var(--primary);
}

.meta-dot {
  color: var(--text-placeholder);
}

.time {
  color: var(--text-muted);
}

.cat-tag {
  color: var(--primary);
  background: var(--primary-lighter);
  padding: 1px 8px;
  border-radius: var(--radius-round);
  font-size: 11px;
  font-weight: 500;
}

/* Main content */
.card-main {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.card-text {
  flex: 1;
  min-width: 0;
}

.card-cover {
  width: 108px;
  height: 72px;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition: transform var(--transition-spring);
}

.article-card:hover .card-cover {
  transform: scale(1.03);
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Title */
.article-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 4px;
  transition: color var(--transition-fast);
}

.article-card:hover .article-title {
  color: var(--primary);
}

.pin-icon {
  font-size: 13px;
  margin-right: 2px;
}

.status-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 500;
  padding: 1px 6px;
  border-radius: var(--radius-sm);
  margin-right: 4px;
  vertical-align: middle;
}

.status-badge.draft {
  color: var(--color-warning);
  background: rgba(250, 173, 20, 0.12);
}

.status-badge.private {
  color: var(--text-muted);
  background: var(--bg-tertiary);
}

.article-summary {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Footer */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.stats {
  display: flex;
  gap: 14px;
}

.stat {
  font-size: 12px;
  color: var(--text-muted);
  transition: color var(--transition-fast);
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.stat:hover {
  color: var(--primary);
}

.stat.liked {
  color: var(--primary);
}

.stat-icon {
  width: 14px;
  height: 14px;
}

.tags {
  display: flex;
  gap: 6px;
}

.tag-label {
  font-size: 11px;
  color: var(--text-muted);
  transition: color var(--transition-fast);
}

.tag-label:hover {
  color: var(--primary);
}
</style>
