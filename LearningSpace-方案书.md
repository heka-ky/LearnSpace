# LearningSpace 个人学习空间 — 完整方案书

> 一个简化版 CSDN + 个人博客的开放学习平台，支持多用户注册、文章发布、知识分类、互动评论，Web + 未来 App 统一架构。

---

## 一、项目定位

| 项 | 说明 |
|---|------|
| **项目名称** | LearningSpace（暂定） |
| **核心功能** | 多用户注册登录、Markdown 文章发布、跨学科知识分类、个人学习空间、评论互动、全文搜索 |
| **目标用户** | 初期个人使用（记录学习），后期开放注册（他人建立自己的学习空间） |
| **对标产品** | CSDN 简化版、博客园、掘金 |
| **内容范围** | 不限学科——计算机、高数、英语、物理、渗透测试……任何学习内容 |
| **扩展方向** | PWA → 手机桌面安装 → UniApp 原生 App |

---

## 二、整体架构

```
┌──────────────────────────────────────────────────┐
│                   客户端层                         │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ 浏览器Web │  │ PWA App  │  │ UniApp (未来)  │  │
│  └────┬─────┘  └────┬─────┘  └───────┬───────┘  │
│       │             │               │            │
│       └─────────────┼───────────────┘            │
│                     │ REST API (JSON)             │
├─────────────────────┼────────────────────────────┤
│                  应用服务层                        │
│  ┌──────────────────▼─────────────────────────┐  │
│  │          Spring Boot 3.x                    │  │
│  │  ┌──────────┐ ┌──────────┐ ┌───────────┐  │  │
│  │  │Security  │ │Controller│ │ Service   │  │  │
│  │  │  + JWT   │ │  层      │ │   层      │  │  │
│  │  └──────────┘ └──────────┘ └───────────┘  │  │
│  │                   │                         │  │
│  │  ┌────────────────▼─────────────────────┐  │  │
│  │  │     MyBatis-Plus (ORM)               │  │  │
│  │  └────────────────┬─────────────────────┘  │  │
│  └───────────────────┼────────────────────────┘  │
├─────────────────────┼────────────────────────────┤
│                   数据层                          │
│  ┌──────────────────▼─────────────────────────┐  │
│  │  MySQL 8.0  ┊  Redis (缓存/点赞,后期加入)   │  │
│  │  ┊  Elasticsearch (搜索,后期加入)           │  │
│  └────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

**核心理念：前后端完全分离，后端只输出 JSON，Web 和未来 App 共用同一套 API。**

---

## 三、技术选型

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| **Spring Boot** | 3.x | 基础框架 |
| **Spring Security** | 6.x | 认证授权 |
| **Spring Data JPA / MyBatis-Plus** | 3.5+ | ORM，推荐 MyBatis-Plus（灵活度更高） |
| **jjwt** | 0.12+ | JWT Token 生成与验证 |
| **MySQL** | 8.0 | 主数据库 |
| **Flyway** | - | 数据库版本迁移，团队协作必备 |
| **Lombok** | - | 减少样板代码 |
| **Hibernate Validator** | - | 参数校验 |
| **Knife4j / SpringDoc** | - | API 文档自动生成（Swagger 增强版） |
| **Hutool** | - | Java 工具库 |
| **commonmark-java** | - | Markdown 渲染为 HTML |

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| **Vue** | 3.x | 前端框架 |
| **Vite** | 5.x | 构建工具 |
| **Element Plus** | 2.x | UI 组件库（表格、表单、对话框、导航等） |
| **Vue Router** | 4.x | 前端路由 |
| **Pinia** | 2.x | 状态管理 |
| **Axios** | 1.x | HTTP 请求 |
| **Vditor / ByteMD** | - | Markdown 编辑器 |
| **marked** | - | Markdown 渲染 |
| **highlight.js** | - | 代码高亮 |

### 部署

| 阶段 | 方式 |
|------|------|
| **本地开发** | `mvn spring-boot:run` + `npm run dev` |
| **上线部署** | Nginx 反向代理 + Spring Boot jar + MySQL |
| **静态资源** | Nginx 直接托管或 OSS（后期） |

---

## 四、功能模块

### 4.1 用户系统

| 功能 | 说明 |
|------|------|
| 注册 | 用户名 + 邮箱 + 密码，邮箱验证（可选） |
| 登录 | 返回 JWT Token，前端存 localStorage |
| 个人资料 | 头像、简介、GitHub 链接、学校/专业 |
| 个人空间 | `learning-space.cn/@username`，展示该用户所有公开文章 |
| 密码修改 | 已登录用户修改密码 |
| Token 刷新 | Access Token 过期后用 Refresh Token 续期 |

### 4.2 文章系统

| 功能 | 说明 |
|------|------|
| 发布文章 | Markdown 编辑器 + 实时预览 + 封面图 |
| 编辑/删除 | 仅作者本人可操作 |
| 文章状态 | 草稿 / 已发布 / 仅自己可见 |
| 分类 | 多级分类（一级学科 → 二级方向），一篇文章可属于多个分类 |
| 标签 | 自由标签，一篇文章可打多个标签 |
| 置顶 | 个人空间可置顶 1~3 篇文章 |
| Markdown 渲染 | 服务端渲染 HTML 并存储，避免 XSS |
| 代码高亮 | highlight.js，支持常见编程语言 |
| 数学公式 | KaTeX / MathJax，支持 LaTeX 公式（高数专用） |
| 浏览统计 | 文章阅读量 |

### 4.3 分类体系（预置 + 可扩展）

```
📚 计算机科学
  ├── 网络安全（渗透测试 / CTF / 漏洞分析）
  ├── Web开发
  ├── 编程语言（Java / Python / C / ...）
  ├── Linux
  ├── 数据库
  └── 游戏开发（Godot / Unity）
  
