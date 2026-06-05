import axios from 'axios'
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Token 刷新状态管理
let isRefreshing = false
let pendingQueue: Array<{
  resolve: (token: string) => void
  reject: (error: any) => void
}> = []

function processPendingQueue(newToken: string) {
  pendingQueue.forEach(({ resolve }) => resolve(newToken))
  pendingQueue = []
}

function rejectPendingQueue(error: any) {
  pendingQueue.forEach(({ reject }) => reject(error))
  pendingQueue = []
}

// Request interceptor
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
request.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data

    // Handle business errors
    if (res.code !== 200) {
      // Handle token expiration (业务层面 401)
      if (res.code === 401) {
        const userStore = useUserStore()
        userStore.logout()
        window.location.href = '/login'
      }

      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }

    return res
  },
  async (error) => {
    const { response, config } = error

    if (!response) {
      ElMessage.error('网络连接失败，请检查网络')
      return Promise.reject(error)
    }

    const { status, data } = response

    // 处理 HTTP 401：带并发控制的 Token 刷新
    if (status === 401) {
      // 防止无限重试：如果已经重试过，直接登出
      if (config._retry) {
        const userStore = useUserStore()
        userStore.logout()
        window.location.href = '/login'
        return Promise.reject(error)
      }

      // 如果正在刷新中，将请求加入等待队列
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({
            resolve: (newToken: string) => {
              config.headers.Authorization = `Bearer ${newToken}`
              config._retry = true
              resolve(request(config))
            },
            reject,
          })
        })
      }

      // 发起刷新
      isRefreshing = true
      config._retry = true

      try {
        const userStore = useUserStore()
        const refreshed = await userStore.refreshUserToken()

        if (refreshed) {
          const newToken = userStore.token
          // 重试当前请求
          config.headers.Authorization = `Bearer ${newToken}`
          // 重试队列中等待的请求
          processPendingQueue(newToken)
          return request(config)
        } else {
          // 刷新失败，拒绝所有等待的请求
          rejectPendingQueue(error)
          window.location.href = '/login'
          return Promise.reject(error)
        }
      } catch (refreshError) {
        rejectPendingQueue(refreshError)
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    // 其他 HTTP 错误
    switch (status) {
      case 403:
        ElMessage.error('没有权限访问')
        break
      case 404:
        ElMessage.error('请求的资源不存在')
        break
      case 500:
        ElMessage.error('服务器内部错误')
        break
      default:
        ElMessage.error(data?.message || '请求失败')
    }

    return Promise.reject(error)
  }
)

export default request
