# 面试助手 - 代码架构与工作流程详解

> 本文档用于理解项目的整体架构、模块职责和数据流转过程。

---

## 一、系统整体架构

```
┌──────────────────────────────────────────────────────────────┐
│                        用户浏览器                              │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────────┐    │
│  │ 录音组件  │───▶│ WebSocket/HTTP│───▶│   报告可视化组件  │    │
│  │ AudioWorkl.│   │   通信层      │    │   ECharts 图表   │    │
│  └──────────┘    └──────┬───────┘    └──────────────────┘    │
└─────────────────────────┼────────────────────────────────────┘
                          │
                    WebSocket / REST API
                          │
┌─────────────────────────┼────────────────────────────────────┐
│                   FastAPI 后端 (Python)                       │
│                          │                                    │
│  ┌───────────┐    ┌──────┴───────┐    ┌──────────────────┐   │
│  │ 路由层    │    │   服务层      │    │   数据模型层      │   │
│  │           │    │              │    │   Pydantic        │   │
│  │ routes_   │───▶│ asr_service  │    │   schemas.py      │   │
│  │ analysis  │    │ acoustic_svc │    └──────────────────┘   │
│  │ routes_   │    │ nlp_service  │                           │
│  │ realtime  │    │ scoring_svc  │    ┌──────────────────┐   │
│  └───────────┘    │ task_manager │    │   外部服务        │   │
│                   └──────────────┘───▶│   MIMO ASR API   │   │
│                                       └──────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

### 核心技术选型

| 层级 | 技术 | 作用 |
|------|------|------|
| 前端框架 | Next.js 15 + React 19 | App Router 全栈框架 |
| 状态管理 | Zustand | 轻量响应式状态 |
| 样式方案 | Tailwind CSS 4 | 原子化 CSS，绿白配色 |
| 数据图表 | ECharts + echarts-for-react | 雷达图、折线图、面积图 |
| 音频采集 | AudioWorklet API | 浏览器原生 16kHz PCM 采集 |
| 后端框架 | FastAPI | 异步高性能 Web 框架 |
| 语音识别 | MIMO V2.5 ASR | 小米 AI 语音识别 API |
| 声学分析 | Librosa | 音频特征提取（基频、能量、停顿） |
| 中文分词 | Jieba | 关键词匹配、语气词检测 |
| 实时通信 | WebSocket | 低延迟双向数据传输 |

---

## 二、后端架构详解

### 2.1 入口与配置

#### `main.py` - 应用入口

```
create_app()
  ├── 创建 FastAPI 实例（带 lifespan 生命周期管理）
  ├── 配置 CORS 中间件（DEBUG 模式允许所有来源，生产模式使用白名单）
  ├── 注册路由:
  │   ├── analysis_router  → prefix="/api/v1"  (REST API)
  │   └── realtime_router  → 无前缀             (WebSocket)
  └── 定义 /health 健康检查端点
```

启动方式：`uvicorn` 运行 `main:app`，默认监听 `0.0.0.0:8000`，开发模式下开启热重载，启用 `ws="websockets"` 支持 WebSocket。

#### `config.py` - 配置管理

使用 `pydantic-settings` 的 `BaseSettings`，特点：
- 自动从 `.env` 文件读取环境变量
- `@lru_cache` 装饰器保证全局单例，避免重复读取
- 配置项包括：MIMO API Key、CORS 白名单、音频采样率等

```python
class Settings(BaseSettings):
    MIMO_API_KEY: str = ""          # 从 .env 读取
    SAMPLE_RATE: int = 16000        # 音频采样率
    CORS_ORIGINS: list[str] = [...] # 前端地址白名单
    model_config = {"env_file": ".env"}
```

### 2.2 数据模型层 - `models/schemas.py`

使用 Pydantic 定义所有数据结构，贯穿前后端通信：

```
schemas.py 数据模型关系图:

AnalysisMode (枚举)          JobStatus (枚举)
  ├── speech                   ├── processing
  └── interview                ├── completed
                               └── failed

ASRResult                     AcousticFeatures
├── text: str                 ├── speech_rate_wpm      ← 语速
├── segments: ASRSegment[]    ├── pauses: PauseEvent[] ← 停顿列表
└── confidence: float         ├── pitch_mean/std/range ← 音调
                              ├── energy_mean/std      ← 能量
                              ├── voicing_ratio        ← 有声占比
                              └── duration_s           ← 总时长

