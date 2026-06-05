import request from './request'
import type { ApiResponse } from '@/types/api'

export interface UserProfile {
  id: number
  username: string
  email: string
  avatar: string | null
  bio: string | null
  github: string | null
  school: string | null
  major: string | null
  role: string
  createdAt: string
  articleCount: number
  followerCount: number
  followingCount: number
}

export interface UpdateProfileRequest {
  avatar?: string
  bio?: string
  github?: string
  school?: string
  major?: string
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export function getUserById(id: number) {
  return request.get<any, ApiResponse<UserProfile>>(`/users/${id}`)
}

export function getUserByUsername(username: string) {
  return request.get<any, ApiResponse<UserProfile>>(`/users/by-username/${username}`)
}

export function updateProfile(data: UpdateProfileRequest) {
  return request.put<any, ApiResponse<void>>('/users/profile', data)
}

export function changePassword(data: ChangePasswordRequest) {
  return request.put<any, ApiResponse<void>>('/users/password', data)
}

export function getUserArticles(userId: number, params?: { page?: number; size?: number }) {
  return request.get<any, ApiResponse<any>>(`/users/${userId}/articles`, { params })
}

export function getUserFavorites(userId: number, params?: { page?: number; size?: number }) {
  return request.get<any, ApiResponse<any>>(`/users/${userId}/favorites`, { params })
}

export function followUser(userId: number) {
  return request.put<any, ApiResponse<void>>(`/users/${userId}/follow`)
}

export function getFollowers(userId: number, params?: { page?: number; size?: number }) {
  return request.get<any, ApiResponse<any>>(`/users/${userId}/followers`, { params })
}

export function getFollowing(userId: number, params?: { page?: number; size?: number }) {
  return request.get<any, ApiResponse<any>>(`/users/${userId}/following`, { params })
}

