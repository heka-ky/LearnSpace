# LearningSpace - 个人学习空间

一个简化版 CSDN + 个人博客的开放学习平台，支持多用户注册、文章发布、知识分类、互动评论。

## 项目结构

```
.
├── learning-space-server/    # 后端 Spring Boot 项目
├── learning-space-web/       # 前端 Vue 3 项目
├── start-dev.bat            # Windows 启动脚本
├── start-dev.sh             # Linux/Mac 启动脚本
└── LearningSpace-方案书.md   # 项目详细方案
```

## 技术栈

### 后端
- Spring Boot 3.2.5
- Spring Security 6.x + JWT
- MyBatis-Plus 3.5.5
- MySQL 8.0
- Knife4j (API文档)

### 前端
- Vue 3.4 + TypeScript
- Vite 5.x
- Element Plus 2.x
- Pinia 2.x
- Vditor (Markdown编辑器)

## 快速开始

### 环境要求

- JDK 17+
- Node.js 18+
- MySQL 8.0
- Maven 3.8+

### 数据库准备

1. 创建数据库：
```sql
CREATE DATABASE learning_space DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 修改后端配置文件 `learning-space-server/src/main/resources/application-dev.yml` 中的数据库连接信息。

### 启动项目

#### Windows
双击运行 `start-dev.bat`

#### Linux/Mac
```bash
chmod +x start-dev.sh
./start-dev.sh
```

#### 手动启动

**启动后端：**
```bash
cd learning-space-server
mvn spring-boot:run
```

**启动前端：**
```bash
cd learning-space-web
npm install
npm run dev
```

### 访问地址

- 前端: http://localhost:5173
- 后端API: http://localhost:8080
- API文档: http://localhost:8080/doc.html

## 主要功能

### 用户系统
- 用户注册/登录
- JWT认证
- 个人资料编辑
- 个人空间展示

### 文章系统
- Markdown编辑器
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

### 后端开发

详见 [learning-space-server/README.md](learning-space-server/README.md)

### 前端开发

详见 [learning-space-web/README.md](learning-space-web/README.md)

### 项目方案

详见 [LearningSpace-方案书.md](LearningSpace-方案书.md)

## 默认账号

项目启动后会自动创建默认分类，但不会创建默认用户。请通过注册页面创建新用户。

## License

MIT
