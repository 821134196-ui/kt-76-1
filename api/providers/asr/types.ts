export interface TranscribeOptions {
  language?: string;
  enableDiarization?: boolean;
  speakerCount?: number;
  hotWords?: string[];
  enableWordTimestamps?: boolean;
}

export interface ASRSegment {
  start: number;
  end: number;
  text: string;
  speaker?: string;
  confidence?: number;
  words?: Array<{ word: string; start: number; end: number }>;
}

export interface TranscriptionResult {
  segments: ASRSegment[];
  language: string;
  duration: number;
}

export interface DiarizationSpeaker {
  label: string;
  startTime: number;
  endTime: number;
}

export interface DiarizationResult {
  speakers: DiarizationSpeaker[];
  speakerCount: number;
}

export interface ASRProvider {
  transcribe(
    audioUrl: string,
    options?: TranscribeOptions
  ): Promise<TranscriptionResult>;

  diarize(
    audioUrl: string,
    options?: { speakerCount?: number }
  ): Promise<DiarizationResult>;
}
