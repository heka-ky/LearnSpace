#!/bin/bash
# ===========================================
# LearningSpace 数据库备份脚本
# 用法: ./backup-db.sh [备份目录]
# ===========================================

set -e

# 配置
BACKUP_DIR="${1:-./backups}"
DB_NAME="learning_space"
DB_USER="${LS_DB_USERNAME:-root}"
DB_PASSWORD="${LS_DB_PASSWORD}"
DB_HOST="${LS_DB_HOST:-localhost}"
DB_PORT="${LS_DB_PORT:-3306}"
KEEP_DAYS=7  # 保留最近 N 天的备份

# 检查密码
if [ -z "$DB_PASSWORD" ]; then
    echo "❌ 请设置环境变量 LS_DB_PASSWORD"
    echo "   export LS_DB_PASSWORD=your_password"
    exit 1
fi

# 创建备份目录
mkdir -p "$BACKUP_DIR"

# 生成文件名
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_${DATE}.sql.gz"

echo "📦 开始备份数据库..."
echo "   数据库: $DB_NAME@$DB_HOST:$DB_PORT"
echo "   备份文件: $BACKUP_FILE"

# 执行备份
mysqldump \
    -h "$DB_HOST" \
    -P "$DB_PORT" \
    -u "$DB_USER" \
    -p"$DB_PASSWORD" \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    --add-drop-table \
    --create-options \
    --quick \
    --lock-tables=false \
    "$DB_NAME" | gzip > "$BACKUP_FILE"

# 检查结果
if [ $? -eq 0 ]; then
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    echo "✅ 备份成功！文件大小: $SIZE"
else
    echo "❌ 备份失败！"
    exit 1
fi

# 清理旧备份
echo "🧹 清理 ${KEEP_DAYS} 天前的备份..."
find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -mtime +$KEEP_DAYS -delete 2>/dev/null || true

echo "✅ 完成！"
