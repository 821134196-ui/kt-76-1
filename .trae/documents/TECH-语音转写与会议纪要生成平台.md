## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 (Frontend)"
        A1["React SPA"]
        A2["状态管理 (Zustand)"]
        A3["路由 (React Router)"]
        A4["UI组件库 (Tailwind + Radix)"]
    end
    
    subgraph "后端服务层 (Backend Services)"
        B1["API Gateway (Express)"]
        B2["音频处理模块"]
        B3["转写编排模块"]
        B4["文本后处理模块"]
        B5["纪要生成模块"]
        B6["任务队列模块"]
        B7["检索模块"]
        B8["协作编辑模块"]
        B9["权限与配额模块"]
    end
    
    subgraph "外部服务抽象 (External Services)"
        C1["ASR Provider 接口"]
        C2["LLM Provider 接口"]
        C3["存储 Provider 接口"]
    end
    
    subgraph "数据层 (Data Layer)"
        D1["PostgreSQL (业务数据)"]
        D2["Redis (缓存/队列)"]
        D3["对象存储 (音频文件)"]
        D4["Elasticsearch (全文检索)"]
    end
    
    A1 --> B1
    B1 --> B2
    B1 --> B3
    B1 --> B4
    B1 --> B5
    B1 --> B6
    B1 --> B7
    B1 --> B8
    B1 --> B9
    
    B3 --> C1
    B5 --> C2
    B2 --> C3
    
    B2 --> D3
    B3 --> D1
    B6 --> D2
    B7 --> D4
    B8 --> D1
    B9 --> D1
```

## 2. 技术栈说明

### 2.1 前端技术
- **框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式**: TailwindCSS@3 + PostCSS
- **状态管理**: Zustand
- **路由**: React Router@6
- **UI组件**: Radix UI (Headless) + Lucide Icons
- **音频处理**: Web Audio API + wavesurfer.js
- **富文本编辑**: Tiptap

### 2.2 后端技术
- **框架**: Express@4 + TypeScript
- **任务队列**: BullMQ (Redis)
- **ORM**: Prisma
- **认证**: JWT

### 2.3 数据存储
- **关系型数据库**: PostgreSQL
- **缓存/消息队列**: Redis@7
- **全文检索**: Elasticsearch
- **对象存储**: 本地存储/MinIO (可扩展到S3)

## 3. 模块架构说明

### 3.1 目录结构
```
src/
├── frontend/
│   ├── src/
│   │   ├── components/          # 共享组件
│   │   ├── pages/               # 页面组件
│   │   ├── stores/              # Zustand 状态
│   │   ├── hooks/               # 自定义 Hooks
│   │   ├── services/            # API 服务
│   │   ├── types/               # TypeScript 类型
│   │   └── utils/               # 工具函数
│   └── package.json
│
└── backend/
    ├── src/
    │   ├── modules/
    │   │   ├── audio/           # 音频处理模块
    │   │   ├── transcription/   # 转写编排模块
    │   │   ├── text-processing/ # 文本后处理模块
    │   │   ├── summary/         # 纪要生成模块
    │   │   ├── collaboration/   # 协作编辑模块
    │   │   ├── search/          # 检索模块
    │   │   ├── task-queue/      # 任务队列模块
    │   │   └── permissions/     # 权限配额模块
    │   ├── providers/           # 外部服务抽象
    │   │   ├── asr/             # ASR 接口
    │   │   ├── llm/             # LLM 接口
    │   │   └── storage/         # 存储接口
    │   ├── common/              # 共享代码
    │   └── server.ts
    └── package.json
