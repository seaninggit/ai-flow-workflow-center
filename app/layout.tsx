import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"AI Flow · 企业工作流中心", description:"企业级 AI 驱动的可视化工作流编排与运营平台", icons:{icon:"/favicon.svg"} };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}
