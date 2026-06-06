import { llmProvider } from '../../providers/llm';
import { store, generateId } from '../../common/store';
import type { ActionItem, Decision, Topic, TaskQueue } from '../../../src/types';

class SummaryService {
  async createSummary(
    meetingId: string,
    transcriptionId: string
  ): Promise<{ summaryId: string; taskId: string }> {
    const summary = store.createSummary({
      meetingId,
      transcriptionId,
      summaryText: '',
      status: 'queued',
    });

    return {
      summaryId: summary.id,
      taskId: summary.id,
    };
  }

  async processSummary(task: TaskQueue): Promise<void> {
    const { summaryId, transcriptionId } = task.payload as {
      summaryId: string;
      transcriptionId: string;
    };

    store.updateSummary(summaryId, { status: 'processing' });

    const transcription = store.getTranscription(transcriptionId);
    if (!transcription) {
      throw new Error('Transcription not found');
    }

    const fullText = transcription.segments
      .map(s => `[${s.speakerLabel || 'unknown'}] ${s.text}`)
      .join('\n');

    const result = await llmProvider.generateMeetingSummary?.(fullText);

    if (!result) {
      throw new Error('Failed to generate summary');
    }

    const actionItems: ActionItem[] = result.actionItems.map(item => ({
      id: generateId(),
      summaryId,
      assignee: item.assignee,
      content: item.content,
      dueDate: item.dueDate,
      status: 'pending',
    }));

    const decisions: Decision[] = result.decisions.map(item => ({
      id: generateId(),
      summaryId,
      content: item.content,
      context: item.context,
    }));

    const topics: Topic[] = result.topics.map(item => ({
      id: generateId(),
      summaryId,
      title: item.title,
      content: item.content,
      startTime: item.startTime,
    }));

    store.updateSummary(summaryId, {
      summaryText: result.summary,
      actionItems,
      decisions,
      topics,
      status: 'completed',
      completedAt: new Date().toISOString(),
    });
  }

  getSummary(id: string) {
    return store.getSummary(id);
  }

  getSummaryByMeeting(meetingId: string) {
    return store.getSummaryByMeeting(meetingId);
  }

  async regenerateSummary(summaryId: string): Promise<void> {
    const summary = store.getSummary(summaryId);
    if (!summary) {
      throw new Error('Summary not found');
    }

    store.updateSummary(summaryId, { status: 'queued' });
  }

  exportMarkdown(summaryId: string): string {
    const summary = store.getSummary(summaryId);
    if (!summary) {
      throw new Error('Summary not found');
    }

    let markdown = `# 会议纪要\n\n`;
    markdown += `## 摘要\n\n${summary.summaryText}\n\n`;

    if (summary.topics.length > 0) {
      markdown += `## 议题\n\n`;
      summary.topics.forEach((topic, index) => {
        markdown += `### ${index + 1}. ${topic.title}\n\n`;
        if (topic.content) {
          markdown += `${topic.content}\n\n`;
        }
      });
    }

    if (summary.decisions.length > 0) {
      markdown += `## 决议\n\n`;
      summary.decisions.forEach((decision, index) => {
        markdown += `${index + 1}. ${decision.content}`;
        if (decision.context) {
          markdown += ` (${decision.context})`;
        }
        markdown += '\n\n';
      });
    }

    if (summary.actionItems.length > 0) {
      markdown += `## 待办事项\n\n`;
      summary.actionItems.forEach((item, index) => {
        markdown += `- [ ] ${item.content}`;
        if (item.assignee) {
          markdown += ` 负责人: ${item.assignee}`;
        }
        if (item.dueDate) {
          markdown += ` 截止日期: ${item.dueDate}`;
        }
        markdown += '\n';
      });
    }

    return markdown;
  }
}

export const summaryService = new SummaryService();
