import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';
import { getTestBuildDirectory } from './scripts/test-config.js';

// 受管测试用启动进程传入的环境，避免 Next 再从 .env.local 展开密码中的 $。
if (process.env.TEST_RUN_ID) nextEnv.resetEnv();

const nextConfig = {
  distDir: process.env.TEST_RUN_ID ? getTestBuildDirectory(process.env.TEST_RUN_ID) : '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@arco-design/web-react'],
  serverExternalPackages: ['@bull-board/api', '@bull-board/ui', '@bull-board/express', 'bullmq'],
  outputFileTracingIncludes: {
    '/api/admin/bull-board/*': [
      './node_modules/@bull-board/ui/package.json',
      './node_modules/@bull-board/ui/dist/**/*',
    ],
  },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async rewrites() {
    return [{ source: '/health', destination: '/api/health' }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        source: '/api/admin/bull-board/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
