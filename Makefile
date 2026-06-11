.PHONY: dev install clean test

# 启动开发环境
dev:
	@echo "启动后端..."
	cd backend && start python main.py
	@echo "启动前端..."
	cd frontend && start npm run dev
	@echo "开发环境已启动"
	@echo "前端: http://localhost:5173"
	@echo "后端: http://localhost:8000"

# 安装所有依赖
install: install-backend install-frontend

# 安装后端依赖
install-backend:
	@echo "安装后端依赖..."
	cd backend && pip install -r requirements.txt

# 安装前端依赖
install-frontend:
	@echo "安装前端依赖..."
	cd frontend && npm install

# 清理临时文件
clean:
	@echo "清理 Python 缓存..."
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@echo "清理 Node 缓存..."
	rm -rf frontend/node_modules/.cache 2>/dev/null || true
	@echo "清理完成"

# 运行测试
test:
	@echo "运行后端测试..."
	cd backend && pytest tests/ -v

# 构建前端
build:
	@echo "构建前端..."
	cd frontend && npm run build

# 启动后端
backend:
	@echo "启动后端..."
	cd backend && python main.py

# 启动前端
frontend:
	@echo "启动前端..."
	cd frontend && npm run dev

# 帮助
help:
	@echo "可用命令:"
	@echo "  make dev              - 启动开发环境 (前后端)"
	@echo "  make install          - 安装所有依赖"
	@echo "  make install-backend  - 安装后端依赖"
	@echo "  make install-frontend - 安装前端依赖"
	@echo "  make clean            - 清理临时文件"
	@echo "  make test             - 运行测试"
	@echo "  make build            - 构建前端"
	@echo "  make backend          - 仅启动后端"
	@echo "  make frontend         - 仅启动前端"
