const APP_URL = "https://puranisell.puranisell.workers.dev/";
const installModal = document.getElementById("installModal");
const installMessage = document.getElementById("installMessage");
let deferredPrompt = null;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
});

function openApp() { window.location.href = APP_URL; }
function showInstallInfo(message) {
  installMessage.textContent = message;
  installModal.hidden = false;
  document.body.classList.add("no-scroll");
}
async function installOrOpenApp() {
  // The installed application is hosted on the app's own origin.
  // Installability must be configured on that origin (manifest + service worker).
  if (isStandalone) { openApp(); return; }
  if (deferredPrompt) {
    try {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (result && result.outcome === "accepted") return;
    } catch (_) {}
  }
  if (isIOS) {
    showInstallInfo("Open PuraniSell in Safari. Tap Share, then choose “Add to Home Screen”. The app will open from your home screen.");
  } else {
    showInstallInfo("Opening the PuraniSell app. On Android Chrome, use the browser menu and choose “Install app” or “Add to Home screen” if the install option appears.");
  }
  // Open the app after a short moment so users can read install guidance.
  setTimeout(openApp, 1300);
}
document.querySelectorAll("[data-install]").forEach(btn => btn.addEventListener("click", installOrOpenApp));
document.querySelectorAll("[data-open-app]").forEach(btn => btn.addEventListener("click", openApp));
document.querySelector(".modal-close").addEventListener("click", () => { installModal.hidden = true; document.body.classList.remove("no-scroll"); });
installModal.addEventListener("click", e => { if (e.target === installModal) { installModal.hidden = true; document.body.classList.remove("no-scroll"); } });
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuToggle.addEventListener("click", () => { const open = nav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); });
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); }));
document.getElementById("year").textContent = new Date().getFullYear();
