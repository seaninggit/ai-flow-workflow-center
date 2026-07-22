import type { ExecutionContext } from "./types.js";
const tokenPattern=/\{\{\s*([^}]+?)\s*\}\}/g;
function readPath(context:ExecutionContext,path:string):unknown{let value:unknown=context;for(const part of path.split(".")){if(typeof value==="string"){try{value=JSON.parse(value)}catch{return undefined}}if(value===null||typeof value!=="object")return undefined;value=(value as Record<string,unknown>)[part]}return value}
export function interpolate(value:string,context:ExecutionContext){return value.replace(tokenPattern,(_,path:string)=>{const resolved=readPath(context,path.trim());if(resolved===undefined)throw new Error(`找不到变量：{{${path}}}`);return typeof resolved==="string"?resolved:JSON.stringify(resolved)})}
export function interpolateConfig(config:Record<string,string>,context:ExecutionContext){return Object.fromEntries(Object.entries(config).map(([key,value])=>[key,interpolate(value,context)]))}
