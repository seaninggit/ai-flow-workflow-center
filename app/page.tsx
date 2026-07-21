"use client";

import { useEffect, useMemo, useState } from "react";

type Page = "dashboard" | "editor" | "flows" | "templates" | "runs" | "monitor";
type NodeItem = { id: number; kind: string; title: string; sub: string; x: number; y: number; color: string };

const nav: { section?: string; id?: Page; label?: string; icon?: string }[] = [
  { section: "概览" }, { id: "dashboard", label: "工作流首页", icon: "⌂" },
  { section: "构建" }, { id: "editor", label: "流程编辑器", icon: "◇" }, { id: "flows", label: "我的流程", icon: "▣" }, { id: "templates", label: "模板市场", icon: "⊞" },
  { section: "运营" }, { id: "runs", label: "执行记录", icon: "↻" }, { id: "monitor", label: "流程监控", icon: "⌁" },
];

const initialNodes: NodeItem[] = [
  { id: 1, kind: "trigger", title: "定时触发", sub: "每天 18:00", x: 45, y: 170, color: "#7458e8" },
  { id: 2, kind: "data", title: "查询销售数据", sub: "Salesforce · 今日订单", x: 265, y: 95, color: "#18a184" },
  { id: 3, kind: "ai", title: "销售分析 Agent", sub: "GPT-5 · 销售知识库", x: 485, y: 170, color: "#ec7b3d" },
  { id: 4, kind: "action", title: "发送企业微信", sub: "销售管理群", x: 705, y: 95, color: "#3b82f6" },
  { id: 5, kind: "end", title: "完成", sub: "保存执行结果", x: 925, y: 170, color: "#232a3b" },
];

const flows = [
  ["销售日报自动生成", "销售运营", "运行中", "2 分钟前", "1,284", "99.2%"],
  ["合同风险审核 Agent", "法务部", "运行中", "18 分钟前", "346", "97.8%"],
  ["客户工单智能分流", "客户成功", "运行中", "1 小时前", "3,862", "98.6%"],
  ["候选人简历初筛", "人力资源", "草稿", "昨天", "—", "—"],
  ["月度经营报告", "管理办公室", "已停用", "3 天前", "92", "96.4%"],
];

const runRows = [
  ["RUN-20260721-0842", "销售日报自动生成", "成功", "今天 18:00:04", "12.8s", "3,240"],
  ["RUN-20260721-0841", "客户工单智能分流", "成功", "今天 17:58:12", "3.2s", "856"],
  ["RUN-20260721-0840", "合同风险审核 Agent", "失败", "今天 17:51:09", "8.6s", "1,920"],
  ["RUN-20260721-0839", "客户工单智能分流", "成功", "今天 17:48:31", "2.9s", "794"],
  ["RUN-20260721-0838", "销售日报自动生成", "成功", "今天 17:30:04", "11.4s", "3,116"],
];

function Status({ value }: { value: string }) {
  const cls = value === "失败" ? "bad" : value === "草稿" || value === "已停用" ? "muted" : "good";
  return <span className={`status ${cls}`}><i />{value}</span>;
}

function Metric({ label, value, delta, tone = "purple" }: { label: string; value: string; delta: string; tone?: string }) {
  return <div className="metric"><div className={`metric-icon ${tone}`}>{tone === "purple" ? "⌁" : tone === "green" ? "✓" : tone === "blue" ? "↗" : "◈"}</div><div className="metric-label">{label}<span>•••</span></div><strong>{value}</strong><small className={delta.startsWith("-") ? "down" : "up"}>{delta} <em>较上周</em></small></div>;
}

