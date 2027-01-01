import { readFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

export function getTestBuildDirectory(runId) {
  if (!z.uuid().safeParse(runId).success) {
    throw new Error(
      '测试运行标识无效，请使用 npm run test:integration / test:e2e / test:system / test:jobs / test:startup',
    );
  }
  return `.local/test-build-${runId}`;
}

export function createTestEnvironment(configPath) {
  const values = dotenv.parse(readFileSync(configPath));
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([key]) => !/^(DB_|ADMIN_|SESSION_|TEST_|REDIS_|JOB_|TRUSTED_PROXY_IPS$)/.test(key),
    ),
  );
  return {
    ...environment,
    ...Object.fromEntries(Object.entries(values).filter(([key]) => /^(DB_|ADMIN_)/.test(key))),
    NODE_ENV: 'production',
    NEXT_TELEMETRY_DISABLED: '1',
    TRUSTED_PROXY_IPS: '',
    SESSION_SECRET: randomBytes(32).toString('hex'),
    TEST_RUN_ID: randomUUID(),
  };
}

export function getManagedTestUrl(environment = process.env) {
  getTestBuildDirectory(environment.TEST_RUN_ID);
  return new URL(`http://127.0.0.1:${Number(environment.TEST_PORT)}`).origin;
}