📐 数学
  ├── 高等数学
  ├── 线性代数
  ├── 概率统计
  └── 离散数学

🌍 英语
  ├── CET-4/6
  ├── 考研英语
  └── 日常英语

⚙️ 物理
  ├── 刚体力学
  ├── 电磁学
  └── 热力学

📝 其他
  └── 用户自定义分类
```

### 4.4 互动系统

| 功能 | 说明 |
|------|------|
| 评论 | 文章下方评论区，支持嵌套回复（二级） |
| 点赞 | 文章点赞（一人一次，可取消） |
| 收藏 | 收藏文章到个人收藏夹 |

### 4.5 发现与搜索

| 功能 | 说明 |
|------|------|
| 首页 | 最新文章列表 + 热门分类入口 |
| 分类浏览 | 按分类筛选文章 |
| 标签浏览 | 按标签筛选文章 |
| 全文搜索 | MySQL FULLTEXT 或后期上 Elasticsearch |
| 用户搜索 | 按用户名搜索 |

### 4.6 管理后台（后期）

| 功能 | 说明 |
|------|------|
| 用户管理 | 禁用/启用账号 |
| 文章审核 | 违规文章下架 |
| 分类管理 | 增删改分类 |
| 数据统计 | 注册用户数、文章数、日活（可选） |

---

## 五、数据库设计

### 5.1 用户表 `tb_user`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 用户ID |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 用户名 |
| email | VARCHAR(100) | UNIQUE, NOT NULL | 邮箱 |
| password | VARCHAR(255) | NOT NULL | BCrypt 加密 |
| avatar | VARCHAR(500) | - | 头像 URL |
| bio | VARCHAR(500) | - | 个人简介 |
| role | VARCHAR(20) | DEFAULT 'USER' | 角色：USER/ADMIN |
| status | TINYINT | DEFAULT 1 | 1=正常, 0=禁用 |
| created_at | DATETIME | NOT NULL | 注册时间 |
| updated_at | DATETIME | NOT NULL | 更新时间 |

索引：`idx_username`, `idx_email`

### 5.2 分类表 `tb_category`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 分类ID |
| name | VARCHAR(50) | NOT NULL | 分类名 |
| slug | VARCHAR(50) | UNIQUE, NOT NULL | URL 友好名 |
| description | VARCHAR(200) | - | 描述 |
| parent_id | INT | DEFAULT 0 | 父分类ID，0=一级 |
| sort_order | INT | DEFAULT 0 | 排序 |

索引：`idx_parent_id`, `idx_slug`

### 5.3 标签表 `tb_tag`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 标签ID |
| name | VARCHAR(30) | UNIQUE, NOT NULL | 标签名 |
| slug | VARCHAR(30) | UNIQUE, NOT NULL | URL 友好名 |

### 5.4 文章表 `tb_article`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 文章ID |
| user_id | BIGINT | FK → tb_user.id | 作者ID |
| title | VARCHAR(200) | NOT NULL | 标题 |
| slug | VARCHAR(200) | NOT NULL | URL 友好名 |
| summary | VARCHAR(500) | - | 摘要（自动截取或手动填写） |
| cover | VARCHAR(500) | - | 封面图 URL |
| content_md | LONGTEXT | NOT NULL | Markdown 原文 |
| content_html | LONGTEXT | NOT NULL | 渲染后的 HTML |
| status | TINYINT | DEFAULT 1 | 0=草稿, 1=已发布, 2=仅自己可见 |
| is_pinned | TINYINT | DEFAULT 0 | 0=正常, 1=置顶 |
| view_count | INT | DEFAULT 0 | 阅读量 |
| like_count | INT | DEFAULT 0 | 点赞数（冗余，方便排序） |
| comment_count | INT | DEFAULT 0 | 评论数（冗余，方便排序） |
| created_at | DATETIME | NOT NULL | 发布时间 |
| updated_at | DATETIME | NOT NULL | 更新时间 |

索引：`idx_user_id`, `idx_status`, `idx_created_at`, `idx_slug`, `FULLTEXT(title, content_html)`

### 5.5 文章-分类关联表 `tb_article_category`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| article_id | BIGINT | FK → tb_article.id | 文章ID |
| category_id | INT | FK → tb_category.id | 分类ID |

联合主键：`(article_id, category_id)`

### 5.6 文章-标签关联表 `tb_article_tag`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| article_id | BIGINT | FK → tb_article.id | 文章ID |
| tag_id | BIGINT | FK → tb_tag.id | 标签ID |

联合主键：`(article_id, tag_id)`

### 5.7 评论表 `tb_comment`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 评论ID |
| article_id | BIGINT | FK → tb_article.id | 所属文章 |
| user_id | BIGINT | FK → tb_user.id | 评论者 |
| parent_id | BIGINT | DEFAULT 0 | 父评论ID，0=一级评论 |
| reply_to_uid | BIGINT | DEFAULT 0 | 被回复用户ID |
| content | TEXT | NOT NULL | 评论内容 |
| created_at | DATETIME | NOT NULL | 评论时间 |

索引：`idx_article_id`, `idx_user_id`, `idx_parent_id`

### 5.8 点赞表 `tb_like`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | ID |
| user_id | BIGINT | NOT NULL | 用户ID |
| article_id | BIGINT | NOT NULL | 文章ID |
| created_at | DATETIME | NOT NULL | 点赞时间 |

唯一约束：`UNIQUE(user_id, article_id)`，索引：`idx_article_id`

### 5.9 收藏表 `tb_favorite`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | ID |
| user_id | BIGINT | NOT NULL | 用户ID |
| article_id | BIGINT | NOT NULL | 文章ID |
| created_at | DATETIME | NOT NULL | 收藏时间 |

唯一约束：`UNIQUE(user_id, article_id)`，索引：`idx_user_id`

### 5.10 关注表 `tb_follow`

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | ID |
| follower_id | BIGINT | NOT NULL | 关注者ID |
| followee_id | BIGINT | NOT NULL | 被关注者ID |
| created_at | DATETIME | NOT NULL | 关注时间 |

唯一约束：`UNIQUE(follower_id, followee_id)`

---

## 六、API 接口设计

> 所有 API 以 `/api/v1` 为前缀。需要认证的接口在 Header 携带 `Authorization: Bearer <token>`。

### 6.1 认证模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/v1/auth/register` | 用户注册 | ❌ |
| POST | `/api/v1/auth/login` | 用户登录，返回 Token | ❌ |
| POST | `/api/v1/auth/refresh` | 刷新 Token | ✅ |
| GET | `/api/v1/auth/me` | 获取当前用户信息 | ✅ |

