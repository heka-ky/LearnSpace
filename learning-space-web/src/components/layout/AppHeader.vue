<template>
  <!-- Skip to content link for keyboard/screen reader users -->
  <a href="#main-content" class="skip-to-content">跳转到主要内容</a>
  <header class="app-header" :class="{ 'header-scrolled': isScrolled }" role="banner">
    <div class="header-content">
      <div class="logo">
        <router-link to="/">
          <div class="logo-icon">
            <el-icon :size="22"><Reading /></el-icon>
          </div>
          <span class="logo-text">Learning<span class="logo-highlight">Space</span></span>
        </router-link>
      </div>

      <nav class="nav-menu" role="navigation" aria-label="主导航">
        <router-link to="/" class="nav-item" exact-active-class="active">
          <el-icon><HomeFilled /></el-icon>
          <span>首页</span>
        </router-link>
        <router-link to="/category/computer-science" class="nav-item" active-class="active">
          <el-icon><Grid /></el-icon>
          <span>分类</span>
        </router-link>
        <router-link to="/search" class="nav-item" active-class="active">
          <el-icon><Search /></el-icon>
          <span>发现</span>
        </router-link>
        <router-link
          v-if="userStore.isAuthenticated"
          :to="`/@${userStore.userInfo?.username}`"
          class="nav-item"
          active-class="active"
        >
          <el-icon><Notebook /></el-icon>
          <span>我的空间</span>
        </router-link>
      </nav>

      <div class="header-right">
        <div class="search-box" :class="{ 'search-focused': searchFocused }">
          <el-input
            v-model="searchQuery"
            placeholder="搜索文章..."
            :prefix-icon="Search"
            @keyup.enter="handleSearch"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
            clearable
            size="default"
          />
        </div>

        <!-- Theme Toggle -->
        <button
          class="theme-toggle-btn"
          @click="toggleTheme"
          :title="`当前: ${themeLabel}`"
          aria-label="切换主题"
        >
          <transition name="theme-icon" mode="out-in">
            <svg v-if="resolvedTheme === 'dark'" key="moon" class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
            <svg v-else key="sun" class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          </transition>
        </button>

        <template v-if="userStore.isAuthenticated">
          <el-button type="primary" class="write-btn" @click="$router.push('/editor')" round>
            <el-icon><EditPen /></el-icon>
            <span>写文章</span>
          </el-button>

          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-avatar">
              <el-avatar :size="34" :src="userStore.userInfo?.avatar || undefined">
                {{ userStore.userInfo?.username?.charAt(0).toUpperCase() }}
              </el-avatar>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <div class="dropdown-user-info">
                  <el-avatar :size="40" :src="userStore.userInfo?.avatar || undefined">
                    {{ userStore.userInfo?.username?.charAt(0).toUpperCase() }}
                  </el-avatar>
                  <div class="dropdown-user-detail">
                    <span class="dropdown-username">{{ userStore.userInfo?.username }}</span>
                    <span class="dropdown-email">{{ userStore.userInfo?.email }}</span>
                  </div>
                </div>
                <el-dropdown-item divided command="space">
                  <el-icon><Notebook /></el-icon>
                  我的学习空间
                </el-dropdown-item>
                <el-dropdown-item command="editor">
                  <el-icon><EditPen /></el-icon>
                  写文章
                </el-dropdown-item>
                <el-dropdown-item divided command="settings">
                  <el-icon><Setting /></el-icon>
                  个人设置
                </el-dropdown-item>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>

        <template v-else>
          <el-button @click="$router.push('/login')" class="login-btn" round>登录</el-button>
          <el-button type="primary" @click="$router.push('/register')" class="register-btn" round>注册</el-button>
        </template>

        <!-- 移动端汉堡按钮 -->
        <button class="hamburger-btn" @click="mobileMenuOpen = !mobileMenuOpen" aria-label="菜单">
          <el-icon :size="22"><Expand /></el-icon>
        </button>
      </div>
    </div>

    <!-- 移动端侧边菜单 -->
    <Teleport to="body">
      <div v-if="mobileMenuOpen" class="mobile-overlay" @click="mobileMenuOpen = false" />
      <transition name="slide">
        <div v-if="mobileMenuOpen" class="mobile-menu">
          <div class="mobile-menu-header" v-if="userStore.isAuthenticated">
            <div class="mobile-user-info">
              <el-avatar :size="40" :src="userStore.userInfo?.avatar || undefined">
                {{ userStore.userInfo?.username?.charAt(0).toUpperCase() }}
              </el-avatar>
              <div class="mobile-user-detail">
                <span class="mobile-username">{{ userStore.userInfo?.username }}</span>
                <span class="mobile-email">{{ userStore.userInfo?.email }}</span>
              </div>
            </div>
            <button class="mobile-menu-close" @click="mobileMenuOpen = false" aria-label="关闭菜单">
              <el-icon :size="20"><Close /></el-icon>
            </button>
          </div>
          <div class="mobile-menu-header" v-else>
            <span class="mobile-menu-title">菜单</span>
            <button class="mobile-menu-close" @click="mobileMenuOpen = false" aria-label="关闭菜单">
              <el-icon :size="20"><Close /></el-icon>
            </button>
          </div>

          <div class="mobile-menu-body">
            <router-link to="/" class="mobile-nav-item" @click="mobileMenuOpen = false">
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </router-link>
            <router-link to="/category/computer-science" class="mobile-nav-item" @click="mobileMenuOpen = false">
              <el-icon><Grid /></el-icon>
              <span>分类</span>
            </router-link>
            <router-link to="/search" class="mobile-nav-item" @click="mobileMenuOpen = false">
              <el-icon><Search /></el-icon>
              <span>发现</span>
            </router-link>

            <div class="mobile-menu-divider" />

            <!-- Mobile theme toggle -->
            <div class="mobile-theme-toggle" @click="toggleTheme">
              <svg v-if="resolvedTheme === 'dark'" class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
              <svg v-else class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
              <span>{{ resolvedTheme === 'dark' ? '浅色模式' : '深色模式' }}</span>
            </div>

            <div class="mobile-menu-divider" />

            <template v-if="userStore.isAuthenticated">
              <router-link :to="`/@${userStore.userInfo?.username}`" class="mobile-nav-item" @click="mobileMenuOpen = false">
                <el-icon><Notebook /></el-icon>
                <span>我的学习空间</span>
              </router-link>
              <router-link to="/editor" class="mobile-nav-item" @click="mobileMenuOpen = false">
                <el-icon><EditPen /></el-icon>
                <span>写文章</span>
              </router-link>

              <div class="mobile-menu-divider" />

              <router-link to="/settings" class="mobile-nav-item" @click="mobileMenuOpen = false">
                <el-icon><Setting /></el-icon>
                <span>个人设置</span>
              </router-link>
              <button class="mobile-nav-item danger" @click="handleLogout">
                <el-icon><SwitchButton /></el-icon>
                <span>退出登录</span>
              </button>
            </template>
            <template v-else>
              <router-link to="/login" class="mobile-nav-item" @click="mobileMenuOpen = false">
                <el-icon><User /></el-icon>
                <span>登录</span>
              </router-link>
              <router-link to="/register" class="mobile-nav-item" @click="mobileMenuOpen = false">
                <el-icon><Plus /></el-icon>
                <span>注册</span>
              </router-link>
            </template>
          </div>
        </div>
      </transition>
    </Teleport>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Reading, EditPen, User, Setting, SwitchButton, HomeFilled, Grid, Expand, Close, Notebook, Plus } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useTheme } from '@/composables/useTheme'

