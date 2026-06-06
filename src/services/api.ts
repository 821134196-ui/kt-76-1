import type {
  Meeting,
  Audio,
  Transcription,
  Summary,
  TaskQueue,
  SearchResult,
} from '../types';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  meetings: {
    list: (q?: string): Promise<SearchResult<Meeting>> =>
      request(`/meetings${q ? `?q=${encodeURIComponent(q)}` : ''}`),

    create: (title: string): Promise<Meeting> =>
      request('/meetings', {
        method: 'POST',
        body: JSON.stringify({ title }),
      }),

    get: (id: string): Promise<{
      meeting: Meeting;
      audio?: Audio;
      transcription?: Transcription;
      summary?: Summary;
    }> => request(`/meetings/${id}`),

    upload: (meetingId: string, fileName: string, fileSize: number): Promise<Audio> =>
      request(`/meetings/${meetingId}/upload`, {
        method: 'POST',
        body: JSON.stringify({ fileName, fileSize }),
      }),

    transcribe: (meetingId: string): Promise<{
      transcriptionId: string;
      taskId: string;
      status: string;
    }> =>
      request(`/meetings/${meetingId}/transcribe`, {
        method: 'POST',
      }),

    summarize: (meetingId: string): Promise<{
      summaryId: string;
      taskId: string;
      status: string;
    }> =>
      request(`/meetings/${meetingId}/summarize`, {
        method: 'POST',
      }),

    getTask: (taskId: string): Promise<TaskQueue> =>
      request(`/meetings/tasks/${taskId}`),

    exportMarkdown: (meetingId: string): Promise<string> =>
      fetch(`${API_BASE}/meetings/${meetingId}/summary/export`).then(r => r.text()),
  },

  search: {
    meetings: (q: string): Promise<SearchResult<Meeting>> =>
      request(`/search/meetings?q=${encodeURIComponent(q)}`),
  },
};
