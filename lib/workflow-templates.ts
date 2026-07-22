import type { SalesWorkflowNode } from "./sales-workflow";

export type WorkflowTemplate = {
  key: string;
  name: string;
  department: string;
  description: string;
  icon: string;
  color: string;
  usage: string;
  nodes: SalesWorkflowNode[];
};

const node = (id:number,kind:string,title:string,sub:string,x:number,config:Record<string,string>,color:string):SalesWorkflowNode => ({id,kind,title,sub,x,y:155,color,config});
const genericRecord = (payload:Record<string,unknown>) => ({orderId:"SCENE-20260722-001",date:"2026-07-22",region:"企业",salesperson:"系统",customer:"示例业务",product:"AI Workflow 场景数据",stage:"需求沟通",amount:0,probability:0,source:"内置示例",payload});

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    key:"sales-daily",name:"AI 销售日报",department:"销售",description:"自动汇总销售数据，生成洞察并推送给管理层",icon:"销",color:"purple",usage:"1,286",
    nodes:[],
  },
  {
    key:"contract-review",name:"合同风险预审",department:"法务合规",description:"解析合同条款，识别风险并生成法务复核清单",icon:"合",color:"orange",usage:"864",
    nodes:[
      node(201,"trigger","上传合同","手动上传 · PDF / Word",40,{triggerType:"manual",input:'{\n  "fileName": "采购合同-示例.pdf",\n  "department": "采购部"\n}'},"#7458e8"),
      node(202,"data","解析合同文档","内置示例 · 8 个关键条款",235,{scenario:"contract",connector:"内置销售数据集",resource:"合同文档",operation:"Parse document",dataset:JSON.stringify([genericRecord({fileName:"采购合同-示例.pdf",clauses:["付款周期：验收后 90 天付款","违约责任：逾期每日万分之三","数据条款：供应商可委托第三方处理业务数据","自动续约：合同期满前 30 天未通知则自动续约"],text:"本合同涉及付款、违约、数据处理和自动续约条款。"})]),outputKey:"document"},"#18a184"),
      node(203,"ai","合同风险识别","DeepSeek · 条款级风险分析",430,{model:"DeepSeek V4-Pro",systemPrompt:"你是一名企业法务审查专家。只基于输入条款识别风险，不编造合同内容。输出 JSON，包含 riskLevel、findings（条款、风险、建议）、summary。",userPrompt:"请审查合同：{{解析合同文档.document}}",temperature:"0.1",maxTokens:"1800",responseFormat:"JSON Object",knowledge:"合同知识库",outputKey:"riskReport"},"#ec7b3d"),
      node(204,"logic","风险分级","高风险进入人工复核",625,{left:"{{合同风险识别.riskReport.riskLevel}}",operator:"contains",right:"高",trueLabel:"法务复核",falseLabel:"自动归档"},"#3b82f6"),
      node(205,"end","生成法务复核清单","输出风险报告与处理建议",820,{result:"{{合同风险识别.riskReport}}",status:"review_required"},"#232a3b"),
    ],
  },
  {
    key:"ticket-routing",name:"客服工单智能分流",department:"客户服务",description:"理解客户诉求，判断优先级并分派到对应团队",icon:"客",color:"blue",usage:"2,431",
    nodes:[
      node(301,"trigger","收到客服工单","API / 企业微信事件",40,{triggerType:"API Webhook",input:'{\n  "ticketId": "TK-20260722-001",\n  "content": "客户反馈生产环境接口连续超时，影响订单提交",\n  "customerLevel": "KA"\n}'},"#7458e8"),
      node(302,"data","读取工单内容","内置示例 · 客服工单",235,{scenario:"ticket",connector:"内置销售数据集",resource:"SupportTicket",operation:"Read ticket",dataset:JSON.stringify([genericRecord({ticketId:"TK-20260722-001",content:"客户反馈生产环境接口连续超时，影响订单提交",customerLevel:"KA",createdAt:"2026-07-22T09:20:00+08:00"})]),outputKey:"ticket"},"#18a184"),
      node(303,"ai","工单意图与优先级","DeepSeek · 分类与分派建议",430,{model:"DeepSeek V4-Pro",systemPrompt:"你是客服运营专家。请对工单进行意图分类、优先级判断、建议队列和 SLA。输出 JSON：intent、priority、queue、slaMinutes、reason。",userPrompt:"请处理工单：{{读取工单内容.ticket}}",temperature:"0.1",maxTokens:"1000",responseFormat:"JSON Object",knowledge:"客服知识库",outputKey:"routing"},"#ec7b3d"),
      node(304,"tool","分派客服工单","HTTP API · 写入工单系统",625,{connector:"HTTP API",action:"HTTP Request",target:"https://api.example.com/tickets/route",message:"{{工单意图与优先级.routing}}",retry:"3",timeout:"15",outputKey:"assignment"},"#3b82f6"),
      node(305,"end","通知处理团队","输出分派结果与 SLA",820,{result:"{{工单意图与优先级.routing}}",status:"assigned"},"#232a3b"),
    ],
  },
  {
    key:"meeting-minutes",name:"AI 会议纪要",department:"办公自动化",description:"转写会议内容，提取结论、待办和负责人",icon:"会",color:"green",usage:"3,052",
    nodes:[
      node(401,"trigger","上传会议录音","手动上传 · MP3 / WAV",40,{triggerType:"manual",input:'{\n  "meetingTitle": "销售周会",\n  "participants": ["杨山", "陈晨", "周敏"]\n}'},"#7458e8"),
      node(402,"data","转写会议内容","内置示例 · 会议文本",235,{scenario:"meeting",connector:"内置销售数据集",resource:"MeetingTranscript",operation:"Transcribe audio",dataset:JSON.stringify([genericRecord({meetingTitle:"销售周会",transcript:"杨山：本周重点跟进华东区域大客户。陈晨：上海星云预计周五签约，合同需要法务确认。周敏：深圳远航需要补充报价方案。结论：周五前完成两份商机跟进。"})]),outputKey:"transcript"},"#18a184"),
      node(403,"ai","提取会议纪要","DeepSeek · 结论与待办",430,{model:"DeepSeek V4-Pro",systemPrompt:"你是高效的会议秘书。请从会议文本提取摘要、明确结论、待办事项、负责人和截止时间。禁止编造未出现的信息。输出 Markdown。",userPrompt:"会议文本：{{转写会议内容.transcript}}",temperature:"0.2",maxTokens:"1400",responseFormat:"Markdown",knowledge:"无",outputKey:"minutes"},"#ec7b3d"),
      node(404,"tool","通知负责人","HTTP API · 创建待办",625,{connector:"HTTP API",action:"HTTP Request",target:"https://api.example.com/tasks",message:"{{提取会议纪要.minutes}}",retry:"2",timeout:"15",outputKey:"taskResult"},"#3b82f6"),
      node(405,"end","发布会议纪要","输出纪要与待办清单",820,{result:"{{提取会议纪要.minutes}}",status:"published"},"#232a3b"),
    ],
  },
  {
    key:"resume-screening",name:"候选人简历初筛",department:"人力资源",description:"解析简历，依据岗位画像评分并提交人工复核",icon:"人",color:"pink",usage:"726",
    nodes:[
      node(501,"trigger","收到候选人简历","API / 招聘邮箱",40,{triggerType:"API Webhook",input:'{\n  "jobId": "AI-PM-001",\n  "resumeFile": "candidate-zhang.pdf"\n}'},"#7458e8"),
      node(502,"data","解析简历信息","内置示例 · 候选人资料",235,{scenario:"resume",connector:"内置销售数据集",resource:"CandidateResume",operation:"Parse resume",dataset:JSON.stringify([genericRecord({candidate:"张同学",jobTitle:"AI 产品经理",education:"计算机硕士",years:5,skills:["AI 产品设计","工作流平台","用户研究"],experience:"负责企业 SaaS 和智能客服产品，推动从 0 到 1 上线。"})]),outputKey:"candidate"},"#18a184"),
      node(503,"ai","岗位匹配评分","DeepSeek · 结构化评分",430,{model:"DeepSeek V4-Pro",systemPrompt:"你是资深招聘官。根据岗位要求对候选人进行初筛，输出 JSON：score（0-100）、strengths、gaps、interviewQuestions、recommendation。不得使用年龄、性别、婚育等敏感因素。",userPrompt:"岗位：AI 产品经理，需要 3 年以上 AI 或 SaaS 产品经验。候选人：{{解析简历信息.candidate}}",temperature:"0.1",maxTokens:"1400",responseFormat:"JSON Object",knowledge:"岗位画像知识库",outputKey:"evaluation"},"#ec7b3d"),
      node(504,"logic","是否进入面试","评分 >= 75 进入人工复核",625,{left:"{{岗位匹配评分.evaluation.score}}",operator:">=",right:"75",trueLabel:"推荐面试",falseLabel:"暂不推进"},"#3b82f6"),
      node(505,"end","生成筛选结果","输出评分与面试建议",820,{result:"{{岗位匹配评分.evaluation}}",status:"human_review"},"#232a3b"),
    ],
  },
];

export const getWorkflowTemplate = (key:string) => WORKFLOW_TEMPLATES.find(template=>template.key===key);
