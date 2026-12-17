"use strict";
(()=>{
 const validRoute=r=>typeof r==="string"&&(/^(chat|chat-family|library|family|anniversary|update)$/.test(r)||/^chat-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r));
 let attempted=false,route=null;
 const updateLink=()=>{
  if(!route)return;
  const link=document.querySelector('a[href^="hhmiu://"]');
  const label=route.startsWith("chat")?"cuộc trò chuyện":({library:"ảnh và video gần đây",family:"kỷ niệm",anniversary:"ngày kỷ niệm",update:"bản cập nhật"}[route]||"HH Miu");
  if(link){link.href="hhmiu://"+route;link.textContent="Mở "+label+" trong HH Miu";}
 };
 const handoff=()=>{
  const url=new URL(location.href),r=url.searchParams.get("open");
  if(attempted||!validRoute(r)||document.visibilityState!=="visible")return;
  route=r;attempted=true;
  // Attempt before any subscription or network initialization.
  try{location.href="hhmiu://"+route;}catch{}
  url.searchParams.delete("open");
  try{history.replaceState(history.state,"",url.href);}catch{}
  updateLink();
 };
 document.addEventListener("DOMContentLoaded",updateLink);
 document.addEventListener("visibilitychange",handoff);
 window.addEventListener("pageshow",handoff);
 window.addEventListener("focus",handoff);
 handoff();
})();