```

### 3.2 核心模块设计

#### 音频处理模块 (audio)
- **职责**: 音频格式转换、降噪、分段、波形生成
- **关键接口**:
  ```typescript
  interface AudioProcessor {
    convert(input: AudioInput): Promise<AudioOutput>;
    denoise(input: AudioInput): Promise<AudioOutput>;
    segment(input: AudioInput, options: SegmentOptions): Promise<AudioSegment[]>;
    generateWaveform(input: AudioInput): Promise<WaveformData>;
  }
  ```

#### 转写编排模块 (transcription)
- **职责**: 转写任务编排、ASR调用、说话人分离、时间戳对齐
- **关键流程**: 音频分片 -> 并行转写 -> 结果合并 -> 说话人标注

#### 文本后处理模块 (text-processing)
- **职责**: 标点恢复、顺滑处理、敏感词过滤、术语纠错、关键词提取
- **管道模式**: `punctuation -> smoothing -> sensitive-filter -> term-correction -> keyword-extraction`

#### 纪要生成模块 (summary)
- **职责**: 调用LLM生成结构化会议纪要
- **输出结构**: 摘要、待办事项、决议、议题分段

#### 任务队列模块 (task-queue)
- **职责**: 异步任务管理、失败重试、优先级调度
- **重试策略**: 指数退避 + 最大重试次数

## 4. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| / | 工作台 | 上传区域 + 任务列表 |
| /meetings | 会议库 | 会议列表 + 检索筛选 |
| /meetings/:id | 会议详情 | 转写编辑 + 纪要生成 |
| /meetings/:id/edit | 编辑页面 | 富文本编辑 + 音频联动 |
| /team | 团队空间 | 成员管理 + 配额管理 |
| /settings | 个人设置 | 个人信息 + 偏好设置 |

## 5. API 接口定义

### 5.1 音频相关
```typescript
// 上传音频
POST /api/audio/upload
Request: FormData { file: File, title: string }
Response: { id: string, status: 'uploaded', url: string }

// 音频预处理
POST /api/audio/:id/preprocess
Response: { taskId: string, status: 'processing' }
```

### 5.2 转写相关
```typescript
// 发起转写
POST /api/transcriptions
Request: { audioId: string, config: TranscriptionConfig }
Response: { taskId: string, status: 'queued' }

// 获取转写结果
GET /api/transcriptions/:taskId
Response: {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  segments: TranscriptionSegment[];
  speakers: Speaker[];
}
```

### 5.3 纪要相关
```typescript
// 生成纪要
POST /api/summaries
Request: { transcriptionId: string, options: SummaryOptions }
Response: { taskId: string, status: 'generating' }

