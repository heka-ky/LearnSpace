<template>
  <div class="home-page">
    <!-- Hero Banner with animated gradient -->
    <section class="hero-banner">
      <div class="hero-particles">
        <span v-for="i in 6" :key="i" class="particle" :class="`p${i}`"></span>
      </div>
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="text-gradient">记录学习</span>，分享知识
        </h1>
        <p class="hero-subtitle">
          在 LearningSpace 建立你的个人学习空间，记录每一个知识点
        </p>
        <div class="hero-actions">
          <el-button type="primary" size="large" round @click="$router.push('/editor')" v-if="userStore.isAuthenticated">
            <el-icon><EditPen /></el-icon>
            开始写作
          </el-button>
          <el-button type="primary" size="large" round @click="$router.push('/register')" v-else>
            加入我们
          </el-button>
          <el-button size="large" round @click="$router.push('/search')">
            <el-icon><Search /></el-icon>
            探索文章
          </el-button>
        </div>
      </div>
      <div class="hero-decoration"></div>
    </section>

    <!-- Three Column Layout -->
    <div class="page-container">
      <!-- Left Sidebar: Categories -->
      <aside class="sidebar-left">
        <CategoryNav />
      </aside>

      <!-- Center: Article Feed -->
      <main class="main-content">
        <div class="content-header">
          <div class="content-tabs">
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'latest' }"
              @click="activeTab = 'latest'"
            >
              最新
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'hot' }"
              @click="activeTab = 'hot'"
            >
              热门
            </button>
          </div>
        </div>

        <ArticleList ref="articleListRef" />
      </main>

      <!-- Right Sidebar -->
      <aside class="sidebar-right">
        <div class="sidebar-card">
          <h3 class="sidebar-title">热门标签</h3>
          <div class="tag-cloud">
            <span
              v-for="tag in hotTags"
              :key="tag.id"
              class="tag-pill"
              @click="goToTag(tag.slug)"
            >
              {{ tag.name }}
            </span>
          </div>
        </div>

        <div class="sidebar-card glass-card">
          <h3 class="sidebar-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="sidebar-icon">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            公告
          </h3>
          <p class="announcement">
            欢迎来到 LearningSpace！这是一个开放的学习平台，欢迎分享你的学习笔记和心得。
          </p>
          <div class="shortcut-hints">
            <div class="shortcut-item">
              <kbd>T</kbd>
              <span>回到顶部</span>
            </div>
            <div class="shortcut-item">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
              <span>发送评论</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ArticleList from '@/components/article/ArticleList.vue'
import CategoryNav from '@/components/common/CategoryNav.vue'
import { getTags } from '@/api/tag'
import { usePageHead } from '@/composables/usePageHead'
import { useUserStore } from '@/stores/user'

usePageHead({
  title: '首页',
  description: 'LearningSpace - 记录学习，分享知识。发现最新的学习笔记和技术文章。',
  keywords: '学习空间,学习笔记,技术文章,知识分享',
})
import type { Tag } from '@/api/tag'

const router = useRouter()
const userStore = useUserStore()
const articleListRef = ref()
const activeTab = ref('latest')
const hotTags = ref<Tag[]>([])

function goToTag(slug: string) {
  router.push(`/tag/${slug}`)
}

async function fetchHotTags() {
  try {
    const res = await getTags()
    hotTags.value = res.data.slice(0, 20)
  } catch (error) {
    console.error('Failed to fetch tags:', error)
  }
}

onMounted(() => {
  fetchHotTags()
})
</script>

<style scoped>
.home-page {
  padding-bottom: 40px;
}

/* Hero Banner */
.hero-banner {
  position: relative;
  background: var(--gradient-hero);
  border-radius: var(--radius-xl);
  padding: 48px 36px;
  margin-bottom: 24px;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-inverse);
  margin-bottom: 12px;
  line-height: 1.3;
}

.hero-subtitle {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.6);
  max-width: 450px;
  margin-bottom: 24px;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  gap: 12px;
}

.hero-actions .el-button--default {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
}

