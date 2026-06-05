import request from './request'
import type { ApiResponse } from '@/types/api'

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  parentId: number
  sortOrder: number
  children: Category[]
  articleCount?: number
}

export function getCategories() {
  return request.get<any, ApiResponse<Category[]>>('/categories')
}

export function getCategoryBySlug(slug: string) {
  return request.get<any, ApiResponse<Category>>(`/categories/${slug}`)
}

