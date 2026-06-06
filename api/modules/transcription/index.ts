import { asrProvider } from '../../providers/asr';
import { store, generateId } from '../../common/store';
import type { TranscriptionSegment, Speaker, TaskQueue } from '../../../src/types';

const SPEAKER_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

class TranscriptionService {
  async createTranscription(
    meetingId: string,
    audioId: string,
    language = 'zh-CN'
  ): Promise<{ transcriptionId: string; taskId: string }> {
    const transcription = store.createTranscription({
      meetingId,
      audioId,
      status: 'queued',
      language,
    });

    return {
      transcriptionId: transcription.id,
      taskId: transcription.id,
    };
  }

  async processTranscription(task: TaskQueue): Promise<void> {
    const { transcriptionId, audioUrl } = task.payload as {
      transcriptionId: string;
      audioUrl: string;
    };

    store.updateTranscription(transcriptionId, { status: 'processing' });

    const result = await asrProvider.transcribe(audioUrl, {
      enableDiarization: true,
      enableWordTimestamps: true,
    });

    const uniqueSpeakerLabels = Array.from(new Set(result.segments.map(s => s.speaker).filter(Boolean)));
    
    const speakers: Speaker[] = uniqueSpeakerLabels.map((label, index) => ({
      id: generateId(),
      meetingId: '',
      label: label || `speaker_${index + 1}`,
      name: `发言人 ${index + 1}`,
      color: SPEAKER_COLORS[index % SPEAKER_COLORS.length],
    }));

    const speakerMap = new Map(speakers.map(s => [s.label, s.id]));

    const segments: TranscriptionSegment[] = result.segments.map((asrSegment, index) => ({
      id: generateId(),
      transcriptionId,
      speakerId: asrSegment.speaker ? speakerMap.get(asrSegment.speaker) : undefined,
      speakerLabel: asrSegment.speaker,
      startTime: asrSegment.start,
      endTime: asrSegment.end,
      text: asrSegment.text,
      confidence: asrSegment.confidence,
      wordTimestamps: asrSegment.words?.map(w => ({
        word: w.word,
        start: w.start,
        end: w.end,
      })),
    }));

    store.setTranscriptionSpeakers(transcriptionId, speakers);
    store.setTranscriptionSegments(transcriptionId, segments);
    
    store.updateTranscription(transcriptionId, {
      status: 'completed',
      completedAt: new Date().toISOString(),
    });

    const meeting = store.getMeeting(store.getTranscription(transcriptionId)?.meetingId || '');
    if (meeting) {
      store.updateMeeting(meeting.id, { status: 'completed' });
    }
  }

  getTranscription(id: string) {
    return store.getTranscription(id);
  }

  getTranscriptionByMeeting(meetingId: string) {
    return store.getTranscriptionByMeeting(meetingId);
  }

  updateSegment(transcriptionId: string, segmentId: string, text: string) {
    const transcription = store.getTranscription(transcriptionId);
    if (!transcription) return null;

    const updatedSegments = transcription.segments.map(s =>
      s.id === segmentId ? { ...s, text } : s
    );

    store.setTranscriptionSegments(transcriptionId, updatedSegments);
    return updatedSegments.find(s => s.id === segmentId);
  }

  updateSpeaker(transcriptionId: string, speakerId: string, name: string) {
    const transcription = store.getTranscription(transcriptionId);
    if (!transcription) return null;

    const updatedSpeakers = transcription.speakers.map(s =>
      s.id === speakerId ? { ...s, name } : s
    );

    store.setTranscriptionSpeakers(transcriptionId, updatedSpeakers);
    return updatedSpeakers.find(s => s.id === speakerId);
  }
}

export const transcriptionService = new TranscriptionService();