.hero-actions .el-button--default:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

/* Animated particles */
.hero-particles {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.particle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.08;
  animation: particle-float 20s infinite ease-in-out;
}

.p1 {
  width: 300px; height: 300px;
  background: var(--primary);
  top: -80px; right: -60px;
  animation-delay: 0s;
}

.p2 {
  width: 200px; height: 200px;
  background: #7c3aed;
  bottom: -60px; left: 10%;
  animation-delay: -5s;
}

.p3 {
  width: 120px; height: 120px;
  background: #06b6d4;
  top: 30%; right: 20%;
  animation-delay: -10s;
}

.p4 {
  width: 80px; height: 80px;
  background: #f59e0b;
  top: 60%; left: 40%;
  animation-delay: -3s;
  opacity: 0.05;
}

.p5 {
  width: 160px; height: 160px;
  background: var(--primary);
  bottom: 20%; right: 5%;
  animation-delay: -8s;
}

.p6 {
  width: 60px; height: 60px;
  background: #10b981;
  top: 10%; left: 20%;
  animation-delay: -15s;
  opacity: 0.06;
}

@keyframes particle-float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(30px, -20px) scale(1.05); }
  50% { transform: translate(-20px, 15px) scale(0.95); }
  75% { transform: translate(15px, 10px) scale(1.02); }
}

.hero-decoration {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 250px;
  height: 250px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(30, 128, 255, 0.25) 0%, transparent 70%);
}

.hero-decoration::after {
  content: '';
  position: absolute;
  top: 50px;
  left: -60px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(124, 58, 237, 0.2) 0%, transparent 70%);
}

/* Three Column Layout */
.page-container {
  display: flex;
  gap: 20px;
}

.sidebar-left {
  width: 220px;
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  min-width: 0;
}

.sidebar-right {
  width: 260px;
  flex-shrink: 0;
}

/* Content header */
.content-header {
  margin-bottom: 14px;
}

.content-tabs {
  display: inline-flex;
  gap: 4px;
  background: var(--bg-primary);
  border-radius: var(--radius-round);
  padding: 3px;
  border: 1px solid var(--border-light);
}

.tab-btn {
  padding: 7px 18px;
  border: none;
  background: transparent;
  border-radius: var(--radius-round);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-family: inherit;
}

.tab-btn:hover {
  color: var(--primary);
}

.tab-btn.active {
  background: var(--primary);
  color: var(--text-inverse);
  box-shadow: var(--shadow-sm);
}

/* Sidebar cards */
.sidebar-card {
  background: var(--card-bg);
  border-radius: var(--radius-lg);
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid var(--border-light);
  transition: box-shadow var(--transition-spring);
}

.sidebar-card:hover {
  box-shadow: var(--shadow-card-hover);
}

.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
}

.sidebar-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-light);
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  padding: 4px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-round);
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  border: 1px solid transparent;
}

.tag-pill:hover {
  color: var(--primary);
  background: var(--primary-lighter);
  border-color: var(--primary-lighter);
  transform: translateY(-1px);
}

.announcement {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.7;
  margin-bottom: 14px;
}

/* Sidebar icon */
.sidebar-icon {
  width: 16px;
  height: 16px;
  vertical-align: -2px;
  margin-right: 4px;
  opacity: 0.6;
}

/* Keyboard shortcut hints */
.shortcut-hints {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border-light);
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

.shortcut-item kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 5px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-base);
  border-radius: 4px;
  font-size: 11px;
  font-family: inherit;
  color: var(--text-secondary);
  box-shadow: 0 1px 0 var(--border-base);
}

/* Responsive */
@media (max-width: 1024px) {
  .sidebar-right {
    display: none;
  }
}

@media (max-width: 768px) {
  .hero-banner {
    padding: 28px 20px;
  }

  .hero-title {
    font-size: 24px;
  }

  .hero-subtitle {
    font-size: 14px;
  }

  .page-container {
    flex-direction: column;
  }

  .sidebar-left {
    width: 100%;
  }

  .sidebar-right {
    display: none;
  }
}
</style>
