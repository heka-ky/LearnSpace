import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, register, refreshToken, getUserInfo } from '@/api/auth'
import type { LoginRequest, RegisterRequest } from '@/api/auth'

export interface UserInfo {
  id: number
  username: string
  email: string
  avatar: string | null
  bio: string | null
  role: string
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const refreshTokenValue = ref<string>(localStorage.getItem('refreshToken') || '')
  const userInfo = ref<UserInfo | null>(null)

  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value?.role === 'ADMIN')

  async function loginAction(loginData: LoginRequest) {
    const res = await login(loginData)
    token.value = res.data.accessToken
    refreshTokenValue.value = res.data.refreshToken
    localStorage.setItem('token', res.data.accessToken)
    localStorage.setItem('refreshToken', res.data.refreshToken)
    await fetchUserInfo()
    return res
  }

  async function registerAction(registerData: RegisterRequest) {
    const res = await register(registerData)
    token.value = res.data.accessToken
    refreshTokenValue.value = res.data.refreshToken
    localStorage.setItem('token', res.data.accessToken)
    localStorage.setItem('refreshToken', res.data.refreshToken)
    await fetchUserInfo()
    return res
  }

  async function fetchUserInfo() {
    try {
      const res = await getUserInfo()
      userInfo.value = res.data
    } catch (error) {
      console.error('Failed to fetch user info:', error)
    }
  }

  async function refreshUserToken() {
    try {
      const res = await refreshToken(refreshTokenValue.value)
      token.value = res.data.accessToken
      refreshTokenValue.value = res.data.refreshToken
      localStorage.setItem('token', res.data.accessToken)
      localStorage.setItem('refreshToken', res.data.refreshToken)
      return true
    } catch (error) {
      logout()
      return false
    }
  }

  function logout() {
    token.value = ''
    refreshTokenValue.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
  }

  // Initialize user info if token exists
  if (token.value) {
    fetchUserInfo()
  }

  return {
    token,
    refreshToken: refreshTokenValue,
    userInfo,
    isAuthenticated,
    isAdmin,
    loginAction,
    registerAction,
    fetchUserInfo,
    refreshUserToken,
    logout,
  }
})
