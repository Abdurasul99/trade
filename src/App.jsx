import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

const PIE_COLORS = ["#6C5CE7","#00CEC9","#FDCB6E","#E17055","#00B894","#74B9FF","#FD79A8","#A29BFE"];
const formatNum = (n) => { if(n>=1e9)return(n/1e9).toFixed(1)+" mlrd";if(n>=1e6)return(n/1e6).toFixed(1)+" mln";if(n>=1e3)return(n/1e3).toFixed(1)+"k";return String(n);};
const fmt = (n) => Number(n||0).toLocaleString("uz-UZ");

/* ── THEMES ── */
const THEMES = {
  midnight: { name:"Midnight Purple", bg:"#0F1117",sidebar:"#161822",card:"#1C1F2E",cardHover:"#232638",border:"#2A2D3E",borderLight:"#353849",primary:"#6C5CE7",primaryLight:"#A29BFE",primaryDark:"#5A4BD1",accent:"#00CEC9",accentLight:"#81ECEC",success:"#00B894",warning:"#FDCB6E",danger:"#E17055",info:"#74B9FF",text:"#E8E8F0",textSec:"#9599AB",textDim:"#6B6F82" },
  ocean: { name:"Ocean Blue", bg:"#0A1628",sidebar:"#0F1D32",card:"#152238",cardHover:"#1A2A44",border:"#1E3350",borderLight:"#264060",primary:"#3B82F6",primaryLight:"#93C5FD",primaryDark:"#2563EB",accent:"#06B6D4",accentLight:"#67E8F9",success:"#10B981",warning:"#F59E0B",danger:"#EF4444",info:"#60A5FA",text:"#E2E8F0",textSec:"#94A3B8",textDim:"#64748B" },
  emerald: { name:"Emerald Forest", bg:"#0C1A14",sidebar:"#0F2018",card:"#142A1E",cardHover:"#1A3425",border:"#1E3E2A",borderLight:"#255034",primary:"#10B981",primaryLight:"#6EE7B7",primaryDark:"#059669",accent:"#F59E0B",accentLight:"#FCD34D",success:"#34D399",warning:"#FBBF24",danger:"#F87171",info:"#67E8F9",text:"#E8F0EC",textSec:"#94B8A4",textDim:"#6B8F78" },
  rose: { name:"Rose Gold", bg:"#1A0F14",sidebar:"#201218",card:"#2A1820",cardHover:"#341E28",border:"#3E242E",borderLight:"#4A2E3A",primary:"#F43F5E",primaryLight:"#FDA4AF",primaryDark:"#E11D48",accent:"#F59E0B",accentLight:"#FCD34D",success:"#34D399",warning:"#FBBF24",danger:"#FB7185",info:"#A78BFA",text:"#F0E8EC",textSec:"#B8949E",textDim:"#8F6B78" },
  amber: { name:"Warm Amber", bg:"#18140E",sidebar:"#1E1A12",card:"#2A2418",cardHover:"#342E1E",border:"#3E3624",borderLight:"#504830",primary:"#F59E0B",primaryLight:"#FCD34D",primaryDark:"#D97706",accent:"#8B5CF6",accentLight:"#C4B5FD",success:"#22C55E",warning:"#FB923C",danger:"#EF4444",info:"#38BDF8",text:"#F0ECE4",textSec:"#B8AE9E",textDim:"#8F8670" },
  light: { name:"Clean Light", bg:"#F5F5F7",sidebar:"#FFFFFF",card:"#FFFFFF",cardHover:"#F8F8FA",border:"#E5E5EA",borderLight:"#D1D1D6",primary:"#6C5CE7",primaryLight:"#6C5CE7",primaryDark:"#5A4BD1",accent:"#00CEC9",accentLight:"#00CEC9",success:"#00B894",warning:"#E67E22",danger:"#E74C3C",info:"#3498DB",text:"#1C1C1E",textSec:"#6B6B6F",textDim:"#AEAEB2" },
};

/* ── ICONS ── */
const I = {
  dash:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>,
  box:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg>,
  cart:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>,
  users:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  truck:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
  grid:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/></svg>,
  dollar:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
  chart:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  file:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>,
  barcode:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8v8M9 8v8M12 8v8M15 8v8M18 8v8" strokeWidth="1.2"/></svg>,
  route:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 000-7h-11a3.5 3.5 0 010-7H15"/><circle cx="18" cy="5" r="3"/></svg>,
  book:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2zM22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
  bell:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>,
  staff:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>,
  budget:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>,
  bag:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/></svg>,
  lock:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
  bldg:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 13v.01M9 17v.01"/></svg>,
  gear:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  zap:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  brain:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9.5 2a5.5 5.5 0 00-4.88 8.04A4 4 0 006 18h1m7.5-16a5.5 5.5 0 014.88 8.04A4 4 0 0018 18h-1M9 18v2a2 2 0 004 0v-2M12 2v4"/></svg>,
  tg:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21.2 4.4L2.4 11.3c-.5.2-.5.8 0 1l4.8 1.8 1.8 5.8c.2.5.8.5 1 .2l2.5-2.5 4.8 3.5c.5.3 1 0 1.2-.5l3-14.5c.2-.7-.5-1.2-1-1z"/><path d="M9 14l8.5-7"/></svg>,
  paint:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-1 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.48-9-10-9z"/><circle cx="6.5" cy="11.5" r="1.5" fill="currentColor"/><circle cx="9.5" cy="7.5" r="1.5" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1.5" fill="currentColor"/><circle cx="17.5" cy="11.5" r="1.5" fill="currentColor"/></svg>,
  prod:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
  funnel:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>,
  plug:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>,
  // small
  search:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  plus:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  x:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  edit:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  eye:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  dl:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>,
  chk:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>,
  ref:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
  up:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 15l-6-6-6 6"/></svg>,
  dn:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 9l6 6 6-6"/></svg>,
  menu:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  print:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>,
  qr:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3"/><rect x="18" y="18" width="3" height="3"/></svg>,
  star:<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>,
  send:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
};

/* ── DEMO DATA ── */
const D = {
  salesChart: [{n:"Yan",r:45e6,p:12e6,o:320},{n:"Fev",r:52e6,p:15e6,o:380},{n:"Mar",r:48e6,p:13.5e6,o:350},{n:"Apr",r:61e6,p:18e6,o:420},{n:"May",r:58e6,p:16.5e6,o:400},{n:"Iyn",r:72e6,p:22e6,o:490},{n:"Iyl",r:68e6,p:20e6,o:460}],
  pie: [{name:"Oziq-ovqat",value:35},{name:"Ichimlik",value:25},{name:"Gigiena",value:20},{name:"Maishiy",value:12},{name:"Boshqa",value:8}],
  products: [{id:1,nm:"Coca-Cola 1.5L",sku:"CC-1500",cat:"Ichimlik",price:12000,cost:8500,stock:340,bc:"8901234567890",st:"active"},{id:2,nm:"Nestle Sut 1L",sku:"NS-1000",cat:"Oziq-ovqat",price:16000,cost:12000,stock:5,bc:"8901234567891",st:"low"},{id:3,nm:"Colgate 100ml",sku:"CG-100",cat:"Gigiena",price:28000,cost:18000,stock:120,bc:"8901234567892",st:"active"},{id:4,nm:"Osh yog'i 1L",sku:"OY-1000",cat:"Oziq-ovqat",price:32000,cost:26000,stock:0,bc:"8901234567893",st:"out"},{id:5,nm:"Fairy 500ml",sku:"FR-500",cat:"Maishiy",price:25000,cost:16000,stock:85,bc:"8901234567894",st:"active"},{id:6,nm:"Pepsi 2L",sku:"PP-2000",cat:"Ichimlik",price:14000,cost:9500,stock:210,bc:"8901234567895",st:"active"}],
  clients: [{id:1,nm:"Anvar Karimov",ph:"+998901234567",seg:"VIP",spent:45200000,debt:0,ord:156},{id:2,nm:"Malika Do'stova",ph:"+998931234567",seg:"Regular",spent:12800000,debt:500000,ord:45},{id:3,nm:"Sardor Aliyev",ph:"+998941234567",seg:"New",spent:1200000,debt:0,ord:3},{id:4,nm:"Nilufar Tosheva",ph:"+998951234567",seg:"VIP",spent:38500000,debt:1200000,ord:128}],
  sales: [{id:"S-00451",dt:"2026-05-09",cl:"Anvar Karimov",tot:524000,it:8,pay:"Naqd",st:"completed"},{id:"S-00450",dt:"2026-05-09",cl:"Mijoz",tot:186000,it:3,pay:"Karta",st:"completed"},{id:"S-00449",dt:"2026-05-08",cl:"Malika Do'stova",tot:892000,it:12,pay:"Nasiya",st:"debt"},{id:"S-00448",dt:"2026-05-08",cl:"Sardor Aliyev",tot:345000,it:5,pay:"Naqd",st:"completed"}],
  alerts: [{id:1,sev:"critical",ti:"Osh yog'i 1L tugadi!",msg:"Qoldiq: 0 dona",tm:"5 min",read:false},{id:2,sev:"warning",ti:"Nestle Sut kam qoldi",msg:"Qoldiq: 5/20",tm:"1 soat",read:false},{id:3,sev:"critical",ti:"Kassa razrivi!",msg:"-2,500,000 UZS",tm:"3 soat",read:false},{id:4,sev:"warning",ti:"Sotuv 23% ga tushdi",msg:"12.5M vs 16.2M",tm:"Bugun",read:true}],
  funnel: [{stage:"Lid",count:1200,color:"#74B9FF"},{stage:"Qiziqish",count:840,color:"#A29BFE"},{stage:"Taklif",count:420,color:"#6C5CE7"},{stage:"Kelishuv",count:280,color:"#00CEC9"},{stage:"Sotuv",count:190,color:"#00B894"}],
  budget: [{m:"Yan",p:50e6,a:45e6},{m:"Fev",p:52e6,a:52e6},{m:"Mar",p:55e6,a:48e6},{m:"Apr",p:58e6,a:61e6},{m:"May",p:60e6,a:58e6},{m:"Iyn",p:62e6,a:72e6}],
};