NLPFeatures                   AnalysisResult (最终输出)
├── filler_words: FillerWord[]├── 各维度分数 (speed/pause/filler/...)
├── keyword_hits/misses       ├── overall_score: float
├── structure: AnswerStructure├── acoustic: AcousticFeatures
│   └── STAR 四维检测结果     ├── nlp: NLPFeatures
└── total_chars               ├── transcript: str
                              └── suggestions: str[]
```

### 2.3 路由层

#### `routes_analysis.py` - REST API（文件上传模式）

三个端点：

| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/v1/analyze` | POST | 提交音频文件，创建异步分析任务 |
| `/api/v1/jobs/{job_id}` | GET | 查询任务状态和结果 |
| `/api/v1/presets/keywords` | GET | 获取 6 个岗位的关键词预设 |

**工作流程：**
```
1. 接收 multipart/form-data (音频文件 + 模式 + 岗位)
2. 验证文件类型 (WebM/WAV/OGG) 和大小 (<50MB)
3. 生成 UUID 作为 job_id
4. 调用 TaskManager.create_task() 启动后台异步任务
5. 立即返回 202 Accepted + job_id（不阻塞等待）
6. 前端通过轮询 GET /jobs/{job_id} 获取进度和结果
```

内置 6 个岗位关键词预设：Java后端、Python开发、前端开发、产品经理、数据分析师、算法工程师。

#### `routes_realtime.py` - WebSocket（实时分析模式）

核心类 `RealtimeSession` 管理一次完整的实时分析会话：

```
RealtimeSession 生命周期:

客户端连接 → 接收 config 命令 → 创建 Session
     │
     ├── 持续接收音频二进制数据 (AudioWorklet 每 0.5 秒发送)
     │   └── 累积到 audio_buffer
     │
     ├── 每 3 秒触发一次分析:
     │   ├── 将 buffer 转为 WAV 格式
     │   ├── 并行执行 ASR + 声学分析 (asyncio.gather)
     │   ├── 累积文本 → NLP 分析
     │   ├── 计算实时分数
     │   └── 发送 analysis_update 到前端
     │   └── 清空 buffer
     │
     ├── 收到 finalize 命令:
     │   └── 处理剩余 buffer → 返回 final_result
     │
     └── 收到 reset 命令:
         └── 重置会话状态
```

**WebSocket 协议：**
```
客户端 → 服务端:
  二进制: PCM 音频数据块
  文本:   {"action": "config", "mode": "speech|interview", ...}
          {"action": "finalize"}
          {"action": "reset"}

服务端 → 客户端:
  JSON:   {"type": "analysis_update", "scores": {...}, "suggestions": [...]}
          {"type": "final_result", ...}
          {"type": "config_ok" | "reset_ok" | "error"}
```

### 2.4 服务层（核心业务逻辑）

#### `asr_service.py` - MIMO ASR 语音识别

将音频发送到小米 MIMO API 进行语音转文字：

```
音频 bytes
    ↓
Base64 编码 → 构造 data:audio/wav;base64,... 格式
    ↓
调用 MIMO API: POST /v1/chat/completions
    ├── model: "mimo-v2.5-asr"
    ├── OpenAI 兼容格式 (messages + input_audio)
    └── asr_options.language: "zh"
    ↓
解析响应 → ASRResult { text, segments, confidence }
```

支持两种模式：
- **非流式** (`recognize`): 一次性返回完整结果，用于文件上传模式
- **流式** (`recognize_stream`): SSE 逐字返回，预留扩展

#### `acoustic_service.py` - Librosa 声学分析

在独立线程中执行（`asyncio.to_thread` 避免阻塞事件循环）：

