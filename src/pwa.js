/* GRD PWA: installation only; no changes to the game or account lifecycle. */
(() => {
  "use strict";
  let deferredPrompt = null;
  let installing = false;
  let installed = false;
  const standalone = window.matchMedia("(display-mode: standalone)");
  const button = document.getElementById("pwaInstall");
  const dialog = document.getElementById("pwaInstallDialog");
  const help = document.getElementById("pwaInstallHelp");
  const isInstalled = () => installed || standalone.matches || navigator.standalone === true;
  const sync = () => {
    if (!button) return;
    button.hidden = isInstalled();
    button.style.display = button.hidden ? "none" : "";
    button.disabled = installing;
  };
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    sync();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    sync();
  });
  if (standalone.addEventListener) standalone.addEventListener("change", sync);
  else if (standalone.addListener) standalone.addListener(sync);
  function showHelp() {
    if (!dialog || !help) return;
    const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    help.textContent = appleMobile
      ? "Safari에서 GRD를 연 뒤 공유 버튼 → 홈 화면에 추가를 선택하세요. ‘웹 앱으로 열기’ 옵션이 있다면 켜고 추가하세요."
      : "브라우저 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요. 메뉴가 없다면 Chrome, Edge 또는 Safari에서 GRD를 열어 주세요.";
    if (!dialog.open) dialog.showModal();
  }
  button?.addEventListener("click", async () => {
    if (installing || isInstalled()) return;
    document.getElementById("lobbyMenu")?.removeAttribute("open");
    if (!deferredPrompt) { showHelp(); return; }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    installing = true;
    sync();
    try { await prompt.prompt(); await prompt.userChoice; }
    catch (error) { console.warn("GRD install prompt:", error); showHelp(); }
    finally { installing = false; sync(); }
  });
  document.getElementById("pwaInstallClose")?.addEventListener("click", () => dialog?.close());
  sync();
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", {updateViaCache: "none"})
        .catch(error => console.warn("GRD PWA registration:", error));
    }, {once: true});
  }
})();