### 6.2 用户模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/v1/users/{id}` | 获取用户公开资料 | ❌ |
| PUT | `/api/v1/users/profile` | 修改个人资料 | ✅ |
| PUT | `/api/v1/users/password` | 修改密码 | ✅ |
| GET | `/api/v1/users/{id}/articles` | 获取某用户的文章列表 | ❌ |
| GET | `/api/v1/users/{id}/favorites` | 获取某用户的收藏 | ❌ |

### 6.3 文章模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/v1/articles` | 文章列表（分页 + 筛选 + 搜索） | ❌ |
| GET | `/api/v1/articles/{id}` | 文章详情 | ❌ |
| POST | `/api/v1/articles` | 发布文章 | ✅ |
| PUT | `/api/v1/articles/{id}` | 编辑文章 | ✅ |
| DELETE | `/api/v1/articles/{id}` | 删除文章 | ✅ |
| PUT | `/api/v1/articles/{id}/pin` | 置顶/取消置顶 | ✅ |
| PUT | `/api/v1/articles/{id}/like` | 点赞/取消点赞 | ✅ |
| PUT | `/api/v1/articles/{id}/favorite` | 收藏/取消收藏 | ✅ |

### 6.4 评论模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/v1/articles/{id}/comments` | 获取文章评论列表 | ❌ |
| POST | `/api/v1/articles/{id}/comments` | 发表评论 | ✅ |
| DELETE | `/api/v1/comments/{id}` | 删除评论 | ✅ |

