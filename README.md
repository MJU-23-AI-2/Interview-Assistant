# 言之有物 - AI 演讲与面试语音纠偏平台

基于 ASR（语音识别）+ NLP（关键词过滤）+ Librosa（声学特征分析）的智能语音分析平台。

## ✨ 功能特性

### 🎯 演讲练习模式
- **语速分析** - 实时检测语速，给出优化建议
- **停顿检测** - 分析停顿位置和时长，优化表达节奏
- **语气词统计** - 识别"嗯"、"啊"等口头禅，帮助减少
- **音调分析** - 评估语调起伏，增强表达感染力
- **能量分析** - 检测音量稳定性，提升演讲气场
- **自信度评估** - 综合多维度特征，评估表达自信程度

### 💼 面试模拟模式
- **STAR 法则评估** - 检测回答是否符合情境-任务-行动-结果结构
- **关键词命中** - 根据目标岗位匹配专业术语
- **岗位定制** - 预设多种岗位关键词库
- **综合评分** - 针对面试场景的专项评分

## 🛠 技术栈

### 后端
- **FastAPI** - 高性能异步 Web 框架
- **讯飞/百度 ASR** - 中文语音识别 API
- **Librosa** - 音频特征提取
- **Jieba** - 中文分词
- **NumPy/SciPy** - 数值计算

### 前端
- **React 19** - 用户界面框架
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具
- **Tailwind CSS 4** - 原子化 CSS
- **Recharts** - 数据可视化
- **Zustand** - 状态管理

## 📦 快速开始

### 环境要求
- Python 3.10+
- Node.js 18+
- FFmpeg (音频格式转换)

### 1. 克隆项目
```bash
git clone <repository-url>
cd 言之有物
```

### 2. 后端设置
```bash
# 创建虚拟环境
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# 安装依赖
cd backend
pip install -r requirements.txt

# 配置环境变量
cp ../.env.example ../.env
# 编辑 .env 文件，填入讯飞/百度 API 密钥

# 启动后端服务
python main.py
```

### 3. 前端设置
```bash
# 新终端
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 4. 访问应用
- 前端: http://localhost:5173
- 后端 API: http://localhost:8000
- API 文档: http://localhost:8000/docs

## 🔧 配置说明

### 环境变量 (.env)
```env
# 讯飞 ASR 配置
IFLYTEK_APP_ID=your_app_id
IFLYTEK_API_KEY=your_api_key
IFLYTEK_API_SECRET=your_api_secret

# 百度 ASR 配置
BAIDU_APP_ID=your_app_id
BAIDU_API_KEY=your_api_key
BAIDU_SECRET_KEY=your_secret_key

# ASR 提供商选择
ASR_PROVIDER=iflytek  # 或 baidu
```

### 获取 API 密钥
1. **讯飞开放平台**: https://www.xfyun.cn/
   - 注册账号 → 创建应用 → 开通语音转写服务
2. **百度 AI 开放平台**: https://ai.baidu.com/
   - 注册账号 → 创建应用 → 开通语音识别服务

## 📁 项目结构
```
言之有物/
├── backend/                    # Python 后端
│   ├── main.py                # FastAPI 入口
│   ├── config.py              # 配置管理
│   ├── api/                   # API 路由
│   ├── services/              # 核心服务
│   │   ├── asr_service.py    # ASR 语音识别
│   │   ├── acoustic_service.py # 声学分析
│   │   ├── nlp_service.py    # NLP 文本分析
│   │   └── scoring_service.py # 综合评分
│   └── utils/                 # 工具函数
│
├── frontend/                   # React 前端
│   ├── src/
│   │   ├── components/       # UI 组件
│   │   ├── pages/            # 页面
│   │   ├── hooks/            # 自定义 Hook
│   │   └── api/              # API 客户端
│   └── package.json
│
└── README.md
```

## 📊 API 接口

### 提交分析任务
```http
POST /api/v1/analyze
Content-Type: multipart/form-data

- audio: 音频文件 (WebM/WAV/OGG)
- mode: 分析模式 (speech/interview)
- job_title: 面试岗位 (可选)
- target_keywords: 目标关键词 (可选)
```

### 查询任务状态
```http
GET /api/v1/jobs/{job_id}
```

### 获取岗位关键词预设
```http
GET /api/v1/presets/keywords
```

## 🎯 评分维度

| 维度 | 权重 | 说明 |
|------|------|------|
| 语速 | 15% | 180-280 字/分钟为理想范围 |
| 停顿 | 10% | 5%-15% 停顿比例为佳 |
| 语气词 | 15% | 越少越好 |
| 音调 | 10% | 适度起伏，CV 0.15-0.4 |
| 能量 | 10% | 稳定为主 |
| 自信度 | 20% | 综合评估 |
| 结构 | 10% | 面试模式，STAR 法则 |
| 关键词 | 10% | 面试模式，岗位匹配 |

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**言之有物** - 让每一句话都有力量 💪
