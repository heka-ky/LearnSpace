import request from './request'
import type { ApiResponse } from '@/types/api'

export interface Comment {
  id: number
  articleId: number
  userId: number
  parentId: number
  replyToUid: number
  content: string
  createdAt: string
  username: string
  avatar: string | null
  replyToUsername: string | null
  replies: Comment[]
}

export interface CommentRequest {
  content: string
  parentId?: number
  replyToUid?: number
}

export function getComments(articleId: number) {
  return request.get<any, ApiResponse<Comment[]>>(`/articles/${articleId}/comments`)
}

export function createComment(articleId: number, data: CommentRequest) {
  return request.post<any, ApiResponse<Comment>>(`/articles/${articleId}/comments`, data)
}

export function deleteComment(id: number) {
  return request.delete<any, ApiResponse<void>>(`/comments/${id}`)
}

