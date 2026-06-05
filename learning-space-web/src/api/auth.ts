import request from './request'
import type { ApiResponse } from '@/types/api'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
}

export interface UserInfo {
  id: number
  username: string
  email: string
  avatar: string | null
  bio: string | null
  role: string
}

export function login(data: LoginRequest) {
  return request.post<any, ApiResponse<AuthResponse>>('/auth/login', data)
}

export function register(data: RegisterRequest) {
  return request.post<any, ApiResponse<AuthResponse>>('/auth/register', data)
}

export function refreshToken(refreshToken: string) {
  return request.post<any, ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken })
}

export function getUserInfo() {
  return request.get<any, ApiResponse<UserInfo>>('/auth/me')
}

