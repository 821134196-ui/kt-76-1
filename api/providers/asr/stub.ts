import type {
  ASRProvider,
  TranscribeOptions,
  TranscriptionResult,
  DiarizationResult,
} from './types';

const MOCK_SEGMENTS = [
  { start: 0, end: 4.5, text: '大家好，今天我们来召开项目周会。', speaker: 'speaker_1' },
  { start: 5.2, end: 12.0, text: '首先我来汇报一下前端开发的进展情况。', speaker: 'speaker_2' },
  { start: 12.5, end: 20.3, text: '目前主要功能模块已经完成了80%，包括用户登录、会议列表、上传功能等。', speaker: 'speaker_2' },
  { start: 21.0, end: 28.5, text: '下周我们计划完成转写编辑页面和纪要生成功能。', speaker: 'speaker_2' },
  { start: 29.0, end: 35.0, text: '好的，前端进度不错。后端这边呢？', speaker: 'speaker_1' },
  { start: 35.5, end: 45.0, text: '后端API基本都开发完了，包括音频上传、转写任务队列、ASR和LLM的集成。', speaker: 'speaker_3' },
  { start: 45.5, end: 55.0, text: '我们用Stub模式实现了ASR和LLM接口，方便后续切换到真实服务。', speaker: 'speaker_3' },
  { start: 55.5, end: 62.0, text: '很好，那我们下周可以进行集成测试了。', speaker: 'speaker_1' },
  { start: 62.5, end: 70.0, text: '还有一个事情，我们需要确定一下上线的时间节点。', speaker: 'speaker_1' },
  { start: 70.5, end: 78.0, text: '我建议下周五进行内部测试，然后再用一周时间修复bug，下下周一正式上线。', speaker: 'speaker_3' },
  { start: 78.5, end: 85.0, text: '可以，这个时间表比较合理。大家有没有其他问题？', speaker: 'speaker_1' },
  { start: 85.5, end: 90.0, text: '没有了，我们按照这个计划执行。', speaker: 'speaker_2' },
];

export class StubASRProvider implements ASRProvider {
  async transcribe(
    _audioUrl: string,
    options?: TranscribeOptions
  ): Promise<TranscriptionResult> {
    await this.delay(1500);

    const segments = MOCK_SEGMENTS.map(s => ({
      ...s,
      confidence: 0.85 + Math.random() * 0.15,
      words: options?.enableWordTimestamps
        ? this.generateWordTimestamps(s.text, s.start, s.end)
        : undefined,
    }));

    return {
      segments,
      language: options?.language || 'zh-CN',
      duration: 90,
    };
  }

  async diarize(
    _audioUrl: string,
    options?: { speakerCount?: number }
  ): Promise<DiarizationResult> {
    await this.delay(800);

    const speakerCount = options?.speakerCount || 3;
    const speakers = [];

    for (let i = 0; i < speakerCount; i++) {
      speakers.push({
        label: `speaker_${i + 1}`,
        startTime: i * 20,
        endTime: (i + 1) * 20,
      });
    }

    return {
      speakers,
      speakerCount,
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private generateWordTimestamps(
    text: string,
    start: number,
    end: number
  ) {
    const words = text.split('');
    const duration = end - start;
    const wordDuration = duration / words.length;

    return words.map((word, i) => ({
      word,
      start: start + i * wordDuration,
      end: start + (i + 1) * wordDuration,
    }));
  }
}

export const asrProvider = new StubASRProvider();
