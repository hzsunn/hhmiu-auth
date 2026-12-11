"use strict";
(() => {
  const root = "https://rhfmxsdusealgfmrqaoc.supabase.co/auth/v1";
  const key = "sb_publishable_3hkEM27sbmxjadC-0ELfoQ_fsdk_B9J";
  const params = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, "", location.pathname);
  const el = id => document.getElementById(id);
  const type = params.get("type");
  let hash = params.get("token_hash");
  let access = null;
  const status = text => { el("status").textContent = text; };
  const title = text => { el("title").textContent = text; };
  async function api(path, method, body, token) {
    const headers = {apikey:key, "Content-Type":"application/json"};
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(root + path, {method, headers, body:JSON.stringify(body), cache:"no-store", credentials:"omit", redirect:"error", referrerPolicy:"no-referrer"});
    if (!response.ok) throw Object.assign(new Error(), {status:response.status});
    return response.json();
  }
  if (!hash || !/^[a-zA-Z0-9_-]{32,256}$/.test(hash) || !["signup","recovery"].includes(type) || params.getAll("type").length !== 1 || params.getAll("token_hash").length !== 1) {
    if (params.size) status("Liên kết không hợp lệ. Hãy dùng email mới nhất.");
    return;
  }
  const recovery = type === "recovery";
  title(recovery ? "Đặt lại mật khẩu" : "Xác minh email");
  status("Nhấn tiếp tục để kiểm tra liên kết với HH Miu.");
  const button = el("verify");
  button.hidden = false; button.textContent = "Tiếp tục";
  button.onclick = async () => {
    button.disabled = true;
    try {
      const result = await api("/verify","POST",{type,token_hash:hash});
      if (!result.user?.id || (recovery && !result.access_token)) throw new Error();
      hash = null; button.hidden = true;
      if (recovery) { access=result.access_token; el("reset").hidden=false; status("Liên kết hợp lệ. Chọn mật khẩu mới cho tài khoản."); el("password").focus(); }
      else { title("Email đã xác minh"); status("Mở HH Miu và đăng nhập bằng tài khoản vừa xác minh."); }
    } catch (error) {
      if ([400,401,403,422].includes(error.status)) { hash=null; button.hidden=true; status("Xác minh thất bại. Liên kết có thể đã dùng hoặc hết hạn. Hãy yêu cầu email mới."); }
      else { status("Chưa xác minh được. Kiểm tra kết nối rồi thử lại."); button.disabled=false; }
    }
  };
  el("reset").onsubmit = async event => {
    event.preventDefault();
    if (!access || el("save").disabled) return;
    if (el("password").value !== el("again").value) { status("Hai mật khẩu chưa khớp."); return; }
    el("save").disabled=true;
    try {
      await api("/user","PUT",{password:el("password").value},access);
      access=null; el("reset").reset(); el("reset").hidden=true;
      title("Đã đổi mật khẩu"); status("Mở HH Miu để đăng nhập bằng mật khẩu mới.");
    } catch (error) {
      status([401,403].includes(error.status) ? "Phiên đã hết hạn. Hãy yêu cầu email đặt lại mật khẩu mới." : "Chưa lưu được. Kiểm tra kết nối và điều kiện mật khẩu của tài khoản.");
    } finally { el("save").disabled=false; }
  };
})();