/* ── CSS ── */
const buildCSS = (t) => `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap');
*{margin:0;padding:0;box-sizing:border-box;}
:root{--bg:${t.bg};--sb:${t.sidebar};--card:${t.card};--brd:${t.border};--brdl:${t.borderLight};--p:${t.primary};--pl:${t.primaryLight};--pd:${t.primaryDark};--acc:${t.accent};--accl:${t.accentLight};--ok:${t.success};--warn:${t.warning};--err:${t.danger};--inf:${t.info};--txt:${t.text};--txts:${t.textSec};--txtd:${t.textDim};--r:12px;--rs:8px;}
body,#root{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--txt);}
.erp{display:flex;height:100vh;overflow:hidden;background:var(--bg);}
.sb{width:250px;min-width:250px;background:var(--sb);border-right:1px solid var(--brd);display:flex;flex-direction:column;transition:all .3s ease;z-index:50;}
.sb.c{width:68px;min-width:68px;}.sb.c .sl,.sb.c .slt,.sb.c .sgt{display:none;}.sb.c .si{justify-content:center;padding:10px;}.sb.c .si .sic{margin:0;}
.sh{padding:18px 14px;border-bottom:1px solid var(--brd);display:flex;align-items:center;gap:10px;}
.slogo{width:34px;height:34px;background:linear-gradient(135deg,var(--p),var(--pl));border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;color:#fff;flex-shrink:0;}
.slt{font-size:17px;font-weight:700;letter-spacing:-.5px;}.slt span{color:var(--acc);}
.snav{flex:1;overflow-y:auto;padding:10px 6px;}.snav::-webkit-scrollbar{width:3px;}.snav::-webkit-scrollbar-thumb{background:var(--brd);border-radius:3px;}
.sgt{font-size:9.5px;text-transform:uppercase;letter-spacing:1.5px;color:var(--txtd);padding:14px 12px 5px;font-weight:600;}
.si{display:flex;align-items:center;gap:9px;padding:8px 11px;border-radius:var(--rs);cursor:pointer;color:var(--txts);transition:all .15s;font-size:13px;font-weight:450;position:relative;user-select:none;}
.si:hover{background:rgba(108,92,231,.08);color:var(--txt);}.si.a{background:rgba(108,92,231,.15);color:var(--pl);font-weight:550;}
.si.a::before{content:'';position:absolute;left:0;top:50%;transform:translateY(-50%);width:3px;height:18px;background:var(--p);border-radius:0 3px 3px 0;}
.sic{flex-shrink:0;display:flex;}.sbdg{margin-left:auto;background:var(--err);color:#fff;font-size:10px;font-weight:600;padding:2px 7px;border-radius:10px;}
.mn{flex:1;display:flex;flex-direction:column;overflow:hidden;}
.tb{height:60px;border-bottom:1px solid var(--brd);display:flex;align-items:center;padding:0 20px;gap:14px;background:var(--sb);flex-shrink:0;}
.tbt{cursor:pointer;color:var(--txts);display:flex;padding:5px;border-radius:7px;transition:all .15s;}.tbt:hover{background:rgba(255,255,255,.05);color:var(--txt);}
.tbs{flex:1;max-width:360px;position:relative;}.tbs input{width:100%;background:var(--card);border:1px solid var(--brd);border-radius:var(--rs);padding:7px 11px 7px 34px;color:var(--txt);font-size:12.5px;font-family:inherit;outline:none;transition:border .2s;}.tbs input:focus{border-color:var(--p);}.tbs svg{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--txtd);}
.tbr{margin-left:auto;display:flex;align-items:center;gap:6px;}
.tbb{padding:7px;border-radius:var(--rs);cursor:pointer;color:var(--txts);position:relative;display:flex;transition:all .15s;}.tbb:hover{background:rgba(255,255,255,.05);color:var(--txt);}.tbb .dot{position:absolute;top:5px;right:5px;width:7px;height:7px;background:var(--err);border-radius:50%;border:2px solid var(--sb);}
.tbav{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,var(--p),var(--pl));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#fff;cursor:pointer;}
.ct{flex:1;overflow-y:auto;padding:20px;}.ct::-webkit-scrollbar{width:5px;}.ct::-webkit-scrollbar-thumb{background:var(--brd);border-radius:5px;}
.ph{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:10px;}
.pt{font-size:20px;font-weight:700;letter-spacing:-.5px;}.ps{font-size:12px;color:var(--txts);margin-top:2px;}.pa{display:flex;gap:6px;flex-wrap:wrap;}
.btn{display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:var(--rs);font-size:12.5px;font-weight:500;font-family:inherit;cursor:pointer;border:none;transition:all .15s;white-space:nowrap;}
.bp{background:var(--p);color:#fff;}.bp:hover{background:var(--pd);transform:translateY(-1px);}.bo{background:transparent;border:1px solid var(--brd);color:var(--txts);}.bo:hover{border-color:var(--p);color:var(--pl);}
.bg{background:transparent;color:var(--txts);padding:5px 8px;}.bg:hover{background:rgba(255,255,255,.05);color:var(--txt);}.bsm{padding:4px 8px;font-size:11px;}
.bd{background:rgba(225,112,85,.15);color:var(--err);}.bs2{background:rgba(0,184,148,.15);color:var(--ok);}
.sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:20px;}
.sc{background:var(--card);border:1px solid var(--brd);border-radius:var(--r);padding:18px;transition:all .2s;position:relative;overflow:hidden;}
.sc:hover{border-color:var(--brdl);transform:translateY(-1px);}.sc::after{content:'';position:absolute;top:0;right:0;width:70px;height:70px;border-radius:0 0 0 70px;opacity:.06;}
.sc.c1::after{background:var(--p);}.sc.c2::after{background:var(--acc);}.sc.c3::after{background:var(--ok);}.sc.c4::after{background:var(--warn);}
.scl{font-size:11px;color:var(--txtd);text-transform:uppercase;letter-spacing:.5px;font-weight:500;}.scv{font-size:24px;font-weight:700;margin:5px 0 3px;letter-spacing:-1px;}
.sch{font-size:11px;display:flex;align-items:center;gap:3px;}.sch.u{color:var(--ok);}.sch.d{color:var(--err);}
.cd{background:var(--card);border:1px solid var(--brd);border-radius:var(--r);}.cdh{padding:14px 18px;border-bottom:1px solid var(--brd);display:flex;align-items:center;justify-content:space-between;gap:10px;}.cdt{font-size:14px;font-weight:600;}.cdb{padding:18px;}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:20px;}.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:20px;}
.tw{overflow-x:auto;}table{width:100%;border-collapse:collapse;}th{text-align:left;padding:9px 14px;font-size:10.5px;text-transform:uppercase;letter-spacing:.8px;color:var(--txtd);font-weight:600;border-bottom:1px solid var(--brd);white-space:nowrap;}
td{padding:10px 14px;font-size:12.5px;border-bottom:1px solid rgba(42,45,62,.4);white-space:nowrap;}tr:hover td{background:rgba(108,92,231,.04);}tr:last-child td{border-bottom:none;}
.bdg{display:inline-flex;padding:2px 9px;border-radius:18px;font-size:10.5px;font-weight:600;text-transform:capitalize;}
.bdg-active,.bdg-completed,.bdg-paid,.bdg-signed,.bdg-VIP,.bdg-received{background:rgba(0,184,148,.12);color:var(--ok);}
.bdg-low,.bdg-warning,.bdg-debt,.bdg-partial,.bdg-Regular,.bdg-confirmed{background:rgba(253,203,110,.15);color:var(--warn);}
.bdg-out,.bdg-critical,.bdg-cancelled{background:rgba(225,112,85,.12);color:var(--err);}
.bdg-New,.bdg-draft,.bdg-planned,.bdg-info{background:rgba(116,185,255,.12);color:var(--inf);}
.bdg-sent,.bdg-in_progress{background:rgba(108,92,231,.12);color:var(--pl);}
.tabs{display:flex;gap:3px;margin-bottom:18px;background:var(--card);border-radius:var(--rs);padding:3px;border:1px solid var(--brd);width:fit-content;}
.tab{padding:6px 14px;border-radius:6px;font-size:12.5px;font-weight:500;cursor:pointer;color:var(--txts);transition:all .15s;border:none;background:none;font-family:inherit;}.tab:hover{color:var(--txt);}.tab.a{background:var(--p);color:#fff;}
.mo{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:100;animation:fi .15s;}
.ml{background:var(--sb);border:1px solid var(--brd);border-radius:14px;width:90%;max-width:540px;max-height:85vh;overflow-y:auto;animation:su .25s ease;}
.mh{padding:18px 22px;border-bottom:1px solid var(--brd);display:flex;align-items:center;justify-content:space-between;}.mti{font-size:16px;font-weight:600;}
.mc{cursor:pointer;color:var(--txts);padding:3px;border-radius:5px;display:flex;transition:all .15s;}.mc:hover{background:rgba(255,255,255,.08);}
.mb{padding:22px;}.mf{padding:14px 22px;border-top:1px solid var(--brd);display:flex;justify-content:flex-end;gap:7px;}
.fg{margin-bottom:14px;}.fl{display:block;font-size:11px;font-weight:500;color:var(--txts);margin-bottom:5px;text-transform:uppercase;letter-spacing:.5px;}
.fi,.fsl{width:100%;background:var(--card);border:1px solid var(--brd);border-radius:var(--rs);padding:8px 11px;color:var(--txt);font-size:12.5px;font-family:inherit;outline:none;transition:border .2s;}.fi:focus,.fsl:focus{border-color:var(--p);}
.fsl{appearance:none;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239599AB' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 11px center;padding-right:30px;}
.fr{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.pb{height:5px;background:var(--brd);border-radius:3px;overflow:hidden;}.pf{height:100%;border-radius:3px;transition:width .5s ease;}
.ai{display:flex;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(42,45,62,.4);transition:background .15s;cursor:pointer;}.ai:hover{background:rgba(108,92,231,.04);}.ai:last-child{border-bottom:none;}.ai.ur{background:rgba(108,92,231,.05);}
.adot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:4px;}.adot.critical{background:var(--err);}.adot.warning{background:var(--warn);}.adot.info{background:var(--inf);}
.act{flex:1;min-width:0;}.atti{font-size:12.5px;font-weight:550;}.atm{font-size:11.5px;color:var(--txts);margin-top:1px;}.atim{font-size:10.5px;color:var(--txtd);flex-shrink:0;}
.fnl-bar{border-radius:6px;margin-bottom:8px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;color:#fff;font-weight:500;font-size:13px;transition:all .2s;}
.fnl-bar:hover{transform:scaleX(1.01);opacity:.9;}
.theme-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;}
.theme-card{border:2px solid var(--brd);border-radius:var(--r);padding:14px;cursor:pointer;transition:all .2s;text-align:center;}
.theme-card:hover{border-color:var(--pl);transform:translateY(-2px);}.theme-card.active{border-color:var(--p);box-shadow:0 0 0 2px rgba(108,92,231,.3);}
.theme-colors{display:flex;gap:4px;justify-content:center;margin-bottom:8px;}
.theme-dot{width:16px;height:16px;border-radius:50%;}
.ai-chat{background:var(--card);border:1px solid var(--brd);border-radius:var(--r);overflow:hidden;}
.ai-messages{padding:16px;max-height:300px;overflow-y:auto;}
.ai-msg{margin-bottom:12px;display:flex;gap:8px;}.ai-msg.bot .ai-bubble{background:rgba(108,92,231,.1);border:1px solid rgba(108,92,231,.2);}.ai-msg.user .ai-bubble{background:rgba(0,206,201,.1);border:1px solid rgba(0,206,201,.2);margin-left:auto;}
.ai-bubble{padding:10px 14px;border-radius:10px;font-size:12.5px;max-width:80%;line-height:1.5;}
.ai-input{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--brd);}
.ai-input input{flex:1;background:var(--bg);border:1px solid var(--brd);border-radius:var(--rs);padding:8px 12px;color:var(--txt);font-size:12.5px;font-family:inherit;outline:none;}.ai-input input:focus{border-color:var(--p);}
.tg-card{background:var(--card);border:1px solid var(--brd);border-radius:var(--r);padding:20px;margin-bottom:14px;}
.tg-status{display:flex;align-items:center;gap:8px;margin-bottom:12px;}.tg-dot{width:10px;height:10px;border-radius:50%;}
.tg-cmds{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;}
.tg-cmd{background:var(--bg);border-radius:var(--rs);padding:10px 14px;font-family:'JetBrains Mono',monospace;font-size:11.5px;color:var(--pl);}
@keyframes fi{from{opacity:0}to{opacity:1}}@keyframes su{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.mo-ovl{display:none;position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:40;}.mo-ovl.sh{display:block;}
@media(max-width:768px){.sb{position:fixed;left:-250px;top:0;bottom:0;z-index:50;transition:left .3s;}.sb.op{left:0;}.sb.c{width:250px;min-width:250px;left:-250px;}.sb.c.op{left:0;}.mo-ovl.sh{display:block;}.sg{grid-template-columns:1fr 1fr;}.g2,.g3{grid-template-columns:1fr;}.fr{grid-template-columns:1fr;}}
`;