const router = useRouter()
const userStore = useUserStore()
const { themeMode, resolvedTheme, toggleTheme } = useTheme()
const searchQuery = ref('')
const searchFocused = ref(false)
const isScrolled = ref(false)
const mobileMenuOpen = ref(false)

const themeLabel = computed(() => {
  const labels: Record<string, string> = { light: '浅色', dark: '深色', system: '跟随系统' }
  return labels[themeMode.value]
})

function handleScroll() {
  isScrolled.value = window.scrollY > 10
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ path: '/search', query: { q: searchQuery.value.trim() } })
  }
}

function handleCommand(command: string) {
  switch (command) {
    case 'space':
      router.push(`/@${userStore.userInfo?.username}`)
      break
    case 'editor':
      router.push('/editor')
      break
    case 'settings':
      router.push('/settings')
      break
    case 'logout':
      handleLogout()
      break
  }
}

function handleLogout() {
  mobileMenuOpen.value = false
  userStore.logout()
  router.push('/')
}
</script>

<style scoped>
/* Skip to content link */
.skip-to-content {
  position: absolute;
  top: -100px;
  left: 16px;
  padding: 8px 16px;
  background: var(--primary);
  color: white;
  border-radius: var(--radius-base);
  font-size: 14px;
  z-index: 9999;
  transition: top 0.2s;
}

.skip-to-content:focus {
  top: 8px;
}

.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--header-height);
  background: var(--header-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid transparent;
  z-index: var(--z-header);
  transition: all var(--transition-base);
}

.header-scrolled {
  border-bottom-color: var(--border-light);
  box-shadow: var(--shadow-sm);
}

.header-content {
  max-width: var(--content-max-width);
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 24px;
}

/* Logo */
.logo a {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-primary);
  font-weight: 700;
  text-decoration: none;
}

.logo-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-base);
  background: var(--gradient-brand);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: transform var(--transition-spring);
}

.logo-icon:hover {
  transform: scale(1.08);
}

