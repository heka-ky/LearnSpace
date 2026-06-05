<template>
  <div class="comment-list">
    <div class="comment-header">
      <h3>💬 评论 ({{ total }})</h3>
      <div class="comment-sort" v-if="comments.length > 1">
        <button
          class="sort-btn"
          :class="{ active: sortBy === 'newest' }"
          @click="sortBy = 'newest'"
        >最新</button>
        <button
          class="sort-btn"
          :class="{ active: sortBy === 'oldest' }"
          @click="sortBy = 'oldest'"
        >最早</button>
      </div>
    </div>

    <div class="comment-input-wrapper" v-if="userStore.isAuthenticated">
      <el-avatar :size="36" :src="userStore.userInfo?.avatar || undefined">
        {{ userStore.userInfo?.username?.charAt(0).toUpperCase() }}
      </el-avatar>
      <div class="comment-input-box">
        <el-input
          v-model="commentContent"
          type="textarea"
          :rows="2"
          :autosize="{ minRows: 2, maxRows: 6 }"
          placeholder="写下你的评论..."
          @keydown.ctrl.enter="submitComment"
          @keydown.meta.enter="submitComment"
        />
        <div class="comment-actions">
          <span class="comment-tip">Ctrl + Enter 发送</span>
          <el-button type="primary" size="small" @click="submitComment" :loading="submitting" round>
            发表评论
          </el-button>
        </div>
      </div>
    </div>

    <div v-else class="login-tip">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="login-icon">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
      <p>
        <router-link to="/login">登录</router-link> 后发表评论
      </p>
    </div>

    <div class="comments-container" v-loading="loading">
      <div v-if="comments.length === 0 && !loading" class="empty-comments">
        <div class="empty-icon">💬</div>
        <p class="empty-title">暂无评论</p>
        <p class="empty-desc">快来发表第一条评论吧！</p>
      </div>

      <CommentItem
        v-for="comment in sortedComments"
        :key="comment.id"
        :comment="comment"
        :article-id="articleId"
        @reply-success="fetchComments"
        @delete-success="fetchComments"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getComments, createComment } from '@/api/comment'
import type { Comment } from '@/api/comment'
import CommentItem from './CommentItem.vue'

const props = defineProps<{
  articleId: number
}>()

const userStore = useUserStore()
const comments = ref<Comment[]>([])
const loading = ref(false)
const submitting = ref(false)
const commentContent = ref('')
const total = ref(0)
const sortBy = ref<'newest' | 'oldest'>('newest')

const sortedComments = computed(() => {
  const sorted = [...comments.value]
  if (sortBy.value === 'newest') {
    sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } else {
    sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }
  return sorted
})

async function fetchComments() {
  loading.value = true
  try {
    const res = await getComments(props.articleId)
    comments.value = res.data
    total.value = res.data.reduce((acc, comment) => acc + 1 + (comment.replies?.length || 0), 0)
  } catch (error) {
    console.error('Failed to fetch comments:', error)
  } finally {
    loading.value = false
  }
}

async function submitComment() {
  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  submitting.value = true
  try {
    await createComment(props.articleId, {
      content: commentContent.value.trim(),
    })
    commentContent.value = ''
    ElMessage.success('评论成功')
    await fetchComments()
  } catch (error) {
    console.error('Failed to submit comment:', error)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchComments()
})

defineExpose({
  refresh: fetchComments,
})
</script>

<style scoped>
.comment-list {
  background: var(--card-bg);
  border-radius: var(--radius-lg);
  padding: 24px;
  margin-top: 24px;
  border: 1px solid var(--border-light);
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-light);
}

.comment-header h3 {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Sort buttons */
.comment-sort {
  display: flex;
  gap: 4px;
  background: var(--bg-tertiary);
  padding: 3px;
  border-radius: var(--radius-round);
}

.sort-btn {
  padding: 4px 12px;
  border: none;
  background: transparent;
  border-radius: var(--radius-round);
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-family: inherit;
}

.sort-btn:hover {
  color: var(--text-primary);
}

.sort-btn.active {
  background: var(--card-bg);
  color: var(--primary);
  font-weight: 500;
  box-shadow: var(--shadow-sm);
}

/* Comment input with avatar */
.comment-input-wrapper {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.comment-input-wrapper .el-avatar {
  flex-shrink: 0;
  margin-top: 4px;
}

.comment-input-box {
  flex: 1;
}

.comment-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.comment-tip {
  font-size: 12px;
  color: var(--text-muted);
}

/* Login tip */
.login-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  color: var(--text-muted);
  font-size: 14px;
}

.login-icon {
  width: 20px;
  height: 20px;
  opacity: 0.5;
}

.login-tip a {
  color: var(--primary);
  font-weight: 600;
  text-decoration: none;
}

.login-tip a:hover {
  text-decoration: underline;
}

/* Comments container */
.comments-container {
  min-height: 100px;
}

/* Empty state */
.empty-comments {
  text-align: center;
  padding: 48px 20px;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 12px;
  opacity: 0.4;
}

.empty-title {
  font-size: 15px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.empty-desc {
  font-size: 13px;
  color: var(--text-muted);
}
</style>