/* ── COMPONENTS ── */
const Badge = ({t}) => <span className={`bdg bdg-${t}`}>{t}</span>;
const Modal = ({title,onClose,children,footer}) => (
  <div className="mo" onClick={onClose}><div className="ml" onClick={e=>e.stopPropagation()}>
    <div className="mh"><div className="mti">{title}</div><div className="mc" onClick={onClose}>{I.x}</div></div>
    <div className="mb">{children}</div>{footer&&<div className="mf">{footer}</div>}
  </div></div>
);
const Tip = ({s}) => ({background:`var(--card)`,border:`1px solid var(--brd)`,borderRadius:8,fontSize:11,color:`var(--txt)`,...s});

/* ── PAGES ── */
const Dashboard = ({T}) => (
  <div>
    <div className="ph"><div><div className="pt">Dashboard</div><div className="ps">Bugungi umumiy ko'rsatkichlar</div></div>
      <div className="pa"><button className="btn bo">{I.dl} Eksport</button><button className="btn bp">{I.ref} Yangilash</button></div></div>
    <div className="sg">
      <div className="sc c1"><div className="scl">Bugungi sotuv</div><div className="scv" style={{color:'var(--pl)'}}>8.2 mln</div><div className="sch u">{I.up} 12.5%</div></div>
      <div className="sc c2"><div className="scl">Foyda</div><div className="scv" style={{color:'var(--acc)'}}>2.4 mln</div><div className="sch u">{I.up} 8.3%</div></div>
      <div className="sc c3"><div className="scl">Buyurtmalar</div><div className="scv" style={{color:'var(--ok)'}}>47</div><div className="sch u">{I.up} +5</div></div>
      <div className="sc c4"><div className="scl">Kam qolgan</div><div className="scv" style={{color:'var(--warn)'}}>12</div><div className="sch d">{I.dn} Diqqat!</div></div>
    </div>
    <div className="g2">
      <div className="cd"><div className="cdh"><div className="cdt">Sotuv dinamikasi</div></div><div className="cdb">
        <ResponsiveContainer width="100%" height={230}><AreaChart data={D.salesChart}>
          <defs><linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.primary} stopOpacity={.3}/><stop offset="100%" stopColor={T.primary} stopOpacity={0}/></linearGradient>
          <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity={.3}/><stop offset="100%" stopColor={T.accent} stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid stroke={T.border} strokeDasharray="3 3" vertical={false}/><XAxis dataKey="n" tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false}/>
          <YAxis tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={formatNum}/>
          <Tooltip contentStyle={Tip({s:{}})} formatter={v=>fmt(v)+" so'm"}/>
          <Area type="monotone" dataKey="r" stroke={T.primary} fill="url(#gR)" strokeWidth={2} name="Daromad"/>
          <Area type="monotone" dataKey="p" stroke={T.accent} fill="url(#gP)" strokeWidth={2} name="Foyda"/>
        </AreaChart></ResponsiveContainer></div></div>
      <div className="cd"><div className="cdh"><div className="cdt">Kategoriya ulushi</div></div><div className="cdb" style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
        <ResponsiveContainer width="100%" height={230}><PieChart><Pie data={D.pie} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value" stroke="none">
          {D.pie.map((_,i)=><Cell key={i} fill={PIE_COLORS[i]}/>)}</Pie>
          <Tooltip contentStyle={Tip({s:{}})} formatter={v=>v+"%"}/></PieChart></ResponsiveContainer></div>
        <div style={{padding:'0 18px 14px',display:'flex',flexWrap:'wrap',gap:10}}>{D.pie.map((d,i)=>(<div key={i} style={{display:'flex',alignItems:'center',gap:5,fontSize:11,color:'var(--txts)'}}><div style={{width:7,height:7,borderRadius:'50%',background:PIE_COLORS[i]}}/>{d.name}</div>))}</div>
      </div>
    </div>
    <div className="cd"><div className="cdh"><div className="cdt">So'nggi sotuvlar</div></div><div className="tw"><table>
      <thead><tr><th>ID</th><th>Sana</th><th>Mijoz</th><th>Tovarlar</th><th>Summa</th><th>To'lov</th><th>Status</th></tr></thead>
      <tbody>{D.sales.map(s=><tr key={s.id}><td style={{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}}>{s.id}</td><td>{s.dt}</td><td>{s.cl}</td><td>{s.it}</td><td style={{fontWeight:600}}>{fmt(s.tot)}</td><td>{s.pay}</td><td><Badge t={s.st}/></td></tr>)}</tbody>
    </table></div></div>
  </div>
);

const Funnel = () => (<div>
  <div className="ph"><div><div className="pt">Sotuv voronkasi</div><div className="ps">Lid → Sotuv konversiyasi</div></div></div>
  <div className="sg"><div className="sc c1"><div className="scl">Konversiya</div><div className="scv" style={{color:'var(--pl)'}}>15.8%</div></div>
    <div className="sc c2"><div className="scl">O'rt. tsikl</div><div className="scv" style={{color:'var(--acc)'}}>4.2 kun</div></div>
    <div className="sc c3"><div className="scl">Bu oy lidlar</div><div className="scv" style={{color:'var(--ok)'}}>1,200</div></div>
    <div className="sc c4"><div className="scl">LTV</div><div className="scv" style={{color:'var(--warn)'}}>2.8 mln</div></div></div>
  <div className="g2">
    <div className="cd"><div className="cdh"><div className="cdt">Voronka bosqichlari</div></div><div className="cdb">
      {D.funnel.map((f,i)=><div key={i} className="fnl-bar" style={{background:f.color,width:`${100-i*15}%`}}><span>{f.stage}</span><span>{f.count}</span></div>)}
    </div></div>
    <div className="cd"><div className="cdh"><div className="cdt">Konversiya trendi</div></div><div className="cdb">
      <ResponsiveContainer width="100%" height={200}><LineChart data={[{m:"Yan",c:12},{m:"Fev",c:14},{m:"Mar",c:13},{m:"Apr",c:16},{m:"May",c:15.8}]}>
        <CartesianGrid stroke="var(--brd)" strokeDasharray="3 3" vertical={false}/><XAxis dataKey="m" tick={{fill:'var(--txtd)',fontSize:10}} axisLine={false} tickLine={false}/>
        <YAxis tick={{fill:'var(--txtd)',fontSize:10}} axisLine={false} tickLine={false} unit="%"/>
        <Tooltip contentStyle={Tip({s:{}})}/><Line type="monotone" dataKey="c" stroke="var(--p)" strokeWidth={2} dot={{fill:'var(--p)',r:4}} name="Konversiya %"/>
      </LineChart></ResponsiveContainer></div></div>
  </div>
</div>);

