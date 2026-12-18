"use strict";
(()=>{
 const validRoute=r=>typeof r==="string"&&(/^(chat|chat-family|library|family|anniversary|update)$/.test(r)||/^chat-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r));
 let attempted=null,route=null;
 const updateLink=()=>{
  if(!route)return;
  const link=document.querySelector('a[href^="hhmiu://"]');
  const label=route.startsWith("chat")?"cuộc trò chuyện":({library:"ảnh và video gần đây",family:"Hành trình của con",anniversary:"ngày kỷ niệm",update:"bản cập nhật"}[route]||"HH Miu");
  if(link){link.href="hhmiu://"+route;link.textContent="Mở "+label+" trong HH Miu";}
 };
 const handoff=()=>{
  const url=new URL(location.href),r=url.searchParams.get("open");
  if(!validRoute(r)||document.visibilityState!=="visible"||attempted===url.href)return;
  route=r;attempted=url.href;
  updateLink();
  // Do not modify history while iOS is opening the native app. Preserve the exact destination.
  try{location.replace("hhmiu://"+route);}catch{}
 };
 const onVisibility=()=>{
  if(document.visibilityState==="hidden"&&attempted){
   const url=new URL(location.href);
   if(url.href===attempted){url.searchParams.delete("open");url.searchParams.delete("tap");try{history.replaceState(history.state,"",url.href);}catch{}}
   attempted=null;
  }else handoff();
 };
 // A running standalone window can hand off without loading the pairing page again.
 navigator.serviceWorker?.addEventListener("message",event=>{
  const msg=event.data;
  if(event.source!==navigator.serviceWorker.controller||msg?.type!=="miu-open"||!validRoute(msg.route)||document.visibilityState!=="visible"||!event.ports[0])return;
  const url=new URL(location.href);
  url.searchParams.set("open",msg.route);
  url.searchParams.set("tap",String(msg.tap));
  try{history.replaceState(history.state,"",url.href);}catch{return;}
  event.ports[0].postMessage("accepted");
  handoff();
 });
 document.addEventListener("DOMContentLoaded",()=>{updateLink();handoff();});
 document.addEventListener("visibilitychange",onVisibility);
 window.addEventListener("pageshow",handoff);
 window.addEventListener("focus",handoff);
 handoff();
})();
