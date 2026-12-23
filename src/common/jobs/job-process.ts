import { randomUUID } from 'crypto';

let testQueueName: string | undefined;

/**
 * Tests use a private queue so a leftover job cannot run in another app.
 * The name stays stable for the life of this process.
 */
export function jobQueueName(): string {
  if (process.env.NODE_ENV !== 'test') {
    return 'jobs';
  }
  testQueueName ??= `jobs-${randomUUID()}`;
  return testQueueName;
}

/**
 * The API process only enqueues. A separate process consumes the queue.
 * Tests run that consumer in-process so the suite does not spawn a child.
 */
export function shouldRunJobWorker(): boolean {
  return (
    process.env.JOBS_PROCESS === 'worker' || process.env.NODE_ENV === 'test'
  );
}
