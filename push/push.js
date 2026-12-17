"use strict";
const api="https://rhfmxsdusealgfmrqaoc.supabase.co/functions/v1/hhmiu-web-push";
const $=id=>document.getElementById(id),key="hhmiu.push.revoke.v1",standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
let reg=null,pub=null,busy=false,active=false,showPreview=false;
const say=t=>$("status").textContent=t;
async function call(p){const r=await fetch(api,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p),credentials:"omit",cache:"no-store",redirect:"error"});const j=await r.json();if(!r.ok)throw Error(j.error||"SERVER_ERROR");return j;}
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
function update(){$("enable").disabled=busy||!reg||!pub||active||!standalone;$("disable").hidden=!localStorage.getItem(key);$("disable").disabled=busy;$("code").disabled=active||busy;$("preview").hidden=!active;$("preview").disabled=busy;$("preview").textContent=showPreview?"Ẩn nội dung xem trước":"Hiện nội dung xem trước";$("previewInfo").hidden=!active;$("previewInfo").textContent=showPreview?"Đang hiển thị tên người gửi và nội dung xem trước.":"Đang ẩn nội dung để bảo vệ riêng tư.";}
async function init(){if(!standalone){$("install").hidden=false;say("Mở từ màn hình chính iPhone để bật thông báo.");return;}if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)){say("Cần iOS 16.4 trở lên.");return;}try{reg=await navigator.serviceWorker.register("./sw.js",{scope:"./"});reg=await navigator.serviceWorker.ready;try{await reg.update();}catch{}pub=(await call({action:"key"})).publicKey;const revoke=localStorage.getItem(key),sub=await reg.pushManager.getSubscription();if(revoke){const status=await call({action:"status",revoke});active=status.active&&!!sub&&Notification.permission==="granted";showPreview=status.showPreview===true;if(!status.active)localStorage.removeItem(key);}say(active?"Đã kết nối · Sẵn sàng nhận thông báo.":"Dán mã từ Cài đặt → Thông báo trong HH Miu.");}catch{say("Chưa kết nối được máy chủ. Mở lại để thử.");}finally{update();}}
$("enable").addEventListener("click",async()=>{if(busy||!reg||!pub)return;const code=$("code").value.trim().toLowerCase();if(!/^[0-9a-f]{48}$/.test(code)){say("Mã không hợp lệ.");return;}busy=true;update();try{if(await Notification.requestPermission()!=="granted"){say("Bạn chưa cấp quyền thông báo.");return;}let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(pub)});const data=await call({action:"subscribe",code,subscription:sub.toJSON()});localStorage.setItem(key,data.revoke);active=true;showPreview=false;$("code").value="";say("Đã kết nối.");}catch(e){say(e.message==="PAIR_INVALID"?"Mã hết hạn hoặc đã dùng. Tạo mã mới.":e.message==="DEVICE_LIMIT"?"Đã đạt giới hạn thiết bị.":"Không bật được thông báo. Thử lại.");}finally{busy=false;update();}});
$("disable").addEventListener("click",async()=>{if(busy)return;busy=true;update();try{const revoke=localStorage.getItem(key);if(revoke)await call({action:"unsubscribe",revoke});const sub=await reg?.pushManager.getSubscription();if(sub)await sub.unsubscribe();localStorage.removeItem(key);active=false;say("Đã ngắt kết nối.");}catch{say("Chưa ngắt được kết nối.");}finally{busy=false;update();}});
$("preview").addEventListener("click",async()=>{if(busy||!active)return;const revoke=localStorage.getItem(key);if(!revoke)return;busy=true;update();try{const data=await call({action:"preview",revoke,enabled:!showPreview});showPreview=data.showPreview===true;say(showPreview?"Đã bật nội dung xem trước. Người khác có thể đọc thông báo trên màn hình khóa nếu iPhone cho phép.":"Đã ẩn nội dung tin nhắn.");}catch{say("Chưa lưu được tùy chọn. Thử lại.");}finally{busy=false;update();}});
// Preserve a notification request until the web app is visible after unlock.
const allowedRoutes=new Set(["chat","library","family","update"]);
let handoffAttempted=false;
let handoffRoute=null;
function openChatFromNotification(){
  const url=new URL(location.href),route=url.searchParams.get("open");
  if(!allowedRoutes.has(route)||document.visibilityState!=="visible"||handoffAttempted)return;
  handoffAttempted=true;handoffRoute=route;
  const link=document.querySelector('a[href^="hhmiu://"]');
  const label={chat:"Chat",library:"Thư viện",family:"Gia đình",update:"Cập nhật"}[route];
  const destination="hhmiu://"+route;
  if(link){link.href=destination;link.textContent="Mở "+label+" trong HH Miu";}
  say("Đang mở HH Miu… Nếu iPhone không tự mở, bấm Mở "+label+" trong HH Miu.");
  // Consume only once the visible page has attempted the handoff; avoid reopening on return.
  url.searchParams.delete("open");
  try{history.replaceState(history.state,"",url.href);}catch{}
  try{location.href=destination;}catch{}
}
document.addEventListener("visibilitychange",openChatFromNotification);
window.addEventListener("pageshow",openChatFromNotification);
window.addEventListener("focus",openChatFromNotification);
openChatFromNotification();
// Local notification navigation probe only; production push is unchanged.
const navProbe=$("navProbe"), navProbeStatus=$("navProbeStatus");
if(navProbe&&navProbeStatus){
  navProbe.hidden=!standalone;
  navProbe.addEventListener("click",async()=>{
    if(!reg||Notification.permission!=="granted"){navProbeStatus.textContent="Hãy bật thông báo trước khi thử.";return;}
    if(!("navigate" in Notification.prototype)){navProbeStatus.textContent="iOS chưa công bố hỗ trợ thuộc tính navigate.";return;}
    navProbe.disabled=true;
    try{
      await reg.showNotification("HH Miu · Kiểm thử",{body:"Chạm thông báo này để thử mở trực tiếp Chat.",tag:"hhmiu-navigation-probe",navigate:"hhmiu://chat",icon:new URL("./AppIcon.png",location.href).href});
      navProbeStatus.textContent="Đã tạo thông báo thử. Nếu banner không hiện, mở Trung tâm thông báo.";
    }catch{navProbeStatus.textContent="iOS từ chối tạo thông báo điều hướng thử.";}
    finally{navProbe.disabled=false;}
  });
}

init();