```
WAV 音频数据
    ↓
保存临时文件 → librosa.load() 加载音频
    ↓
┌───────────────────────────────────────────┐
│  1. 基频提取 (_extract_pitch)              │
│     librosa.pyin(fmin=60, fmax=500)       │
│     → 逐帧 F0 值 (区分男声/女声频率范围)   │
│                                            │
│  2. 能量提取 (_extract_energy)             │
│     librosa.feature.rms(frame_length=2048) │
│     → 逐帧 RMS 能量值                      │
│                                            │
│  3. 有声段检测 (_calculate_voicing_ratio)  │
│     librosa.effects.split(top_db=30)       │
│     → 有声样本数 / 总样本数                │
│                                            │
│  4. 停顿检测 (_detect_pauses)              │
│     相邻有声段间隔 ≥ 300ms → 停顿事件      │
│     ≥ 1500ms → 标记为非自然停顿            │
│                                            │
│  5. 音量突变检测 (_count_sudden_changes)   │
│     能量差分 > 均值+2σ → 突变              │
└───────────────────────────────────────────┘
    ↓
清理临时文件 → AcousticFeatures
```

#### `nlp_service.py` - NLP 文本分析

基于 ASR 转写的文本进行自然语言处理：

```
ASR 转写文本
    ↓
┌───────────────────────────────────────────────┐
│  1. 语气词检测 (_detect_filler_words)          │
│     词典: 高频(嗯/啊/呃) + 口语化(那个/就是说) │
│            + 口头禅(我觉得吧/怎么说呢)          │
│     → 逐词查找出现位置和次数                   │
│                                                │
│  2. 关键词匹配 (_match_keywords)               │
│     jieba 分词 → 与目标岗位关键词比对          │
│     → 命中列表 + 未命中列表 + 命中率           │
│                                                │
│  3. STAR 结构分析 (_analyze_structure) [面试]   │
│     正则匹配四类模式:                           │
│     ├── Situation: "当时"/"有一次"/"面临.*问题" │
│     ├── Task:      "我的任务是"/"负责"/"目标是" │
│     ├── Action:    "我做了"/"通过.*方式"/"首先" │
│     └── Result:    "最终"/"提升了"/"达到了"     │
│     + 量化结果加分 (数字+百分比/倍数)          │
│     + 段落结构加分 (≥3段)                      │
│     → STAR 总分 0-100                          │
│                                                │
│  4. 文本统计                                   │
│     总字数、平均句长、重复词组检测 (2/3-gram)   │
└───────────────────────────────────────────────┘
    ↓
NLPFeatures
```

#### `scoring_service.py` - 综合评分引擎

将声学特征和 NLP 特征转化为 0-100 的分数：

```
                    ┌─────────────────────┐
                    │   ScoringEngine      │
                    └──────────┬──────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
   声学维度评分            NLP维度评分            综合评估
        │                      │                      │
  ┌─────┴─────┐         ┌─────┴─────┐         ┌─────┴─────┐
  │语速 score  │         │语气词 score│         │自信度 score│
  │180-280=95 │         │<2%=95     │         │加权6维度   │
  │停顿 score  │         │关键词 score│         │            │
  │5%-15%=95  │         │命中率×100  │         │结构 score  │
  │音调 score  │         │STAR score │         │(面试模式)  │
  │CV 0.15-0.4│         │四维+量化   │         │关键词 score│
  │能量 score  │         │           │         │(面试模式)  │
  │CV 0.2-0.5 │         └───────────┘         └───────────┘
  └───────────┘
        │                      │                      │
        └──────────────────────┼──────────────────────┘
                               │
                    加权求和 → overall_score
                    ┌─────────────────────┐
                    │ 演讲模式权重:        │
                    │ 语速15% 停顿10%     │
                    │ 语气词15% 音调10%   │
                    │ 能量10% 自信度20%   │
                    │                     │
                    │ 面试模式额外:        │
                    │ 结构10% 关键词10%   │
                    └─────────────────────┘
                               │
                    生成改进建议 → suggestions[]
```

**自信度评分算法：**
```
confidence = (
    pitch_score × 0.15    # 音调适度起伏
  + energy_score × 0.15   # 能量稳定
  + speed_score × 0.20    # 语速适中
  + pause_score × 0.15    # 停顿合理
  + filler_score × 0.20   # 语气词少
  + fluency_score × 0.15  # 句子流畅
) × 100
```

#### `task_manager.py` - 异步任务管理

管理文件上传模式的异步分析流程：

