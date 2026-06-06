import { create } from 'zustand';
import type { Meeting, Audio, Transcription, Summary, TaskStatus } from '../types';

interface AppState {
  currentTeamId: string;
  currentUserId: string;
  meetings: Meeting[];
  currentMeeting: {
    meeting?: Meeting;
    audio?: Audio;
    transcription?: Transcription;
    summary?: Summary;
  } | null;
  isLoading: boolean;
  error: string | null;

  setMeetings: (meetings: Meeting[]) => void;
  setCurrentMeeting: (data: {
    meeting: Meeting;
    audio?: Audio;
    transcription?: Transcription;
    summary?: Summary;
  } | null) => void;
  updateMeetingStatus: (meetingId: string, status: TaskStatus) => void;
  updateTranscription: (transcription: Transcription) => void;
  updateSummary: (summary: Summary) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentTeamId: 'default_team',
  currentUserId: 'default_user',
  meetings: [],
  currentMeeting: null,
  isLoading: false,
  error: null,

  setMeetings: (meetings) => set({ meetings }),
  setCurrentMeeting: (data) => set({ currentMeeting: data }),
  
  updateMeetingStatus: (meetingId, status) =>
    set((state) => ({
      meetings: state.meetings.map((m) =>
        m.id === meetingId ? { ...m, status } : m
      ),
      currentMeeting: state.currentMeeting?.meeting?.id === meetingId
        ? {
            ...state.currentMeeting,
            meeting: { ...state.currentMeeting.meeting, status },
          }
        : state.currentMeeting,
    })),

  updateTranscription: (transcription) =>
    set((state) => ({
      currentMeeting: state.currentMeeting
        ? { ...state.currentMeeting, transcription }
        : null,
    })),

  updateSummary: (summary) =>
    set((state) => ({
      currentMeeting: state.currentMeeting
        ? { ...state.currentMeeting, summary }
        : null,
    })),

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));
