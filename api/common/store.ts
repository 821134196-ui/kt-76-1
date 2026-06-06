import type {
  Meeting,
  Audio,
  Transcription,
  Summary,
  TranscriptionSegment,
  Speaker,
  ActionItem,
  Decision,
  Topic,
  TaskQueue,
} from '../../src/types';

class InMemoryStore {
  private meetings: Map<string, Meeting> = new Map();
  private audios: Map<string, Audio> = new Map();
  private transcriptions: Map<string, Transcription> = new Map();
  private summaries: Map<string, Summary> = new Map();
  private transcriptionSegments: Map<string, TranscriptionSegment[]> = new Map();
  private speakers: Map<string, Speaker[]> = new Map();
  private taskQueue: Map<string, TaskQueue> = new Map();

  generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  now(): string {
    return new Date().toISOString();
  }

  getMeetings(teamId: string): Meeting[] {
    return Array.from(this.meetings.values())
      .filter(m => m.teamId === teamId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getMeeting(id: string): Meeting | undefined {
    return this.meetings.get(id);
  }

  createMeeting(data: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>): Meeting {
    const id = this.generateId();
    const now = this.now();
    const meeting: Meeting = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.meetings.set(id, meeting);
    return meeting;
  }

  updateMeeting(id: string, data: Partial<Meeting>): Meeting | undefined {
    const meeting = this.meetings.get(id);
    if (!meeting) return undefined;
    const updated = { ...meeting, ...data, updatedAt: this.now() };
    this.meetings.set(id, updated);
    return updated;
  }

  createAudio(data: Omit<Audio, 'id' | 'createdAt'>): Audio {
    const id = this.generateId();
    const audio: Audio = {
      ...data,
      id,
      createdAt: this.now(),
    };
    this.audios.set(id, audio);
    return audio;
  }

  getAudio(id: string): Audio | undefined {
    return this.audios.get(id);
  }

  getAudioByMeeting(meetingId: string): Audio | undefined {
    return Array.from(this.audios.values()).find(a => a.meetingId === meetingId);
  }

  createTranscription(
    data: Omit<Transcription, 'id' | 'createdAt' | 'segments' | 'speakers'>
  ): Transcription {
    const id = this.generateId();
    const transcription: Transcription = {
      ...data,
      id,
      createdAt: this.now(),
      segments: [],
      speakers: [],
    };
    this.transcriptions.set(id, transcription);
    return transcription;
  }

  getTranscription(id: string): Transcription | undefined {
    return this.transcriptions.get(id);
  }

  getTranscriptionByMeeting(meetingId: string): Transcription | undefined {
    return Array.from(this.transcriptions.values()).find(t => t.meetingId === meetingId);
  }

  updateTranscription(id: string, data: Partial<Transcription>): Transcription | undefined {
    const transcription = this.transcriptions.get(id);
    if (!transcription) return undefined;
    const updated = { ...transcription, ...data };
    this.transcriptions.set(id, updated);
    return updated;
  }

  setTranscriptionSegments(transcriptionId: string, segments: TranscriptionSegment[]): void {
    this.transcriptionSegments.set(transcriptionId, segments);
    const transcription = this.transcriptions.get(transcriptionId);
    if (transcription) {
      transcription.segments = segments;
    }
  }

  setTranscriptionSpeakers(transcriptionId: string, speakers: Speaker[]): void {
    this.speakers.set(transcriptionId, speakers);
    const transcription = this.transcriptions.get(transcriptionId);
    if (transcription) {
      transcription.speakers = speakers;
    }
  }

  createSummary(
    data: Omit<Summary, 'id' | 'createdAt' | 'actionItems' | 'decisions' | 'topics'>
  ): Summary {
    const id = this.generateId();
    const summary: Summary = {
      ...data,
      id,
      createdAt: this.now(),
      actionItems: [],
      decisions: [],
      topics: [],
    };
    this.summaries.set(id, summary);
    return summary;
  }

  getSummary(id: string): Summary | undefined {
    return this.summaries.get(id);
  }

  getSummaryByMeeting(meetingId: string): Summary | undefined {
    return Array.from(this.summaries.values()).find(s => s.meetingId === meetingId);
  }

  updateSummary(id: string, data: Partial<Summary>): Summary | undefined {
    const summary = this.summaries.get(id);
    if (!summary) return undefined;
    const updated = { ...summary, ...data };
    this.summaries.set(id, updated);
    return updated;
  }

  createTask(data: Omit<TaskQueue, 'id' | 'createdAt' | 'retryCount'>): TaskQueue {
    const id = this.generateId();
    const task: TaskQueue = {
      ...data,
      id,
      createdAt: this.now(),
      retryCount: 0,
    };
    this.taskQueue.set(id, task);
    return task;
  }

  getTask(id: string): TaskQueue | undefined {
    return this.taskQueue.get(id);
  }

  updateTask(id: string, data: Partial<TaskQueue>): TaskQueue | undefined {
    const task = this.taskQueue.get(id);
    if (!task) return undefined;
    const updated = { ...task, ...data };
    this.taskQueue.set(id, updated);
    return updated;
  }

  getPendingTasks(): TaskQueue[] {
    return Array.from(this.taskQueue.values())
      .filter(t => t.status === 'pending' || t.status === 'queued')
      .sort((a, b) => b.priority - a.priority);
  }

  searchMeetings(query: string, teamId: string): Meeting[] {
    const meetings = this.getMeetings(teamId);
    if (!query) return meetings;
    
    const lowerQuery = query.toLowerCase();
    return meetings.filter(m => 
      m.title.toLowerCase().includes(lowerQuery)
    );
  }
}

export const store = new InMemoryStore();

export function generateId(): string {
  return store.generateId();
}