const Production = () => (<div>
  <div className="ph"><div><div className="pt">Ishlab chiqarish</div><div className="ps">Komplektatsiya va retseptlar</div></div>
    <div className="pa"><button className="btn bp">{I.plus} Yangi retsept</button></div></div>
  <div className="sg"><div className="sc c1"><div className="scl">Faol retseptlar</div><div className="scv" style={{color:'var(--pl)'}}>12</div></div>
    <div className="sc c2"><div className="scl">Bu oy ishlab chiqarilgan</div><div className="scv" style={{color:'var(--acc)'}}>340</div></div>
    <div className="sc c3"><div className="scl">Razukompl.</div><div className="scv" style={{color:'var(--ok)'}}>28</div></div></div>
  <div className="cd"><div className="cdh"><div className="cdt">Retseptlar (BOM)</div><button className="btn bg bsm">{I.plus} Qo'shish</button></div><div className="tw"><table>
    <thead><tr><th>Mahsulot</th><th>Komponentlar</th><th>Chiqim narx</th><th>Sotuv narx</th><th>Marja</th><th></th></tr></thead>
    <tbody>{[{nm:"Salat Premium",comp:4,cost:18000,price:35000},{nm:"Lavash set",comp:6,cost:25000,price:48000},{nm:"Kompot 3L",comp:3,cost:8000,price:15000}].map((p,i)=>(
      <tr key={i}><td style={{fontWeight:500}}>{p.nm}</td><td>{p.comp} ta</td><td>{fmt(p.cost)}</td><td style={{fontWeight:600}}>{fmt(p.price)}</td>
        <td style={{color:'var(--ok)',fontWeight:600}}>{Math.round((p.price-p.cost)/p.price*100)}%</td>
        <td><button className="btn bg bsm">{I.eye}</button></td></tr>))}</tbody>
  </table></div></div>
</div>);

const Automation = () => (<div>
  <div className="ph"><div><div className="pt">Avtomatizatsiya</div><div className="ps">Triggerlar, avto-vazifalar, bildirishnomalar</div></div>
    <div className="pa"><button className="btn bp">{I.plus} Yangi qoida</button></div></div>
  <div className="g2">
    <div className="cd"><div className="cdh"><div className="cdt">Faol triggerlar</div></div><div className="cdb">
      {[{cond:"Tovar qoldig'i < min",act:"→ Telegram xabar + Xarid tavsiya",on:true},{cond:"Mijoz 30 kun xarid qilmasa",act:"→ SMS eslatma yuborish",on:true},
        {cond:"Yangi sotuv yaratilsa",act:"→ Ombordan avtomatik yechish",on:true},{cond:"Kassa balansi < 0",act:"→ Admin Telegram alert",on:true},
        {cond:"Sotuv summasi > 1 mln",act:"→ Menejer tasdiqlashi kerak",on:false}].map((t,i)=>(
        <div key={i} style={{padding:'12px 0',borderBottom:i<4?'1px solid var(--brd)':'none',display:'flex',alignItems:'center',gap:12}}>
          <div style={{width:8,height:8,borderRadius:'50%',background:t.on?'var(--ok)':'var(--txtd)',flexShrink:0}}/>
          <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500}}>{t.cond}</div><div style={{fontSize:11.5,color:'var(--txts)',marginTop:2}}>{t.act}</div></div>
          <div style={{fontSize:11,color:t.on?'var(--ok)':'var(--txtd)'}}>{t.on?'Faol':'O\'chiq'}</div>
        </div>))}
    </div></div>
    <div className="cd"><div className="cdh"><div className="cdt">Avto-buyurtmalar</div></div><div className="cdb">
      <div style={{background:'var(--bg)',borderRadius:'var(--rs)',padding:16,marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:500,marginBottom:8}}>Avtomatik xarid sozlamalari</div>
        <div className="fg"><label className="fl">Minimal kunlik zaxira</label><input className="fi" type="number" defaultValue="7"/></div>
        <div className="fg"><label className="fl">Buyurtma hajmi koeffitsienti</label><input className="fi" type="number" defaultValue="1.5" step="0.1"/></div>
        <div className="fg" style={{display:'flex',alignItems:'center',gap:8}}><input type="checkbox" defaultChecked/><span style={{fontSize:12.5}}>Avtomatik PO yaratish</span></div>
      </div>
      <div style={{background:'var(--bg)',borderRadius:'var(--rs)',padding:16}}>
        <div style={{fontSize:13,fontWeight:500,marginBottom:8}}>Approval (tasdiqlash)</div>
        <div className="fg"><label className="fl">Tasdiqlash kerak bo'lgan summa</label><input className="fi" type="number" defaultValue="5000000"/></div>
        <div className="fg" style={{display:'flex',alignItems:'center',gap:8}}><input type="checkbox" defaultChecked/><span style={{fontSize:12.5}}>Telegram orqali tasdiqlash</span></div>
      </div>
    </div></div>
  </div>
</div>);

const TelegramBot = () => (<div>
  <div className="ph"><div><div className="pt">Telegram Bot</div><div className="ps">Bot sozlamalari va buyruqlar</div></div></div>
  <div className="g2">
    <div>
      <div className="tg-card">
        <div className="tg-status"><div className="tg-dot" style={{background:'var(--ok)'}}/><span style={{fontSize:13,fontWeight:500}}>Bot ulangan va ishlayapti</span></div>
        <div className="fg"><label className="fl">Bot token</label><input className="fi" type="password" defaultValue="6123456789:AAFxxx..."/></div>
        <div className="fg"><label className="fl">Chat ID (Owner)</label><input className="fi" defaultValue="123456789"/></div>
        <div className="fg"><label className="fl">Kunlik hisobot vaqti</label><input className="fi" type="time" defaultValue="20:00"/></div>
        <div style={{display:'flex',gap:8,marginTop:14}}><button className="btn bp">{I.chk} Saqlash</button><button className="btn bo">{I.send} Test xabar</button></div>
      </div>
      <div className="tg-card">
        <div style={{fontSize:14,fontWeight:600,marginBottom:12}}>Bildirishnoma sozlamalari</div>
        {["Tovar tugaganda","Kassa razrivi","Sotuv tushganda","Yangi buyurtma","Kunlik hisobot","Haftalik KPI"].map((n,i)=>(
          <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 0',borderBottom:i<5?'1px solid var(--brd)':'none'}}>
            <span style={{fontSize:12.5}}>{n}</span>
            <label style={{position:'relative',width:40,height:22,cursor:'pointer'}}>
              <input type="checkbox" defaultChecked={i<4} style={{opacity:0,width:0,height:0}}/>
              <div style={{position:'absolute',inset:0,background:i<4?'var(--ok)':'var(--brd)',borderRadius:11,transition:'all .2s'}}/>
              <div style={{position:'absolute',top:2,left:i<4?20:2,width:18,height:18,background:'#fff',borderRadius:'50%',transition:'all .2s'}}/>
            </label>
          </div>))}
      </div>
    </div>
    <div>
      <div className="tg-card">
        <div style={{fontSize:14,fontWeight:600,marginBottom:12}}>Mavjud buyruqlar</div>
        <div className="tg-cmds">
          {["/report — Kunlik hisobot","/stock — Ombor qoldiqlari","/alerts — Faol alertlar","/kpi — KPI ko'rsatkichlari","/sales — Bugungi sotuv","/cash — Kassa balansi","/top — Top tovarlar","/help — Yordam"].map((c,i)=>(
            <div key={i} className="tg-cmd">{c}</div>))}
        </div>
      </div>
      <div className="tg-card">
        <div style={{fontSize:14,fontWeight:600,marginBottom:12}}>So'nggi xabarlar</div>
        {[{t:"/report",r:"Bugungi sotuv: 8.2 mln, Foyda: 2.4 mln",tm:"20:00"},{t:"/alerts",r:"2 ta kritik alert: OY-1000 tugadi, Kassa razrivi",tm:"18:30"}].map((m,i)=>(
          <div key={i} style={{padding:'10px 0',borderBottom:i<1?'1px solid var(--brd)':'none'}}>
            <div style={{fontFamily:'JetBrains Mono',fontSize:12,color:'var(--pl)'}}>{m.t}</div>
            <div style={{fontSize:12,color:'var(--txts)',marginTop:3}}>{m.r}</div>
            <div style={{fontSize:10.5,color:'var(--txtd)',marginTop:2}}>{m.tm}</div>
          </div>))}
      </div>
    </div>
  </div>
</div>);

