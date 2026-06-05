# LearningSpace Web

LearningSpace 前端项目 - 基于 Vue 3 + Element Plus

## 技术栈

- **框架**: Vue 3.4
- **构建工具**: Vite 5.x
- **UI组件**: Element Plus 2.x
- **状态管理**: Pinia 2.x
- **路由**: Vue Router 4.x
- **HTTP客户端**: Axios
- **Markdown编辑器**: Vditor
- **类型支持**: TypeScript

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn 或 pnpm

### 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── main.ts                 # 入口文件
├── App.vue                 # 根组件
├── router/                 # 路由配置
│   └── index.ts
├── stores/                 # 状态管理
│   ├── user.ts            # 用户状态
│   └── app.ts             # 应用状态
├── api/                    # API接口
│   ├── request.ts         # Axios封装
│   ├── auth.ts            # 认证API
│   ├── article.ts         # 文章API
│   ├── category.ts        # 分类API
│   ├── tag.ts             # 标签API
│   ├── comment.ts         # 评论API
│   └── user.ts            # 用户API
├── views/                  # 页面组件
│   ├── Home.vue           # 首页
│   ├── Login.vue          # 登录
│   ├── Register.vue       # 注册
│   ├── ArticleDetail.vue  # 文章详情
│   ├── ArticleEditor.vue  # 文章编辑器
│   ├── ArticleList.vue    # 文章列表
│   ├── UserSpace.vue      # 个人空间
│   ├── Profile.vue        # 个人设置
│   ├── SearchResult.vue   # 搜索结果
│   └── NotFound.vue       # 404页面
├── components/             # 公共组件
│   ├── layout/            # 布局组件
│   │   ├── AppLayout.vue
│   │   ├── AppHeader.vue
│   │   └── AppFooter.vue
│   ├── article/           # 文章组件
│   │   ├── ArticleCard.vue
│   │   ├── ArticleList.vue
│   │   └── MdEditor.vue
│   ├── comment/           # 评论组件
│   │   ├── CommentList.vue
│   │   └── CommentItem.vue
│   └── common/            # 通用组件
│       ├── Pagination.vue
│       ├── UserAvatar.vue
│       └── CategoryNav.vue
└── assets/                 # 静态资源
    └── styles/
        └── global.css
```

## 主要功能

### 用户系统
- 用户注册/登录
- JWT认证
- 个人资料编辑
- 个人空间展示

### 文章系统
- Markdown编辑器（Vditor）
- 文章发布/编辑/删除
- 分类和标签
- 代码高亮
- 数学公式支持

### 互动系统
- 评论（支持嵌套回复）
- 点赞
- 收藏
- 关注

### 发现与搜索
- 首页文章列表
- 分类浏览
- 标签浏览
- 全文搜索

## 开发指南

### 添加新页面

1. 在 `src/views/` 创建页面组件
2. 在 `src/router/index.ts` 添加路由配置
3. 如需认证，在路由meta中设置 `requiresAuth: true`

### 添加新API

1. 在 `src/api/` 创建API文件
2. 使用 `src/api/request.ts` 中的axios实例
3. 定义请求和响应的TypeScript接口

### 状态管理

使用 Pinia 进行状态管理：
- `useUserStore()` - 用户相关状态
- `useAppStore()` - 应用全局状态

### 样式指南

- 全局样式在 `src/assets/styles/global.css`
- 组件使用 scoped 样式
- 遵循 BEM 命名规范（推荐）

## 环境变量

在项目根目录创建 `.env` 文件：

```env
VITE_API_BASE_URL=/api/v1
```

## License

MIT
