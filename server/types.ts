export type WorkflowNode = { id:number; kind:string; title:string; config:Record<string,string> };
export type NodeRun = { id:number; title:string; kind:string; status:"success"|"error"; durationMs:number; input:unknown; output?:unknown; error?:string };
export type ExecutionContext = Record<string,Record<string,unknown>>;