const AITheme = ({theme,setTheme,T}) => {
  const [aiInput,setAiInput] = useState("");
  const [aiMsgs,setAiMsgs] = useState([{from:"bot",text:"Salom! Men TradePro AI yordamchisiman. Ranglar, tema yoki dizayn haqida so'rang — men o'zgartiraman. Masalan: \"Rang sxemasini ko'k qilib ber\" yoki \"Qorong'u yashil tema\""}]);
  const [loading,setLoading] = useState(false);

  const handleAI = async () => {
    if(!aiInput.trim()||loading) return;
    const q = aiInput.trim(); setAiInput("");
    setAiMsgs(p=>[...p,{from:"user",text:q}]);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:`Siz ERP dasturi uchun rang temasi generatori siz. Foydalanuvchi so'raydi — siz JSON formatida tema qaytarasiz.
FAQAT quyidagi JSON formatda javob bering, boshqa hech narsa yozmang:
{"name":"Tema nomi","bg":"#hex","sidebar":"#hex","card":"#hex","cardHover":"#hex","border":"#hex","borderLight":"#hex","primary":"#hex","primaryLight":"#hex","primaryDark":"#hex","accent":"#hex","accentLight":"#hex","success":"#hex","warning":"#hex","danger":"#hex","info":"#hex","text":"#hex","textSec":"#hex","textDim":"#hex","message":"O'zbek tilida qisqa javob - nima o'zgardi"}
Ranglar professional, ko'zga yoqimli bo'lsin. Dark tema uchun bg qorong'u, light uchun yorug' bo'lishi kerak.`,
          messages:[{role:"user",content:q}]
        })
      });
      const data = await res.json();
      const raw = data.content?.map(c=>c.text||"").join("") || "";
      const cleaned = raw.replace(/```json|```/g,"").trim();
      const parsed = JSON.parse(cleaned);
      const {message, ...themeData} = parsed;
      setTheme({...THEMES.midnight, ...themeData, custom:true});
      setAiMsgs(p=>[...p,{from:"bot",text:message || `"${themeData.name}" temasi qo'llanildi!`}]);
    } catch(e) {
      setAiMsgs(p=>[...p,{from:"bot",text:"Xatolik yuz berdi. Qayta urinib ko'ring yoki tayyor temalardan tanlang."}]);
    }
    setLoading(false);
  };

  return (<div>
    <div className="ph"><div><div className="pt">🎨 AI Tema dizayneri</div><div className="ps">Ranglarni AI yordamida yoki tayyor temalardan tanlang</div></div></div>
    <div className="g2">
      <div>
        <div className="cd" style={{marginBottom:14}}><div className="cdh"><div className="cdt">🤖 AI bilan ranglarni o'zgartirish</div></div>
          <div className="ai-messages">{aiMsgs.map((m,i)=>(
            <div key={i} className={`ai-msg ${m.from}`}><div className="ai-bubble">{m.text}</div></div>))}
            {loading && <div className="ai-msg bot"><div className="ai-bubble" style={{opacity:.6}}>⏳ Generatsiya qilinmoqda...</div></div>}
          </div>
          <div className="ai-input">
            <input value={aiInput} onChange={e=>setAiInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAI()} placeholder="Masalan: 'Ko'k professional tema'..." disabled={loading}/>
            <button className="btn bp" onClick={handleAI} disabled={loading}>{I.send}</button>
          </div>
        </div>
      </div>
      <div>
        <div className="cd"><div className="cdh"><div className="cdt">Tayyor temalar</div></div><div className="cdb">
          <div className="theme-grid">
            {Object.entries(THEMES).map(([k,v])=>(
              <div key={k} className={`theme-card ${theme===k?'active':''}`} onClick={()=>setTheme(v)} style={{background:v.card,borderColor:theme===k?v.primary:v.border}}>
                <div className="theme-colors">
                  <div className="theme-dot" style={{background:v.primary}}/><div className="theme-dot" style={{background:v.accent}}/><div className="theme-dot" style={{background:v.success}}/>
                </div>
                <div style={{fontSize:12,fontWeight:600,color:v.text}}>{v.name}</div>
                <div style={{fontSize:10,color:v.textSec,marginTop:2}}>{k==='light'?'Yorug\'':'Qorong\'u'}</div>
              </div>))}
          </div>
        </div></div>
        <div className="cd" style={{marginTop:14}}><div className="cdh"><div className="cdt">Joriy ranglar</div></div><div className="cdb">
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
            {[["Primary",T.primary],["Accent",T.accent],["Success",T.success],["Warning",T.warning],["Danger",T.danger],["Info",T.info]].map(([n,c])=>(
              <div key={n} style={{display:'flex',alignItems:'center',gap:6}}><div style={{width:20,height:20,borderRadius:6,background:c}}/><div><div style={{fontSize:11,fontWeight:500}}>{n}</div><div style={{fontSize:10,color:'var(--txtd)',fontFamily:'JetBrains Mono'}}>{c}</div></div></div>))}
          </div>
        </div></div>
      </div>
    </div>
  </div>);
};

const Integrations = () => (<div>
  <div className="ph"><div><div className="pt">Integratsiyalar</div><div className="ps">Tashqi tizimlar bilan ulanish</div></div></div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:14}}>
    {[{nm:"Telegram Bot",desc:"Bildirishnomalar va buyruqlar",st:true,color:"#0088CC"},{nm:"WhatsApp",desc:"Mijozlar bilan aloqa",st:false,color:"#25D366"},{nm:"Bank API",desc:"Avtomatik to'lovlar",st:false,color:"#1A73E8"},
      {nm:"POS Kassa",desc:"Kassa qurilmasi",st:true,color:"#FF6B35"},{nm:"Web sayt",desc:"Online do'kon ulanishi",st:false,color:"#6C5CE7"},{nm:"Marketpleys",desc:"Uzum, Sello va boshqalar",st:false,color:"#E17055"}].map((ig,i)=>(
      <div key={i} className="cd" style={{cursor:'pointer'}}><div className="cdb" style={{textAlign:'center',padding:24}}>
        <div style={{width:44,height:44,borderRadius:12,background:ig.color+'20',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 10px',color:ig.color}}>{I.plug}</div>
        <div style={{fontSize:14,fontWeight:600}}>{ig.nm}</div>
        <div style={{fontSize:11.5,color:'var(--txts)',margin:'4px 0 10px'}}>{ig.desc}</div>
        <div style={{fontSize:11,color:ig.st?'var(--ok)':'var(--txtd)'}}>{ig.st?'✓ Ulangan':'Ulanmagan'}</div>
      </div></div>))}
  </div>
</div>);

/* ── Generic table pages ── */
const TablePage = ({title,sub,stats,cols,rows,add,setM,badges}) => (
  <div>
    <div className="ph"><div><div className="pt">{title}</div><div className="ps">{sub}</div></div>
      {add&&<div className="pa"><button className="btn bp" onClick={()=>setM&&setM(add)}>{I.plus} Qo'shish</button></div>}</div>
    {stats&&<div className="sg">{stats.map((s,i)=><div key={i} className={`sc c${(i%4)+1}`}><div className="scl">{s[0]}</div><div className="scv" style={{color:s[2]||'var(--pl)'}}>{s[1]}</div>{s[3]&&<div className={`sch ${s[4]||'u'}`}>{s[4]==='d'?I.dn:I.up} {s[3]}</div>}</div>)}</div>}
    <div className="cd"><div className="tw"><table><thead><tr>{cols.map((c,i)=><th key={i}>{c}</th>)}<th></th></tr></thead>
      <tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j} style={typeof c==='object'&&c.s?c.s:{}}>{typeof c==='object'&&c.badge?<Badge t={c.v}/>:typeof c==='object'&&c.v?c.v:c}</td>)}
        <td><button className="btn bg bsm">{I.eye}</button></td></tr>)}</tbody>
    </table></div></div>
  </div>
);

const AlertsPage = () => (<div>
  <div className="ph"><div><div className="pt">Xavf kontroli</div><div className="ps">{D.alerts.filter(a=>!a.read).length} ta yangi</div></div>
    <div className="pa"><button className="btn bo">{I.chk} Barchasini o'qildi</button><button className="btn bp">{I.ref} Skanerlash</button></div></div>
  <div className="sg"><div className="sc c4" style={{borderColor:'rgba(225,112,85,.2)'}}><div className="scl">Kritik</div><div className="scv" style={{color:'var(--err)'}}>2</div></div>
    <div className="sc c4" style={{borderColor:'rgba(253,203,110,.2)'}}><div className="scl">Ogohlantirish</div><div className="scv" style={{color:'var(--warn)'}}>2</div></div>
    <div className="sc c1"><div className="scl">O'qilmagan</div><div className="scv" style={{color:'var(--pl)'}}>3</div></div></div>
  <div className="cd">{D.alerts.map(a=><div key={a.id} className={`ai ${!a.read?'ur':''}`}><div className={`adot ${a.sev}`}/><div className="act"><div className="atti">{a.ti}</div><div className="atm">{a.msg}</div></div><div className="atim">{a.tm}</div></div>)}</div>
</div>);

const ScenarioPage = () => (<div>
  <div className="ph"><div><div className="pt">Ssenariy modellash</div><div className="ps">"Nima bo'ladi agar..." simulyatsiyalar</div></div></div>
  <div className="g2">
    <div className="cd"><div className="cdh"><div className="cdt">Narx o'zgartirish</div></div><div className="cdb">
      <div className="fg"><label className="fl">Mahsulot</label><select className="fsl"><option>Barcha mahsulotlar</option><option>Ichimlik</option></select></div>
      <div className="fr"><div className="fg"><label className="fl">O'zgartirish (%)</label><input className="fi" defaultValue="+10"/></div><div className="fg"><label className="fl">Davr (kun)</label><input className="fi" type="number" defaultValue="30"/></div></div>
      <button className="btn bp" style={{width:'100%',justifyContent:'center'}}>Simulyatsiya</button>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginTop:14}}>
        {[["Daromad","+8.2%","var(--ok)"],["Foyda","+12.5%","var(--ok)"],["Cash Flow","-3.1%","var(--warn)"]].map(([l,v,c],i)=>
          <div key={i} style={{textAlign:'center',padding:14,background:'var(--bg)',borderRadius:'var(--rs)'}}><div style={{fontSize:10,color:'var(--txtd)',textTransform:'uppercase'}}>{l}</div><div style={{fontSize:18,fontWeight:700,color:c,margin:'4px 0'}}>{v}</div></div>)}
      </div>
    </div></div>
    <div className="cd"><div className="cdh"><div className="cdt">Xarid hajmi simulyatsiyasi</div></div><div className="cdb">
      <div className="fg"><label className="fl">Kategoriya</label><select className="fsl"><option>Barcha</option></select></div>
      <div className="fr"><div className="fg"><label className="fl">O'zgartirish (%)</label><input className="fi" defaultValue="+20"/></div><div className="fg"><label className="fl">Davr (kun)</label><input className="fi" type="number" defaultValue="30"/></div></div>
      <button className="btn bp" style={{width:'100%',justifyContent:'center'}}>Simulyatsiya</button>
    </div></div>
  </div>
