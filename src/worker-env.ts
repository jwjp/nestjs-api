/**
 * Imported before AppModule so the worker process does not register HTTP cron.
 */
process.env.JOBS_PROCESS = 'worker';
