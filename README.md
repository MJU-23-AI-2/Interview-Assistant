# 面试助手 - AI 面试练习工具

基于 **MIMO ASR（语音识别）+ NLP（关键词过滤）+ Librosa（声学特征分析）** 的智能面试练习平台。

支持 **实时在线分析** 和 **文件上传分析** 两种模式。

## ✨ 功能特性

### 🎙️ 实时分析模式 (核心亮点)
- **在线录音** - 浏览器 AudioWorklet 直接采集 16kHz PCM 原始音频
- **实时反馈** - 每 3 秒自动分析，即时显示分数和建议
- **WebSocket 通信** - 低延迟双向数据传输
- **流式处理** - 录音过程中持续更新分析结果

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
- **岗位定制** - 预设多种岗位关键词库（Java、Python、前端、产品经理等）
- **综合评分** - 针对面试场景的专项评分

## 🛠 技术栈

### 后端
- **FastAPI** - 高性能异步 Web 框架
- **MIMO V2.5 ASR** - 小米 AI 语音识别（OpenAI 兼容格式）
- **WebSocket** - 实时双向通信
- **Librosa** - 音频特征提取（基频、能量、停顿检测）
- **Jieba** - 中文分词
- **NumPy/SciPy** - 数值计算

### 前端
- **Next.js 15** - React 全栈框架 (App Router)
- **React 19** - UI 组件库
- **TypeScript** - 类型安全
- **Zustand** - 轻量状态管理
- **Tailwind CSS 4** - 原子化 CSS
- **ECharts + echarts-for-react** - 数据可视化（雷达图、折线图、面积图）
- **AudioWorklet API** - 浏览器原生 16kHz PCM 音频采集
- **绿白配色** - 清新专业的设计风格

## 📦 快速开始

### 环境要求
- Python 3.10+ (推荐使用 Conda 管理环境)
- Node.js 18+
- FFmpeg（音频格式转换）
- MIMO API Key

### 1. 克隆项目
```bash
git clone <repository-url>
cd 言之有物
```

