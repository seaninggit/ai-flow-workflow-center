type DeepSeekConfig={model?:string;systemPrompt?:string;userPrompt?:string;temperature?:string;maxTokens?:string;responseFormat?:string;outputKey?:string};
export async function callDeepSeek(config:DeepSeekConfig){
  const apiKey=process.env.DEEPSEEK_API_KEY;const model=process.env.DEEPSEEK_MODEL||config.model;
  if(!apiKey)throw new Error("服务端未配置 DEEPSEEK_API_KEY");if(!model||model.includes("Enterprise"))throw new Error("服务端未配置 DEEPSEEK_MODEL，请填写官方模型 ID");
  const baseUrl=(process.env.DEEPSEEK_BASE_URL||"https://api.deepseek.com").replace(/\/$/,"");
  const response=await fetch(`${baseUrl}/chat/completions`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${apiKey}`},body:JSON.stringify({model,messages:[{role:"system",content:config.systemPrompt||"You are a helpful assistant."},{role:"user",content:config.userPrompt||""}],temperature:Number(config.temperature||.3),max_tokens:Number(config.maxTokens||2000),...(config.responseFormat==="JSON Object"?{response_format:{type:"json_object"}}:{})}),signal:AbortSignal.timeout(90000)});
  const payload=await response.json() as Record<string,any>;if(!response.ok)throw new Error(payload.error?.message||`DeepSeek API 返回 ${response.status}`);const content=payload.choices?.[0]?.message?.content;if(typeof content!=="string")throw new Error("DeepSeek API 未返回有效文本");return{[config.outputKey||"result"]:content,content,model:payload.model||model,usage:payload.usage||null};
}
