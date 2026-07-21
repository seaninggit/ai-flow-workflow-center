# AI Flow Workflow Center

一个面向个人与团队的开源 AI 工作流平台。提供可视化节点配置、变量传递、条件判断、HTTP 工具调用和真实 DeepSeek 模型调用。

在线演示：[seaninggit.github.io/ai-flow-workflow-center](https://seaninggit.github.io/ai-flow-workflow-center/)

> 首次部署会初始化管理员 `admin`，密码为 `111111`。登录后请在“用户账号”中重置密码。

## 当前能力

- 可视化工作流编辑器与节点拖动
- 节点专属参数配置
- `{{节点名称.字段}}` 变量引用
- DeepSeek Chat Completions 真实调用
- 条件判断节点
- HTTP API 工具节点
- SSRF 基础防护、请求超时与错误日志
- 工作流逐节点执行结果
- 可运行的销售日报模板（12 条初始化销售机会）
- CSV / JSON 销售数据导入、字段校验与指标聚合
- 浏览器本地保存
- GitHub Pages 自动部署
- 服务端账号密码校验（PBKDF2 加盐哈希）
- 用户开通、停用、角色分配与密码重置
- RBAC 角色权限矩阵与接口级权限校验
- 工作流生产发布审查、批准与驳回
- 账号/权限/审查/安全策略审计日志
- Cloudflare D1 持久化和全局安全策略

## 架构

```text
Next.js Web（GitHub Pages）
          │ HTTPS
          ▼
Cloudflare Worker Workflow API（免费版可用）
          ├── DeepSeek API
          ├── HTTP API 节点
          └── Cloudflare D1（账号、角色、审查、审计）
```

DeepSeek API Key 只保存在后端环境变量中，不会进入浏览器或 GitHub 仓库。

## 本地运行

要求 Node.js 22+。

```bash
npm install
cp .env.example .env
```

在 `.env` 中填写：

```env
DEEPSEEK_API_KEY=你的_API_Key
DEEPSEEK_MODEL=DeepSeek 官方提供的实际模型ID
```

分别启动 Worker 后端与前端：

```bash
npm run dev:worker
npm run dev:web
```

打开 [http://localhost:3000](http://localhost:3000)。Worker 的本地地址以终端输出为准。仓库仍保留 Fastify 本地服务，必要时可以运行 `npm run dev:api`。

## 免费部署后端

登录 Cloudflare 后执行：

```bash
npx wrangler login
npx wrangler d1 create ai-flow-governance
npx wrangler d1 migrations apply ai-flow-governance --remote --config wrangler-api.jsonc
npx wrangler secret put SESSION_SECRET --config wrangler-api.jsonc
npm run deploy:worker
```

把创建数据库后返回的 `database_id` 写入 `wrangler-api.jsonc` 的 `d1_databases` 配置，再执行迁移和部署。`SESSION_SECRET` 请使用随机生成的长字符串。

随后在 Cloudflare 中配置加密密钥：

```bash
npx wrangler secret put DEEPSEEK_API_KEY --config wrangler-api.jsonc
```

默认模型为 `deepseek-v4-pro`，可在 `wrangler-api.jsonc` 中切换成更经济快速的 `deepseek-v4-flash`。

把 Worker 公网地址保存为 GitHub 仓库变量 `API_BASE_URL`，再次运行 Pages 工作流即可让前端连接真实后端。

## 环境变量

| 变量 | 用途 |
|---|---|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥，仅后端使用 |
| `DEEPSEEK_MODEL` | DeepSeek 官方模型 ID |
| `DEEPSEEK_BASE_URL` | 默认 `https://api.deepseek.com` |
| `ALLOWED_ORIGINS` | 允许访问后端的前端域名 |
| `SESSION_SECRET` | 登录会话签名密钥，仅后端使用 |
| `DB` | Cloudflare D1 数据库绑定 |
| `NEXT_PUBLIC_API_BASE_URL` | 前端使用的工作流 API 地址 |

## 节点状态

| 节点 | 状态 |
|---|---|
| 手动触发 | 可用 |
| DeepSeek LLM | 可用，需配置 API Key 和模型 ID |
| 条件判断 | 可用 |
| HTTP API | 可用 |
| 最终输出 | 可用 |
| Salesforce / 企业微信 | 需要各自凭据和适配器 |
| 知识库检索 | 规划中 |

## 销售日报演示

登录后进入“模板市场”，选择“AI 销售日报”并点击“导入并运行”。系统会初始化 12 条 CRM 销售机会，依次执行：

```text
日报触发 → 导入销售数据 → DeepSeek V4-Pro 分析 → 生成销售日报
```

数据节点支持 `.csv` 和 `.json` 文件，必需字段为：`orderId`、`date`、`region`、`salesperson`、`customer`、`product`、`stage`、`amount`、`probability`、`source`。

运行销售工作流测试：

```bash
npm run test:workflow
```

## 企业治理使用流程

1. 管理员在“用户账号”开通员工账号，填写初始密码并分配角色。
2. 在“角色与权限”按最小权限原则勾选页面与操作权限。
3. 流程开发者创建、测试工作流后点击“提交发布审查”。
4. 流程审查员在“发布审查”检查变更、AI 与外部工具风险，填写意见后批准或驳回。
5. 流程运维员在“执行记录”和“流程监控”跟踪生产运行，但不能编辑流程。
6. 管理员通过“审计日志”追溯登录、账号、权限和审查事件，并在“安全管控”设置发布门禁与数据留存。

## 安全说明

- 不要把 `.env`、API Key 或数据库密码提交到 GitHub。
- HTTP 节点默认禁止访问本机和常见私有网段。
- 密码只以 PBKDF2 加盐哈希存储，API 不返回密码哈希或盐。
- 账号被停用或角色权限变化后，服务端会在下一次请求重新校验并立即生效。
- 生产环境还应接入企业 SSO/MFA、密钥托管、速率限制和独立备份策略。

## 开源协议

MIT
