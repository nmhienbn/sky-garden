// Static-site profile gate. Google Identity Services supplies an ID token to the
// browser; this offline game uses its public profile claims only. There is no
// server-side token verification or server-authoritative save in this build.
const AUTH_ACTIVE_KEY = "kvtm_active_profile_v1";
const AUTH = { profile: null, started: false, googleInitialized: false };

function authConfig() {
  return window.KVTM_AUTH_CONFIG || {};
}

function cleanProfileText(value, fallback, max = 80) {
  const text = String(value || "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (text || fallback).slice(0, max);
}

function authEscapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function normalizeProfile(value) {
  if (!value || typeof value !== "object") return null;
  const provider = ["google", "demo", "local"].includes(value.provider) ? value.provider : null;
  if (!provider) return null;
  if (provider === "demo" && authConfig().demoEnabled === false) return null;
  if (provider === "local" && authConfig().offlineEnabled === false) return null;
  const id = provider === "google" ? cleanProfileText(value.id, "", 128) : provider;
  if (provider === "google" && !id) return null;
  const fallback = provider === "demo" ? "Nhà Vườn Demo" : provider === "google" ? "Nhà Vườn Google" : "Nhà Vườn Offline";
  const avatar = typeof value.avatar === "string" && /^https:\/\//.test(value.avatar) ? value.avatar.slice(0, 500) : "";
  return {
    provider,
    id,
    name: cleanProfileText(value.name, fallback),
    email: cleanProfileText(value.email, "", 160),
    avatar,
    demo: provider === "demo"
  };
}

function profileStorageId(profile = AUTH.profile) {
  if (!profile) return "local";
  return profile.provider === "google" ? `google_${profile.id}` : profile.provider;
}

function readActiveProfile() {
  try {
    const raw = localStorage.getItem(AUTH_ACTIVE_KEY);
    return raw ? normalizeProfile(JSON.parse(raw)) : null;
  } catch (_) {
    return null;
  }
}

function rememberActiveProfile(profile) {
  if (authConfig().rememberProfile === false) return;
  try { localStorage.setItem(AUTH_ACTIVE_KEY, JSON.stringify(profile)); } catch (_) {}
}

function forgetActiveProfile() {
  try { localStorage.removeItem(AUTH_ACTIVE_KEY); } catch (_) {}
}

function decodeGoogleCredential(credential) {
  const parts = String(credential || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid Google credential");
  const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
  const payload = JSON.parse(new TextDecoder().decode(bytes));
  const clientId = authConfig().googleClientId;
  if (!clientId || payload.aud !== clientId) throw new Error("Google client mismatch");
  if (!["accounts.google.com", "https://accounts.google.com"].includes(payload.iss)) throw new Error("Google issuer mismatch");
  if (!Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) throw new Error("Google credential expired");
  if (!payload.sub) throw new Error("Google subject missing");
  return normalizeProfile({
    provider: "google",
    id: payload.sub,
    name: payload.name || payload.email,
    email: payload.email || "",
    avatar: payload.picture || ""
  });
}

function handleGoogleCredential(response) {
  try {
    const profile = decodeGoogleCredential(response?.credential);
    if (!profile) throw new Error("Invalid Google profile");
    chooseProfile(profile);
  } catch (error) {
    console.warn("KVTM Google sign-in failed", error);
    const note = document.getElementById("auth-google-note");
    if (note) note.textContent = "Không thể xác nhận đăng nhập Google. Hãy kiểm tra Client ID và Authorized JavaScript origin.";
  }
}

function loadGoogleIdentity() {
  const clientId = String(authConfig().googleClientId || "").trim();
  const fallback = document.getElementById("btn-auth-google");
  const note = document.getElementById("auth-google-note");
  const mount = document.getElementById("google-signin-button");
  if (!clientId) {
    if (fallback) {
      fallback.disabled = true;
      fallback.textContent = "Google chưa được cấu hình";
    }
    if (note) note.textContent = "Quản trị viên cần thêm Google OAuth Client ID trong src/core/auth-config.js. Vẫn có thể chơi Offline hoặc Demo.";
    return;
  }
  if (fallback) {
    fallback.disabled = true;
    fallback.textContent = "Đang tải Google…";
  }
  if (note) note.textContent = "Đăng nhập Google chỉ tách bản lưu trên trình duyệt này; không đồng bộ lên máy chủ.";
  const revealFallback = (label, message, retry) => {
    if (fallback) {
      fallback.classList.remove("hidden");
      fallback.disabled = false;
      fallback.textContent = label;
      fallback.onclick = retry;
    }
    if (note) note.textContent = message;
  };
  const start = () => {
    if (AUTH.googleInitialized) return;
    try {
      if (!window.google?.accounts?.id) throw new Error("Google Identity Services unavailable");
      google.accounts.id.initialize({ client_id: clientId, callback: handleGoogleCredential, auto_select: false, cancel_on_tap_outside: true });
      if (mount) {
        mount.innerHTML = "";
        google.accounts.id.renderButton(mount, { type: "standard", theme: "outline", size: "large", text: "signin_with", shape: "rectangular", logo_alignment: "left", width: 280, locale: "vi" });
      }
      AUTH.googleInitialized = true;
      if (fallback) fallback.classList.add("hidden");
    } catch (error) {
      AUTH.googleInitialized = false;
      if (mount) mount.innerHTML = "";
      console.warn("KVTM Google Identity initialization failed", error);
      revealFallback("Thử lại Google Login", "Không khởi tạo được Google Login. Kiểm tra Client ID, Authorized JavaScript origin hoặc chặn nội dung; vẫn có thể chơi Offline/Demo.", start);
    }
  };
  if (window.google?.accounts?.id) { start(); return; }
  const script = document.createElement("script");
  script.src = "https://accounts.google.com/gsi/client";
  script.async = true;
  script.defer = true;
  script.onload = start;
  script.onerror = () => {
    if (fallback) {
      fallback.classList.remove("hidden");
      fallback.disabled = false;
      fallback.textContent = "Thử tải lại Google Login";
      fallback.onclick = () => location.reload();
    }
    if (note) note.textContent = "Không tải được Google Identity Services. Kiểm tra mạng hoặc dùng hồ sơ Offline/Demo.";
  };
  document.head.appendChild(script);
}

function assignAuthArtwork() {
  const set = (id, key) => {
    const el = document.getElementById(id);
    if (el && typeof ASSET_DATA !== "undefined" && ASSET_DATA[key]) el.src = ASSET_DATA[key];
  };
  set("auth-bg", "bg_sky");
  set("auth-logo", "logo_kvtm");
  set("auth-wreath", "load_wreath");
  set("auth-jack", "load_jack");
}

function chooseProfile(profile) {
  if (AUTH.started) return false;
  const normalized = normalizeProfile(profile);
  if (!normalized) return false;
  AUTH.profile = normalized;
  rememberActiveProfile(normalized);
  startGame(normalized);
  return true;
}

function startGame(profile) {
  if (AUTH.started) return;
  const normalized = normalizeProfile(profile);
  if (!normalized) return;
  AUTH.profile = normalized;
  AUTH.started = true;
  setSaveProfile(normalized);
  document.getElementById("auth-screen")?.classList.add("hidden");
  document.getElementById("loading-screen")?.classList.remove("hidden");
  syncAuthHUD();
  bootGame();
}

function showAuthScreen() {
  document.getElementById("auth-screen")?.classList.remove("hidden");
  document.getElementById("loading-screen")?.classList.add("hidden");
  const label = document.getElementById("auth-returning");
  if (label) label.textContent = "Chọn một nhà vườn để tiếp tục. Mỗi hồ sơ có bản lưu riêng trên trình duyệt này.";
}

function logoutProfile() {
  try { if (saveReady) writeProgress(); } catch (_) {}
  saveReady = false;
  forgetActiveProfile();
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch (_) {}
  location.reload();
}

function resetDemoProfile() {
  if (AUTH.profile?.provider !== "demo") return false;
  try {
    deleteCurrentProfileSave();
    forgetActiveProfile();
    location.reload();
    return true;
  } catch (_) {
    showToast("Không thể đặt lại dữ liệu Demo. Hãy xuất bản lưu trước.");
    return false;
  }
}

function syncAuthHUD() {
  const profile = AUTH.profile;
  if (!profile) return;
  const name = document.getElementById("lbl-profile-name");
  const kind = document.getElementById("lbl-profile-kind");
  const avatar = document.getElementById("btn-profile-info");
  if (name) name.textContent = profile.name;
  if (kind) {
    kind.textContent = profile.provider === "demo" ? "DEMO" : profile.provider === "google" ? "GOOGLE" : "OFFLINE";
    kind.dataset.provider = profile.provider;
  }
  if (avatar) avatar.title = `${profile.name} — Hồ sơ và cài đặt`;
}

function initAuth() {
  fitStage();
  assignAuthArtwork();
  const demoButton = document.getElementById("btn-auth-demo");
  const localButton = document.getElementById("btn-auth-local");
  if (demoButton) {
    demoButton.disabled = authConfig().demoEnabled === false;
    demoButton.onclick = () => chooseProfile({ provider: "demo", id: "demo", name: "Nhà Vườn Demo" });
  }
  if (localButton) {
    localButton.disabled = authConfig().offlineEnabled === false;
    localButton.onclick = () => chooseProfile({ provider: "local", id: "local", name: "Nhà Vườn Offline" });
  }
  // Deterministic browser-test entry point; normal players never use this.
  const testProfile = normalizeProfile(window.__KVTM_TEST_PROFILE__);
  if (testProfile) { startGame(testProfile); return; }

  // "Remember" is a policy switch, not just a write optimization: when it is
  // disabled, discard any marker left by an older configuration.
  if (authConfig().rememberProfile === false) forgetActiveProfile();
  const remembered = authConfig().rememberProfile === false ? null : readActiveProfile();
  if (remembered) {
    AUTH.profile = remembered;
    startGame(remembered);
    return;
  }
  loadGoogleIdentity();
  showAuthScreen();
}

window.onload = initAuth;