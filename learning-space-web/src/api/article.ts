import request from './request'
import type { ApiResponse, PageResult } from '@/types/api'
import type { Tag } from './tag'
import type { Category } from './category'

export interface Article {
  id: number
  userId: number
  title: string
  slug: string
  summary: string | null
  cover: string | null
  contentMd: string
  contentHtml: string
  status: number
  isPinned: number
  viewCount: number
  likeCount: number
  commentCount: number
  createdAt: string
  updatedAt: string
  authorName: string
  authorAvatar: string | null
  isLiked: boolean
  isFavorited: boolean
  tags?: Tag[]
  categories?: Category[]
}

export interface ArticleRequest {
  title: string
  summary?: string
  cover?: string
  contentMd: string
  categoryIds: number[]
  tagNames: string[]
  status: number
}

export interface ArticleQuery {
  page?: number
  size?: number
  keyword?: string
  categoryId?: number
  tagSlug?: string
  userId?: number
  status?: number
}


export function getArticles(params: ArticleQuery) {
  return request.get<any, ApiResponse<PageResult<Article>>>('/articles', { params })
}

export function getArticleBySlug(slug: string) {
  return request.get<any, ApiResponse<Article>>(`/articles/${slug}`)
}

export function createArticle(data: ArticleRequest) {
  return request.post<any, ApiResponse<Article>>('/articles', data)
}

export function updateArticle(id: number, data: ArticleRequest) {
  return request.put<any, ApiResponse<Article>>(`/articles/${id}`, data)
}

export function deleteArticle(id: number) {
  return request.delete<any, ApiResponse<void>>(`/articles/${id}`)
}

export function likeArticle(id: number) {
  return request.put<any, ApiResponse<void>>(`/articles/${id}/like`)
}

export function favoriteArticle(id: number) {
  return request.put<any, ApiResponse<void>>(`/articles/${id}/favorite`)
}

export function pinArticle(id: number) {
  return request.put<any, ApiResponse<void>>(`/articles/${id}/pin`)
}

