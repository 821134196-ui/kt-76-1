import type { TranscriptionSegment } from '../../../src/types';

class TextProcessingService {
  async processSegments(segments: TranscriptionSegment[]): Promise<TranscriptionSegment[]> {
    return segments.map(segment => ({
      ...segment,
      text: this.processText(segment.text),
    }));
  }

  processText(text: string): string {
    let processed = text;
    processed = this.addPunctuation(processed);
    processed = this.smoothText(processed);
    processed = this.filterSensitiveWords(processed);
    return processed;
  }

  private addPunctuation(text: string): string {
    let result = text;
    if (!result.match(/[。！？.!?]$/)) {
      result += '。';
    }
    return result;
  }

  private smoothText(text: string): string {
    const fillerWords = ['嗯', '啊', '那个', '这个', '就是说', '然后然后'];
    let result = text;
    fillerWords.forEach(word => {
      const regex = new RegExp(`(${word})+`, 'g');
      result = result.replace(regex, word);
    });
    return result;
  }

  private filterSensitiveWords(text: string): string {
    const sensitiveWords = ['敏感词1', '敏感词2', '敏感词3'];
    let result = text;
    sensitiveWords.forEach(word => {
      const regex = new RegExp(word, 'g');
      result = result.replace(regex, '*'.repeat(word.length));
    });
    return result;
  }

  correctTerminology(text: string, termMap: Map<string, string>): string {
    let result = text;
    termMap.forEach((correctTerm, wrongTerm) => {
      const regex = new RegExp(wrongTerm, 'g');
      result = result.replace(regex, correctTerm);
    });
    return result;
  }

  extractKeywords(text: string, count = 10): string[] {
    const words = text.split(/[，。！？、\s]+/);
    const wordCount = new Map<string, number>();
    
    words.forEach(word => {
      if (word.length >= 2) {
        wordCount.set(word, (wordCount.get(word) || 0) + 1);
      }
    });

    return Array.from(wordCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([word]) => word);
  }
}

export const textProcessingService = new TextProcessingService();
