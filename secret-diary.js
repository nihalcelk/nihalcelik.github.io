(() => {
  const STORAGE_KEY = "ic_pusula_gizli_gunluk_v2";
  const EMAILJS_CONFIG = { publicKey: "", serviceId: "", templateId: "" };
  const MOODS = ["Sakin", "Umutlu", "Yorgun", "Düşünceli", "Kaygılı", "Huzurlu", "Kırgın", "Minnettar", "Bunalmış", "Cesur"];
  const defaultState = {
    passwordHash: null, recoveryEmail: "", locked: false,
    paperStyle: "paper-lined", fontStyle: "font-classic", mood: "Sakin",
    title: "", body: "", entries: []
  };

  let state = loadState();
  let pendingResetCode = null;
  let activePanel = null;

  function loadState() {
    try { return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
    catch { return { ...defaultState }; }
  }
  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  async function hashText(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function formatNow() {
    return new Date().toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getActiveTabText() {
    const candidates = Array.from(
      document.querySelectorAll("nav a, nav button, header a, header button, .kapilar > *, [aria-selected='true'], [aria-current='page'], .active, .is-active")
    );
    for (const el of candidates) {
      const style = window.getComputedStyle(el);
      const cls = (el.className || "").toString().toLowerCase();
      const selected = el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-current") === "page";
      const isMarkedActive = selected || cls.includes("active") || style.backgroundColor.includes("18, 28, 45") || style.backgroundColor.includes("rgb(24");
      if (isMarkedActive) {
        const txt = (el.textContent || "").toLowerCase();
        if (txt.includes("içini dök")) return "diary";
        if (txt.includes("hakkında") || txt.includes("nefes") || txt.includes("duygu") || txt.includes("motivasyon")) return "other";
      }
    }
    return "unknown";
  }

  function hideLegacyDiaryPrompt(mount) {
    const root = mount.parentElement || document.body;
    root.querySelectorAll("textarea, input[type='text']").forEach((el) => {
      if (!mount.contains(el)) el.classList.add("sd-hidden");
    });
    root.querySelectorAll("button, p, div, span, label").forEach((el) => {
      if (mount.contains(el) || el.contains(mount)) return;
      const txt = (el.textContent || "").trim();
      if (
        txt.includes("Bugün omuzlarında ne taşıyorsun") ||
        txt.includes("Sakin bir alan: acele etmeden") ||
        txt.includes("Notların yalnızca senin cihazında") ||
        txt === "Bugünü Kaydet"
      ) {
        el.classList.add("sd-hidden");
      }
    });
  }

  function syncVisibility() {
    const mount = document.getElementById("secretDiaryMount");
    if (!mount) return;
    hideLegacyDiaryPrompt(mount);

    const activeTab = getActiveTabText();
    if (activeTab === "diary") {
      mount.classList.remove("sd-hidden");
      return;
    }
    if (activeTab === "other") {
      mount.classList.add("sd-hidden");
      return;
    }

    const headingVisible = Array.from(document.querySelectorAll("h1, h2, h3, h4")).some((h) => {
      const r = h.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && (h.textContent || "").includes("İçini Dök");
    });
    mount.classList.toggle("sd-hidden", !headingVisible);
  }

  async function sendResetEmail(email, code) {
    if (EMAILJS_CONFIG.publicKey && EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId && typeof emailjs !== "undefined") {
      emailjs.init(EMAILJS_CONFIG.publicKey);
      await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, { to_email: email, reset_code: code });
      return { sentViaEmail: true };
    }
    return { sentViaEmail: false, demoCode: code };
  }

  function render() {
    const mount = document.getElementById("secretDiaryMount");
    if (!mount) return;

    if (state.locked && state.passwordHash) {
      mount.innerHTML = `
        <div class="sd-shell"><div class="sd-paper">
          <div class="sd-header-row">
            <div><h3 class="sd-title">Sevgili Günlüğüm...</h3><p class="sd-subtitle">Bu defter şifre ile kilitlendi.</p></div>
            <span class="sd-date">${escapeHtml(formatNow())}</span>
          </div>
          <div class="sd-modal-box">
            <label><strong>Günlük Şifresi</strong></label>
            <input type="password" id="sdUnlockPass" placeholder="Şifreni gir..." />
            <div class="sd-footer-row">
              <button type="button" class="sd-btn sd-btn-primary" id="sdUnlockBtn">Kilidi Aç</button>
              <button type="button" class="sd-btn" id="sdForgotBtn">Şifremi Unuttum</button>
            </div>
            <div id="sdUnlockMsg" class="sd-subtitle" style="margin-top:8px;"></div>
            ${activePanel === "forgot" ? `
              <div class="sd-modal-box" style="background:#fffdf8;">
                <p class="sd-subtitle"><strong>E-posta ile Kod Gönder</strong> — Kayıtlı e-posta: ${escapeHtml(state.recoveryEmail || "Henüz kaydedilmemiş")}</p>
                <div class="sd-footer-row"><button type="button" class="sd-btn" id="sdSendCodeBtn">6 Haneli Kod Gönder</button></div>
                <div id="sdCodeArea" class="sd-hidden" style="margin-top:10px;">
                  <input type="text" id="sdCodeInput" placeholder="Gelen 6 haneli kodu yaz..." />
                  <input type="password" id="sdNewPassInput" placeholder="Yeni şifreni yaz..." />
                  <button type="button" class="sd-btn sd-btn-primary" id="sdResetPassBtn">Şifreyi Güncelle</button>
                </div>
              </div>` : ""}
          </div>
        </div></div>`;

      document.getElementById("sdUnlockBtn")?.addEventListener("click", async () => {
        const h = await hashText(document.getElementById("sdUnlockPass")?.value || "");
        if (h === state.passwordHash) { state.locked = false; activePanel = null; saveState(); render(); }
        else { document.getElementById("sdUnlockMsg").textContent = "Şifre eşleşmedi."; }
      });
      document.getElementById("sdForgotBtn")?.addEventListener("click", () => { activePanel = activePanel === "forgot" ? null : "forgot"; render(); });
      document.getElementById("sdSendCodeBtn")?.addEventListener("click", async () => {
        if (!state.recoveryEmail) { document.getElementById("sdUnlockMsg").textContent = "Önce Ayarlar kısmından kurtarma e-postası kaydetmelisin."; return; }
        pendingResetCode = String(Math.floor(100000 + Math.random() * 900000));
        const res = await sendResetEmail(state.recoveryEmail, pendingResetCode);
        document.getElementById("sdCodeArea")?.classList.remove("sd-hidden");
        document.getElementById("sdUnlockMsg").textContent = res.sentViaEmail ? `${state.recoveryEmail} adresine doğrulama kodu gönderildi.` : `Test doğrulama kodun: ${res.demoCode}`;
      });
      document.getElementById("sdResetPassBtn")?.addEventListener("click", async () => {
        const codeVal = (document.getElementById("sdCodeInput")?.value || "").trim();
        const newPass = document.getElementById("sdNewPassInput")?.value || "";
        if (!pendingResetCode || codeVal !== pendingResetCode) { document.getElementById("sdUnlockMsg").textContent = "Doğrulama kodu hatalı."; return; }
        if (newPass.length < 4) { document.getElementById("sdUnlockMsg").textContent = "Yeni şifre en az 4 karakter olmalı."; return; }
        state.passwordHash = await hashText(newPass); state.locked = false; pendingResetCode = null; activePanel = null; saveState(); render();
      });
      syncVisibility();
      return;
    }

    mount.innerHTML = `
      <div class="sd-shell"><div class="sd-paper">
        <div class="sd-topbar">
          <div class="sd-nav-group">
            <button type="button" class="sd-btn ${activePanel === null ? "is-active" : ""}" id="sdNewPageBtn">Yeni Sayfa</button>
            <button type="button" class="sd-btn ${activePanel === "history" ? "is-active" : ""}" id="sdHistoryBtn">Geçmiş Sayfalarım (${state.entries.length})</button>
            <button type="button" class="sd-btn ${activePanel === "settings" ? "is-active" : ""}" id="sdSettingsBtn">Ayarlar</button>
          </div>
          <div class="sd-style-bar">
            <select class="sd-select" id="sdPaperSelect">
              <option value="paper-lined" ${state.paperStyle === "paper-lined" ? "selected" : ""}>Çizgili Sayfa</option>
              <option value="paper-grid" ${state.paperStyle === "paper-grid" ? "selected" : ""}>Kareli Sayfa</option>
              <option value="paper-plain" ${state.paperStyle === "paper-plain" ? "selected" : ""}>Düz Sayfa</option>
            </select>
            <select class="sd-select" id="sdFontSelect">
              <option value="font-classic" ${state.fontStyle === "font-classic" ? "selected" : ""}>Klasik Serif</option>
              <option value="font-script" ${state.fontStyle === "font-script" ? "selected" : ""}>El Yazısı</option>
              <option value="font-clean" ${state.fontStyle === "font-clean" ? "selected" : ""}>Sade Yazı</option>
            </select>
            <button type="button" class="sd-btn" id="sdLockBtn">🔒 Günlüğümü Kilitle</button>
          </div>
        </div>
        <div class="sd-header-row">
          <div><h3 class="sd-title">Sevgili Günlüğüm...</h3><p class="sd-subtitle">Bugün kendine biraz zaman ayır.</p></div>
          <span class="sd-date">${escapeHtml(formatNow())}</span>
        </div>
        ${activePanel === "settings" ? `
          <div class="sd-modal-box">
            <strong>Şifre ve Kurtarma E-postası Ayarları</strong>
            <input type="email" id="sdEmailInput" value="${escapeHtml(state.recoveryEmail)}" placeholder="Şifre sıfırlama kodu için e-posta adresin..." />
            <input type="password" id="sdNewPasswordInput" placeholder="Yeni günlük şifresi..." />
            <div class="sd-footer-row">
              <button type="button" class="sd-btn sd-btn-primary" id="sdSaveSettingsBtn">Ayarları Kaydet</button>
              <button type="button" class="sd-btn" id="sdClosePanelBtn">Kapat</button>
            </div>
            <div id="sdSettingsMsg" class="sd-subtitle"></div>
          </div>` : activePanel === "history" ? `
          <div class="sd-modal-box">
            <strong>Kaydedilen Günlük Sayfaları</strong>
            ${state.entries.length === 0 ? `<p class="sd-subtitle">Henüz kayıtlı bir sayfa yok.</p>` : state.entries.map((item) => `
              <div class="sd-note-item">
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <strong>${escapeHtml(item.title || "Başlıksız Sayfa")}</strong>
                  <span class="sd-date">${escapeHtml(item.date)} · ${escapeHtml(item.mood)}</span>
                </div>
                <p style="margin:8px 0 0;white-space:pre-wrap;">${escapeHtml(item.body)}</p>
              </div>`).join("")}
            <button type="button" class="sd-btn" id="sdClosePanelBtn">Deftere Dön</button>
          </div>` : `
          <input type="text" class="sd-title-input" id="sdTitleInput" value="${escapeHtml(state.title)}" placeholder="Bu sayfaya bir başlık ver (isteğe bağlı)..." />
          <div class="sd-moods">
            ${MOODS.map((m) => `<button type="button" class="sd-mood-btn ${state.mood === m ? "is-selected" : ""}" data-mood="${escapeHtml(m)}">${escapeHtml(m)}</button>`).join("")}
          </div>
          <textarea class="sd-editor ${escapeHtml(state.paperStyle)} ${escapeHtml(state.fontStyle)}" id="sdEditor" placeholder="İçinden geçen her şeyi özgürce yaz...">${escapeHtml(state.body)}</textarea>
          <div id="sdStatusMsg" class="sd-subtitle" style="margin-top:8px;"></div>
          <div class="sd-footer-row">
            <button type="button" class="sd-btn sd-btn-primary" id="sdSaveEntryBtn">Günlüğümü Kaydet</button>
            <button type="button" class="sd-btn" id="sdCreateNewBtn">Yeni Sayfa Oluştur</button>
            <button type="button" class="sd-btn" id="sdSaveDraftBtn">Taslağı Kaydet</button>
          </div>`}
      </div></div>`;

    document.getElementById("sdNewPageBtn")?.addEventListener("click", () => { activePanel = null; render(); });
    document.getElementById("sdHistoryBtn")?.addEventListener("click", () => { activePanel = activePanel === "history" ? null : "history"; render(); });
    document.getElementById("sdSettingsBtn")?.addEventListener("click", () => { activePanel = activePanel === "settings" ? null : "settings"; render(); });
    document.getElementById("sdClosePanelBtn")?.addEventListener("click", () => { activePanel = null; render(); });
    document.getElementById("sdPaperSelect")?.addEventListener("change", (e) => {
      state.paperStyle = e.target.value; saveState();
      const ed = document.getElementById("sdEditor");
      if (ed) { ed.classList.remove("paper-lined", "paper-grid", "paper-plain"); ed.classList.add(state.paperStyle); }
    });
    document.getElementById("sdFontSelect")?.addEventListener("change", (e) => {
      state.fontStyle = e.target.value; saveState();
      const ed = document.getElementById("sdEditor");
      if (ed) { ed.classList.remove("font-classic", "font-script", "font-clean"); ed.classList.add(state.fontStyle); }
    });
    document.getElementById("sdLockBtn")?.addEventListener("click", () => {
      if (!state.passwordHash) { activePanel = "settings"; render(); const msg = document.getElementById("sdSettingsMsg"); if (msg) msg.textContent = "Kilitlemeden önce buradan bir şifre ve kurtarma e-postası belirle."; return; }
      state.locked = true; saveState(); render();
    });
    document.querySelectorAll(".sd-mood-btn").forEach((btn) => {
      btn.addEventListener("click", () => { state.mood = btn.getAttribute("data-mood") || "Sakin"; saveState(); render(); });
    });
    document.getElementById("sdTitleInput")?.addEventListener("input", (e) => { state.title = e.target.value; saveState(); });
    document.getElementById("sdEditor")?.addEventListener("input", (e) => { state.body = e.target.value; saveState(); });
    document.getElementById("sdSaveDraftBtn")?.addEventListener("click", () => { saveState(); const msg = document.getElementById("sdStatusMsg"); if (msg) msg.textContent = "Taslak kaydedildi."; });
    document.getElementById("sdSaveEntryBtn")?.addEventListener("click", () => {
      const bodyVal = (document.getElementById("sdEditor")?.value || "").trim();
      const titleVal = (document.getElementById("sdTitleInput")?.value || "").trim();
      if (!bodyVal) { const msg = document.getElementById("sdStatusMsg"); if (msg) msg.textContent = "Kaydetmek için önce günlüğüne bir şeyler yaz."; return; }
      state.entries.unshift({ id: Date.now(), title: titleVal, body: bodyVal, mood: state.mood, date: formatNow() });
      saveState(); const msg = document.getElementById("sdStatusMsg"); if (msg) msg.textContent = "Günlük sayfası kaydedildi.";
    });
    document.getElementById("sdCreateNewBtn")?.addEventListener("click", () => { state.title = ""; state.body = ""; saveState(); render(); });
    document.getElementById("sdSaveSettingsBtn")?.addEventListener("click", async () => {
      const emailVal = (document.getElementById("sdEmailInput")?.value || "").trim();
      const passVal = document.getElementById("sdNewPasswordInput")?.value || "";
      state.recoveryEmail = emailVal;
      if (passVal) {
        if (passVal.length < 4) { document.getElementById("sdSettingsMsg").textContent = "Şifre en az 4 karakter olmalı."; return; }
        state.passwordHash = await hashText(passVal);
      }
      saveState(); document.getElementById("sdSettingsMsg").textContent = "Ayarlar kaydedildi.";
    });
    syncVisibility();
  }

  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("click", () => setTimeout(syncVisibility, 60));
  window.addEventListener("hashchange", syncVisibility);
  render();
})();