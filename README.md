# 言之有物 - AI 演讲与面试语音纠偏平台

基于 **MIMO ASR（语音识别）+ NLP（关键词过滤）+ Librosa（声学特征分析）** 的智能语音分析平台。

支持 **实时在线分析** 和 **文件上传分析** 两种模式。

## ✨ 功能特性

### 🎙️ 实时分析模式 (核心亮点)
- **在线录音** - 浏览器直接录音，无需上传文件
- **实时反馈** - 每 5 秒自动分析，即时显示分数和建议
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
- **React 19** - 用户界面框架
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具
- **Tailwind CSS 4** - 原子化 CSS
- **Recharts** - 数据可视化
- **MediaRecorder API** - 浏览器录音
- **WebSocket API** - 实时通信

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
make setup-conda
# 或手动执行:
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
- 前端: http://localhost:5173
- 后端 API: http://localhost:8000
- API 文档: http://localhost:8000/docs
- WebSocket: ws://localhost:8000/ws/realtime

## 🔧 配置说明

### 环境变量 (.env)
```env
# MIMO ASR 配置
MIMO_API_KEY=your_mimo_api_key
MIMO_BASE_URL=https://api.xiaomimimo.com

# ffmpeg 路径 (Windows)
FFMPEG_PATH=ffmpeg

# 音频配置
SAMPLE_RATE=16000
MAX_AUDIO_SIZE_MB=50
```

## 📁 项目结构
```
言之有物/
├── backend/                          # Python 后端
│   ├── main.py                      # FastAPI 入口
│   ├── config.py                    # 配置管理
│   ├── api/
│   │   ├── routes_analysis.py      # REST API 路由
│   │   └── routes_realtime.py      # WebSocket 实时分析
│   ├── services/
│   │   ├── asr_service.py          # MIMO ASR 语音识别
│   │   ├── acoustic_service.py     # Librosa 声学分析
│   │   ├── nlp_service.py          # NLP 文本分析
│   │   ├── scoring_service.py      # 综合评分
│   │   └── task_manager.py         # 异步任务管理
│   └── utils/
│       └── audio_utils.py          # 音频格式转换
│
├── frontend/                         # React 前端
│   └── src/
│       ├── components/
│       │   ├── common/             # 通用组件 (Layout, LoadingSpinner)
│       │   ├── Recorder/           # 录音组件
│       │   ├── Report/             # 报告可视化
│       │   └── Interview/          # 面试相关
│       ├── hooks/
│       │   ├── useRecorder.ts      # 录音 Hook
│       │   ├── useAnalysis.ts      # 文件分析 Hook
│       │   └── useRealtimeAnalysis.ts  # 实时分析 Hook
│       ├── utils/
│       │   └── format.ts          # 格式化工具函数
│       ├── api/
│       │   └── client.ts          # API 客户端
│       ├── styles/
│       │   └── globals.css        # 全局样式
│       └── pages/
│           ├── HomePage.tsx        # 首页
│           ├── RecordingPage.tsx   # 录音页
│           └── ReportPage.tsx      # 报告页
│
└── README.md
```

## 📊 API 接口

### WebSocket 实时分析（主要接口）
```
ws://localhost:8000/ws/realtime

客户端发送:
  - 二进制: 音频数据块 (PCM 16-bit, 16kHz, mono)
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

**言之有物** - 让每一句话都有力量 💪