```
create_task()
    │
    ├── 初始化 JobResponse (status=processing)
    ├── asyncio.create_task(_run_analysis)
    └── 返回 (前端立即拿到 job_id)

_run_analysis() 执行流程:
    │
    ├── 阶段1: 音频预处理 + ASR + 声学分析 [并行]
    │   ├── convert_to_wav(audio_data)  ← ffmpeg 转码
    │   ├── asyncio.gather(
    │   │     MimoASR.recognize(wav),
    │   │     AcousticAnalyzer.analyze(wav)
    │   │   )
    │   └── 更新进度: asr=done, acoustic=done
    │
    ├── 阶段2: NLP 分析 [依赖 ASR 结果]
    │   ├── NLPAnalyzer.analyze(text, mode, keywords)
    │   └── 更新进度: nlp=done
    │
    ├── 阶段3: 综合评分
    │   ├── ScoringEngine.score(acoustic, nlp, asr, mode)
    │   └── 更新进度: scoring=done
    │
    └── 更新: status=completed, result=AnalysisResult
```

### 2.5 工具层

#### `utils/audio_utils.py` - 音频格式转换

使用 `ffmpeg` 将 WebM/OGG 等格式转换为 WAV（16kHz, mono, 16-bit），供 Librosa 分析使用。

---

## 三、前端架构详解

### 3.1 路由结构

```
app/layout.tsx (RootLayout + Metadata)
    │
    └── Next.js App Router (文件系统路由)
        │
        └── components/common/Layout.tsx  ← 公共布局 (导航栏 + children + Footer)
            ├── /               → page.tsx              首页，模式选择
            ├── /record/[mode]  → record/[mode]/page.tsx 录音页 (speech|interview)
            └── /report/[jobId] → report/[jobId]/page.tsx 分析报告页
```

### 3.2 页面组件

#### `page.tsx` - 首页

Hero 区域 + 模式选择卡片 + 核心技术介绍：
- **Hero**：绿色渐变背景、浮动粒子、声波动画
- **模式选择**：演讲练习卡片（emerald）/ 面试模拟卡片（green）
- **技术卡片**：MIMO ASR / Librosa 声学分析 / NLP 智能分析
- **底部 CTA**：号召行动按钮

#### `record/[mode]/page.tsx` - 录音页（核心页面）

这是整个应用最复杂的页面，管理两种输入模式：

```
RecordingPage 状态管理:
    │
    ├── method: 'realtime' | 'file'  ← 用户切换
    │
    ├── 实时分析模式 (realtime):
    │   ├── useRealtimeStore (Zustand)
    │   │   ├── connect() → 建立 WebSocket 连接
    │   │   ├── startRecording() → AudioWorklet 采集 PCM
    │   │   │   └── AudioWorkletNode 每 0.5 秒发送 Int16 PCM 到 WebSocket
    │   │   ├── stopRecording() → 停止 + 发送 finalize
    │   │   └── 接收 analysis_update → 更新 UI
    │   │
    │   └── 页面布局:
    │       ├── 左侧: 面试岗位设置 (面试模式)
    │       ├── 中间: 录音按钮 (大圆形) + 计时器 + 状态指示
    │       └── 右侧: LivePanel 实时分析面板
    │
    └── 文件上传模式 (file):
        ├── useAnalysisStore (Zustand)
        │   ├── submit() → POST /api/v1/analyze
        │   └── 轮询 GET /jobs/{jobId} → 获取结果
        │
        └── 页面布局:
            ├── 文件选择按钮
            ├── 分析中加载动画
            └── 完成后跳转 → /report/:jobId
```

#### `report/[jobId]/page.tsx` - 报告页

展示完整的分析结果，布局结构：

```
ReportPage 布局:
┌──────────────────────────────────────────┐
│  综合评分 (SVG 圆形进度环) │ 自信度 (ECharts 雷达图) │
├──────────────────────────────────────────┤
│  语速分析  │  停顿分析  │  语气词分析    │
├──────────────────────────────────────────┤
│  音调曲线图 (ECharts)  │  能量面积图 (ECharts)     │
├──────────────────────────────────────────┤
│  [面试模式] STAR结构  │  关键词命中       │
├──────────────────────────────────────────┤
│  转写文本 + 字数/语速/时长统计            │
├──────────────────────────────────────────┤
│  改进建议列表                             │
├──────────────────────────────────────────┤
│  [返回首页]  [重新录制]                   │
└──────────────────────────────────────────┘
```

数据获取方式：轮询 `GET /api/v1/jobs/{jobId}`，最多 60 秒，每秒一次。

