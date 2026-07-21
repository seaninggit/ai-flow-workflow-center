export type SalesRecord = {
  orderId: string;
  date: string;
  region: string;
  salesperson: string;
  customer: string;
  product: string;
  stage: "已成交" | "商务谈判" | "方案确认" | "需求沟通";
  amount: number;
  probability: number;
  source: string;
};

export const SALES_SAMPLE_DATA: SalesRecord[] = [
  {orderId:"SO-20260720-001",date:"2026-07-20",region:"华东",salesperson:"陈晨",customer:"上海星云科技",product:"AI 客服企业版",stage:"已成交",amount:268000,probability:100,source:"老客增购"},
  {orderId:"SO-20260720-002",date:"2026-07-20",region:"华南",salesperson:"周敏",customer:"深圳远航电子",product:"Workflow 专业版",stage:"商务谈判",amount:186000,probability:80,source:"渠道推荐"},
  {orderId:"SO-20260720-003",date:"2026-07-20",region:"华北",salesperson:"王磊",customer:"北京智创数据",product:"知识库增强包",stage:"方案确认",amount:128000,probability:60,source:"官网咨询"},
  {orderId:"SO-20260720-004",date:"2026-07-20",region:"华东",salesperson:"陈晨",customer:"杭州云帆零售",product:"Workflow 专业版",stage:"已成交",amount:156000,probability:100,source:"销售拓展"},
  {orderId:"SO-20260720-005",date:"2026-07-20",region:"西南",salesperson:"刘洋",customer:"成都新锐医药",product:"AI 客服企业版",stage:"需求沟通",amount:320000,probability:30,source:"行业活动"},
  {orderId:"SO-20260720-006",date:"2026-07-20",region:"华南",salesperson:"周敏",customer:"广州百川物流",product:"数据分析套件",stage:"已成交",amount:98000,probability:100,source:"老客转介绍"},
  {orderId:"SO-20260720-007",date:"2026-07-20",region:"华北",salesperson:"王磊",customer:"天津海河制造",product:"Workflow 专业版",stage:"商务谈判",amount:240000,probability:75,source:"销售拓展"},
  {orderId:"SO-20260720-008",date:"2026-07-20",region:"华东",salesperson:"赵蕾",customer:"苏州精工自动化",product:"Agent 开发平台",stage:"方案确认",amount:358000,probability:65,source:"合作伙伴"},
  {orderId:"SO-20260720-009",date:"2026-07-20",region:"西南",salesperson:"刘洋",customer:"重庆山城商业",product:"知识库增强包",stage:"已成交",amount:86000,probability:100,source:"官网咨询"},
  {orderId:"SO-20260720-010",date:"2026-07-20",region:"华南",salesperson:"周敏",customer:"厦门海湾文旅",product:"Agent 开发平台",stage:"需求沟通",amount:220000,probability:25,source:"行业活动"},
  {orderId:"SO-20260720-011",date:"2026-07-20",region:"华北",salesperson:"王磊",customer:"青岛蓝海食品",product:"数据分析套件",stage:"方案确认",amount:145000,probability:55,source:"渠道推荐"},
  {orderId:"SO-20260720-012",date:"2026-07-20",region:"华东",salesperson:"赵蕾",customer:"南京启明教育",product:"AI 客服企业版",stage:"商务谈判",amount:198000,probability:85,source:"老客增购"},
];

const requiredFields: (keyof SalesRecord)[] = ["orderId","date","region","salesperson","customer","product","stage","amount","probability","source"];

export function parseSalesDataset(raw: string): SalesRecord[] {
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("销售数据集不能为空");
  return parsed.map((item, index) => {
    if (!item || typeof item !== "object") throw new Error(`第 ${index + 1} 条销售数据格式不正确`);
    for (const field of requiredFields) if (!(field in item)) throw new Error(`第 ${index + 1} 条数据缺少字段 ${field}`);
    const amount = Number(item.amount), probability = Number(item.probability);
    if (!Number.isFinite(amount) || amount < 0) throw new Error(`第 ${index + 1} 条数据的 amount 不合法`);
    if (!Number.isFinite(probability) || probability < 0 || probability > 100) throw new Error(`第 ${index + 1} 条数据的 probability 不合法`);
    return {...item, amount, probability} as SalesRecord;
  });
}

