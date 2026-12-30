import nextEnv from '@next/env';
import semver from 'semver';
import manifest from '../package.json' with { type: 'json' };
import { restoreTestConfig } from './test-config.js';

// 宝塔和 PM2 直接运行启动文件时不会执行 npm 的 devEngines 检查。
if (!semver.satisfies(process.version, manifest.engines.node)) {
  throw new Error(`需要 Node.js ${manifest.engines.node}，当前为 ${process.version}`);
}

if (process.env.TEST_RUN_ID) {
  restoreTestConfig();
} else {
  process.env.NODE_ENV ||= 'production';
  nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV === 'development');
}
