import assert from "node:assert/strict";
import test from "node:test";
import {execute} from "../api-worker/index";
import {SALES_DAILY_WORKFLOW,SALES_SAMPLE_DATA,parseSalesDataset,salesFileToJson,summarizeSales} from "../lib/sales-workflow";
import {WORKFLOW_TEMPLATES} from "../lib/workflow-templates";
import type {WorkflowNode} from "../server/types";
import {interpolate} from "../server/interpolate";

test("初始化销售数据能生成稳定的业务汇总",()=>{
  const summary=summarizeSales(SALES_SAMPLE_DATA);
  assert.equal(summary.recordCount,12);
  assert.equal(summary.pipelineAmount,2_403_000);
  assert.equal(summary.wonDeals,4);
  assert.equal(summary.wonAmount,608_000);
  assert.equal(summary.byRegion["华东"],980_000);
  assert.equal(summary.bySalesperson["周敏"],504_000);
});

test("CSV 导入会校验字段并转换成可执行数据集",()=>{
  const csv="orderId,date,region,salesperson,customer,product,stage,amount,probability,source\nSO-T-001,2026-07-20,华东,陈晨,测试客户,Workflow 专业版,已成交,120000,100,测试导入";
  const parsed=parseSalesDataset(salesFileToJson(csv,"sales.csv"));
  assert.equal(parsed.length,1);
  assert.equal(parsed[0].amount,120000);
  assert.equal(parsed[0].customer,"测试客户");
});

test("销售日报工作流按顺序导入、汇总、调用模型并输出报表",async()=>{
  const originalFetch=globalThis.fetch;
  let modelRequest:Record<string,unknown>|undefined;
  globalThis.fetch=async(_input,init)=>{
    modelRequest=JSON.parse(String(init?.body));
    return new Response(JSON.stringify({
      model:"deepseek-v4-pro",
      choices:[{message:{content:"# 销售日报\n销售机会 12 条，已成交金额 608,000 元。"}}],
      usage:{prompt_tokens:420,completion_tokens:80,total_tokens:500},
    }),{status:200,headers:{"Content-Type":"application/json"}});
  };
  try{
    const result=await execute(SALES_DAILY_WORKFLOW as WorkflowNode[],{
      DEEPSEEK_API_KEY:"test-key",
      DEEPSEEK_MODEL:"deepseek-v4-pro",
      DEEPSEEK_BASE_URL:"https://api.deepseek.com",
    });
    assert.equal(result.status,"success");
    assert.equal(result.runs.length,4);
    assert.deepEqual(result.runs.map(run=>run.status),["success","success","success","success"]);
    assert.equal((result.context["导入销售数据"].summary as {wonAmount:number}).wonAmount,608_000);
    assert.equal(modelRequest?.model,"deepseek-v4-pro");
    assert.match(JSON.stringify(modelRequest),/2403000/);
    assert.match(String((result.output as {result:string}).result),/销售日报/);
  }finally{
    globalThis.fetch=originalFetch;
  }
});

test("第二批场景模板具备可执行的 trigger/data/AI/end 链路",()=>{
  for (const key of ["contract-review","ticket-routing","meeting-minutes","resume-screening"]) {
    const template=WORKFLOW_TEMPLATES.find(item=>item.key===key);
    assert.ok(template,`缺少模板 ${key}`);
    assert.ok(template.nodes.length>=4);
    assert.deepEqual(template.nodes.map(item=>item.kind).filter(kind=>kind==="trigger"||kind==="data"||kind==="ai"||kind==="end").length>=4,true);
    const data=template.nodes.find(item=>item.kind==="data");
    assert.ok(data);
    const records=JSON.parse(data.config.dataset);
    assert.equal(Array.isArray(records),true);
    assert.equal(typeof records[0].payload,"object");
  }
});

test("模型输出为 JSON 字符串时，后续节点可以继续引用其中字段",()=>{
  const value=interpolate("{{合同风险识别.riskReport.riskLevel}}",{
    "合同风险识别":{riskReport:JSON.stringify({riskLevel:"高",summary:"需要法务复核"})},
  });
  assert.equal(value,"高");
});