.logo-text {
  font-size: 19px;
  letter-spacing: -0.5px;
}

.logo-highlight {
  background: var(--gradient-brand);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Navigation */
.nav-menu {
  display: flex;
  align-items: center;
  margin-left: 40px;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  padding: 6px 14px;
  border-radius: var(--radius-round);
  transition: all var(--transition-fast);
  text-decoration: none;
}

.nav-item:hover {
  color: var(--primary);
  background: var(--primary-lighter);
}

.nav-item.active {
  color: var(--primary);
  background: var(--primary-lighter);
  font-weight: 600;
}

.nav-item .el-icon {
  font-size: 15px;
}

/* Right section */
.header-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Search */
.search-box {
  width: 200px;
  transition: width var(--transition-base);
}

.search-focused {
  width: 280px;
}

.search-box :deep(.el-input__wrapper) {
  border-radius: var(--radius-round);
  background: var(--bg-tertiary);
  box-shadow: none;
  padding-left: 4px;
  transition: all var(--transition-base);
}

.search-box :deep(.el-input__wrapper:focus-within) {
  background: var(--bg-primary);
  box-shadow: 0 0 0 2px var(--primary-lighter);
}

/* Theme Toggle Button */
.theme-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: var(--radius-base);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  position: relative;
  overflow: hidden;
}

.theme-toggle-btn:hover {
  background: var(--bg-tertiary);
  color: var(--primary);
}

.theme-icon {
  width: 18px;
  height: 18px;
}

/* Theme icon transition */
.theme-icon-enter-active,
.theme-icon-leave-active {
  transition: all 0.25s ease;
}

.theme-icon-enter-from {
  opacity: 0;
  transform: rotate(-90deg) scale(0.6);
}

.theme-icon-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(0.6);
}

/* Mobile theme toggle */
.mobile-theme-toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius-base);
  color: var(--text-primary);
  font-size: 15px;
  cursor: pointer;
  transition: background var(--transition-fast);
  width: 100%;
  border: none;
  background: transparent;
  font-family: inherit;
}

.mobile-theme-toggle:hover {
  background: var(--bg-tertiary);
}

.mobile-theme-toggle .theme-icon {
  width: 16px;
  height: 16px;
}

/* Buttons */
.write-btn {
  font-weight: 500;
}

.login-btn {
  font-weight: 500;
  border-color: var(--border-base);
  color: var(--text-secondary);
}

.login-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.register-btn {
  font-weight: 500;
  background: var(--gradient-brand);
  border: none;
}

.register-btn:hover {
  opacity: 0.9;
}

/* User avatar */
.user-avatar {
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px;
  border-radius: 50%;
  transition: all var(--transition-fast);
}

.user-avatar:hover {
  background: var(--bg-tertiary);
}

/* Dropdown user info */
.dropdown-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-light);
}

.dropdown-user-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-username {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.dropdown-email {
  font-size: 12px;
  color: var(--text-muted);
}

/* Hamburger button - hidden on desktop */
.hamburger-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: var(--radius-base);
  color: var(--text-primary);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.hamburger-btn:hover {
  background: var(--bg-tertiary);
}

/* Mobile overlay */
.mobile-overlay {
  position: fixed;
  inset: 0;
  background: var(--bg-mask);
  z-index: 2000;
}

/* Mobile menu panel */
.mobile-menu {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 280px;
  background: var(--bg-primary);
  z-index: 2001;
  box-shadow: var(--shadow-xl);
  display: flex;
  flex-direction: column;
}

.mobile-menu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-light);
}

.mobile-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mobile-user-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mobile-username {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.mobile-email {
  font-size: 12px;
  color: var(--text-muted);
}

.mobile-menu-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.mobile-menu-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: var(--radius-base);
  color: var(--text-secondary);
  cursor: pointer;
}

.mobile-menu-close:hover {
  background: var(--bg-tertiary);
}

.mobile-menu-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.mobile-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius-base);
  color: var(--text-primary);
  font-size: 15px;
  text-decoration: none;
  transition: background var(--transition-fast);
  width: 100%;
  border: none;
  background: transparent;
  cursor: pointer;
  font-family: inherit;
}

.mobile-nav-item:hover {
  background: var(--bg-tertiary);
}

.mobile-nav-item.danger {
  color: var(--color-danger);
}

.mobile-menu-divider {
  height: 1px;
  background: var(--border-light);
  margin: 8px 16px;
}

/* Slide transition */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

/* Responsive */
@media (max-width: 768px) {
  .nav-menu {
    display: none;
  }

  .search-box {
    width: 140px;
  }

  .search-focused {
    width: 180px;
  }

  .write-btn span {
    display: none;
  }

  .login-btn,
  .register-btn {
    display: none;
  }

  .hamburger-btn {
    display: flex;
  }
}
</style>