</div>);

const BudgetPage = ({T}) => (<div>
  <div className="ph"><div><div className="pt">Byudjet</div><div className="ps">Reja va fakt solishtirish</div></div><div className="pa"><button className="btn bp">{I.plus} Byudjet</button></div></div>
  <div className="cd" style={{marginBottom:20}}><div className="cdh"><div className="cdt">Reja vs Fakt 2026</div></div><div className="cdb">
    <ResponsiveContainer width="100%" height={240}><BarChart data={D.budget}>
      <CartesianGrid stroke={T.border} strokeDasharray="3 3" vertical={false}/><XAxis dataKey="m" tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false}/>
      <YAxis tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={formatNum}/>
      <Tooltip contentStyle={Tip({s:{}})} formatter={v=>fmt(v)}/>
      <Bar dataKey="p" fill={T.border} radius={[4,4,0,0]} name="Reja"/><Bar dataKey="a" fill={T.primary} radius={[4,4,0,0]} name="Fakt"/>
    </BarChart></ResponsiveContainer></div></div>
  <div className="cd"><div className="cdh"><div className="cdt">Oylik tahlil</div></div><div className="tw"><table>
    <thead><tr><th>Oy</th><th>Reja</th><th>Fakt</th><th>Farq</th><th>%</th></tr></thead>
    <tbody>{D.budget.map(b=>{const d=b.a-b.p,pct=Math.round(b.a/b.p*100);return <tr key={b.m}><td style={{fontWeight:500}}>{b.m}</td><td>{fmt(b.p)}</td><td style={{fontWeight:600}}>{fmt(b.a)}</td><td style={{color:d>=0?'var(--ok)':'var(--err)',fontWeight:500}}>{d>=0?'+':''}{fmt(d)}</td>
      <td><div style={{display:'flex',alignItems:'center',gap:6}}><div className="pb" style={{width:60}}><div className="pf" style={{width:`${Math.min(pct,100)}%`,background:pct>=100?'var(--ok)':pct>=80?'var(--warn)':'var(--err)'}}/></div><span style={{fontSize:11,fontWeight:600,color:pct>=100?'var(--ok)':pct>=80?'var(--warn)':'var(--err)'}}>{pct}%</span></div></td></tr>})}</tbody>
  </table></div></div>
</div>);

const BarcodePage = () => {
  const bars = useMemo(()=>Array.from({length:50},()=>({h:40+Math.random()*20,t:Math.random()>.5,sp:Math.random()>.7})),[]);
  return (<div>
    <div className="ph"><div><div className="pt">Barkod / QR-kod</div><div className="ps">Generatsiya, qidirish, chop etish</div></div>
      <div className="pa"><button className="btn bo">{I.print} Chop</button><button className="btn bp">{I.plus} Generatsiya</button></div></div>
    <div className="g2">
      <div className="cd"><div className="cdh"><div className="cdt">Barkod generatsiya</div></div><div className="cdb">
        <div className="fg"><label className="fl">Mahsulot</label><select className="fsl"><option>Coca-Cola 1.5L — CC-1500</option></select></div>
        <div className="fg"><label className="fl">Barkod turi</label><select className="fsl"><option>Code 128</option><option>EAN-13</option></select></div>
        <button className="btn bp" style={{width:'100%',justifyContent:'center'}}>Generatsiya</button>
      </div></div>
      <div className="cd"><div className="cdh"><div className="cdt">Natija</div></div><div className="cdb" style={{display:'flex',flexDirection:'column',alignItems:'center',gap:14}}>
        <div style={{background:'#fff',borderRadius:'var(--rs)',padding:20,display:'flex',flexDirection:'column',alignItems:'center',gap:10}}>
          <div style={{display:'flex',alignItems:'flex-end',gap:1,height:60}}>{bars.map((b,i)=><div key={i} style={{background:b.sp?'transparent':'#000',width:b.t?1:2,height:b.h}}/>)}</div>
          <div style={{fontFamily:'JetBrains Mono',fontSize:13,color:'#000',letterSpacing:2}}>8901234567890</div>
        </div>
        <div style={{display:'flex',gap:6}}><button className="btn bo bsm">{I.dl} Yuklab olish</button><button className="btn bo bsm">{I.print} Chop</button></div>
      </div></div>
    </div>
    <div className="cd"><div className="cdh"><div className="cdt">Barkodli tovarlar</div><button className="btn bp bsm">{I.barcode} Bulk</button></div><div className="tw"><table>
      <thead><tr><th>Tovar</th><th>SKU</th><th>Barkod</th><th></th></tr></thead>
      <tbody>{D.products.map(p=><tr key={p.id}><td style={{fontWeight:500}}>{p.nm}</td><td style={{fontFamily:'JetBrains Mono',fontSize:11}}>{p.sku}</td><td style={{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}}>{p.bc}</td>
        <td><div style={{display:'flex',gap:3}}><button className="btn bg bsm">{I.qr}</button><button className="btn bg bsm">{I.print}</button></div></td></tr>)}</tbody>
    </table></div></div>
  </div>);
};

const AnalyticsPage = ({T}) => {
  const [tab,setTab] = useState("top");
  return (<div>
    <div className="ph"><div><div className="pt">Analitika</div><div className="ps">Batafsil hisobotlar</div></div></div>
    <div className="tabs">{[["top","Top/Anti-top"],["seg","Segmentlar"],["abc","ABC/XYZ"],["oborot","Oborot"]].map(([k,l])=><button key={k} className={`tab ${tab===k?'a':''}`} onClick={()=>setTab(k)}>{l}</button>)}</div>
    {tab==="top"&&<div className="g2">
      <div className="cd"><div className="cdh"><div className="cdt" style={{color:'var(--ok)'}}>🏆 Top</div></div><div className="cdb">{[{n:"Coca-Cola 1.5L",r:8.2,m:29},{n:"Fairy 500ml",r:6.5,m:36},{n:"Pepsi 2L",r:5.8,m:32}].map((p,i)=>
        <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderBottom:i<2?'1px solid var(--brd)':'none'}}>
          <div style={{width:26,height:26,borderRadius:7,background:`linear-gradient(135deg,${T.primary},${T.primaryLight})`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'#fff'}}>{i+1}</div>
          <div style={{flex:1}}><div style={{fontWeight:500,fontSize:12.5}}>{p.n}</div><div style={{fontSize:10.5,color:'var(--txts)'}}>Marja: {p.m}%</div></div>
          <div style={{fontWeight:600,fontSize:12.5}}>{p.r} mln</div>
        </div>)}</div></div>
      <div className="cd"><div className="cdh"><div className="cdt" style={{color:'var(--err)'}}>📉 Anti-top</div></div><div className="cdb">{[{n:"Osh yog'i 1L",r:0.32,m:5},{n:"Nestle Sut 1L",r:0.48,m:8}].map((p,i)=>
        <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderBottom:i<1?'1px solid var(--brd)':'none'}}>
          <div style={{width:26,height:26,borderRadius:7,background:'rgba(225,112,85,.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'var(--err)'}}>{i+1}</div>
          <div style={{flex:1}}><div style={{fontWeight:500,fontSize:12.5}}>{p.n}</div></div>
          <div style={{fontWeight:600,fontSize:12.5,color:'var(--err)'}}>{p.r} mln</div>
        </div>)}</div></div>
    </div>}
    {tab==="seg"&&<div className="cd"><div className="cdh"><div className="cdt">Segment sotuvlari</div></div><div className="cdb"><ResponsiveContainer width="100%" height={220}>
      <BarChart data={[{s:"VIP",r:38.5e6},{s:"Regular",r:24.2e6},{s:"New",r:8.4e6}]} layout="vertical">
        <CartesianGrid stroke={T.border} strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tick={{fill:T.textDim,fontSize:10}} tickFormatter={formatNum} axisLine={false} tickLine={false}/>
        <YAxis dataKey="s" type="category" tick={{fill:T.text,fontSize:12}} axisLine={false} tickLine={false} width={60}/>
        <Tooltip contentStyle={Tip({s:{}})} formatter={v=>fmt(v)}/><Bar dataKey="r" fill={T.primary} radius={[0,6,6,0]}/>
      </BarChart></ResponsiveContainer></div></div>}
    {tab==="abc"&&<div className="cd"><div className="cdh"><div className="cdt">ABC/XYZ tahlil</div></div><div className="cdb"><div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>
      {[{g:"A",pct:20,rev:70,c:'var(--ok)'},{g:"B",pct:30,rev:20,c:'var(--warn)'},{g:"C",pct:50,rev:10,c:'var(--err)'}].map(a=>(
        <div key={a.g} style={{background:'var(--bg)',borderRadius:10,padding:18,textAlign:'center'}}><div style={{fontSize:28,fontWeight:700,color:a.c}}>{a.g}</div><div style={{fontSize:11,color:'var(--txts)',margin:'6px 0 3px'}}>{a.pct}% tovarlar</div><div style={{fontSize:15,fontWeight:600}}>{a.rev}% daromad</div></div>))}
    </div></div></div>}
    {tab==="oborot"&&<div className="cd"><div className="cdh"><div className="cdt">Oborotivaemostь</div></div><div className="cdb"><ResponsiveContainer width="100%" height={220}>
      <BarChart data={[{c:"Ichimlik",d:12},{c:"Oziq-ovqat",d:18},{c:"Gigiena",d:25},{c:"Maishiy",d:35}]}>
        <CartesianGrid stroke={T.border} strokeDasharray="3 3" vertical={false}/><XAxis dataKey="c" tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false}/>
        <YAxis tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false} unit=" kun"/>
        <Tooltip contentStyle={Tip({s:{}})}/><Bar dataKey="d" fill={T.accent} radius={[4,4,0,0]} name="Kunlar"/>
      </BarChart></ResponsiveContainer></div></div>}
  </div>);
};