function Dashboard({ go }: { go: (p: Page) => void }) {
  return <>
    <div className="hero"><div><div className="eyebrow">WORKFLOW CENTER</div><h1>下午好，杨山 <span>👋</span></h1><p>所有流程运行平稳。今天已为团队自动完成 <b>3,580</b> 项任务。</p></div><button className="primary" onClick={() => go("editor")}>＋ 创建工作流</button></div>
    <div className="metrics"><Metric label="活跃工作流" value="24" delta="+12.5%" /><Metric label="今日执行" value="3,580" delta="+8.2%" tone="blue" /><Metric label="执行成功率" value="98.6%" delta="+1.4%" tone="green" /><Metric label="本月节省工时" value="486h" delta="+23.1%" tone="orange" /></div>
    <div className="dashboard-grid">
      <section className="card performance"><div className="card-head"><div><h2>执行趋势</h2><p>近 7 天工作流执行情况</p></div><button className="select">近 7 天⌄</button></div><div className="chart"><div className="y-labels"><span>4k</span><span>3k</span><span>2k</span><span>1k</span><span>0</span></div><div className="plot"><div className="gridlines"/><div className="area-line"><svg viewBox="0 0 700 190" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7357e9" stopOpacity=".28"/><stop offset="1" stopColor="#7357e9" stopOpacity="0"/></linearGradient></defs><path d="M0,145 C70,136 90,100 155,110 S230,82 300,94 S390,40 450,58 S550,20 610,48 S670,14 700,25 L700,190 L0,190Z" fill="url(#fill)"/><path d="M0,145 C70,136 90,100 155,110 S230,82 300,94 S390,40 450,58 S550,20 610,48 S670,14 700,25" fill="none" stroke="#7257e8" strokeWidth="3"/></svg></div><div className="x-labels"><span>周一</span><span>周二</span><span>周三</span><span>周四</span><span>周五</span><span>周六</span><span>今天</span></div></div></div></section>
      <section className="card health"><div className="card-head"><div><h2>流程健康度</h2><p>实时运行状态</p></div><span className="live"><i/>实时</span></div><div className="donut"><div><strong>98.6%</strong><span>健康</span></div></div><div className="legend"><div><i className="g"/><span>成功</span><b>3,529</b></div><div><i className="o"/><span>告警</span><b>42</b></div><div><i className="r"/><span>失败</span><b>9</b></div></div></section>
    </div>
    <section className="card recent"><div className="card-head"><div><h2>最近运行</h2><p>最新的工作流执行动态</p></div><button className="link" onClick={() => go("runs")}>查看全部 →</button></div><table><thead><tr><th>工作流</th><th>状态</th><th>触发时间</th><th>耗时</th><th>执行人</th></tr></thead><tbody>{runRows.slice(0,4).map((r,i)=><tr key={i}><td><div className={`flow-logo f${i}`}>{i===0?"销":i===1?"客":i===2?"合":"客"}</div><b>{r[1]}</b></td><td><Status value={r[2]}/></td><td>{r[3]}</td><td>{r[4]}</td><td><span className="avatar small">{i===2?"李":"AI"}</span>{i===2?"李妍":"系统自动"}</td></tr>)}</tbody></table></section>
  </>;
}

