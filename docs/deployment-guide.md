# LearningSpace 部署指南

## 一、服务器选购

### 推荐配置

| 项目 | 最低配置 | 推荐配置 |
|------|---------|---------|
| CPU | 2 核 | 4 核 |
| 内存 | 2 GB | 4 GB |
| 硬盘 | 40 GB SSD | 80 GB SSD |
| 带宽 | 3 Mbps | 5 Mbps |
| 系统 | Ubuntu 22.04 / CentOS 8 | Ubuntu 22.04 LTS |

### 推荐云服务商

- **阿里云**：[ecs.console.aliyun.com](https://ecs.console.aliyun.com)
- **腾讯云**：[console.cloud.tencent.com/cvm](https://console.cloud.tencent.com/cvm)
- **华为云**：[console.huaweicloud.com/ecs](https://console.huaweicloud.com/ecs)

> 💡 新用户通常有首年优惠，2核4G 约 ¥500-800/年

---

## 二、域名购买与备案

### 2.1 域名购买

推荐在以下平台购买域名：
- 阿里云万网：[wanwang.aliyun.com](https://wanwang.aliyun.com)
- 腾讯云 DNSPod：[dnspod.cloud.tencent.com](https://dnspod.cloud.tencent.com)

> `.cn` 域名约 ¥29/年，`.com` 域名约 ¥55/年

### 2.2 ICP 备案（国内服务器必须）

**如果服务器在中国大陆，必须完成 ICP 备案才能正常访问。**

备案流程（以阿里云为例）：
1. 登录阿里云备案系统：[beian.aliyun.com](https://beian.aliyun.com)
2. 填写主体信息（个人/企业）
3. 填写网站信息（网站名称、域名等）
4. 上传身份证正反面照片
5. 进行人脸核验
6. 等待审核（通常 1-2 周）

**备案注意事项：**
- 网站名称不能包含"中国""中华""国家"等字样
- 个人备案网站名称不能包含"博客"（部分地区）
- 备案期间网站不能访问
- 备案通过后需在网站底部展示备案号

> 💡 如果不想备案，可以选择香港或海外服务器（延迟略高）

---

## 三、SSL 证书（HTTPS）

### 3.1 Let's Encrypt 免费证书（推荐）

安装 certbot：
```bash
# Ubuntu
sudo apt update
sudo apt install certbot python3-certbot-nginx

# CentOS
sudo yum install certbot python3-certbot-nginx
```

申请证书：
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

自动续期（certbot 会自动设置定时任务）：
```bash
sudo certbot renew --dry-run
```

### 3.2 阿里云免费证书

1. 登录阿里云 SSL 证书控制台
2. 申请免费 DV 证书（每年 20 张）
3. 下载 Nginx 格式证书
4. 上传到服务器并配置

---

## 四、部署方式

### 方式一：Docker 一键部署（推荐）

#### 4.1 安装 Docker

```bash
# Ubuntu
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# 重新登录使 docker 组生效

# 安装 docker-compose
sudo apt install docker-compose-plugin
```

#### 4.2 部署步骤

```bash
# 1. 克隆项目
git clone <your-repo-url> learning-space
cd learning-space

# 2. 配置环境变量
cp .env.docker .env
vim .env  # 填入真实密码和密钥

# 3. 一键启动
docker compose up -d

# 4. 查看状态
docker compose ps

# 5. 查看日志
docker compose logs -f backend
```

#### 4.3 常用命令

```bash
# 停止服务
docker compose down

# 重启服务
docker compose restart

# 重建并启动（代码更新后）
docker compose up -d --build

# 查看日志
docker compose logs -f

# 进入容器
docker exec -it ls-backend sh
```

---

### 方式二：手动部署

#### 4.1 环境准备

```bash
# 安装 JDK 17
sudo apt install openjdk-17-jdk

# 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs

# 安装 Maven
sudo apt install maven

# 安装 Nginx
sudo apt install nginx

# 安装 MySQL 8.0
sudo apt install mysql-server
sudo mysql_secure_installation
```

#### 4.2 数据库初始化

```bash
mysql -u root -p
```

```sql
CREATE DATABASE learning_space DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'ls_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON learning_space.* TO 'ls_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 4.3 构建后端

```bash
cd learning-space-server
mvn clean package -DskipTests
# 生成 target/learning-space-server-1.0.0.jar
```

#### 4.4 启动后端

```bash
export LS_DB_URL="jdbc:mysql://localhost:3306/learning_space?useUnicode=true&characterEncoding=utf-8&useSSL=false&serverTimezone=Asia/Shanghai"
export LS_DB_USERNAME="ls_user"
export LS_DB_PASSWORD="your_db_password"
export LS_JWT_SECRET="your_jwt_secret_at_least_64_chars"
export LS_SUPER_ADMIN_PASSWORD="your_admin_password"
export LS_CORS_ORIGIN="https://your-domain.com"

nohup java -Xms256m -Xmx512m -jar target/learning-space-server-1.0.0.jar --spring.profiles.active=prod > app.log 2>&1 &
```

#### 4.5 构建前端

```bash
cd learning-space-web
npm install
npm run build
# 生成 dist/ 目录
```

#### 4.6 配置 Nginx

```bash
sudo cp nginx/nginx.conf /etc/nginx/conf.d/learning-space.conf
sudo cp -r learning-space-web/dist/* /var/www/learning-space/
sudo nginx -t
sudo systemctl reload nginx
```

#### 4.7 设置 systemd 服务（可选）

创建 `/etc/systemd/system/learning-space.service`：
```ini
[Unit]
Description=LearningSpace Backend
After=network.target mysql.service

[Service]
User=www-data
Environment=LS_DB_URL=jdbc:mysql://localhost:3306/learning_space?useUnicode=true&characterEncoding=utf-8&useSSL=false&serverTimezone=Asia/Shanghai
Environment=LS_DB_USERNAME=ls_user
Environment=LS_DB_PASSWORD=your_db_password
Environment=LS_JWT_SECRET=your_jwt_secret
Environment=LS_CORS_ORIGIN=https://your-domain.com
ExecStart=/usr/bin/java -Xms256m -Xmx512m -jar /opt/learning-space/learning-space-server-1.0.0.jar --spring.profiles.active=prod
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable learning-space
sudo systemctl start learning-space
```

---

## 五、数据库备份

### 自动备份（crontab）

```bash
# 编辑定时任务
crontab -e

# 每天凌晨 3 点备份，保留 7 天
0 3 * * * LS_DB_PASSWORD=your_password /opt/learning-space/scripts/backup-db.sh /opt/learning-space/backups >> /var/log/ls-backup.log 2>&1
```

### 手动备份

```bash
export LS_DB_PASSWORD=your_password
./scripts/backup-db.sh ./backups
```

### 恢复数据

```bash
export LS_DB_PASSWORD=your_password
./scripts/restore-db.sh ./backups/learning_space_20240101_030000.sql.gz
```

---

## 六、监控与维护

### 健康检查

```bash
# 检查后端状态
curl http://localhost:8080/actuator/health

# 检查 Nginx 状态
curl -I http://your-domain.com
```

### 查看日志

```bash
# Docker 方式
docker compose logs -f backend

# 手动部署方式
tail -f /opt/learning-space/logs/learning-space.log
tail -f /opt/learning-space/logs/learning-space-error.log
```

### 常见问题

**Q: 网站无法访问？**
- 检查域名是否解析正确：`ping your-domain.com`
- 检查防火墙是否开放 80/443 端口
- 检查 Nginx 配置：`sudo nginx -t`
- 检查后端是否运行：`curl localhost:8080/actuator/health`

**Q: 数据库连接失败？**
- 检查 MySQL 是否运行：`sudo systemctl status mysql`
- 检查数据库密码是否正确
- 检查数据库用户权限

**Q: 上传文件失败？**
- 检查上传目录权限
- 检查文件大小是否超过 10MB 限制
- 检查磁盘空间：`df -h`