### 2. 获取 MIMO API Key
1. 访问 [小米 MIMO 开放平台](https://platform.xiaomimimo.com/)
2. 注册账号并登录
3. 在"API Keys"页面创建新的 API Key
4. 复制 API Key 备用

### 3. 后端设置
```bash
# 创建 conda 环境并安装依赖
conda create -n yanzhi python=3.12 -y
conda run -n yanzhi pip install --no-user -r backend/requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入 MIMO API Key
```

**编辑 .env 文件：**
```env
MIMO_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
```

```bash
# 激活 conda 环境并启动后端
conda activate yanzhi
cd backend
python main.py
```

### 4. 前端设置
```bash
# 新终端
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 5. 访问应用
- 前端: http://localhost:3000
- 后端 API: http://localhost:8000
- API 文档: http://localhost:8000/docs
- WebSocket: ws://localhost:8000/ws/realtime

> 💡 局域网访问：前端和后端均监听 `0.0.0.0`，可通过局域网 IP 访问（如 `http://26.40.231.91:3000`），WebSocket 会自动推导正确的地址。

## 🔧 配置说明

### 环境变量 (.env)
```env
# 应用配置
APP_NAME=面试助手
DEBUG=true

# MIMO ASR 配置
MIMO_API_KEY=your_mimo_api_key
MIMO_BASE_URL=https://api.xiaomimimo.com

# ffmpeg 路径 (Windows)
FFMPEG_PATH=ffmpeg

# 音频配置
SAMPLE_RATE=16000
MAX_AUDIO_SIZE_MB=50
```

### 前端环境变量（可选）
```bash
# .env.local (在前端目录下)
NEXT_PUBLIC_WS_URL=ws://your-server:8000/ws/realtime  # 自定义 WebSocket 地址
```

## 📁 项目结构
```
言之有物/
├── backend/                          # Python 后端
│   ├── main.py                      # FastAPI 入口
│   ├── config.py                    # 配置管理
│   ├── requirements.txt             # Python 依赖
│   ├── api/
│   │   ├── routes_analysis.py      # REST API 路由
│   │   └── routes_realtime.py      # WebSocket 实时分析
│   ├── models/
│   │   └── schemas.py              # 数据模型定义
│   ├── services/
│   │   ├── asr_service.py          # MIMO ASR 语音识别
│   │   ├── acoustic_service.py     # Librosa 声学分析
│   │   ├── nlp_service.py          # NLP 文本分析
│   │   ├── scoring_service.py      # 综合评分
│   │   └── task_manager.py         # 异步任务管理
│   ├── utils/
│   │   └── audio_utils.py          # 音频格式转换
│   └── tests/                       # 测试目录
│
├── frontend/                         # Next.js 前端
│   ├── public/
│   │   └── audio-processor.js      # AudioWorklet 处理器 (16kHz PCM 采集)
│   ├── next.config.ts              # Next.js 配置（API 代理）
│   └── src/
│       ├── app/                    # Next.js App Router
│       │   ├── layout.tsx         # 根布局 + Metadata
│       │   ├── globals.css        # 全局样式 (Tailwind)
│       │   ├── page.tsx           # 首页 (Hero + 功能卡片)
│       │   ├── record/
│       │   │   └── [mode]/
│       │   │       └── page.tsx   # 录音页 (实时/文件双模式)
│       │   └── report/
│       │       └── [jobId]/
│       │           └── page.tsx   # 分析报告页 (ECharts 图表)
│       ├── stores/                 # Zustand 状态管理
│       │   ├── realtime.ts        # 实时分析状态 (WebSocket + 录音)
│       │   └── analysis.ts        # 文件分析状态 (提交 + 轮询)
│       ├── lib/                    # 工具库
│       │   ├── api.ts             # API 客户端 + TypeScript 类型
│       │   └── format.ts          # 格式化工具函数
│       └── components/
│           └── common/            # 公共组件
│               ├── Layout.tsx      # 页面布局 (导航栏 + Footer)
│               ├── LoadingSpinner.tsx  # 加载动画
│               └── WaveformHero.tsx    # Canvas 波形动画 (首页)
│
├── .env.example                      # 环境变量模板
├── .gitignore                        # Git 忽略规则
├── README.md
└── CODE_ARCHITECTURE.md
```

## 📊 API 接口

### WebSocket 实时分析（主要接口）
```
ws://localhost:8000/ws/realtime

客户端发送:
  - 二进制: 原始 PCM 音频数据 (Int16, 16kHz, mono, 由 AudioWorklet 采集)
  - 文本 JSON:
    {"action": "config", "mode": "speech|interview", "job_title": "...", "keywords": [...]}
    {"action": "finalize"}  # 结束录音
    {"action": "reset"}     # 重置会话

服务端返回:
  {"type": "analysis_update", "scores": {...}, "acoustic": {...}, "nlp": {...}, "suggestions": [...]}
  {"type": "final_result", ...}
```

### REST API（文件上传分析）
```http
POST /api/v1/analyze
Content-Type: multipart/form-data

- audio: 音频文件 (WebM/WAV/OGG)
- mode: 分析模式 (speech/interview)
- job_title: 面试岗位 (可选)
- target_keywords: 目标关键词 (可选)
```

```http
GET /api/v1/jobs/{job_id}          # 查询任务状态
GET /api/v1/presets/keywords       # 获取岗位关键词预设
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

## 💡 使用技巧

1. **实时分析模式** - 推荐使用，可以看到即时反馈并调整表达
2. **面试模式** - 先选择目标岗位，系统会自动匹配关键词
3. **安静环境** - 录音时尽量保持安静，提高识别准确率
4. **自然表达** - 像平时说话一样自然，不要刻意放慢或加快

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**面试助手** - 助你从容应对每一次面试 💪
