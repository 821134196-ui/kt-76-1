export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'created' | 'pending' | 'queued' | 'processing' | 'completed' | 'failed';

export interface Meeting {
  id: string;
  teamId: string;
  createdBy: string;
  title: string;
  durationSeconds?: number;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Audio {
  id: string;
  meetingId: string;
  fileUrl: string;
  fileName: string;
  fileSizeBytes: number;
  format: string;
  durationSeconds?: number;
  waveformData?: number[];
  createdAt: string;
}

export interface Speaker {
  id: string;
  meetingId: string;
  label: string;
  name?: string;
  color: string;
}

export interface TranscriptionSegment {
  id: string;
  transcriptionId: string;
  speakerId?: string;
  speakerLabel?: string;
  startTime: number;
  endTime: number;
  text: string;
  confidence?: number;
  wordTimestamps?: Array<{ word: string; start: number; end: number }>;
}

export interface Transcription {
  id: string;
  meetingId: string;
  audioId: string;
  status: TaskStatus;
  language: string;
  segments: TranscriptionSegment[];
  speakers: Speaker[];
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ActionItem {
  id: string;
  summaryId: string;
  assignee?: string;
  content: string;
  dueDate?: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface Decision {
  id: string;
  summaryId: string;
  content: string;
  context?: string;
}

export interface Topic {
  id: string;
  summaryId: string;
  title: string;
  content?: string;
  startTime?: number;
}

export interface Summary {
  id: string;
  meetingId: string;
  transcriptionId: string;
  summaryText: string;
  status: TaskStatus;
  actionItems: ActionItem[];
  decisions: Decision[];
  topics: Topic[];
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface TaskQueue {
  id: string;
  type: 'transcription' | 'summary' | 'audio_preprocess';
  payload: Record<string, unknown>;
  status: TaskStatus;
  priority: number;
  retryCount: number;
  maxRetries: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface SearchFilters {
  query?: string;
  speakerId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface SearchResult<T> {
  results: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type ExportFormat = 'word' | 'markdown' | 'pdf';

export interface QuotaUsage {
  teamId: string;
  transcriptionMinutesUsed: number;
  transcriptionMinutesLimit: number;
  meetingsCount: number;
  meetingsLimit: number;
}
