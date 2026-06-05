@echo off
echo ==========================================
echo   LearningSpace 开发环境启动脚本
echo ==========================================
echo.

REM Check Java
echo 检查 Java 环境...
java -version 2>&1 | findstr /i "version"
echo.

REM Check Node
echo 检查 Node.js 环境...
node -v
npm -v
echo.

REM Start backend
echo ==========================================
echo   启动后端服务...
echo ==========================================
cd learning-space-server
start "LearningSpace Backend" cmd /k "mvn spring-boot:run"
cd ..

REM Wait for backend to start
echo 等待后端服务启动 (30秒)...
timeout /t 30 /nobreak

REM Start frontend
echo ==========================================
echo   启动前端服务...
echo ==========================================
cd learning-space-web
call npm install
start "LearningSpace Frontend" cmd /k "npm run dev"
cd ..

echo.
echo ==========================================
echo   服务启动完成！
echo ==========================================
echo.
echo 后端服务: http://localhost:8080
echo 前端服务: http://localhost:5173
echo API文档: http://localhost:8080/doc.html
echo.
echo 按任意键退出此窗口...
pause > nul
