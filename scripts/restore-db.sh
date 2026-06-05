#!/bin/bash
# ===========================================
# LearningSpace 数据库恢复脚本
# 用法: ./restore-db.sh <备份文件>
# ===========================================

set -e

# 配置
DB_NAME="learning_space"
DB_USER="${LS_DB_USERNAME:-root}"
DB_PASSWORD="${LS_DB_PASSWORD}"
DB_HOST="${LS_DB_HOST:-localhost}"
DB_PORT="${LS_DB_PORT:-3306}"

# 检查参数
if [ -z "$1" ]; then
    echo "❌ 请指定备份文件"
    echo "   用法: ./restore-db.sh <备份文件.sql.gz>"
    echo ""
    echo "📋 可用的备份文件:"
    ls -lh ./backups/${DB_NAME}_*.sql.gz 2>/dev/null || echo "   (无备份文件)"
    exit 1
fi

BACKUP_FILE="$1"

# 检查文件是否存在
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ 备份文件不存在: $BACKUP_FILE"
    exit 1
fi

# 检查密码
if [ -z "$DB_PASSWORD" ]; then
    echo "❌ 请设置环境变量 LS_DB_PASSWORD"
    exit 1
fi

echo "⚠️  即将恢复数据库，这将覆盖当前数据！"
echo "   备份文件: $BACKUP_FILE"
echo "   目标数据库: $DB_NAME@$DB_HOST:$DB_PORT"
echo ""
read -p "确认继续？(y/N) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "已取消"
    exit 0
fi

echo "📦 开始恢复数据库..."

# 执行恢复
gunzip -c "$BACKUP_FILE" | mysql \
    -h "$DB_HOST" \
    -P "$DB_PORT" \
    -u "$DB_USER" \
    -p"$DB_PASSWORD" \
    "$DB_NAME"

if [ $? -eq 0 ]; then
    echo "✅ 数据库恢复成功！"
else
    echo "❌ 数据库恢复失败！"
    exit 1
fi