### 6.5 分类 & 标签

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/v1/categories` | 获取全部分类（树形结构） | ❌ |
| GET | `/api/v1/tags` | 获取全部标签 | ❌ |
| GET | `/api/v1/categories/{slug}/articles` | 按分类查文章 | ❌ |
| GET | `/api/v1/tags/{slug}/articles` | 按标签查文章 | ❌ |

### 6.6 关注模块

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| PUT | `/api/v1/users/{id}/follow` | 关注/取消关注 | ✅ |
| GET | `/api/v1/users/{id}/followers` | 粉丝列表 | ❌ |
| GET | `/api/v1/users/{id}/following` | 关注列表 | ❌ |

### 6.7 文件上传

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/v1/upload/image` | 上传图片（文章插图/头像） | ✅ |

---

## 七、项目目录结构

### 7.1 后端（Spring Boot）

```
learning-space-server/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/com/learningspace/
│   │   │   ├── LearningSpaceApplication.java
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java          # Spring Security 配置
│   │   │   │   ├── JwtAuthFilter.java           # JWT 过滤器
│   │   │   │   ├── CorsConfig.java              # 跨域配置
│   │   │   │   └── WebMvcConfig.java            # 静态资源 + 文件上传
│   │   │   ├── controller/
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── UserController.java
│   │   │   │   ├── ArticleController.java
│   │   │   │   ├── CommentController.java
│   │   │   │   ├── CategoryController.java
│   │   │   │   ├── TagController.java
│   │   │   │   └── UploadController.java
│   │   │   ├── service/
│   │   │   │   ├── AuthService.java
│   │   │   │   ├── UserService.java
│   │   │   │   ├── ArticleService.java
│   │   │   │   ├── CommentService.java
│   │   │   │   ├── CategoryService.java
│   │   │   │   ├── TagService.java
│   │   │   │   ├── LikeService.java
│   │   │   │   ├── FavoriteService.java
│   │   │   │   ├── FollowService.java
│   │   │   │   └── FileService.java
│   │   │   ├── mapper/
│   │   │   │   ├── UserMapper.java
│   │   │   │   ├── ArticleMapper.java
│   │   │   │   ├── CommentMapper.java
│   │   │   │   └── ...
│   │   │   ├── entity/
│   │   │   │   ├── User.java
│   │   │   │   ├── Article.java
│   │   │   │   ├── Category.java
│   │   │   │   ├── Tag.java
│   │   │   │   ├── Comment.java
│   │   │   │   ├── Like.java
│   │   │   │   ├── Favorite.java
│   │   │   │   └── Follow.java
│   │   │   ├── dto/
│   │   │   │   ├── request/                    # 请求 DTO
│   │   │   │   │   ├── LoginRequest.java
│   │   │   │   │   ├── RegisterRequest.java
│   │   │   │   │   ├── ArticleRequest.java
│   │   │   │   │   └── CommentRequest.java
│   │   │   │   └── response/                   # 响应 DTO
│   │   │   │       ├── ApiResponse.java        # 统一响应格式
│   │   │   │       ├── PageResult.java         # 分页结果
│   │   │   │       ├── ArticleVO.java
│   │   │   │       └── UserVO.java
│   │   │   ├── security/
│   │   │   │   ├── JwtUtils.java               # JWT 工具类
│   │   │   │   └── UserDetailsImpl.java        # Spring Security UserDetail
│   │   │   ├── common/
│   │   │   │   ├── GlobalExceptionHandler.java # 全局异常处理
│   │   │   │   ├── BusinessException.java      # 业务异常
│   │   │   │   └── Constants.java              # 常量
│   │   │   └── util/
│   │   │       ├── MarkdownUtils.java          # Markdown → HTML
│   │   │       └── SlugUtils.java              # 中文 → 拼音 slug
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/migration/                   # Flyway SQL 脚本
│   └── test/
└── uploads/                                    # 本地文件存储（后期换 OSS）
```