### 3.3 Stores（Zustand 状态管理）

使用 Zustand 存放可复用的逻辑（等价于 Vue Composables / React Hooks）：

#### `realtime.ts` - 实时分析（核心）

管理 WebSocket 连接 + AudioWorklet PCM 采集：

```
useRealtimeStore
    │
    ├── 响应式状态: isConnected, isRecording, duration, updates[], latestUpdate
    │
    ├── connect(mode, jobTitle, keywords)
    │   ├── new WebSocket(url)  ← 支持环境变量 NEXT_PUBLIC_WS_URL
    │   │                         默认使用 window.location.hostname:8000
    │   ├── onopen → 发送 config 命令
    │   ├── onmessage → 解析 JSON → 更新 latestUpdate
    │   └── onerror/onclose → 更新连接状态 + 错误信息
    │
    ├── startRecording()
    │   ├── getUserMedia() ← 请求麦克风
    │   ├── new AudioContext()
    │   ├── await audioContext.audioWorklet.addModule('/audio-processor.js')
    │   │   └── AudioWorklet 处理器:
    │   │       ├── 从浏览器采样率 (48kHz) 线性插值重采样到 16kHz
    │   │       ├── Float32 → Int16 PCM 转换
    │   │       └── 每 0.5 秒 postMessage 发送 ArrayBuffer
    │   ├── 创建 MediaStreamSource → AudioWorkletNode 管线
    │   ├── workletNode.port.onmessage → ws.send(pcmBuffer)
    │   └── 不连接到 destination (避免回放麦克风)
    │
    ├── stopRecording()
    │   ├── 停止 MediaStream 轨道
    │   ├── 关闭 AudioContext
    │   └── ws.send({ action: 'finalize' })
    │
    └── reset() → 断开连接 + 重置状态
```

**为什么用 AudioWorklet 而不是 MediaRecorder？**

MediaRecorder 输出 WebM/Opus 编码音频，每个 chunk 不是独立的 WebM 文件，后端无法逐块解码。AudioWorklet 直接输出原始 PCM Int16 数据，后端可以立即写入 WAV 头进行分析，无需 ffmpeg 转换。

#### `analysis.ts` - 文件上传分析

管理异步分析任务的提交和轮询：

```
useAnalysisStore
    │
    ├── 响应式状态: job (JobResponse), isAnalyzing, error
    │
    ├── submit(audioBlob, mode, jobTitle, keywords)
    │   ├── submitAnalysis() → POST /api/v1/analyze
    │   ├── 获取 job_id
    │   └── startPolling(job_id)
    │
    ├── startPolling(jobId)
    │   └── setInterval(1000ms):
    │       ├── getJobStatus(jobId) → GET /api/v1/jobs/{jobId}
    │       ├── 更新 job 状态
    │       └── status === 'completed' || 'failed' → 停止轮询
    │
    └── reset()
```

### 3.4 API 客户端 - `lib/api.ts`

使用 `axios` 封装后端 API 调用，同时定义了所有 TypeScript 接口（与后端 Pydantic 模型一一对应）：

```typescript
// 三个 API 函数
submitAnalysis(audio, mode, jobTitle?, keywords?) → POST /analyze
getJobStatus(jobId)                                → GET /jobs/{jobId}
getKeywordPresets()                                → GET /presets/keywords
```

API 请求通过 Next.js rewrites 代理到后端（`/api/:path*` → `http://localhost:8000/api/:path*`），避免跨域问题。

### 3.5 组件结构

```
components/
└── common/
    ├── Layout.tsx          ← 导航栏 (玻璃态) + children + Footer
    ├── LoadingSpinner.tsx  ← 加载动画 (sm/md/lg 尺寸)
    └── WaveformHero.tsx    ← Canvas 实时波形绘制 (首页 Hero)
```

---

## 四、两条核心数据流

### 4.1 实时分析模式（主流程）

