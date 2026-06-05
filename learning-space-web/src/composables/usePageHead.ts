import { useHead } from '@vueuse/head'
import { computed, type MaybeRef, unref } from 'vue'

interface PageHeadOptions {
  title?: MaybeRef<string>
  description?: MaybeRef<string | undefined>
  keywords?: string
  ogImage?: string
  ogType?: string
}

const SITE_NAME = 'LearningSpace'
const DEFAULT_DESCRIPTION = 'LearningSpace 是一个开放的学习平台，支持多用户注册、文章发布、知识分类、互动评论。'

export function usePageHead(options: PageHeadOptions = {}) {
  const title = computed(() => {
    const t = unref(options.title)
    return t ? `${t} - ${SITE_NAME}` : `${SITE_NAME} - 个人学习空间`
  })

  const description = computed(() => {
    return unref(options.description) || DEFAULT_DESCRIPTION
  })

  useHead({
    title,
    meta: [
      { name: 'description', content: description },
      ...(options.keywords ? [{ name: 'keywords', content: options.keywords }] : []),
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: options.ogType || 'website' },
      ...(options.ogImage ? [{ property: 'og:image', content: options.ogImage }] : []),
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
    ],
  })
}
