# AI Flow Workflow Center

一个面向个人与团队的开源 AI 工作流平台。提供可视化节点配置、变量传递、条件判断、HTTP 工具调用和真实 DeepSeek 模型调用。

在线演示：[seaninggit.github.io/ai-flow-workflow-center](https://seaninggit.github.io/ai-flow-workflow-center/)

> 演示站的登录账号为 `admin`，密码为 `111111`。这只是前端演示登录，不应作为生产环境认证方案。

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

## 架构

```text
Next.js Web（GitHub Pages）
          │ HTTPS
          ▼
Cloudflare Worker Workflow API（免费版可用）
          ├── DeepSeek API
          ├── HTTP API 节点
          └── 后续：PostgreSQL / Redis / 向量库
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
npm run deploy:worker
```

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

## 安全说明

- 不要把 `.env`、API Key 或数据库密码提交到 GitHub。
- HTTP 节点默认禁止访问本机和常见私有网段。
- 当前登录页是产品演示；正式多用户版本需要服务端认证和权限系统。
- 生产环境应增加调用配额、速率限制、审计日志和密钥加密。

## 开源协议

MIT
