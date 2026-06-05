<template>
  <div class="user-space-page" v-loading="loading">
    <template v-if="user">
      <div class="user-profile-section">
        <div class="profile-header">
          <div class="profile-cover"></div>

          <div class="profile-main">
            <el-avatar :size="80" :src="user.avatar || undefined">
              {{ user.username?.charAt(0).toUpperCase() }}
            </el-avatar>

            <div class="profile-info">
              <h1 class="username">{{ user.username }}</h1>
              <p class="bio" v-if="user.bio">{{ user.bio }}</p>

              <div class="profile-meta">
                <span v-if="user.school" class="meta-item">
                  <el-icon><School /></el-icon>
                  {{ user.school }}
                </span>
                <span v-if="user.major" class="meta-item">
                  <el-icon><Reading /></el-icon>
                  {{ user.major }}
                </span>
                <span v-if="user.github" class="meta-item">
                  <el-icon><Link /></el-icon>
                  <a :href="user.github" target="_blank">GitHub</a>
                </span>
              </div>

              <div class="profile-stats">
                <div class="stat-item">
                  <span class="stat-value">{{ user.articleCount }}</span>
                  <span class="stat-label">文章</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ user.followerCount }}</span>
                  <span class="stat-label">粉丝</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ user.followingCount }}</span>
                  <span class="stat-label">关注</span>
                </div>
              </div>
            </div>

            <div class="profile-actions" v-if="!isOwner">
              <el-button
                :type="isFollowing ? 'default' : 'primary'"
                @click="handleFollow"
                :loading="following"
              >
                {{ isFollowing ? '已关注' : '关注' }}
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="content-section">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="文章" name="articles">
            <div class="status-filter" v-if="isOwner">
              <el-radio-group v-model="articleStatus" size="small">
                <el-radio-button :label="undefined">全部</el-radio-button>
                <el-radio-button :label="1">已发布</el-radio-button>
                <el-radio-button :label="0">草稿</el-radio-button>
                <el-radio-button :label="2">私密</el-radio-button>
              </el-radio-group>
            </div>
            <ArticleList
              ref="articleListRef"
              :user-id="user.id"
              :status="articleStatus"
              :show-status="isOwner"
            />
          </el-tab-pane>
          <el-tab-pane label="收藏" name="favorites" v-if="isOwner">
            <FavoritesList ref="favoritesListRef" :user-id="user.id" />
          </el-tab-pane>
        </el-tabs>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { School, Reading, Link } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getUserByUsername, followUser } from '@/api/user'
import type { UserProfile } from '@/api/user'
import ArticleList from '@/components/article/ArticleList.vue'
import FavoritesList from '@/components/article/FavoritesList.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const user = ref<UserProfile | null>(null)
const loading = ref(false)
const following = ref(false)
const isFollowing = ref(false)
const activeTab = ref('articles')
const articleListRef = ref()
const favoritesListRef = ref()
const articleStatus = ref<number | undefined>(undefined)

const isOwner = computed(() => userStore.userInfo?.id === user.value?.id)

async function fetchUser() {
  const username = route.params.username as string
  if (!username) return

  loading.value = true
  try {
    const res = await getUserByUsername(username)
    user.value = res.data
  } catch (error) {
    console.error('Failed to fetch user:', error)
    ElMessage.error('用户不存在')
    router.push('/')
  } finally {
    loading.value = false
  }
}

async function handleFollow() {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  following.value = true
  try {
    await followUser(user.value!.id)
    isFollowing.value = !isFollowing.value
    user.value!.followerCount += isFollowing.value ? 1 : -1
  } catch (error) {
    console.error('Failed to follow user:', error)
  } finally {
    following.value = false
  }
}

function handleTabChange(tab: string) {
  if (tab === 'articles') {
    articleListRef.value?.refresh()
  } else if (tab === 'favorites') {
    favoritesListRef.value?.refresh()
  }
}

watch(
  () => route.params.username,
  () => {
    fetchUser()
  },
  { immediate: true }
)
</script>

<style scoped>
.user-space-page {
  padding: 20px 0;
}

.user-profile-section {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  margin-bottom: 24px;
}

.profile-header {
  position: relative;
}

.profile-cover {
  height: 180px;
  background: var(--gradient-hero);
  position: relative;
}

.profile-cover::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 70% 30%, rgba(30, 128, 255, 0.3) 0%, transparent 60%);
}

.profile-main {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  padding: 0 32px 28px;
  margin-top: -40px;
  position: relative;
  z-index: 1;
}

.profile-main .el-avatar {
  border: 4px solid var(--bg-primary);
  box-shadow: var(--shadow-md);
}

.profile-info {
  flex: 1;
  padding-top: 48px;
}

.username {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.bio {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.profile-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-muted);
}

.meta-item a {
  color: var(--primary);
}

.profile-stats {
  display: flex;
  gap: 28px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

.profile-actions {
  flex-shrink: 0;
  padding-top: 48px;
}

.content-section {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: 24px;
}

.status-filter {
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .profile-main {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 0 20px 24px;
  }

  .profile-info {
    padding-top: 12px;
  }

  .profile-meta {
    justify-content: center;
  }

  .profile-stats {
    justify-content: center;
  }

  .profile-actions {
    padding-top: 0;
  }
}
</style>
