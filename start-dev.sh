#!/bin/bash

echo "=========================================="
echo "  LearningSpace 开发环境启动脚本"
echo "=========================================="
echo ""

# Check Java
echo "检查 Java 环境..."
java -version 2>&1 | head -1
echo ""

# Check Node
echo "检查 Node.js 环境..."
node -v
npm -v
echo ""

# Start backend
echo "=========================================="
echo "  启动后端服务..."
echo "=========================================="
cd learning-space-server
mvn spring-boot:run &
BACKEND_PID=$!
cd ..

# Wait for backend to start
echo "等待后端服务启动..."
sleep 30

# Start frontend
echo "=========================================="
echo "  启动前端服务..."
echo "=========================================="
cd learning-space-web
npm install
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "=========================================="
echo "  服务启动完成！"
echo "=========================================="
echo ""
echo "后端服务: http://localhost:8080"
echo "前端服务: http://localhost:5173"
echo "API文档: http://localhost:8080/doc.html"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# Wait for user to stop
wait
