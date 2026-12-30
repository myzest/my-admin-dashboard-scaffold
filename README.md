# Admin Starter

一套轻量后台脚手架：管理员与普通用户共用登录，页面、API 和业务服务分别维护；内置用户管理、账号启停和密码重置、可开关注册、四位小数余额、管理员操作日志，以及可照着扩展的分类 CRUD 示例。

技术栈：JavaScript / JSX、Next.js Pages Router、Arco Design React、Lodash、Sequelize。首版验证 MySQL，PostgreSQL / SQLite 留待后续兼容验收。

## 本地启动

需要 Node.js `>=26.15.1 <27`。`.nvmrc` 和 `.node-version` 指定 Node.js 26.15.1 LTS。使用 nvm 时，在仓库根目录执行 `nvm install`（已安装则执行 `nvm use`）。安装依赖、构建和运行时使用同一版本。旧版 npm 可能只警告，安装时加 `--engine-strict`；遇到 `EBADENGINE` 或 `EBADDEVENGINES`，用 `node -v` 核对报错中的版本要求。

另需 MySQL 和 Redis 6.2 或更新版本，均由外部服务启动。Redis 持久化配置见 [后台任务与定时调度](docs/background-jobs.md#启动)。

```bash
npm ci --engine-strict
test -f .env.local || cp .env.example .env.local
```

用数据库管理员创建专用数据库和用户。将示例密码替换成自己的强密码：

```sql
CREATE DATABASE admin_starter CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'admin_starter'@'localhost' IDENTIFIED BY 'replace-with-a-strong-db-password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP, REFERENCES
ON admin_starter.* TO 'admin_starter'@'localhost';
```

填写 `.env.local`：

| 配置                                                      | 用途                                                       |
| --------------------------------------------------------- | ---------------------------------------------------------- |
| `DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASSWORD` | 上面创建的数据库连接                                       |
| `DB_POOL_MAX`                                             | 每个应用进程的连接池上限，默认 10                          |
| `SESSION_SECRET`                                          | 至少 32 字符的随机密钥                                     |
| `REDIS_URL`、`JOB_QUEUE_PREFIX`                           | 队列连接地址及环境独立的前缀，Web 和 Worker 使用同一配置   |
| `JOB_WORKER_CONCURRENCY`                                  | 每个 Worker 的任务并发数，默认 1                           |
| `ADMIN_USERNAME`、`ADMIN_PASSWORD`                        | 初始管理员；用户名至少 5 位，密码至少 6 位且不超过 72 字节 |

生成会话密钥：

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

初始化并启动：

```bash
npm run db:setup
npm run dev
```

`npm run dev` 同时启动 Next.js 和独立 BullMQ Worker；日志出现 `application-ready` 后，打开 `http://127.0.0.1:3000/login`，使用配置的管理员登录。任一服务启动失败会停止另一方并以非零状态退出；`Ctrl+C` 同时停止两者。修改任务处理代码后需重启此命令。启动选项和失败处理见 [统一启动与宝塔部署](docs/application-startup.md)。

应用与维护命令使用 Next.js 的环境文件解析规则，终端中已有的配置变量优先。统一入口根据命令显式设置 `NODE_ENV`：`dev` 使用 development，`start` 使用 production，Web 和 Worker 保持一致。普通 `.env*` 中的字面 `$` 必须写成 `\$`，例如 `DB_PASSWORD=example\$literal`；未转义的 `$NAME` 会展开为变量值。`db:*` 和 `admin:reset-password` 默认读取 production 模式的环境文件；若使用 `.env.development*`，相应命令也要设置 `NODE_ENV=development`。只使用 `.env.local` 时，无需指定模式。

| 入口                              | 功能                                                                   |
| --------------------------------- | ---------------------------------------------------------------------- |
| `/admin/users`                    | 管理员首页；创建、编辑、搜索、启停普通用户，重置密码、调整余额或硬删除 |
| `/admin/settings`                 | 管理员开启或关闭公开注册，初始默认关闭                                 |
| `/register`                       | 开放注册时创建普通用户，随后回登录页登录                               |
| `/user/dashboard`                 | 普通用户首页；查看本人账号资料与余额                                   |
| `/admin/profile`、`/user/profile` | 分别查看本人账号资料、修改密码                                         |
| `/admin/balance-logs`             | 查看全部余额日志，支持按用户筛选                                       |
| `/admin/operation-logs`           | 查看管理员操作和字段变化，支持按动作、对象类型和对象 ID 筛选           |
| `/user/balance-logs`              | 只查看本人的余额日志                                                   |
| `/admin/categories`               | 管理员分类 CRUD 示例                                                   |
| `/admin/jobs`                     | Bull Board 原生后台任务面板，管理员可观测并完整操作当前队列            |

业务 API 使用 `/api/admin/*` 和 `/api/user/*`，各自校验固定角色；本人资料和改密接口分别为各端的 `/me`、`/password`。公共认证保留 `/api/auth/login`、`logout`、`register`、`registration`。

项目处于脚手架开发阶段；旧的无前缀业务页面和 API，以及 `/api/auth/me`、`/api/auth/password` 已移除，返回 404，不提供兼容跳转。两端共用数据库模型、基础方法和展示组件，不在同一业务实现内按角色切换查询范围。

账号角色固定为管理员和普通用户，不提供自选角色或角色管理。新用户余额为 `0.0000`。管理员手动增加或扣减余额，金额超过四位小数或扣成负数会被拒绝；余额与日志同步提交，重复操作编号不会重复入账。金额上限为 `9999999999999999.9999`，API 金额均为字符串。

调账结果未确认时保留原参数和操作编号；关闭弹窗或刷新后，重新打开可继续确认同一笔调整。当前标签页恢复记录不可写入时，不发送新调账。关闭标签页或清除浏览器数据后，应先核对余额日志，再决定是否重新操作。

硬删除普通用户会删除账号、剩余余额、所有余额日志、该用户的关联操作日志及会话，余额非零也允许删除，界面会二次确认。删除事件仅保留操作者、动作和时间，不保留目标用户编号或个人资料。修改密码需要原密码，成功后所有会话失效并重新登录。

已有账号和新账号默认启用。管理员停用普通用户后，该账号无法登录，所有旧会话失效；账号、余额和日志保留，管理员仍可管理。重新启用后需要重新登录，旧会话不会恢复。重置密码不会改变启停状态。

同一浏览器的同源标签页共享登录状态。在页面上登录、退出或修改自己的密码成功后，收到通知的其他标签页会重新加载当前地址，由服务端按新会话决定显示哪个页面。未提交的表单会随页面重载而丢失。

同步只在 `localStorage` 记录变更时间，不保存账号或会话凭据。页面加载期间错过通知时，会在初始化时核对这个时间。存储写入失败时，支持 `BroadcastChannel` 的浏览器仍会通知已监听的标签页，但不能补发错过的事件。跨设备的会话撤销由服务端在后续请求时检查。

操作日志记录成功的用户创建、编辑、启停、密码重置、删除，以及分类增删改和注册开关修改。操作者来自服务端会话，字段变化按白名单记录；密码重置仅记事件，不保存密码、哈希、Cookie 或原始请求。日志和业务变更使用同一事务，日志失败时业务回滚。余额调整继续使用余额日志，不重复记录；登录、退出、失败尝试和服务器密码恢复不属于此业务日志范围。

## 密码重置

普通用户忘记密码时，管理员在“用户管理 → 重置密码”设置新密码，成功后撤销该用户全部会话。新密码至少 6 位、不超过 72 字节，不做复杂度校验，允许纯数字。

管理员忘记密码时，在服务器项目目录执行：

```bash
npm run admin:reset-password
```

依次输入已有管理员用户名、新密码和确认密码；密码隐藏输入，不接收命令行参数或管道。此命令只需要数据库配置，仅重置已有管理员并撤销其全部会话，不创建账号或改变角色。`Ctrl+C` 可在输入阶段取消。

`db:setup` 执行迁移并创建初始管理员；重复执行会保留已有账号和密码。没有内置默认密码。`.env.local` 已被 Git 忽略。

新建或编辑用户名时要求至少 5 位；既有短用户名仍可登录和恢复密码，不自动改名。注册、创建账号、本人改密和管理员重置使用相同的新密码规则。

数据库与会话配置独立：`db:migrate` 只需要数据库配置，首次 `db:seed` 还需要初始管理员输入；统一应用入口检查数据库、会话、代理和队列配置，Worker 启动时验证数据库与 Redis 连接。

## 界面语言与站点品牌

支持简体中文、英文和俄语。首次访问按浏览器的 `Accept-Language` 选择语言，未匹配时使用简体中文。登录页、注册页和工作台顶部都能切换语言。手动选择保存在当前浏览器的 `starter_locale` Cookie 中，优先于浏览器语言，退出登录后保留。

修改 `src/config/site.js` 的 `name` 和 `logo` 即可统一登录页、注册页、侧栏及页面标题。`name` 可以按语言配置，也可以直接写成固定品牌名，例如 `name: 'Example'`。`logo` 为空时使用默认图标；自定义图片放入 `public/`，例如 `public/logo.svg` 对应 `logo: '/logo.svg'`。修改默认站点名称后运行 `npm run openapi:generate` 同步契约标题。生产环境修改后重新构建部署。

## 普通服务器部署

部署使用常驻 Node.js 服务，由服务管理器提供环境变量，MySQL 和持久 Redis 需先就绪。初始账号创建后，运行服务不再需要 `ADMIN_PASSWORD`。

```bash
npm ci --engine-strict
npm run db:setup
npm run build
npm run start
```

`npm run start` 同时管理生产 Web 与 Worker；迁移和构建仍需单独执行。宝塔使用项目内的 `ecosystem.config.cjs`，或直接运行 `scripts/start.js` 并配置相同的 PM2 参数：单实例 `fork`、`treekill: false`、`wait_ready: true`、`listen_timeout: 65000`、`kill_timeout: 35000`、`restart_delay: 5000`、`watch: false`。详细步骤和部署核验见 [统一启动与宝塔部署](docs/application-startup.md#宝塔与-pm2)。

服务默认监听 `127.0.0.1:3000`，可由 Nginx 等反向代理提供访问入口。应用不校验固定 Origin，也不需要 `APP_ORIGIN`。按已确认选择，会话 Cookie 使用 `secure: false`，保留 `HttpOnly` 和 `SameSite=Lax`。

登录和注册分别按客户端 IP 限流，每个应用进程每 15 分钟最多 10 次尝试，成功请求也计数。默认直接使用连接地址，不信任转发头。使用本机 Nginx 时，在应用环境中设置：

```dotenv
TRUSTED_PROXY_IPS=127.0.0.1,::1
```

配置只接受逗号分隔的精确 IP 地址，不接受网段或通配符。只有直接连接来自这些地址时，应用才使用单个合法的 `X-Forwarded-For` 地址；缺失、非法或多值头会回退到连接地址。Nginx 必须覆盖客户端传来的转发头：

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
}
```

这套单代理配置需要覆盖转发头，不使用 `$proxy_add_x_forwarded_for`；信任列表只填写由你控制的代理地址。异机代理还需要把应用监听地址改为代理可达的私网地址，填写应用实际看到的代理 IP，并限制应用端口只供代理访问。多层代理需要由最后一层可信代理提供经验证的单个客户端地址；多进程限流仍分别计数。

后续发布先备份数据库，再由单个部署进程运行 `npm run db:migrate`。字段迭代、旧版升级和失败处理见 [数据库迁移](docs/database-migrations.md)。旧版升级保留管理员账号密码，浏览器需要重新登录。

## 增加业务模块

OpenAPI 首个示例为公开的 `GET /health` 存活检查。管理员可在“接口文档”查看并下载契约；运行 `npm run openapi:generate` 生成 `docs/openapi.json`。当前只覆盖该示例，使用与扩展方式见 [OpenAPI 契约](docs/openapi.md)。

后台任务使用 BullMQ + Redis，由统一启动入口中的独立 Worker 执行；`npm run worker` 保留用于单独排障或有计划的扩容。首个示例为每小时清理过期会话，支持手动投递、结果查询、失败重试和 Worker 重启恢复。统一启动要求 Redis 可用；运行期间 Redis 短暂断线按原规则重连，普通页面和登录不增加 Redis 查询依赖。启动、扩展及验证见 [后台任务与定时调度](docs/background-jobs.md)。

管理员“后台任务”内嵌 Bull Board 原版 UI，开放原生管理权限。`/api/admin/bull-board` 下的原生 API 沿用第三方响应格式，外层页面的 `_status` 检查仍使用项目封装。接入方式、重试和调度语义见 [后台任务面板](docs/job-board.md)。

```text
src/
  pages/admin/           管理员页面
  pages/user/            用户页面
  pages/api/admin/       管理员 API
  pages/api/user/        用户 API
  pages/api/auth/        公共认证 API
  modules/auth/          登录、会话与服务端鉴权
  modules/users/         共享账号基础；admin / user 各自业务入口
  modules/balance/       admin / user 各自页面、共享日志展示
  modules/settings/      注册开关
  modules/operation-logs/ 管理员操作日志写入与查询
  modules/categories/    完整 CRUD 示例
  components/            通用展示组件
  config/                两端菜单、登录后的首页与站点配置
  lib/request.js         浏览器统一请求函数
  jobs/registry.js        后台任务定义、参数校验与定时规则
  server/                数据库连接、配置与 API 处理
database/migrations/     数据库迁移
```

1. 参照 `categories` 创建业务模块，定义模型、参数校验和业务方法。
2. 增加迁移文件，使用 `npm run db:migrate` 更新结构。
3. 在 `pages/api/admin` 或 `pages/api/user` 添加薄入口，使用 `createApiHandler` 并显式指定 `{ role: 'admin' }` 或 `{ role: 'user' }`。两端业务服务独立；涉及两端的模块按需拆分 `admin` / `user`，共用模型和基础方法。
4. 在对应的 `pages/admin` 或 `pages/user` 组合页面，使用 `requirePageAuth(context, { role: 'admin' })` 或 `{ role: 'user' }`，并更新所属菜单。公共组件只接收展示数据与回调，不按角色切换业务。

页面和 API 调用模块公开入口。浏览器只导入 `client.js`，服务端代码通过 `server.js` 导出。service 可直接操作 Sequelize，出现实际复用需求后再提取 repository 或公共组件。

普通用户数据从当前会话确定归属，缺少身份时立即失败；用户查询不能调用管理员的全量查询入口。余额写入统一调用管理员业务中的 `changeUserBalance`；新增用户关联表时明确硬删除行为，不能遗漏日志或会话。

API 统一返回 `{ status, data, error }`，错误同时使用对应 HTTP 状态码；分页数据为 `{ items, pagination: { page, pageSize, total } }`。普通函数返回业务数据或抛错；单条查询无结果返回 `null`。

三种语言的文案集中在 `src/i18n/messages/`。组件使用 `useTranslations()` 读取文案；Zod 校验使用 `validation.*` 键，`HttpError` 使用 `errors.*` 键，由 API 层按请求语言翻译。客户端按 `error.code` 判断业务结果，不依赖文案。切换语言时，前端校验和网络提示立即更新，不重新提交表单或查询列表。已返回的服务端错误保留原文，下一次请求按新语言返回。已打开的 [Bull Board 面板](docs/job-board.md) 会重新加载。

字段错误使用可选的 `error.fields`，例如 `{ username: '用户名已存在' }`，整体错误仍保留 `code` 和 `message`。表单通过 `getFieldRules(schema)` 复用所属模块的 Zod 字段规则，通过 `useFormErrors(error)` 将服务端错误显示到已注册字段；输入保留，修改后重新校验。共享 schema 必须可在浏览器执行，不能依赖数据库、环境密钥或 Node.js 专用 API。

`getFieldRules` 只校验，不改写表单值；需要本地持久化的输入应先规范化，恢复记录时复用同一 schema，避免校验接受的值无法恢复。

新业务需要记录管理员变更时，通过 `modules/operation-logs/server.js` 的 `createOperationLog` 写入，并传入业务事务；在日志模块声明动作和字段白名单。API 只传当前会话的 `user.id`，不接受客户端指定操作者。用户关联记录设置 `userId` 外键，沿用硬删除清理规则。

列表查询校验已定义的分页、搜索参数，并忽略额外查询字段。用户余额日志接口不接受 `userId`，传入时返回 400；查询身份始终来自会话。

详细规范见 [AGENTS.md](AGENTS.md) 和 [CLAUDE.md](CLAUDE.md)。修改公共开发约定时应同步更新两份文件。

## 验证

```bash
npm run lint
npm run format:check
npm test
```

集成和浏览器测试统一通过隔离启动入口运行。先创建并授权一个专用 MySQL 测试库，库名只使用字母、数字和下划线，并以 `_test` 结尾；不要使用业务库。然后创建测试配置：

```bash
cp .env.test.example .env.test.local
```

在 `.env.test.local` 中填写测试数据库连接和测试管理员账号密码。`DB_PASSWORD` 必须显式填写，允许留空；`DB_PORT`、`DB_POOL_MAX` 可使用示例默认值。此独立配置使用 `dotenv.parse` 解析，不展开环境变量，字面 `$` 直接填写，不写 `\$`。测试配置不读取或回退到 `.env.local`，也不接收额外配置字段；不要把业务配置直接复制过来。

```bash
npx playwright install chromium
npm run test:system
```

入口自动执行测试库迁移和管理员初始化，在 `.local/test-build-<UUID>` 独立构建，生成临时会话密钥，并启动监听本机随机端口的应用。Web 测试要求 `redis-server` 在 `PATH` 中，自动使用随机认证、随机端口和前缀的专用 Redis，完成后清理。应用与测试使用启动时固定的同一份数据库配置；密码中的 `$` 按字面值保留，不受 Next.js 环境变量展开影响。地址由本次应用进程返回，不使用外部 `TEST_BASE_URL`，也不会连接已经运行的开发服务。无需手动执行 `db:setup`、构建或启动应用。

`test:system` 依次运行集成和浏览器测试，中间自动重启应用清空进程内登录额度。只跑其中一套时使用 `npm run test:integration` 或 `npm run test:e2e`，它们也走同一入口。直接运行集成测试文件或 `playwright test` 会拒绝未受管理的目标。

统一启动和后台队列另有专项验证，使用同一份独立测试库配置，并要求 `redis-server` 在 `PATH` 中；每次自动启动专用临时 Redis：

```bash
npm run test:startup # 真实 Next.js / Worker 启停、故障联动和任务消费
npm run test:jobs    # 任务重试、调度、持久化和会话清理
```

完成、失败或按 `Ctrl+C` 时，入口停止自己启动的进程并删除本次构建目录和临时 Redis 数据目录，保留截图、失败诊断和测试数据库，不清空数据库或重置已有管理员密码。重复运行时，配置中的管理员凭据应与测试库保持一致；同一测试库一次只运行一个入口。生产 `.next` 和已有应用进程不受影响，生产限流额度不因测试而放宽。迁移测试仍另用空库，执行方式见 [数据库迁移](docs/database-migrations.md)。

当前限制、待确认事项和验收记录见 [implementation-notes.md](docs/implementation-notes.md)。