export function summarizeSales(records: SalesRecord[]) {
  const sumBy = (field: "region" | "salesperson" | "product" | "stage") => Object.fromEntries(
    Object.entries(records.reduce<Record<string, number>>((acc, row) => {
      acc[row[field]] = (acc[row[field]] || 0) + row.amount;
      return acc;
    }, {})).sort((a,b)=>b[1]-a[1]),
  );
  const pipelineAmount = records.reduce((sum,row)=>sum+row.amount,0);
  const won = records.filter(row=>row.stage==="已成交");
  const wonAmount = won.reduce((sum,row)=>sum+row.amount,0);
  const weightedForecast = Math.round(records.reduce((sum,row)=>sum+row.amount*row.probability/100,0));
  return {
    currency:"CNY",
    recordCount:records.length,
    pipelineAmount,
    wonDeals:won.length,
    wonAmount,
    winRate:Number((won.length/records.length*100).toFixed(1)),
    averageDeal:Math.round(pipelineAmount/records.length),
    weightedForecast,
    byRegion:sumBy("region"),
    bySalesperson:sumBy("salesperson"),
    byProduct:sumBy("product"),
    byStage:sumBy("stage"),
  };
}

function parseCsvLine(line: string) {
  const values: string[] = []; let value = ""; let quoted = false;
  for (let i=0;i<line.length;i++) { const char=line[i]; if(char==='"'&&line[i+1]==='"'&&quoted){value+='"';i++;}else if(char==='"'){quoted=!quoted;}else if(char===","&&!quoted){values.push(value.trim());value="";}else value+=char; }
  values.push(value.trim()); return values;
}

export function salesFileToJson(content: string, fileName: string) {
  if (fileName.toLowerCase().endsWith(".json")) return JSON.stringify(parseSalesDataset(content),null,2);
  const lines=content.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);
  if(lines.length<2) throw new Error("CSV 至少需要表头和一行数据");
  const headers=parseCsvLine(lines[0]);
  const rows=lines.slice(1).map(line=>Object.fromEntries(headers.map((header,index)=>[header,parseCsvLine(line)[index]??""])));
  return JSON.stringify(parseSalesDataset(JSON.stringify(rows)),null,2);
}

export type SalesWorkflowNode = {id:number;kind:string;title:string;sub:string;x:number;y:number;color:string;config:Record<string,string>};

export const SALES_DAILY_WORKFLOW: SalesWorkflowNode[] = [
  {id:101,kind:"trigger",title:"日报触发",sub:"手动触发 · 销售日报",x:40,y:155,color:"#7458e8",config:{triggerType:"manual",input:'{\n  "reportDate": "2026-07-20",\n  "role": "销售运营经理",\n  "goal": "生成管理层销售日报"\n}'}},
  {id:102,kind:"data",title:"导入销售数据",sub:"12 条 CRM 销售机会",x:235,y:155,color:"#18a184",config:{connector:"内置销售数据集",resource:"SalesOpportunity",operation:"Import and aggregate",filter:"date = {{日报触发.reportDate}}",fields:requiredFields.join(", "),limit:"100",dataset:JSON.stringify(SALES_SAMPLE_DATA,null,2),outputKey:"records"}},
  {id:103,kind:"ai",title:"销售报表分析",sub:"DeepSeek V4-Pro · 真实 API",x:430,y:155,color:"#ec7b3d",config:{model:"DeepSeek V4-Pro",systemPrompt:"你是一名资深销售运营分析师。请基于输入的真实结构化数据生成管理层日报，金额使用人民币，禁止编造数据。输出必须包含：核心指标、区域表现、销售人员表现、产品表现、风险机会和明日行动建议。",userPrompt:"报表日期：{{日报触发.reportDate}}\n汇总指标：{{导入销售数据.summary}}\n销售明细：{{导入销售数据.records}}",temperature:"0.2",maxTokens:"1800",responseFormat:"Markdown",knowledge:"无",outputKey:"report"}},
  {id:104,kind:"end",title:"生成销售日报",sub:"输出 Markdown 报表",x:625,y:155,color:"#232a3b",config:{result:"{{销售报表分析.report}}",status:"success"}},
];