function Editor({ toast }: { toast: (s: string) => void }) {
  const [nodes,setNodes] = useState(initialNodes); const [selected,setSelected] = useState(3); const [zoom,setZoom] = useState(100); const [running,setRunning] = useState(false);
  const addNode=(kind:string,title:string,color:string)=>{const id=Date.now();setNodes(n=>[...n,{id,kind,title,sub:"点击配置节点参数",x:330+(n.length%3)*180,y:280+(n.length%2)*90,color}]);setSelected(id);};
  const drag=(e:React.DragEvent<HTMLDivElement>, id:number)=>{e.dataTransfer.setData("id",String(id));};
  const drop=(e:React.DragEvent<HTMLDivElement>)=>{const id=Number(e.dataTransfer.getData("id"));const rect=e.currentTarget.getBoundingClientRect();setNodes(n=>n.map(x=>x.id===id?{...x,x:(e.clientX-rect.left-70)*100/zoom,y:(e.clientY-rect.top-32)*100/zoom}:x));};
  const active=nodes.find(n=>n.id===selected);
  return <div className="editor-shell">
    <div className="editor-top"><div><button className="icon-btn">←</button><span className="workflow-badge">销</span><div><h3>销售日报自动生成 <small>草稿</small></h3><p>最后保存：刚刚</p></div></div><div className="editor-actions"><button onClick={()=>toast("已保存当前草稿")}>保存</button><button onClick={()=>{setRunning(true);setTimeout(()=>{setRunning(false);toast("调试成功：所有 5 个节点运行正常")},1100)}}>{running?"调试中…":"▷ 调试"}</button><button className="primary" onClick={()=>toast("v1.3 已发布并开始运行")}>发布</button><button className="dots">•••</button></div></div>
    <div className="editor-body"><aside className="node-panel"><div className="node-search">⌕ 搜索节点</div><h4>触发器</h4><div className="node-palette" onClick={()=>addNode("trigger","定时触发","#7458e8")}><i className="np purple">⌁</i><div><b>触发器</b><span>手动、定时、API</span></div><em>＋</em></div><h4>AI 能力</h4><div className="node-palette" onClick={()=>addNode("ai","LLM 模型","#ec7b3d")}><i className="np orange">✦</i><div><b>LLM 模型</b><span>文本理解与生成</span></div><em>＋</em></div><div className="node-palette" onClick={()=>addNode("agent","Agent 智能体","#ec7b3d")}><i className="np orange">◎</i><div><b>Agent 智能体</b><span>调用企业智能体</span></div><em>＋</em></div><div className="node-palette" onClick={()=>addNode("knowledge","知识库检索","#18a184")}><i className="np green">▤</i><div><b>知识库检索</b><span>RAG 语义召回</span></div><em>＋</em></div><h4>逻辑与工具</h4><div className="node-palette" onClick={()=>addNode("logic","条件判断","#3b82f6")}><i className="np blue">⑂</i><div><b>条件判断</b><span>IF / ELSE 分支</span></div><em>＋</em></div><div className="node-palette" onClick={()=>addNode("tool","MCP 工具","#3b82f6")}><i className="np blue">⌘</i><div><b>MCP 工具</b><span>连接企业系统</span></div><em>＋</em></div></aside>
      <main className="canvas" onDragOver={e=>e.preventDefault()} onDrop={drop}><div className="canvas-inner" style={{transform:`scale(${zoom/100})`}}>{nodes.slice(0,-1).map((n,i)=>{const next=nodes[i+1];return next?<div className="connector" key={`c${n.id}`} style={{left:n.x+150,top:n.y+31,width:Math.max(45,next.x-n.x-150),transform:`rotate(${Math.atan2(next.y-n.y,next.x-n.x)*180/Math.PI}deg)`,transformOrigin:"left center"}}><span>›</span></div>:null})}{nodes.map(n=><div key={n.id} draggable onDragStart={e=>drag(e,n.id)} onClick={()=>setSelected(n.id)} className={`canvas-node ${selected===n.id?"selected":""}`} style={{left:n.x,top:n.y}}><div className="port left"/><i style={{background:n.color}}>{n.kind==="ai"?"✦":n.kind==="end"?"✓":n.kind==="data"?"▤":n.kind==="action"?"↗":"⌁"}</i><div><b>{n.title}</b><span>{n.sub}</span></div><div className="port right"/></div>)}</div><div className="zoom"><button onClick={()=>setZoom(z=>Math.max(60,z-10))}>−</button><span>{zoom}%</span><button onClick={()=>setZoom(z=>Math.min(140,z+10))}>＋</button><button onClick={()=>setZoom(100)}>⌗</button></div></main>
      <aside className="config"><div className="config-head"><div><i style={{background:active?.color}}>✦</i><div><b>{active?.title}</b><span>节点配置</span></div></div><button>×</button></div><label>节点名称<input value={active?.title||""} onChange={e=>setNodes(n=>n.map(x=>x.id===selected?{...x,title:e.target.value}:x))}/></label><label>模型<select><option>GPT-5 Enterprise</option><option>Claude Sonnet</option><option>DeepSeek V3</option></select></label><label>System Prompt<textarea defaultValue="你是一名资深销售分析专家。请基于今日销售数据，提炼关键指标、异常波动与明日行动建议。"/></label><div className="config-row"><label>Temperature<input defaultValue="0.3"/></label><label>最大 Token<input defaultValue="4,000"/></label></div><label>关联知识库<div className="kb-select"><span>▤ 销售知识库</span><button>×</button></div></label><div className="config-footer"><button onClick={()=>toast("节点测试成功，耗时 1.8 秒")}>▷ 测试此节点</button></div></aside>
    </div></div>;
}

