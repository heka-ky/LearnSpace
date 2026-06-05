import { createRouter, createWebHistory } from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/components/layout/AppLayout.vue'),
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('@/views/Home.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'article/:slug',
          name: 'ArticleDetail',
          component: () => import('@/views/ArticleDetail.vue'),
          meta: { title: '文章详情' },
        },
        {
          path: 'category/:slug',
          name: 'CategoryArticles',
          component: () => import('@/views/ArticleList.vue'),
          meta: { title: '分类文章' },
        },
        {
          path: 'tag/:slug',
          name: 'TagArticles',
          component: () => import('@/views/ArticleList.vue'),
          meta: { title: '标签文章' },
        },
        {
          path: 'search',
          name: 'Search',
          component: () => import('@/views/SearchResult.vue'),
          meta: { title: '搜索结果' },
        },
        {
          path: '@:username',
          name: 'UserSpace',
          component: () => import('@/views/UserSpace.vue'),
          meta: { title: '个人空间' },
        },
        {
          path: 'settings',
          name: 'Settings',
          component: () => import('@/views/Profile.vue'),
          meta: { title: '个人设置', requiresAuth: true },
        },
      ],
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Register.vue'),
      meta: { title: '注册' },
    },
    {
      path: '/editor',
      name: 'CreateArticle',
      component: () => import('@/views/ArticleEditor.vue'),
      meta: { title: '写文章', requiresAuth: true },
    },
    {
      path: '/editor/:id',
      name: 'EditArticle',
      component: () => import('@/views/ArticleEditor.vue'),
      meta: { title: '编辑文章', requiresAuth: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/NotFound.vue'),
      meta: { title: '页面未找到' },
    },
  ],
})

// Navigation guards
router.beforeEach((to, from, next) => {
  NProgress.start()

  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

router.afterEach((to) => {
  NProgress.done()
  document.title = `${to.meta.title || 'LearningSpace'} - LearningSpace`
})

export default router
