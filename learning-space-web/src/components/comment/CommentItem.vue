<template>
  <div class="comment-item">
    <div class="comment-main">
      <div class="comment-avatar">
        <el-avatar :size="36" :src="comment.avatar || undefined">
          {{ comment.username?.charAt(0).toUpperCase() }}
        </el-avatar>
      </div>

      <div class="comment-content">
        <div class="comment-header">
          <div class="comment-header-left">
            <span class="username" @click="goToUserSpace">{{ comment.username }}</span>
            <span v-if="comment.replyToUsername" class="reply-to">
              回复 <span class="reply-username" @click="goToReplyUserSpace">@{{ comment.replyToUsername }}</span>
            </span>
          </div>
          <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
        </div>

        <div class="comment-text">{{ comment.content }}</div>

        <div class="comment-footer">
          <button class="footer-btn" @click="showReplyInput = !showReplyInput">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="footer-icon">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            回复
          </button>
          <button
            v-if="isOwner"
            class="footer-btn danger"
            @click="handleDelete"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="footer-icon">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            删除
          </button>
        </div>

        <!-- Reply Input -->
        <transition name="slide-down">
          <div v-if="showReplyInput" class="reply-input">
            <el-input
              ref="replyInputRef"
              v-model="replyContent"
              type="textarea"
              :rows="2"
              :autosize="{ minRows: 2, maxRows: 4 }"
              :placeholder="`回复 @${comment.username}...`"
              @keydown.ctrl.enter="submitReply"
              @keydown.meta.enter="submitReply"
            />
            <div class="reply-actions">
              <span class="reply-tip">Ctrl + Enter 发送</span>
              <div class="reply-btns">
                <el-button size="small" @click="showReplyInput = false">取消</el-button>
                <el-button type="primary" size="small" @click="submitReply" :loading="submitting" round>
                  回复
                </el-button>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Nested Replies -->
    <div v-if="comment.replies?.length" class="comment-replies">
      <CommentItem
        v-for="reply in comment.replies"
        :key="reply.id"
        :comment="reply"
        :article-id="articleId"
        @reply-success="$emit('reply-success')"
        @delete-success="$emit('delete-success')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { createComment, deleteComment } from '@/api/comment'
import type { Comment } from '@/api/comment'

const props = defineProps<{
  comment: Comment
  articleId: number
}>()

const emit = defineEmits<{
  (e: 'reply-success'): void
  (e: 'delete-success'): void
}>()

const router = useRouter()
const userStore = useUserStore()
const showReplyInput = ref(false)
const replyContent = ref('')
const submitting = ref(false)
const replyInputRef = ref()

const isOwner = computed(() => userStore.userInfo?.id === props.comment.userId)

function formatTime(time: string): string {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 30) return `${days}天前`

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function goToUserSpace() {
  router.push(`/@${props.comment.username}`)
}

function goToReplyUserSpace() {
  router.push(`/@${props.comment.replyToUsername}`)
}

async function submitReply() {
  if (!replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  submitting.value = true
  try {
    await createComment(props.articleId, {
      content: replyContent.value.trim(),
      parentId: props.comment.parentId || props.comment.id,
      replyToUid: props.comment.userId,
    })
    replyContent.value = ''
    showReplyInput.value = false
    ElMessage.success('回复成功')
    emit('reply-success')
  } catch (error) {
    console.error('Failed to submit reply:', error)
  } finally {
    submitting.value = false
  }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await deleteComment(props.comment.id)
    ElMessage.success('删除成功')
    emit('delete-success')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('Failed to delete comment:', error)
    }
  }
}
</script>

<style scoped>
.comment-item {
  padding: 16px 0;
  border-bottom: 1px solid var(--border-light);
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-main {
  display: flex;
  gap: 12px;
}

.comment-avatar .el-avatar {
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 6px;
}

.comment-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.username {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
  transition: color var(--transition-fast);
}

.username:hover {
  color: var(--primary);
}

.reply-to {
  font-size: 13px;
  color: var(--text-muted);
}

.reply-username {
  color: var(--primary);
  cursor: pointer;
  font-weight: 500;
}

.reply-username:hover {
  text-decoration: underline;
}

.comment-time {
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.comment-text {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.7;
  margin-bottom: 8px;
  word-break: break-word;
}

/* Footer buttons */
.comment-footer {
  display: flex;
  gap: 4px;
}

.footer-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-family: inherit;
}

.footer-btn:hover {
  color: var(--primary);
  background: var(--primary-lighter);
}

.footer-btn.danger:hover {
  color: var(--color-danger);
  background: rgba(245, 108, 108, 0.08);
}

.footer-icon {
  width: 14px;
  height: 14px;
}

/* Reply input */
.reply-input {
  margin-top: 12px;
  padding: 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-base);
}

.reply-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.reply-tip {
  font-size: 11px;
  color: var(--text-muted);
}

.reply-btns {
  display: flex;
  gap: 8px;
}

/* Nested replies */
.comment-replies {
  margin-left: 48px;
  padding-left: 14px;
  border-left: 2px solid var(--border-light);
}

/* Slide down transition */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  max-height: 0;
  margin-top: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.slide-down-enter-to,
.slide-down-leave-from {
  max-height: 200px;
}
</style>
