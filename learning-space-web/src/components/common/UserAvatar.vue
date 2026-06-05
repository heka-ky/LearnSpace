<template>
  <div class="user-avatar-wrapper" @click="goToUserSpace">
    <el-avatar :size="size" :src="avatar || undefined">
      {{ username?.charAt(0).toUpperCase() }}
    </el-avatar>
    <span v-if="showName" class="username">{{ username }}</span>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const props = withDefaults(defineProps<{
  userId: number
  username: string
  avatar?: string | null
  size?: number
  showName?: boolean
}>(), {
  size: 40,
  showName: true,
})

const router = useRouter()

function goToUserSpace() {
  router.push(`/@${props.username}`)
}
</script>

<style scoped>
.user-avatar-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.username {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.username:hover {
  color: #409eff;
}
</style>
