import { store } from '../../common/store';
import type { Audio } from '../../../src/types';

class AudioService {
  async uploadAudio(
    meetingId: string,
    fileName: string,
    fileSize: number,
    fileBuffer: Buffer
  ): Promise<Audio> {
    const format = this.getFileFormat(fileName);
    const waveformData = this.generateMockWaveform();

    const audio = store.createAudio({
      meetingId,
      fileUrl: `/uploads/${meetingId}/${fileName}`,
      fileName,
      fileSizeBytes: fileSize,
      format,
      durationSeconds: 90,
      waveformData,
    });

    return audio;
  }

  async preprocessAudio(_audioId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  generateWaveform(_audioUrl: string): Promise<number[]> {
    return Promise.resolve(this.generateMockWaveform());
  }

  getAudio(id: string): Audio | undefined {
    return store.getAudio(id);
  }

  getAudioByMeeting(meetingId: string): Audio | undefined {
    return store.getAudioByMeeting(meetingId);
  }

  private getFileFormat(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase() || 'unknown';
    const formatMap: Record<string, string> = {
      mp3: 'mp3',
      wav: 'wav',
      m4a: 'm4a',
      aac: 'aac',
      flac: 'flac',
      ogg: 'ogg',
    };
    return formatMap[ext] || ext;
  }

  private generateMockWaveform(): number[] {
    const samples = 100;
    const waveform: number[] = [];
    for (let i = 0; i < samples; i++) {
      waveform.push(0.2 + Math.random() * 0.8);
    }
    return waveform;
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}

export const audioService = new AudioService();