function FlowList({ go, toast }: { go:(p:Page)=>void; toast:(s:string)=>void }) {
  return <><PageTitle eyebrow="WORKFLOWS" title="我的流程" sub="创建、发布和管理团队的自动化工作流" action={<button className="primary" onClick={()=>go("editor")}>＋ 创建工作流</button>}/><div className="toolbar"><div className="tabs"><button className="active">全部 24</button><button>运行中 18</button><button>草稿 4</button><button>已停用 2</button></div><div><button className="select">所属部门⌄</button><div className="search-field">⌕ 搜索工作流</div></div></div><section className="card list-card"><table><thead><tr><th><input type="checkbox"/> 工作流名称</th><th>所属部门</th><th>状态</th><th>最近更新</th><th>本月执行</th><th>成功率</th><th></th></tr></thead><tbody>{flows.map((r,i)=><tr key={i}><td><input type="checkbox"/><div className={`flow-logo f${i}`}>{r[0][0]}</div><div><b>{r[0]}</b><span>{i===0?"自动分析每日销售数据并发送报告":"企业级智能业务自动化"}</span></div></td><td>{r[1]}</td><td><Status value={r[2]}/></td><td>{r[3]}</td><td><b>{r[4]}</b></td><td>{r[5]}</td><td><button className="table-action" onClick={()=>i===0?go("editor"):toast(`${r[0]}：操作菜单已打开`)}>•••</button></td></tr>)}</tbody></table></section></>;
}

const templates = [
  ["AI 销售日报", "自动汇总销售数据，生成洞察并推送给管理层", "销售", "1,286", "销", "purple"],
  ["合同智能审查", "识别合同风险条款并生成结构化审查报告", "法务", "864", "合", "orange"],
  ["客户工单分流", "理解客户诉求，自动分类并分派至对应团队", "客服", "2,431", "客", "blue"],
  ["AI 会议纪要", "转写会议内容，提取结论、待办与负责人", "办公", "3,052", "会", "green"],
  ["候选人简历初筛", "依据岗位画像批量筛选候选人并生成评分", "人力", "726", "人", "pink"],
  ["经营月报生成", "聚合多源经营数据，自动输出可视化月报", "数据", "594", "报", "navy"],
];
function Templates({ toast }: { toast:(s:string)=>void }) { const [cat,setCat]=useState("全部");return <><PageTitle eyebrow="TEMPLATE MARKET" title="模板市场" sub="经过验证的企业工作流模板，快速开始自动化"/><div className="template-tabs">{["全部","办公自动化","销售","客户服务","人力资源","法务合规","数据分析"].map(x=><button key={x} className={cat===x?"active":""} onClick={()=>setCat(x)}>{x}</button>)}<div className="search-field">⌕ 搜索模板</div></div><div className="template-grid">{templates.filter(x=>cat==="全部"||x[2].includes(cat.slice(0,2))).map((t,i)=><article className="template-card" key={t[0]}><div className={`template-cover ${t[5]}`}><span>{t[4]}</span><em>官方</em></div><div className="template-content"><span className="category">{t[2]}</span><h3>{t[0]}</h3><p>{t[1]}</p><div><span>◎ {t[3]} 次使用</span><button onClick={()=>toast(`已基于「${t[0]}」创建新草稿`)}>使用模板 →</button></div></div></article>)}</div></>}

function Runs() { const [selected,setSelected]=useState(0);return <><PageTitle eyebrow="EXECUTION LOG" title="执行记录" sub="追踪每一次工作流执行，定位问题与成本" action={<button className="select">↧ 导出记录</button>}/><div className="filters"><div className="search-field wide">⌕ 搜索运行 ID 或工作流</div><button className="select">全部状态⌄</button><button className="select">全部流程⌄</button><button className="select">今天⌄</button></div><div className="runs-layout"><section className="card list-card"><table><thead><tr><th>运行 ID</th><th>工作流</th><th>状态</th><th>触发时间</th><th>耗时</th><th>Token</th></tr></thead><tbody>{runRows.map((r,i)=><tr key={r[0]} className={selected===i?"row-selected":""} onClick={()=>setSelected(i)}><td><code>{r[0]}</code></td><td><b>{r[1]}</b></td><td><Status value={r[2]}/></td><td>{r[3]}</td><td>{r[4]}</td><td>{r[5]}</td></tr>)}</tbody></table></section><aside className="run-detail"><div className="card-head"><div><h2>执行详情</h2><p>{runRows[selected][0]}</p></div><button>×</button></div><div className="run-summary"><Status value={runRows[selected][2]}/><b>{runRows[selected][4]}</b><span>总耗时</span></div><h4>节点运行轨迹</h4>{["定时触发","查询销售数据","销售分析 Agent", selected===2?"发送企业微信":"发送企业微信","完成"].map((x,i)=><div className={`timeline ${selected===2&&i===3?"failed":""}`} key={x}><i>{selected===2&&i===3?"!":"✓"}</i><div><b>{x}</b><span>{selected===2&&i===3?"连接器鉴权已过期":"运行成功 · "+["0.1s","1.2s","8.9s","2.4s","0.2s"][i]}</span></div>{i===2&&<em>2,946 tokens</em>}</div>)}</aside></div></>}

