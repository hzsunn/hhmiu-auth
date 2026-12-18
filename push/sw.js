"use strict";
const validRoute=r=>typeof r==="string"&&(/^(chat|chat-family|library|family|anniversary|update)$/.test(r)||/^chat-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r));
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
 let d={};try{d=e.data?.json()||{};}catch{}
 const n=d.notification||d,raw=n.data?.route||d.route;
 const route=validRoute(raw)?raw:"chat";
 e.waitUntil(self.registration.showNotification(typeof n.title==="string"&&n.title.trim()?n.title.slice(0,60):"HH Miu",{body:typeof n.body==="string"&&n.body.trim()?n.body.slice(0,180):"Bạn có thông báo mới.",tag:typeof n.tag==="string"?n.tag:"miu-"+route,icon:"./AppIcon.png",data:{route}}));
});
self.addEventListener("notificationclick",e=>{
 e.notification.close();
 const route=validRoute(e.notification.data?.route)?e.notification.data.route:"chat";
 const target=new URL("/hhmiu-auth/push/",self.location.origin);
 target.searchParams.set("open",route);
 target.searchParams.set("tap",String(Date.now()));
 e.waitUntil((async()=>{
  for(const c of await self.clients.matchAll({type:"window",includeUncontrolled:true})){
   const u=new URL(c.url);
   if(u.origin===target.origin&&u.pathname===target.pathname){
    try{
     // Focus the web app before navigation; focusing after handoff can pull it back over HH Miu.
     await c.focus();
     const handled=await new Promise(resolve=>{
      const channel=new MessageChannel();
      const timer=setTimeout(()=>{channel.port1.close();resolve(false);},250);
      channel.port1.onmessage=ev=>{clearTimeout(timer);channel.port1.close();resolve(ev.data==="accepted");};
      c.postMessage({type:"miu-open",route,tap:target.searchParams.get("tap")},[channel.port2]);
     });
     if(handled)return;
     const next=await c.navigate(target.href);
     if(next)return;
    }catch{}
   }
  }
  await self.clients.openWindow(target.href);
 })());
});
