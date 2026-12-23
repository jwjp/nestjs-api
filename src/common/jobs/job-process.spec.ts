import { jobQueueName, shouldRunJobWorker } from './job-process';

describe('job process', () => {
  const previousEnv = process.env.NODE_ENV;
  const previousJob = process.env.JOBS_PROCESS;

  afterEach(() => {
    process.env.NODE_ENV = previousEnv;
    if (previousJob === undefined) {
      delete process.env.JOBS_PROCESS;
    } else {
      process.env.JOBS_PROCESS = previousJob;
    }
  });

  it('keeps one queue name inside a test process', () => {
    process.env.NODE_ENV = 'test';
    expect(jobQueueName()).toBe(jobQueueName());
  });

  it('uses the shared queue outside tests', () => {
    process.env.NODE_ENV = 'prod';
    expect(jobQueueName()).toBe('jobs');
  });

  it('runs the consumer only in the worker process or in tests', () => {
    process.env.NODE_ENV = 'prod';
    delete process.env.JOBS_PROCESS;
    expect(shouldRunJobWorker()).toBe(false);

    process.env.JOBS_PROCESS = 'worker';
    expect(shouldRunJobWorker()).toBe(true);

    delete process.env.JOBS_PROCESS;
    process.env.NODE_ENV = 'test';
    expect(shouldRunJobWorker()).toBe(true);
  });
});