function Monitor() { return <><PageTitle eyebrow="MONITORING" title="流程监控" sub="实时洞察平台健康度、性能与 AI 成本" action={<span className="live big"><i/>数据实时更新</span>}/><div className="metrics"><Metric label="总执行量（24h）" value="28,420" delta="+11.8%" tone="blue"/><Metric label="异常执行" value="51" delta="-18.2%" tone="green"/><Metric label="平均响应时间" value="4.8s" delta="+0.6%"/><Metric label="今日 AI 成本" value="¥ 1,248" delta="+5.3%" tone="orange"/></div><div className="monitor-grid"><section className="card heat"><div className="card-head"><div><h2>24 小时执行热力</h2><p>按小时聚合的执行量与失败分布</p></div><span className="legend-inline"><i/>成功 <i/>失败</span></div><div className="bars">{[42,36,28,22,18,20,31,54,78,88,72,66,58,62,70,82,94,100,86,70,62,54,47,43].map((h,i)=><div key={i}><span style={{height:`${h}%`}} className={i===16?"warn":""}/><small>{i%3===0?`${String(i).padStart(2,"0")}:00`:""}</small></div>)}</div></section><section className="card alerts"><div className="card-head"><div><h2>实时告警</h2><p>需要关注的异常</p></div><button className="link">告警规则</button></div>{[["高","模型 API 响应超时","合同风险审核 Agent · 3 分钟前"],["中","企业微信连接器失败率升高","销售日报自动生成 · 12 分钟前"],["低","Token 用量接近每日阈值","客服知识助手 · 28 分钟前"]].map((a,i)=><div className="alert" key={a[1]}><i className={`sev s${i}`}>{a[0]}</i><div><b>{a[1]}</b><span>{a[2]}</span></div><button>›</button></div>)}</section></div><section className="card rank"><div className="card-head"><div><h2>工作流运行排行</h2><p>过去 24 小时</p></div><button className="select">按执行次数⌄</button></div>{flows.slice(0,4).map((f,i)=><div className="rank-row" key={f[0]}><span>{i+1}</span><div className={`flow-logo f${i}`}>{f[0][0]}</div><b>{f[0]}</b><div className="progress"><i style={{width:`${92-i*17}%`}}/></div><strong>{[8642,7281,4960,2814][i].toLocaleString()}</strong><Status value={i===1?"97.8%":"99.2%"}/></div>)}</section></>}

function PageTitle({eyebrow,title,sub,action}:{eyebrow:string;title:string;sub:string;action?:React.ReactNode}) {return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{sub}</p></div>{action}</div>}