/* ── MENU ── */
const MENU = [
  {g:"Asosiy",items:[{k:"dashboard",i:"dash",l:"Dashboard"},{k:"analytics",i:"chart",l:"Analitika"},{k:"alerts",i:"bell",l:"Alertlar",b:3},{k:"decision",i:"brain",l:"Qarorlar"}]},
  {g:"Savdo",items:[{k:"sales",i:"cart",l:"Sotuvlar"},{k:"funnel",i:"funnel",l:"Voronka"},{k:"clients",i:"users",l:"Mijozlar"},{k:"products",i:"box",l:"Mahsulotlar"},{k:"barcode",i:"barcode",l:"Barkod/QR"}]},
  {g:"Ombor",items:[{k:"stock",i:"grid",l:"Ombor"},{k:"purchase",i:"bag",l:"Xaridlar"},{k:"suppliers",i:"truck",l:"Taminotchilar"},{k:"routes",i:"route",l:"Logistika"},{k:"production",i:"prod",l:"Ishlab chiqarish"}]},
  {g:"Moliya",items:[{k:"finance",i:"dollar",l:"Moliya"},{k:"budget",i:"budget",l:"Byudjet"},{k:"documents",i:"file",l:"Hujjatlar"},{k:"scenario",i:"book",l:"Ssenariy"}]},
  {g:"Tizim",items:[{k:"staff",i:"staff",l:"Xodimlar"},{k:"automation",i:"zap",l:"Avtomatizatsiya"},{k:"telegram",i:"tg",l:"Telegram bot"},{k:"integrations",i:"plug",l:"Integratsiyalar"},{k:"permissions",i:"lock",l:"Ruxsatlar"},{k:"company",i:"bldg",l:"Kompaniyalar"},{k:"theme",i:"paint",l:"AI Tema"}]},
];

