const mysql = require('mysql2/promise');

const articles = [
  {
    id: 33,
    title: 'Git',
    content: `## 一、Git 基础概念

### 1.1 什么是版本控制？

版本控制是一种记录文件变化的系统，让你可以：
- 回退到之前的版本
- 查看修改历史
- 多人协作开发
- 分支并行开发

### 1.2 Git 工作区域

\`\`\`
工作区（Working Directory）
    ↓ git add
暂存区（Staging Area）
    ↓ git commit
本地仓库（Local Repository）
    ↓ git push
远程仓库（Remote Repository）
\`\`\`

---

## 二、日常开发命令

### 2.1 初始化和克隆

\`\`\`bash
# 初始化新仓库
git init

# 克隆远程仓库
git clone https://github.com/user/repo.git
\`\`\`

### 2.2 日常操作

\`\`\`bash
# 查看状态
git status

# 添加到暂存区
git add .                    # 添加所有文件

# 提交
git commit -m "feat: 添加用户登录功能"

# 推送到远程
git push origin main

# 拉取最新代码
git pull origin main
\`\`\`

### 2.3 分支操作

\`\`\`bash
# 查看分支
git branch                   # 本地分支
git branch -a                # 所有分支

# 创建并切换分支
git checkout -b feature-login

# 合并分支
git checkout main
git merge feature-login

# 删除分支
git branch -d feature-login
\`\`\`

---

## 三、高级操作

### 3.1 暂存工作区

\`\`\`bash
git stash                    # 暂存当前修改
git stash pop                # 恢复暂存
\`\`\`

### 3.2 撤销操作

\`\`\`bash
git restore file.txt         # 撤销工作区修改
git restore --staged file.txt  # 撤销暂存
git reset --soft HEAD~1      # 撤销提交，保留修改
git reset --hard HEAD~1      # 撤销提交，丢弃修改（危险！）
\`\`\`

### 3.3 Rebase

\`\`\`bash
git rebase main              # 变基到main分支
git rebase -i HEAD~3         # 交互式rebase
\`\`\`

---

## 四、提交规范

\`\`\`
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式
refactor: 重构
test: 测试相关
chore: 构建/工具相关
\`\`\`

---

## 五、常用命令速查

| 场景 | 命令 |
|------|------|
| 初始化 | \`git init\` |
| 克隆 | \`git clone <url>\` |
| 添加 | \`git add .\` |
| 提交 | \`git commit -m "msg"\` |
| 推送 | \`git push origin main\` |
| 拉取 | \`git pull origin main\` |
| 创建分支 | \`git checkout -b <branch>\` |
| 合并 | \`git merge <branch>\` |
| 暂存 | \`git stash\` / \`git stash pop\` |
| 回退 | \`git reset --hard <commit>\` |`
  },
  {
    id: 34,
    title: 'HTTP',
    content: `## 一、什么是 HTTP？

HTTP（HyperText Transfer Protocol）是浏览器和服务器之间通信的协议。

### 1.1 HTTP 的特点

- **无状态**：每次请求独立，服务器不记住之前的请求
- **无连接**：请求完成后立即断开
- **基于 TCP**：可靠传输

---

## 二、HTTP 请求方法

| 方法 | 用途 | 幂等 | 安全 |
|------|------|------|------|
| GET | 获取资源 | ✅ | ✅ |
| POST | 创建资源 | ❌ | ❌ |
| PUT | 更新资源 | ✅ | ❌ |
| DELETE | 删除资源 | ✅ | ❌ |

**幂等**：多次请求结果相同
**安全**：不会修改服务器资源

---

## 三、HTTP 状态码

| 状态码 | 含义 | 使用场景 |
|--------|------|---------|
| 200 | OK | 请求成功 |
| 201 | Created | 创建成功 |
| 304 | Not Modified | 资源未修改，用缓存 |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证（未登录） |
| 403 | Forbidden | 无权限 |
| 404 | Not Found | 资源不存在 |
| 500 | Internal Server Error | 服务器内部错误 |

---

## 四、常用请求头

\`\`\`http
Accept: application/json           # 接受的格式
Content-Type: application/json     # 请求体格式
Authorization: Bearer token123     # 认证信息
Cookie: sessionId=abc123           # Cookie
\`\`\`

---

## 五、HTTPS

| 特性 | HTTP | HTTPS |
|------|------|-------|
| 端口 | 80 | 443 |
| 加密 | ❌ 明文 | ✅ SSL/TLS |
| 证书 | 不需要 | 需要 |

---

## 六、HTTP/2 新特性

- **多路复用**：一个连接并行多个请求
- **头部压缩**：减少传输数据
- **服务器推送**：主动推送资源

---

## 七、常见面试题

**Q: GET 和 POST 的区别？**
- GET 参数在 URL，POST 在请求体
- GET 有长度限制，POST 没有
- GET 可以缓存，POST 不缓存

**Q: Cookie 和 Session 的区别？**
- Cookie 在客户端，Session 在服务器端
- Cookie 有大小限制，Session 没有`
  },
  {
    id: 35,
    title: 'Linux',
    content: `## 一、文件和目录操作

### 1.1 导航

\`\`\`bash
pwd                              # 显示当前目录
ls -la                           # 详细列表（含隐藏文件）
cd /path/to/dir                  # 切换目录
cd ~                             # 切换到家目录
cd ..                            # 返回上级目录
\`\`\`

### 1.2 文件操作

\`\`\`bash
touch file.txt                   # 创建空文件
mkdir dir                        # 创建目录
mkdir -p dir1/dir2/dir3          # 递归创建目录

cp file.txt file2.txt            # 复制文件
cp -r dir1 dir2                  # 递归复制目录

mv file.txt new_name.txt         # 重命名
mv file.txt /path/to/dir         # 移动

rm file.txt                      # 删除文件
rm -r dir                        # 递归删除目录
rm -rf dir                       # 强制递归删除（危险！）
\`\`\`

### 1.3 查看文件

\`\`\`bash
cat file.txt                     # 查看全部内容
less file.txt                    # 分页查看（按 q 退出）
head -20 file.txt                # 查看前20行
tail -20 file.txt                # 查看后20行
tail -f file.txt                 # 实时查看（跟踪日志）
\`\`\`

---

## 二、文本处理

### 2.1 搜索文本

\`\`\`bash
grep "error" file.txt            # 搜索包含 error 的行
grep -i "error" file.txt         # 忽略大小写
grep -r "error" /var/log/        # 递归搜索目录
grep -n "error" file.txt         # 显示行号
\`\`\`

### 2.2 文本处理

\`\`\`bash
sort file.txt                    # 排序
sort -n file.txt                 # 按数字排序
sort file.txt | uniq             # 去重
wc -l file.txt                   # 统计行数
\`\`\`

---

## 三、进程管理

\`\`\`bash
ps aux                           # 所有进程
ps aux | grep nginx              # 过滤特定进程
top                              # 动态显示进程

kill PID                         # 终止进程
kill -9 PID                      # 强制终止

./script.sh &                    # 后台运行
nohup ./script.sh &              # 后台运行，退出终端不终止
\`\`\`

---

## 四、网络调试

\`\`\`bash
ping google.com                  # 测试连通性
curl https://api.example.com     # HTTP 请求
netstat -tlnp                    # 查看监听端口
lsof -i :8080                    # 查看占用端口的进程
\`\`\`

---

## 五、权限管理

\`\`\`bash
ls -la                           # 查看权限
chmod 755 file.txt               # 修改权限（rwxr-xr-x）
chmod u+x file.txt               # 给所有者添加执行权限
chown user:group file.txt        # 修改所有者
\`\`\`

---

## 六、系统信息

\`\`\`bash
uname -a                         # 内核信息
df -h                            # 磁盘使用情况
free -h                          # 内存使用情况
du -sh /path                     # 目录大小
\`\`\`

---

## 七、常用命令速查

| 场景 | 命令 |
|------|------|
| 查看文件 | \`cat\` / \`less\` / \`head\` / \`tail\` |
| 搜索文本 | \`grep\` |
| 查找文件 | \`find\` |
| 排序去重 | \`sort\` / \`uniq\` |
| 进程管理 | \`ps\` / \`top\` / \`kill\` |
| 网络调试 | \`curl\` / \`ping\` / \`netstat\` |
| 权限管理 | \`chmod\` / \`chown\` |
| 磁盘空间 | \`df\` / \`du\` |`
  }
];

async function updateArticles() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '272324',
    database: 'learning_space',
    charset: 'utf8mb4'
  });

  try {
    for (const article of articles) {
      await connection.execute(
        'UPDATE tb_article SET content_md = ?, content_html = ? WHERE id = ?',
        [article.content, article.content, article.id]
      );
      console.log(`Updated article ${article.id}: ${article.title}`);
    }
    console.log('All articles updated!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

updateArticles();