function Login({onLogin}:{onLogin:()=>void}) {
  const [username,setUsername]=useState(""); const [password,setPassword]=useState(""); const [show,setShow]=useState(false); const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  const submit=(e:React.FormEvent)=>{e.preventDefault();setError("");if(username!=="admin"||password!=="111111"){setError("用户名或密码错误，请重新输入");return}setLoading(true);setTimeout(()=>{sessionStorage.setItem("ai-flow-auth","1");onLogin()},650)};
  return <main className="login-page"><section className="login-brand-panel"><div className="login-brand"><div className="brandmark large">A</div><div><b>AI Flow</b><span>Enterprise Workflow</span></div></div><div className="login-copy"><div className="eyebrow light">INTELLIGENT AUTOMATION</div><h1>让每一个业务流程<br/>更聪明、更高效</h1><p>可视化编排 AI、企业数据与自动化工具，<br/>构建属于团队的智能工作流。</p><div className="login-features"><span><i>✦</i>AI 原生流程编排</span><span><i>⌁</i>全链路运行监控</span><span><i>✓</i>企业级安全管控</span></div></div><div className="login-orbit"><i/><i/><i/><span>AI</span></div><small>© 2026 AI Flow Enterprise. All rights reserved.</small></section><section className="login-form-panel"><form className="login-card" onSubmit={submit}><div className="mobile-login-brand"><div className="brandmark">A</div><b>AI Flow</b></div><div className="eyebrow">WELCOME BACK</div><h2>登录工作台</h2><p>请输入管理员账号继续访问 AI Flow</p><label>用户名<div className={`login-input ${error?"invalid":""}`}><i>◎</i><input autoFocus autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} placeholder="请输入用户名"/></div></label><label>密码<div className={`login-input ${error?"invalid":""}`}><i>⌑</i><input type={show?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="请输入密码"/><button type="button" onClick={()=>setShow(x=>!x)} aria-label={show?"隐藏密码":"显示密码"}>{show?"◉":"○"}</button></div></label>{error&&<div className="login-error"><i>!</i>{error}</div>}<div className="login-options"><label><input type="checkbox" defaultChecked/> 记住登录状态</label><button type="button">忘记密码？</button></div><button className="login-submit" disabled={loading}>{loading?<><i className="spinner"/>正在验证…</>:"登录 AI Flow  →"}</button><div className="login-security"><i>⌾</i><span>企业级加密连接<br/><small>您的账号信息将被安全保护</small></span></div></form></section></main>
}

export default function Home() {
  const [authed,setAuthed]=useState(false); const [page,setPage]=useState<Page>("dashboard"); const [notice,setNotice]=useState(3); const [toast,setToast]=useState(""); const [collapsed,setCollapsed]=useState(false);
  useEffect(()=>{setAuthed(sessionStorage.getItem("ai-flow-auth")==="1")},[]);
  const title=useMemo(()=>({dashboard:"工作流首页",editor:"流程编辑器",flows:"我的流程",templates:"模板市场",runs:"执行记录",monitor:"流程监控"})[page],[page]);
  const showToast=(s:string)=>{setToast(s);setTimeout(()=>setToast(""),2400)};
  if(!authed) return <Login onLogin={()=>setAuthed(true)}/>;
  return <div className={`app ${collapsed?"collapsed":""}`}><aside className="sidebar"><div className="brand"><div className="brandmark">A</div><div><b>AI Flow</b><span>Enterprise</span></div><button onClick={()=>setCollapsed(x=>!x)}>‹</button></div><nav>{nav.map((n,i)=>n.section?<div className="nav-section" key={i}>{n.section}</div>:<button key={n.id} className={page===n.id?"active":""} onClick={()=>setPage(n.id!)}><i>{n.icon}</i><span>{n.label}</span>{n.id==="runs"&&<em>3</em>}</button>)}</nav><div className="sidebar-bottom"><div className="upgrade"><i>✦</i><b>AI 助手</b><span>用自然语言创建流程</span><button onClick={()=>{setPage("editor");showToast("AI 助手已为你准备好流程画布")}}>立即体验</button></div><button className="settings"><i>⚙</i><span>系统设置</span></button></div></aside>
    <div className="main"><header><div className="crumb"><button className="mobile-menu" onClick={()=>setCollapsed(x=>!x)}>☰</button><span>工作流中心</span><i>/</i><b>{title}</b></div><div className="header-actions"><div className="global-search">⌕ <span>搜索工作流、模板、运行记录…</span><kbd>⌘ K</kbd></div><button className="circle" onClick={()=>setNotice(0)}>♢{notice>0&&<em>{notice}</em>}</button><div className="profile" onClick={()=>{sessionStorage.removeItem("ai-flow-auth");setAuthed(false)}} title="点击退出登录"><span className="avatar">杨</span><div><b>杨山</b><span>流程管理员</span></div><i>⌄</i></div></div></header><main className={page==="editor"?"content editor-page":"content"}>{page==="dashboard"&&<Dashboard go={setPage}/>} {page==="editor"&&<Editor toast={showToast}/>} {page==="flows"&&<FlowList go={setPage} toast={showToast}/>} {page==="templates"&&<Templates toast={showToast}/>} {page==="runs"&&<Runs/>} {page==="monitor"&&<Monitor/>}</main></div>{toast&&<div className="toast"><i>✓</i>{toast}</div>}</div>;
}