/* ── MAIN APP ── */
export default function App() {
  const [page,setPage] = useState("dashboard");
  const [collapsed,setCollapsed] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  const [modal,setModal] = useState(null);
  const [themeObj,setThemeObj] = useState(THEMES.midnight);
  const [themeKey,setThemeKey] = useState("midnight");

  const T = themeObj;
  const nav = k => { setPage(k); setMobileOpen(false); };
  const changeTheme = (t) => {
    if(typeof t === 'string') { setThemeKey(t); setThemeObj(THEMES[t]); }
    else { setThemeKey("custom"); setThemeObj(t); }
  };

  const renderPage = () => {
    const common = {T,setModal:setModal};
    switch(page) {
      case "dashboard": return <Dashboard {...common}/>;
      case "funnel": return <Funnel/>;
      case "production": return <Production/>;
      case "automation": return <Automation/>;
      case "telegram": return <TelegramBot/>;
      case "theme": return <AITheme theme={themeKey} setTheme={changeTheme} T={T}/>;
      case "integrations": return <Integrations/>;
      case "alerts": return <AlertsPage/>;
      case "scenario": return <ScenarioPage/>;
      case "budget": return <BudgetPage T={T}/>;
      case "barcode": return <BarcodePage/>;
      case "analytics": return <AnalyticsPage T={T}/>;
      case "products": return <TablePage title="Mahsulotlar" sub={`${D.products.length} ta tovar`} add="addProduct" setM={setModal}
        stats={[["Jami","1,284","var(--pl)"],["Ombor qiymati","142 mln","var(--acc)"],["Kam qolgan","12","var(--warn)"],["Tugagan","8","var(--err)"]]}
        cols={["Tovar","SKU","Kat.","Narx","Tannarx","Qoldiq","Status"]}
        rows={D.products.map(p=>[{v:p.nm,s:{fontWeight:500}},{v:p.sku,s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--txtd)'}},p.cat,{v:fmt(p.price),s:{fontWeight:600}},{v:fmt(p.cost),s:{color:'var(--txts)'}},{v:p.stock,s:{fontWeight:600,color:p.stock===0?'var(--err)':p.stock<10?'var(--warn)':'var(--ok)'}},{badge:true,v:p.st}])}/>;
      case "sales": return <TablePage title="Sotuvlar" sub="Bugungi operatsiyalar" add="newSale" setM={setModal}
        stats={[["Bugun","710,000","var(--pl)","15%"],["Bu hafta","4.8 mln","var(--acc)"],["O'rt. chek","186,000","var(--ok)"],["Nasiya","892,000","var(--err)"]]}
        cols={["ID","Sana","Mijoz","Tovarlar","Summa","To'lov","Status"]}
        rows={D.sales.map(s=>[{v:s.id,s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}},s.dt,s.cl,s.it,{v:fmt(s.tot),s:{fontWeight:600}},s.pay,{badge:true,v:s.st}])}/>;
      case "clients": return <TablePage title="Mijozlar" sub="CRM va segmentatsiya" add="addClient" setM={setModal}
        stats={[["Jami","248","var(--pl)"],["VIP","34","var(--ok)"],["Qarz","6.8 mln","var(--warn)"]]}
        cols={["Ism","Telefon","Segment","Umumiy xarid","Qarz","Buyurtmalar"]}
        rows={D.clients.map(c=>[{v:c.nm,s:{fontWeight:500}},{v:c.ph,s:{fontFamily:'JetBrains Mono',fontSize:11}},{badge:true,v:c.seg},fmt(c.spent),{v:fmt(c.debt),s:{color:c.debt>0?'var(--err)':'var(--txts)'}},c.ord])}/>;
      case "stock": return <TablePage title="Ombor" sub="Qoldiqlar va harakatlar"
        stats={[["Jami tovarlar","1,284","var(--pl)"],["Qiymat","142 mln","var(--acc)"],["Tugagan","8","var(--err)"],["Bugun kirim","15.2 mln","var(--ok)"]]}
        cols={["Tovar","SKU","Kategoriya","Qoldiq","Min","Qiymat","Status"]}
        rows={D.products.map(p=>[{v:p.nm,s:{fontWeight:500}},{v:p.sku,s:{fontFamily:'JetBrains Mono',fontSize:11}},p.cat,{v:p.stock,s:{fontWeight:600}},10,fmt(p.stock*p.cost),{badge:true,v:p.st}])}/>;
      case "suppliers": return <TablePage title="Taminotchilar" sub="Yetkazib beruvchilar" add="addSupp" setM={setModal}
        cols={["Nomi","Kompaniya","Telefon","Qarz","Buyurtmalar","Reyting"]}
        rows={[["Coca-Cola Bottlers","Coca-Cola Toshkent","+998712345678","0","45",<span style={{color:'var(--warn)'}}>{I.star}{I.star}{I.star}{I.star}</span>],
          ["Nestlé O'zbekiston","Nestlé","+998712345679",{v:"8,500,000",s:{color:'var(--err)'}},32,<span style={{color:'var(--warn)'}}>{I.star}{I.star}{I.star}</span>]]}/>;
      case "purchase": return <TablePage title="Xaridlar" sub="Zakupka buyurtmalari" add="newPO" setM={setModal}
        stats={[["Faol","5","var(--pl)"],["Bu oy","32 mln","var(--acc)"],["Kutilmoqda","3","var(--warn)"]]}
        cols={["ID","Taminotchi","Summa","Status","Sana"]}
        rows={[
          [{v:"PO-001",s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}},"Coca-Cola",{v:"12,500,000",s:{fontWeight:600}},{badge:true,v:"received"},"2026-05-08"],
          [{v:"PO-002",s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}},"Nestlé",{v:"8,500,000",s:{fontWeight:600}},{badge:true,v:"confirmed"},"2026-05-07"],
        ]}/>;
      case "routes": return <TablePage title="Logistika" sub="Marshrutlar va kuryer KPI"
        stats={[["Bugun","3","var(--pl)"],["On-time","93%","var(--ok)"],["Yetkazilgan","11","var(--acc)"],["O'rt. vaqt","42 min","var(--warn)"]]}
        cols={["Kuryer","Sana","Bekatlar","Bajarilgan","On-time","Status"]}
        rows={[["Bobur X.","2026-05-09","8","5/8",{v:"87%",s:{color:'var(--warn)',fontWeight:600}},{badge:true,v:"in_progress"}],
          ["Jasur E.","2026-05-09","6","6/6",{v:"100%",s:{color:'var(--ok)',fontWeight:600}},{badge:true,v:"completed"}]]}/>;
      case "finance": return (<div>
        <div className="ph"><div><div className="pt">Moliya</div></div><div className="pa"><button className="btn bo">{I.plus} Daromad</button><button className="btn bp">{I.plus} Xarajat</button></div></div>
        <div className="sg"><div className="sc c1"><div className="scl">Kassa</div><div className="scv" style={{color:'var(--pl)'}}>28.4 mln</div></div>
          <div className="sc c3"><div className="scl">Daromad</div><div className="scv" style={{color:'var(--ok)'}}>72 mln</div></div>
          <div className="sc c4"><div className="scl">Xarajat</div><div className="scv" style={{color:'var(--err)'}}>54 mln</div></div>
          <div className="sc c2"><div className="scl">Foyda</div><div className="scv" style={{color:'var(--acc)'}}>18 mln</div></div></div>
        <div className="g2">
          <div className="cd"><div className="cdh"><div className="cdt">Daromad vs Xarajat</div></div><div className="cdb"><ResponsiveContainer width="100%" height={220}>
            <BarChart data={D.salesChart}><CartesianGrid stroke={T.border} strokeDasharray="3 3" vertical={false}/><XAxis dataKey="n" tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.textDim,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={formatNum}/>
              <Tooltip contentStyle={Tip({s:{}})}/>
              <Bar dataKey="r" fill={T.primary} radius={[4,4,0,0]} name="Daromad"/><Bar dataKey="p" fill={T.accent} radius={[4,4,0,0]} name="Foyda"/>
            </BarChart></ResponsiveContainer></div></div>
          <div className="cd"><div className="cdh"><div className="cdt">Valyuta kurslari</div></div><div className="cdb">
            {[{c:"USD",r:"12,850",ch:"+0.3%",u:true},{c:"EUR",r:"14,120",ch:"-0.1%"},{c:"CNY",r:"1,780",ch:"+0.5%",u:true},{c:"RUB",r:"142",ch:"-0.8%"}].map(c=>(
              <div key={c.c} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--brd)'}}>
                <div style={{fontWeight:600}}>{c.c}</div><div style={{fontFamily:'JetBrains Mono',fontSize:13}}>{c.r}</div>
                <span className={`sch ${c.u?'u':'d'}`}>{c.u?I.up:I.dn} {c.ch}</span></div>))}
          </div></div>
        </div>
      </div>);
      case "documents": return <TablePage title="Hujjatlar" sub="Faktura, akt, shartnoma, nakladnoy" add="addDoc" setM={setModal}
        cols={["Raqam","Tur","Mijoz","Summa","Sana","Status"]}
        rows={[
          [{v:"INV-00001",s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}},"Faktura","Anvar K.",{v:"2,450,000",s:{fontWeight:600}},"2026-05-08",{badge:true,v:"paid"}],
          [{v:"CTR-00001",s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}},"Shartnoma","Nilufar T.",{v:"15,000,000",s:{fontWeight:600}},"2026-05-07",{badge:true,v:"signed"}],
          [{v:"ACT-00001",s:{fontFamily:'JetBrains Mono',fontSize:11,color:'var(--pl)'}},"Akt","Malika D.",{v:"892,000",s:{fontWeight:600}},"2026-05-09",{badge:true,v:"draft"}],
        ]}/>;
      case "staff": return <TablePage title="Xodimlar" sub="Ish haqi va KPI" add="addStaff" setM={setModal}
        cols={["Ism","Lavozim","Telefon","Oylik","KPI"]}
        rows={[{nm:"Bobur X.",role:"Kuryer",ph:"+998901111111",sal:4500000,kpi:92},{nm:"Zarina Y.",role:"Kassir",ph:"+998903333333",sal:3800000,kpi:85}].map(s=>[
          {v:s.nm,s:{fontWeight:500}},s.role,{v:s.ph,s:{fontFamily:'JetBrains Mono',fontSize:11}},{v:fmt(s.sal),s:{fontWeight:600}},
          <div style={{display:'flex',alignItems:'center',gap:6}}><div className="pb" style={{width:60}}><div className="pf" style={{width:`${s.kpi}%`,background:s.kpi>90?'var(--ok)':s.kpi>70?'var(--warn)':'var(--err)'}}/></div><span style={{fontSize:11,fontWeight:600,color:s.kpi>90?'var(--ok)':'var(--warn)'}}>{s.kpi}%</span></div>
        ])}/>;
      case "decision": return (<div>
        <div className="ph"><div><div className="pt">🧠 Qarorlar tizimi</div><div className="ps">AI tavsiyalari</div></div></div>
        <div className="g3">
          {[{t:"Nima xarid qilish",d:"12 ta tovar kutilmoqda",c:"var(--inf)",ic:"📦"},{t:"Nimani olib tashlash",d:"5 ta o'lik tovar, 8.2 mln qiymat",c:"var(--err)",ic:"🗑️"},{t:"Nimani kengaytirish",d:"8 ta yulduz tovar",c:"var(--ok)",ic:"🚀"},
            {t:"Pul yo'qotish joylari",d:"3 ta zarar keltiruvchi tovar",c:"var(--warn)",ic:"💸"},{t:"Xarid rejasi",d:"Kelasi 30 kun uchun",c:"var(--pl)",ic:"📋"},{t:"Tavsiyalar",d:"7 ta yangi tavsiya",c:"var(--acc)",ic:"💡"}].map((d,i)=>(
            <div key={i} className="cd" style={{cursor:'pointer'}}><div className="cdb" style={{padding:20}}>
              <div style={{fontSize:24,marginBottom:8}}>{d.ic}</div>
              <div style={{fontSize:14,fontWeight:600}}>{d.t}</div>
              <div style={{fontSize:12,color:'var(--txts)',marginTop:4}}>{d.d}</div>
              <div style={{marginTop:12}}><button className="btn bo bsm">Batafsil →</button></div>
            </div></div>))}
        </div>
      </div>);
      case "permissions": return (<div>
        <div className="ph"><div><div className="pt">Ruxsatlar</div></div><div className="pa"><button className="btn bp">{I.plus} Yangi rol</button></div></div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:12}}>
          {[{n:"Admin",d:"To'liq kirish",p:18},{n:"Kassir",d:"Kassa xodimi",p:4},{n:"Omborchi",d:"Ombor boshqaruvi",p:6},{n:"Menejer",d:"Sotuv va CRM",p:8}].map(r=>(
            <div key={r.n} className="cd"><div className="cdb" style={{textAlign:'center',padding:22}}>
              <div style={{width:42,height:42,borderRadius:12,background:'rgba(108,92,231,.15)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 10px',color:'var(--pl)'}}>{I.lock}</div>
              <div style={{fontSize:15,fontWeight:600}}>{r.n}</div><div style={{fontSize:11.5,color:'var(--txts)',margin:'3px 0 10px'}}>{r.d}</div>
              <div style={{fontSize:11,color:'var(--txtd)'}}>{r.p} ta modul</div>
            </div></div>))}
        </div>
      </div>);
      case "company": return (<div>
        <div className="ph"><div><div className="pt">Kompaniyalar</div></div><div className="pa"><button className="btn bp">{I.plus} Yangi</button></div></div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:14}}>
          {[{n:"TradePro Market",inn:"123456789",br:3},{n:"Smart Distribution",inn:"987654321",br:1}].map((c,i)=>(
            <div key={i} className="cd"><div className="cdb" style={{padding:22}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
                <div style={{width:40,height:40,borderRadius:10,background:i===0?`linear-gradient(135deg,${T.primary},${T.primaryLight})`:`linear-gradient(135deg,${T.accent},${T.accentLight})`,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff'}}>{I.bldg}</div>
                <div><div style={{fontWeight:600}}>{c.n}</div><div style={{fontSize:11.5,color:'var(--txts)'}}>INN: {c.inn}</div></div>
              </div>
              <div style={{display:'flex',gap:14,fontSize:11.5,color:'var(--txts)'}}><div>{c.br} ta filial</div><div style={{color:'var(--ok)'}}>Faol</div></div>
            </div></div>))}
        </div>
      </div>);
      default: return <Dashboard {...common}/>;
    }
  };

  return (<>
    <style>{buildCSS(T)}</style>
    <div className="erp">
      <div className={`mo-ovl ${mobileOpen?'sh':''}`} onClick={()=>setMobileOpen(false)}/>
      <aside className={`sb ${collapsed?'c':''} ${mobileOpen?'op':''}`}>
        <div className="sh"><div className="slogo">TP</div><div className="slt">Trade<span>Pro</span></div></div>
        <nav className="snav">{MENU.map(g=><div key={g.g}><div className="sgt">{g.g}</div>
          {g.items.map(it=><div key={it.k} className={`si ${page===it.k?'a':''}`} onClick={()=>nav(it.k)}><span className="sic">{I[it.i]}</span><span className="sl">{it.l}</span>{it.b&&<span className="sbdg">{it.b}</span>}</div>)}</div>)}
        </nav>
      </aside>
      <div className="mn">
        <header className="tb">
          <div className="tbt" onClick={()=>{if(window.innerWidth<=768)setMobileOpen(!mobileOpen);else setCollapsed(!collapsed);}}>{I.menu}</div>
          <div className="tbs">{I.search}<input placeholder="Qidirish..."/></div>
          <div className="tbr">
            <div className="tbb" onClick={()=>nav("alerts")}>{I.bell}<div className="dot"/></div>
            <div className="tbb" onClick={()=>nav("theme")}>{I.paint}</div>
            <div className="tbav">AK</div>
          </div>
        </header>
        <div className="ct">{renderPage()}</div>
      </div>
      {modal&&<Modal title={modal==="addProduct"?"Yangi mahsulot":modal==="newSale"?"Yangi sotuv":modal==="addClient"?"Yangi mijoz":"Yangi yozuv"} onClose={()=>setModal(null)}
        footer={<><button className="btn bo" onClick={()=>setModal(null)}>Bekor</button><button className="btn bp">{I.chk} Saqlash</button></>}>
        <div className="fg"><label className="fl">Nomi</label><input className="fi" placeholder="Kiriting..."/></div>
        <div className="fr"><div className="fg"><label className="fl">Telefon / SKU</label><input className="fi" placeholder="..."/></div>
          <div className="fg"><label className="fl">Kategoriya / Tur</label><select className="fsl"><option>Tanlang...</option></select></div></div>
        <div className="fr"><div className="fg"><label className="fl">Narx / Summa</label><input className="fi" type="number" placeholder="0"/></div>
          <div className="fg"><label className="fl">Qo'shimcha</label><input className="fi" placeholder="..."/></div></div>
      </Modal>}
    </div>
  </>);
}
