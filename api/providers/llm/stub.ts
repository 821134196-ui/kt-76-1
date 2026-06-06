import type {
  LLMProvider,
  ChatMessage,
  CompletionOptions,
  ChatCompletionResult,
  SummaryResult,
} from './types';

export class StubLLMProvider implements LLMProvider {
  async chatCompletion(
    messages: ChatMessage[],
    _options?: CompletionOptions
  ): Promise<ChatCompletionResult> {
    await this.delay(1000);

    const lastMessage = messages[messages.length - 1];
    const response = this.generateMockResponse(lastMessage.content);

    return {
      content: response,
      usage: {
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150,
      },
    };
  }

  async generateMeetingSummary(
    _transcriptionText: string,
    _options?: CompletionOptions
  ): Promise<SummaryResult> {
    await this.delay(2000);

    return {
      summary:
        '本次项目周会主要讨论了项目开发进度和上线计划。前端开发已完成80%，包括用户登录、会议列表、上传功能等核心模块。后端API开发基本完成，已实现音频上传、转写任务队列以及ASR和LLM服务的集成。团队决定采用Stub模式实现外部接口，以便后续平滑切换到真实服务。会议最后确定了项目时间表：下周五进行内部测试，再用一周时间修复bug，预计下下周一正式上线。',

      actionItems: [
        {
          assignee: '前端开发团队',
          content: '完成转写编辑页面和纪要生成功能的开发',
          dueDate: '2026-06-12',
        },
        {
          assignee: '后端开发团队',
          content: '完成ASR和LLM接口的真实服务对接准备工作',
          dueDate: '2026-06-12',
        },
        {
          assignee: '测试团队',
          content: '制定集成测试计划并准备测试用例',
          dueDate: '2026-06-10',
        },
      ],

      decisions: [
        {
          content: '采用Stub模式实现ASR和LLM接口，后续可平滑切换到真实服务',
          context: '为了不阻塞前端开发进度',
        },
        {
          content: '确定项目上线时间表：下周五内部测试，下下周一正式上线',
          context: '综合考虑开发进度和测试需求',
        },
      ],

      topics: [
        {
          title: '前端开发进度汇报',
          content: '主要功能模块完成80%，包括用户登录、会议列表、上传功能等',
          startTime: 5,
        },
        {
          title: '后端开发进度汇报',
          content: 'API开发基本完成，包括音频上传、任务队列、外部服务集成',
          startTime: 35,
        },
        {
          title: '项目上线计划讨论',
          content: '确定测试和上线时间节点',
          startTime: 62,
        },
      ],
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private generateMockResponse(prompt: string): string {
    if (prompt.includes('摘要') || prompt.includes('总结')) {
      return '这是一份会议摘要，包含了会议的主要内容和结论...';
    }
    if (prompt.includes('待办') || prompt.includes('任务')) {
      return '1. 完成功能开发\n2. 进行代码审查\n3. 部署测试环境';
    }
    return '我理解您的问题，这是一个模拟的回复内容。';
  }
}

export const llmProvider = new StubLLMProvider();
