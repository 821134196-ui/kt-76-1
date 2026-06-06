export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface CompletionOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface ChatCompletionResult {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface SummaryResult {
  summary: string;
  actionItems: Array<{
    assignee?: string;
    content: string;
    dueDate?: string;
  }>;
  decisions: Array<{
    content: string;
    context?: string;
  }>;
  topics: Array<{
    title: string;
    content?: string;
    startTime?: number;
  }>;
}

export interface LLMProvider {
  chatCompletion(
    messages: ChatMessage[],
    options?: CompletionOptions
  ): Promise<ChatCompletionResult>;

  streamCompletion?(
    messages: ChatMessage[],
    options?: CompletionOptions
  ): AsyncGenerator<string, void, unknown>;

  generateMeetingSummary?(
    transcriptionText: string,
    options?: CompletionOptions
  ): Promise<SummaryResult>;
}