### 7.2 前端（Vue 3 + Element Plus）

```
learning-space-web/
├── package.json
├── vite.config.ts
├── index.html
├── src/
│   ├── main.ts
│   ├── App.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   │   ├── user.ts              # 用户状态
│   │   └── app.ts               # 全局状态
│   ├── api/
│   │   ├── request.ts           # Axios 封装 + JWT 拦截器
│   │   ├── auth.ts
│   │   ├── article.ts
│   │   ├── comment.ts
│   │   ├── category.ts
│   │   └── user.ts
│   ├── views/
│   │   ├── Home.vue             # 首页
│   │   ├── Login.vue            # 登录
│   │   ├── Register.vue         # 注册
│   │   ├── ArticleList.vue      # 文章列表（按分类/标签/搜索）
│   │   ├── ArticleDetail.vue    # 文章详情
│   │   ├── ArticleEditor.vue    # 写文章 / 编辑文章
│   │   ├── UserSpace.vue        # 个人空间 (/@username)
│   │   ├── Profile.vue          # 个人设置
│   │   └── SearchResult.vue     # 搜索结果
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppHeader.vue    # 顶部导航
│   │   │   ├── AppFooter.vue    # 底部
│   │   │   └── AppLayout.vue    # 布局容器
│   │   ├── article/
│   │   │   ├── ArticleCard.vue  # 文章卡片
│   │   │   ├── ArticleList.vue  # 文章列表组件
│   │   │   └── MdEditor.vue     # Markdown 编辑器封装
│   │   ├── comment/
│   │   │   ├── CommentList.vue
│   │   │   └── CommentItem.vue
│   │   └── common/
│   │       ├── Pagination.vue
│   │       ├── CategoryNav.vue  # 分类导航
│   │       └── UserAvatar.vue
│   └── assets/
│       └── styles/
│           └── global.css
└── public/
    └── favicon.ico
```

---

## 八、关键技术方案

### 8.1 认证流程

```
注册: 用户名+邮箱+密码 → BCrypt 加密存储 → 自动登录返回 Token
登录: 邮箱+密码 → 验证 → 生成 JWT(Access Token 2h + Refresh Token 7d)
请求: Header带 Bearer Token → JwtAuthFilter 解析 → 注入 SecurityContext
过期: Access Token 过期 → 前端用 Refresh Token 调用 /auth/refresh → 新 Token
```

### 8.2 Markdown 处理

```
编辑阶段: 前端 Vditor/ByteMD 提供实时预览
提交阶段: POST 到后端，原始 MD 存入 content_md
渲染阶段: 后端 commonmark-java 渲染 HTML → 存入 content_html
展示阶段: 前端直接渲染 HTML（已做 XSS 过滤），highlight.js 代码高亮
```