```
时序图:

用户点击"开始录音"
    │
    ▼
浏览器 AudioContext + AudioWorkletNode
    │ audio-processor.js 在独立线程运行:
    │   ├── 从 48kHz 线性插值重采样到 16kHz
    │   ├── Float32 → Int16 PCM 转换
    │   └── 每 0.5 秒 postMessage(ArrayBuffer)
    │
    ▼
主线程 workletNode.port.onmessage → WebSocket.send(pcmBuffer)
    │                                              │
    │                                              ▼
    │                                    服务端 RealtimeSession
    │                                              │
    │                                  audio_buffer.extend(pcm)
    │                                              │
    │                                  buffer ≥ 3秒?
    │                                     │
    │                                    YES
    │                                     │
    │                                  get_buffer_wav() ← 直接写 WAV 头
    │                                     │
    │                        ┌─────────────┴─────────────┐
    │                        │                           │
    │               asyncio.gather()              asyncio.gather()
    │                        │                           │
    │               MimoASR.recognize()       AcousticAnalyzer.analyze()
    │                        │                           │
    │               转写文本 text              声学特征 features
    │                        │                           │
    │                        └─────────────┬─────────────┘
    │                                      │
    │                              NLPAnalyzer.analyze(text)
    │                                      │
    │                              ScoringEngine.score()
    │                                      │
    ◀───────────── WebSocket.send_json(analysis_update) ◀─┘
    │
    ▼
前端 Store 更新 → LivePanel 响应式刷新
    │
    │  (循环: 每3秒一次分析更新)
    │
用户点击"停止录音"
    │
    ▼
停止 MediaStream + 关闭 AudioContext
WebSocket.send({action: "finalize"})
    │
    ▼
服务端处理剩余 buffer → 返回 final_result
```

### 4.2 文件上传模式

```
时序图:

用户选择音频文件 → audioBlob
    │
    ▼
POST /api/v1/analyze (FormData: audio + mode + keywords)
    │
    ▼
服务端: TaskManager.create_task()
    ├── 返回 202 + job_id
    │
    └── 后台异步执行:
        ├── 阶段1: ffmpeg转码 + ASR + 声学分析 [并行]
        ├── 阶段2: NLP分析
        └── 阶段3: 综合评分
            │
            └── 结果存入 _jobs[job_id]
    │
前端: 每秒轮询 GET /api/v1/jobs/{job_id}
    │
    ├── status=processing → 显示进度条
    ├── status=completed  → 跳转 /report/{jobId}
    └── status=failed     → 显示错误
    │
    ▼
ReportPage 加载 → 展示完整分析报告
```

---

## 五、关键设计决策

### 5.1 为什么用 WebSocket 做实时分析？

| 方案 | 优点 | 缺点 |
|------|------|------|
| HTTP 轮询 | 简单 | 延迟高、浪费带宽 |
| SSE (Server-Sent Events) | 服务端推送 | 单向通信，不能发音频 |
| **WebSocket** | **双向、低延迟** | 需要管理连接状态 |

实时模式需要：前端发送音频数据 + 后端推送分析结果，WebSocket 是最佳选择。

### 5.2 为什么 ASR 和声学分析并行执行？

```python
asr_task = asyncio.create_task(self.asr.recognize(wav_data))
acoustic_task = asyncio.create_task(self.acoustic.analyze(wav_data))
asr_result, acoustic_features = await asyncio.gather(asr_task, acoustic_task)
```

ASR（网络请求到 MIMO API）和声学分析（本地 Librosa 计算）互不依赖，并行执行可减少约 40% 的等待时间。

### 5.3 为什么声学分析用 `asyncio.to_thread`？

Librosa 是同步阻塞库，直接在 async 函数中调用会阻塞整个事件循环，导致其他 WebSocket 连接和 HTTP 请求卡住。`asyncio.to_thread` 将其放入线程池执行，不阻塞主事件循环。

### 5.4 前端为什么同时保留两种分析模式？

- **实时模式**：用户体验好，录完即看，但依赖稳定 WebSocket 连接
- **文件模式**：更稳定，适合网络不佳的场景，且支持上传已有音频文件

两种模式共享同一套后端服务，只是数据传输方式不同。

### 5.5 为什么用 AudioWorklet 而不是 MediaRecorder？

| 方案 | 音频格式 | 后端处理 | 实时性 |
|------|---------|---------|--------|
| MediaRecorder | WebM/Opus 编码 | 需要 ffmpeg 转码，chunk 不可独立解码 | 差 |
| **AudioWorklet** | **原始 PCM Int16** | **直接写 WAV 头，可立即分析** | **好** |

