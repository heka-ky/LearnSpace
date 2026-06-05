import request from './request'
import type { ApiResponse } from '@/types/api'

export interface Tag {
  id: number
  name: string
  slug: string
}

export function getTags() {
  return request.get<any, ApiResponse<Tag[]>>('/tags')
}

export function getTagBySlug(slug: string) {
  return request.get<any, ApiResponse<Tag>>(`/tags/${slug}`)
}

