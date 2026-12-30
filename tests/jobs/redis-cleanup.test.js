import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

for (const signal of ['SIGINT', 'SIGTERM']) {
  // If the runner interrupts the probe itself, let its after hook remove the outer directory.
  process.on(signal, () => {
    process.exitCode = 1;
  });

  test(`isolated Redis removes its persistence directory on ${signal}`, async (context) => {
    const directory = await mkdtemp(path.join(tmpdir(), 'redis-cleanup-'));
    context.after(() => rm(directory, { recursive: true, force: true }));
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { createTestRedis } from '${import.meta.resolve('../helpers/redis.js')}';
         await createTestRedis({ after() {} });
         console.log('ready');
         process.kill(process.pid, '${signal}');`,
      ],
      { env: { ...process.env, TMPDIR: directory }, encoding: 'utf8', timeout: 20000 },
    );
    assert.ifError(result.error);
    assert.equal(result.stdout.trim(), 'ready', result.stderr);
    assert.equal(result.status, 1, result.stderr);
    assert.deepEqual(await readdir(directory), []);
  });
}