MediaRecorder 输出的 WebM 块不是独立文件，后端无法逐块解码。AudioWorklet 在独立线程中将麦克风音频重采样到 16kHz 并转为 Int16 PCM，后端收到的每一帧都是有效的原始音频数据。

```javascript
// audio-processor.js 核心逻辑
class AudioProcessor extends AudioWorkletProcessor {
  process(inputs) {
    // 1. 从浏览器采样率 (48kHz) 线性插值重采样到 16kHz
    // 2. Float32 → Int16 PCM 转换
    // 3. 每 0.5 秒 postMessage(ArrayBuffer) 到主线程
  }
}
```

### 5.6 评分体系设计

评分采用**区间映射 + 加权求和**的方式：

```
原始特征值 → 区间映射 (0-100分) → 加权求和 → 总分
```

每个维度的评分区间经过调参，例如语速 180-280 字/分钟映射为 95 分，偏离越远分数越低。权重分配反映了各维度对表达质量的影响程度（自信度权重最高 20%）。

### 5.7 为什么从 Vue 迁移到 Next.js？

| 考虑因素 | Vue 3 + Vite | Next.js (React) |
|---------|-------------|-----------------|
| SSR/SEO | 需要额外配置 | 内置支持 |
| 路由 | Vue Router 手动配置 | 文件系统自动路由 |
| 生态系统 | Vue 生态 | React 生态更丰富 |
| 部署 | SPA 需要额外服务 | Vercel/Node 一键部署 |

迁移后代码量显著减少（组件 → 单文件 page.tsx + store），状态管理从多个 composable 文件简化为两个 Zustand store。

---

## 六、项目目录结构与文件职责速查

```
言之有物/
├── backend/
│   ├── main.py              ← FastAPI 入口，应用创建与启动
│   ├── config.py            ← Settings 配置管理 (pydantic-settings)
│   ├── requirements.txt     ← Python 依赖清单
│   ├── api/
│   │   ├── routes_analysis.py  ← REST API (文件上传分析)
│   │   └── routes_realtime.py  ← WebSocket (实时分析)
│   ├── models/
│   │   └── schemas.py       ← Pydantic 数据模型 (前后端共享结构)
│   ├── services/
│   │   ├── asr_service.py   ← MIMO ASR 语音识别
│   │   ├── acoustic_service.py ← Librosa 声学特征分析
│   │   ├── nlp_service.py   ← Jieba NLP 文本分析
│   │   ├── scoring_service.py ← 综合评分引擎
│   │   └── task_manager.py  ← 异步任务生命周期管理
│   ├── utils/
│   │   └── audio_utils.py   ← ffmpeg 音频格式转换
│   └── tests/               ← 测试目录
│
├── frontend/
│   ├── public/
│   │   └── audio-processor.js  ← AudioWorklet 处理器 (16kHz PCM 采集)
│   ├── next.config.ts        ← Next.js 配置 (API 代理)
│   └── src/
│       ├── app/              ← Next.js App Router
│       │   ├── layout.tsx    ← 根布局 + Metadata
│       │   ├── globals.css   ← Tailwind + 全局样式 (绿白配色)
│       │   ├── page.tsx      ← 首页 (Hero + 功能卡片)
│       │   ├── record/
│       │   │   └── [mode]/
│       │   │       └── page.tsx  ← 录音页 (核心交互)
│       │   └── report/
│       │       └── [jobId]/
│       │           └── page.tsx  ← 分析报告 (ECharts)
│       ├── stores/           ← Zustand 状态管理
│       │   ├── realtime.ts   ← 实时分析 (WebSocket + AudioWorklet)
│       │   └── analysis.ts   ← 文件分析 (提交 + 轮询)
│       ├── lib/              ← 工具库
│       │   ├── api.ts        ← axios API 客户端 + TS 类型
│       │   └── format.ts     ← 格式化工具函数
│       └── components/
│           └── common/       ← 公共组件
│               ├── Layout.tsx      ← 导航栏 + Footer
│               ├── LoadingSpinner.tsx ← 加载动画
│               └── WaveformHero.tsx   ← Canvas 波形动画
│
├── .env.example              ← 环境变量模板
├── .gitignore                ← Git 忽略规则
├── README.md                 ← 项目说明
└── CODE_ARCHITECTURE.md      ← 本文档
```
