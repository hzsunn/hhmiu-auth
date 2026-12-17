"use strict";
const token=location.hash.slice(1);
const status=document.getElementById("status");
const install=document.getElementById("install");
const official=/^official-[a-f0-9]{64}$/.test(token);
if(!official&&!/^[a-f0-9]{64}$/.test(token)){
 status.textContent="Liên kết không hợp lệ. Hãy xin lại link từ HH Studio.";
}else{
 const manifest=new URL("https://rhfmxsdusealgfmrqaoc.supabase.co/functions/v1/"+(official?"hhstudio-ota-release":"hhstudio-ota-host"));
 manifest.searchParams.set("action","manifest");
 manifest.searchParams.set("token",official?token.slice(9):token);
 install.href="itms-services://?action=download-manifest&url="+encodeURIComponent(manifest.href);
 install.hidden=false;
 status.textContent="Link đã được nhận. Chạm nút dưới đây; iOS sẽ kiểm tra thời hạn và chứng chỉ khi cài đặt.";
}