// 获取纪要
GET /api/summaries/:taskId
Response: {
  summary: string;
  actionItems: ActionItem[];
  decisions: Decision[];
  topics: Topic[];
}
```

### 5.4 检索相关
```typescript
// 搜索会议
GET /api/search/meetings?q=:query
Request: { q: string, filters: SearchFilters }
Response: { results: Meeting[], total: number }
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    TEAM ||--o{ TEAM_MEMBER : has
    TEAM ||--o{ MEETING : owns
    TEAM ||--o{ QUOTA : has
    USER ||--o{ TEAM_MEMBER : belongs
    USER ||--o{ MEETING : created
    MEETING ||--o| AUDIO : has
    MEETING ||--o| TRANSCRIPTION : has
    MEETING ||--o| SUMMARY : has
    TRANSCRIPTION ||--o{ TRANSCRIPTION_SEGMENT : contains
    TRANSCRIPTION_SEGMENT ||--o| SPEAKER : labelled
    SUMMARY ||--o{ ACTION_ITEM : has
    SUMMARY ||--o{ DECISION : has
    SUMMARY ||--o{ TOPIC : has
    MEETING ||--o{ COMMENT : has
    USER ||--o{ COMMENT : wrote
    TASK_QUEUE ||--o| TASK_RETRY_LOG : logs
```

### 6.2 核心数据表

```sql
-- 团队表
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 会议表
CREATE TABLE meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id),
  created_by UUID REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  duration_seconds INTEGER,
  status VARCHAR(50) NOT NULL DEFAULT 'created',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 音频表
CREATE TABLE audios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID REFERENCES meetings(id),
  file_url VARCHAR(500) NOT NULL,
  file_size_bytes BIGINT,
  format VARCHAR(20),
  duration_seconds INTEGER,
  waveform_data JSONB
);

-- 转写表
CREATE TABLE transcriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID REFERENCES meetings(id),
  status VARCHAR(50) NOT NULL DEFAULT 'queued',
  language VARCHAR(10) DEFAULT 'zh-CN',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- 转写片段表
CREATE TABLE transcription_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transcription_id UUID REFERENCES transcriptions(id),
  speaker_id UUID REFERENCES speakers(id),
  start_time REAL NOT NULL,
  end_time REAL NOT NULL,
  text TEXT NOT NULL,
  confidence REAL,
  word_timestamps JSONB
);

-- 说话人表
CREATE TABLE speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID REFERENCES meetings(id),
  label VARCHAR(50) NOT NULL,
  name VARCHAR(100),
  color VARCHAR(20)
);

-- 纪要表
CREATE TABLE summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID REFERENCES meetings(id),
  transcription_id UUID REFERENCES transcriptions(id),
  summary_text TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 待办事项表
CREATE TABLE action_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  summary_id UUID REFERENCES summaries(id),
  assignee VARCHAR(100),
  content TEXT NOT NULL,
  due_date DATE,
  status VARCHAR(50) DEFAULT 'pending'
);

-- 任务队列表
CREATE TABLE task_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  priority INTEGER DEFAULT 0,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT
);
```

## 7. 异步流水线设计

### 7.1 转写任务流水线

```mermaid
stateDiagram-v2
    [*] --> Pending: 任务入队
    Pending --> AudioPreprocessing: 开始执行
    AudioPreprocessing --> Transcribing: 预处理完成
    AudioPreprocessing --> Failed: 预处理失败
    Transcribing --> PostProcessing: 转写完成
    Transcribing --> Failed: 转写失败
    PostProcessing --> SummaryGenerating: 后处理完成
    PostProcessing --> Failed: 后处理失败
    SummaryGenerating --> Completed: 纪要生成完成
    SummaryGenerating --> Failed: 纪要生成失败
    Failed --> Pending: 重试 (retry_count < max_retries)
    Failed --> [*]: 超过最大重试次数
    Completed --> [*]
```

### 7.2 失败重试策略

- **重试次数**: 默认3次，可配置
- **退避策略**: 指数退避 (1s, 2s, 4s, 8s...)
- **重试条件**: 网络错误、服务超时、资源不足
- **死信队列**: 超过最大重试次数的任务进入死信队列，需人工介入

## 8. 外部服务抽象

### 8.1 ASR 服务接口

```typescript
// ASR Provider 接口 - 可替换实现 (阿里云/腾讯云/OpenAI Whisper)
interface ASRProvider {
  transcribe(
    audioUrl: string,
    options: TranscribeOptions
  ): Promise<TranscriptionResult>;
  
  getSpeakers(
    audioUrl: string,
    options: DiarizationOptions
  ): Promise<SpeakerDiarizationResult>;
}

// Stub 实现 - 用于开发测试
class StubASRProvider implements ASRProvider {
  async transcribe(audioUrl: string, options: TranscribeOptions) {
    return {
      segments: [
        { start: 0, end: 5.2, text: "大家好，今天我们来讨论项目进度", speaker: "speaker_1" },
        { start: 5.5, end: 12.1, text: "好的，先由我来汇报一下前端的进展", speaker: "speaker_2" }
      ]
    };
  }
}
```

### 8.2 LLM 服务接口

```typescript
// LLM Provider 接口 - 可替换实现 (GPT/ Claude/通义千问)
interface LLMProvider {
  chatCompletion(
    messages: ChatMessage[],
    options: CompletionOptions
  ): Promise<ChatCompletionResult>;
  
  streamCompletion(
    messages: ChatMessage[],
    options: CompletionOptions
  ): AsyncGenerator<string, void, unknown>;
}

// Stub 实现
class StubLLMProvider implements LLMProvider {
  async chatCompletion(messages, options) {
    return {
      content: "本次会议主要讨论了项目进度，前端开发已完成80%..."
    };
  }
}
```

### 8.3 存储服务接口

```typescript
// 存储 Provider 接口 - 可替换实现 (本地/S3/MinIO)
interface StorageProvider {
  upload(file: File, key: string): Promise<UploadResult>;
  download(key: string): Promise<Buffer>;
  getUrl(key: string, expiresIn?: number): Promise<string>;
  delete(key: string): Promise<void>;
}
```