### 8.3 文章分类设计

```
分类体系: 树形结构（parent_id），最多三级
文章关联: 多对多，一篇文章可打多个分类
URL设计: learning-space.cn/category/computer-science/cyber-security
```

### 8.4 统一响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": { ... },
  "timestamp": 1717300000000
}
```

分页响应：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [ ... ],
    "total": 150,
    "page": 1,
    "size": 10,
    "pages": 15
  }
}
```

### 8.5 安全措施

| 威胁 | 防护手段 |
|------|---------|
| SQL 注入 | MyBatis-Plus 参数化查询，不用拼接 SQL |
| XSS | Markdown 渲染时过滤 `<script>` / `onerror` 等 |
| CSRF | 前后端分离 + JWT = 天然免疫 |
| 密码安全 | BCrypt 加密 |
| 接口限流 | Spring AOP + Redis 计数器（后期） |
| 文件上传 | 校验文件类型 + 大小限制 + 重命名 |
| 暴力破解 | 登录失败次数限制（后期） |

---

## 九、开发阶段规划

### 第一阶段：核心 MVP（建议 1-2 周）

```
✅ 后端项目初始化（Spring Boot + MyBatis-Plus + Security + JWT）
✅ 用户注册 / 登录 / Token刷新
✅ 文章 CRUD（发布、编辑、删除、列表、详情）
✅ 分类 & 标签（预置分类 + 查询）
✅ 前端项目初始化（Vue 3 + Element Plus + Vite）
✅ 前端页面：首页、登录、注册、文章列表、文章详情、写文章、个人空间
✅ 本地联调跑通
```

### 第二阶段：互动增强（建议 1 周）

```
✅ 评论系统（发表 + 嵌套回复 + 删除）
✅ 点赞 / 取消点赞
✅ 收藏 / 取消收藏
✅ 关注 / 取消关注
✅ API 文档（Knife4j）
```

### 第三阶段：体验优化（建议 1 周）

```
✅ 文章搜索（MySQL FULLTEXT 或 Elasticsearch）
✅ 首页热门文章 / 最新文章
✅ 个人空间统计（文章数、获赞数）
✅ 响应式适配（移动端友好）
✅ PWA 支持（Service Worker + manifest.json）
✅ 数学公式渲染（KaTeX）
```

### 第四阶段：部署上线

```
✅ 购买云服务器 / 虚拟主机
✅ Nginx 反向代理配置
✅ 域名 + SSL 证书
✅ 数据库初始化 + Flyway 迁移
✅ 上线公测
```

### 第五阶段：未来扩展

```
⬜ UniApp 开发移动端（iOS + Android）
⬜ Redis 缓存热门文章
⬜ Elasticsearch 高性能全文搜索
⬜ 文章草稿自动保存
⬜ 通知系统（评论通知、关注通知）
⬜ 数据统计仪表盘
⬜ OSS 对象存储（图片/文件）
⬜ RSS 订阅
```

---

## 十、开发环境要求

| 工具 | 版本 | 说明 |
|------|------|------|
| JDK | 17+ | Spring Boot 3.x 最低要求 |
| Maven | 3.8+ | 构建工具 |
| MySQL | 8.0 | 数据库 |
| Node.js | 18+ | 前端构建 |
| IDE | IntelliJ IDEA / VS Code | 开发工具 |

---

## 十一、快速启动命令

```bash
# 后端
cd learning-space-server
mvn spring-boot:run
# → http://localhost:8080

# 前端
cd learning-space-web
npm install
npm run dev
# → http://localhost:5173

# API 文档
# → http://localhost:8080/doc.html
```

---

## 附录：URL 设计参考

| 页面 | URL |
|------|-----|
| 首页 | `/` |
| 文章详情 | `/article/{slug}` |
| 分类页 | `/category/{slug}` |
| 标签页 | `/tag/{slug}` |
| 搜索 | `/search?q=xxx` |
| 个人空间 | `/@{username}` |
| 写文章 | `/editor` |
| 编辑文章 | `/editor/{id}` |
| 登录 | `/login` |
| 注册 | `/register` |
| 个人设置 | `/settings` |
