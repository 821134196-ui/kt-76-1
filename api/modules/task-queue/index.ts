import { store } from '../../common/store';
import type { TaskQueue, TaskStatus } from '../../../src/types';

type TaskHandler = (task: TaskQueue) => Promise<void>;

class TaskQueueService {
  private handlers: Map<string, TaskHandler> = new Map();
  private isRunning = false;
  private pollInterval: NodeJS.Timeout | null = null;

  registerHandler(type: string, handler: TaskHandler): void {
    this.handlers.set(type, handler);
  }

  async addTask(
    type: TaskQueue['type'],
    payload: Record<string, unknown>,
    priority = 0,
    maxRetries = 3
  ): Promise<TaskQueue> {
    const task = store.createTask({
      type,
      payload,
      status: 'queued',
      priority,
      maxRetries,
    });

    if (!this.isRunning) {
      this.start();
    }

    return task;
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.pollInterval = setInterval(() => this.processTasks(), 1000);
    this.processTasks();
  }

  stop(): void {
    this.isRunning = false;
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  private async processTasks(): Promise<void> {
    const tasks = store.getPendingTasks();
    for (const task of tasks) {
      await this.processTask(task);
    }
  }

  private async processTask(task: TaskQueue): Promise<void> {
    const handler = this.handlers.get(task.type);
    if (!handler) {
      this.updateTaskStatus(task.id, 'failed', `No handler for task type: ${task.type}`);
      return;
    }

    this.updateTaskStatus(task.id, 'processing');

    try {
      await handler(task);
      this.updateTaskStatus(task.id, 'completed');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const retryCount = (task.retryCount || 0) + 1;

      if (retryCount < task.maxRetries) {
        const backoffDelay = Math.pow(2, retryCount) * 1000;
        store.updateTask(task.id, {
          retryCount,
          status: 'queued',
          errorMessage,
        });
        setTimeout(() => this.processTask(task), backoffDelay);
      } else {
        this.updateTaskStatus(task.id, 'failed', errorMessage);
      }
    }
  }

  private updateTaskStatus(
    taskId: string,
    status: TaskStatus,
    errorMessage?: string
  ): void {
    store.updateTask(taskId, {
      status,
      errorMessage,
      startedAt: status === 'processing' ? new Date().toISOString() : undefined,
      completedAt: status === 'completed' || status === 'failed' ? new Date().toISOString() : undefined,
    });
  }

  getTask(id: string): TaskQueue | undefined {
    return store.getTask(id);
  }
}

export const taskQueueService = new TaskQueueService();
