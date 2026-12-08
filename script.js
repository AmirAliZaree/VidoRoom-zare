
const $ = (id) => document.getElementById(id);

const loginScreen = $("loginScreen");
const roomScreen = $("roomScreen");
const displayNameInput = $("displayName");
const peopleList = $("peopleList");
const toast = $("toast");

let currentName = "";
let micOff = false;
let cameraOff = false;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function initials(name) {
  return (name || "؟").trim().charAt(0).toUpperCase();
}

// ورود به اتاق
function enterRoom() {
  const name = displayNameInput.value.trim();

  if (!name) {
    displayNameInput.focus();
    showToast("لطفاً ابتدا نام خود را وارد کنید.");
    return;
  }

  currentName = name.slice(0, 24);

  $("localName").textContent = currentName;
  $("localAvatar").textContent = initials(currentName);

  loginScreen.classList.add("hidden");
  roomScreen.classList.remove("hidden");

  renderPeople();
}

// نمایش افراد حاضر
function renderPeople() {
  peopleList.innerHTML = "";

  const row = document.createElement("div");
  row.className = "person-row";

  const avatar = document.createElement("div");
  avatar.className = "person-avatar avatar-purple";
  avatar.textContent = initials(currentName);

  const info = document.createElement("div");
  info.className = "person-info";

  const name = document.createElement("strong");
  name.textContent = currentName;

  const status = document.createElement("small");
  status.textContent = "شما · حاضر در اتاق";

  info.append(name, status);

  const role = document.createElement("span");
  role.className = "person-role";
  role.textContent = "شما";

  row.append(avatar, info, role);

  peopleList.append(row);

  $("participantCount").textContent = "1";
  $("tabCount").textContent = "1";
}

// خروج از اتاق
function leaveRoom() {
  roomScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");

  displayNameInput.value = currentName;

  micOff = false;
  cameraOff = false;

  updateToggle($("micBtn"), false);
  updateToggle($("cameraBtn"), false);
}

// تغییر وضعیت دکمه‌ها
function updateToggle(button, isOff) {
  button.classList.toggle("off", isOff);
  button.classList.toggle("active", !isOff);

  button.setAttribute(
    "aria-pressed",
    String(isOff)
  );
}

// تغییر تب پنل
function switchTab(tabId) {
  document.querySelectorAll(".tab").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.tab === tabId
    );
  });

  $("peoplePanel").classList.toggle(
    "hidden",
    tabId !== "peoplePanel"
  );

  $("chatPanel").classList.toggle(
    "hidden",
    tabId !== "chatPanel"
  );
}

// کپی لینک دعوت
function copyInvite() {
  const invite = window.location.href.split("#")[0];

  if (navigator.clipboard && window.isSecureContext) {

    navigator.clipboard.writeText(invite)
      .then(() => {
        showToast("لینک سایت کپی شد؛ آن را برای دوستانت بفرست.");
      })
      .catch(() => {
        showToast("لینک سایت: " + invite);
      });

  } else {
    showToast("لینک سایت: " + invite);
  }
}

// ارسال پیام
function addMessage(name, message) {
  const empty = document.querySelector(".chat-empty");

  if (empty) {
    empty.remove();
  }

  const bubble = document.createElement("div");
  bubble.className = "message";

  const sender = document.createElement("strong");
  sender.textContent = name;

  const content = document.createElement("span");
  content.textContent = message;

  bubble.append(sender, content);

  $("chatMessages").append(bubble);

  $("chatMessages").scrollTop =
    $("chatMessages").scrollHeight;
}

// دکمه ورود
$("joinBtn").addEventListener("click", enterRoom);

// ورود با کلید Enter
displayNameInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    enterRoom();
  }
});

// خروج
$("leaveBtn").addEventListener("click", leaveRoom);
$("endCallBtn").addEventListener("click", leaveRoom);

// دعوت دوستان
$("copyInviteBtn").addEventListener("click", copyInvite);
$("inviteFromEmpty").addEventListener("click", copyInvite);

// میکروفون نمایشی
$("micBtn").addEventListener("click", () => {
  micOff = !micOff;

  updateToggle($("micBtn"), micOff);

  $("localMicState").textContent =
    micOff ? "🔇" : "🎙";

  showToast(
    micOff
      ? "وضعیت نمایشی: میکروفون خاموش"
      : "وضعیت نمایشی: میکروفون روشن"
  );
});

// دوربین نمایشی
$("cameraBtn").addEventListener("click", () => {
  cameraOff = !cameraOff;

  updateToggle($("cameraBtn"), cameraOff);

  $("localAvatar").style.opacity =
    cameraOff ? ".45" : "1";

  showToast(
    cameraOff
      ? "وضعیت نمایشی: دوربین خاموش"
      : "وضعیت نمایشی: دوربین روشن"
  );
});

// پنل گفت‌وگو
$("chatBtn").addEventListener("click", () => {
  switchTab("chatPanel");
});

// فهرست افراد
$("peopleBtn").addEventListener("click", () => {
  switchTab("peoplePanel");
});

// تغییر تب‌ها
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    switchTab(tab.dataset.tab);
  });
});

// ارسال پیام متنی
$("chatForm").addEventListener("submit", event => {
  event.preventDefault();

  const input = $("chatInput");
  const message = input.value.trim();

  if (!message) return;

  addMessage(currentName, message);

  input.value = "";
});

// تمام صفحه
$("fullscreenBtn").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    showToast("تمام‌صفحه در این مرورگر در دسترس نیست.");
  }
});

// تنظیم اولیه
updateToggle($("micBtn"), false);
updateToggle($("cameraBtn"), false);

/*
  ZareVidoRoom
  Version 1.0

  این نسخه فقط پیش‌نمایش رابط کاربری است.

  برای تماس تصویری واقعی باید:
  1. LiveKit متصل شود.
  2. سرور امن برای صدور توکن ساخته شود.
  3. ورود و احراز هویت مدیر پیاده‌سازی شود.
  4. مدیریت واقعی میکروفون و دوربین انجام شود.
  5. حضور هم‌زمان 30 نفر آزمایش شود.

  کلید محرمانه سرور را داخل GitHub Pages قرار ندهید.
*/
