/* ==========================================================================
   İÇSEL PUSULA - ŞİFRE KORUMALI GİZLİ GÜNLÜK MOTORU (secret-diary.js)
   ========================================================================== */

(() => {
  const DB_NAME = "icsel_pusula_secret_diary_v1";
  const DB_VERSION = 1;
  const PBKDF2_ITERATIONS = 250000;

  const I18N = {
    tr: {
      coverTitle: "Benim Gizli Günlüğüm",
      coverSubtitle: "Yalnızca Bana Ait Bir Dünya",
      coverSubtitleAlt: "Her sayfada kendimden bir parça...",
      coverDesc: "Kendine ayırdığın bu küçük alanda hiçbir duygunu saklamak zorunda değilsin.",
      openDiary: "Günlüğünü Aç",
      setupTitle: "Bu Defter Yalnızca Sana Ait",
      setupDesc: "Kendine özel bir alan oluşturmak için bir şifre belirle. Bundan sonra bu defterdeki düşüncelerine yalnızca sen erişebileceksin.",
      newPass: "Yeni şifre oluştur (en az 8 karakter)",
      confirmPass: "Şifreyi tekrar gir",
      show: "Göster",
      hide: "Gizle",
      createDiaryBtn: "Günlüğümü Oluştur",
      strengthWeak: "Şifre güvenliği: Zayıf",
      strengthMed: "Şifre güvenliği: Orta",
      strengthStrong: "Şifre güvenliği: Güçlü",
      passTooShort: "Şifre en az 8 karakter olmalıdır.",
      passMismatch: "Girdiğin şifreler eşleşmiyor.",
      recoverySaveTitle: "Kurtarma Anahtarını Kaydet",
      recoverySaveDesc: "Şifreni unutursan günlüklerine yalnızca bu anahtarla yeniden ulaşabilirsin. Bu anahtar daha sonra tekrar gösterilmez.",
      copyKey: "Anahtarı Kopyala",
      downloadKey: "Dosya Olarak İndir",
      confirmSaved: "Kurtarma anahtarımı güvenli bir yere kaydettim.",
      finishSetup: "Kurulumu Tamamla ve Defteri Aç",
      unlockTitle: "Yeniden Hoş Geldin",
      unlockDesc: "Bugün kendine anlatmak istediğin ne var?",
      enterPass: "Şifren",
      unlockBtn: "Günlüğümü Aç",
      forgotBtn: "Şifremi Unuttum",
      wrongPass: "Girdiğin şifre doğru değil. Lütfen tekrar dene.",
      recoverTitle: "Merak Etme, Günlüğüne Yeniden Ulaşabilirsin.",
      recoverDesc: "Şifreni unuttuysan ilk kurulumda sana verilen kurtarma anahtarını kullanarak yeni bir şifre belirleyebilirsin.",
      recoverKeyLabel: "Kurtarma Anahtarı",
      recoverBtn: "Anahtarı Doğrula",
      recoverWrong: "Kurtarma anahtarı geçersiz. Lütfen kontrol edip tekrar dene.",
      recoverWarn: "Not: Kurtarma anahtarı da kaybedilmişse şifrelenmiş içerikler geri getirilemez.",
      setNewPassBtn: "Yeni Şifremi Kaydet",
      tabWrite: "Yeni Sayfa",
      tabArchive: "Geçmiş Sayfalarım",
      tabSettings: "Ayarlar",
      lockBtn: "Günlüğümü Kilitle",
      dearDiary: "Sevgili Günlüğüm...",
      takeTime: "Bugün kendine biraz zaman ayır.",
      titlePlaceholder: "Bu sayfaya bir başlık ver (isteğe bağlı)...",
      bodyPlaceholder: "İçinden geçen her şeyi özgürce yaz...",
      promptsToggle: "Yönlendirici Sorular",
      saveBtn: "Günlüğümü Kaydet",
      newPageBtn: "Yeni Sayfa Oluştur",
      saveDraftBtn: "Taslağı Kaydet",
      savedToast: "Bu an artık senin küçük hatıran.",
      draftSaved: "Taslak otomatik olarak şifrelenip kaydedildi.",
      searchPlaceholder: "Kelime veya başlık ara...",
      noEntries: "Henüz kaydedilmiş bir günlük sayfan yok.",
      editBtn: "Düzenle",
      deleteBtn: "Sil",
      prevBtn: "← Önceki",
      nextBtn: "Sonraki →",
      deleteConfirm: "Bu günlük sayfasını kalıcı olarak silmek istediğine emin misin?",
      changePassTitle: "Şifre Değiştir",
      changePassBtn: "Şifremi Değiştir",
      autoLockLabel: "Otomatik Kilitleme Süresi",
      min5: "5 dakika",
      min10: "10 dakika",
      min30: "30 dakika",
      never: "Kapalı",
      backupBtn: "Günlüklerimi Yedekle",
      restoreBtn: "Yedekten Geri Yükle",
      exportBtn: "Tüm Günlüklerimi Dışa Aktar",
      wipeBtn: "Tüm Günlükleri Sil",
      backupNote: "Tarayıcı verileri silinirse veya başka cihazdan girilirse günlükler otomatik aktarılmaz. Düzenli şifreli yedek almanı öneririz.",
      moods: ["Sakin", "Umutlu", "Yorgun", "Düşünceli", "Kaygılı", "Huzurlu", "Kırgın", "Minnettar", "Bunalmış", "Cesur"],
      prompts: [
        "Bugün beni en çok ne mutlu etti?",
        "Bugün beni ne üzdü?",
        "Aklımdan çıkaramadığım bir şey var mı?",
        "Kendime söylemek istediğim bir cümle ne?",
        "Bugün kendimle ilgili ne öğrendim?",
        "Bugün neye şükrediyorum?",
        "İçimde tuttuğum ve anlatmak istediğim bir şey var mı?",
        "Yarın için kendime nasıl bir söz verebilirim?"
      ]
    },
    en: {
      coverTitle: "My Private Diary",
      coverSubtitle: "A World That Belongs Only to Me",
      coverSubtitleAlt: "A piece of myself on every page...",
      coverDesc: "In this small space reserved for you, you don't have to hide any feeling.",
      openDiary: "Open Your Diary",
      setupTitle: "This Diary Belongs Only to You",
      setupDesc: "Set a password to create your private space. Only you will be able to access your thoughts.",
      newPass: "Create Password (min. 8 characters)",
      confirmPass: "Confirm password",
      show: "Show",
      hide: "Hide",
      createDiaryBtn: "Create My Diary",
      strengthWeak: "Password strength: Weak",
      strengthMed: "Password strength: Medium",
      strengthStrong: "Password strength: Strong",
      passTooShort: "Password must be at least 8 characters.",
      passMismatch: "Passwords do not match.",
      recoverySaveTitle: "Save Your Recovery Key",
      recoverySaveDesc: "If you forget your password, this key is the only way to restore your entries. It will not be shown again.",
      copyKey: "Copy Key",
      downloadKey: "Download Key File",
      confirmSaved: "I have saved my recovery key somewhere safe.",
      finishSetup: "Complete Setup & Open Diary",
      unlockTitle: "Welcome Back",
      unlockDesc: "What do you want to tell yourself today?",
      enterPass: "Your password",
      unlockBtn: "Unlock My Diary",
      forgotBtn: "Forgot Password?",
      wrongPass: "The password you entered is incorrect. Please try again.",
      recoverTitle: "Don't Worry, You Can Reach Your Diary Again.",
      recoverDesc: "If you forgot your password, use the recovery key from initial setup to set a new password.",
      recoverKeyLabel: "Recovery Key",
      recoverBtn: "Verify Key",
      recoverWrong: "Invalid recovery key. Please check and try again.",
      recoverWarn: "Note: If the recovery key is also lost, encrypted entries cannot be recovered.",
      setNewPassBtn: "Save New Password",
      tabWrite: "New Page",
      tabArchive: "My Previous Entries",
      tabSettings: "Settings",
      lockBtn: "Lock My Diary",
      dearDiary: "Dear Diary...",
      takeTime: "Take a little time for yourself today.",
      titlePlaceholder: "Give this page a title (optional)...",
      bodyPlaceholder: "Write freely everything on your mind...",
      promptsToggle: "Guiding Questions",
      saveBtn: "Save My Diary",
      newPageBtn: "Create New Page",
      saveDraftBtn: "Save Draft",
      savedToast: "This moment is now your little memory.",
      draftSaved: "Draft encrypted and saved.",
      searchPlaceholder: "Search word or title...",
      noEntries: "You don't have any saved diary entries yet.",
      editBtn: "Edit",
      deleteBtn: "Delete",
      prevBtn: "← Previous",
      nextBtn: "Next →",
      deleteConfirm: "Are you sure you want to permanently delete this page?",
      changePassTitle: "Change Password",
      changePassBtn: "Change Password",
      autoLockLabel: "Auto-Lock Timer",
      min5: "5 minutes",
      min10: "10 minutes",
      min30: "30 minutes",
      never: "Off",
      backupBtn: "Back Up My Entries",
      restoreBtn: "Restore from Backup",
      exportBtn: "Export All Entries",
      wipeBtn: "Delete All Entries",
      backupNote: "If browser data is cleared or you switch devices, entries won't sync automatically. Keep an encrypted backup.",
      moods: ["Calm", "Hopeful", "Tired", "Thoughtful", "Anxious", "Peaceful", "Hurt", "Grateful", "Overwhelmed", "Brave"],
      prompts: [
        "What made me happiest today?",
        "What upset me today?",
        "Is there something I can't get off my mind?",
        "What sentence do I want to tell myself?",
        "What did I learn about myself today?",
        "What am I grateful for today?",
        "Is there something I've been holding inside?",
        "What promise can I make to myself for tomorrow?"
      ]
    }
  };

  function getLang() {
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    const stored = (localStorage.getItem("lang") || localStorage.getItem("language") || "").toLowerCase();
    if (htmlLang.startsWith("en") || stored === "en") return "en";
    return "tr";
  }

  function t(key) {
    const lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.tr[key];
  }

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBuf(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function generateRecoveryKey() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    return hex.match(/.{1,4}/g).join("-");
  }

  async function deriveWrappingKey(secretStr, saltBuf) {
    const baseKey = await crypto.subtle.importKey(
      "raw",
      enc.encode(secretStr),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltBuf,
        iterations: PBKDF2_ITERATIONS,
        hash: "SHA-256"
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["wrapKey", "unwrapKey"]
    );
  }

  async function generateDEK() {
    return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  }

  async function wrapDEK(dek, secretStr) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const wrapKey = await deriveWrappingKey(secretStr, salt);
    const wrapped = await crypto.subtle.wrapKey("raw", dek, wrapKey, { name: "AES-GCM", iv });
    return {
      salt: bufToB64(salt),
      iv: bufToB64(iv),
      wrapped: bufToB64(wrapped)
    };
  }

  async function unwrapDEK(metaBlock, secretStr) {
    const salt = b64ToBuf(metaBlock.salt);
    const iv = b64ToBuf(metaBlock.iv);
    const wrapped = b64ToBuf(metaBlock.wrapped);
    const wrapKey = await deriveWrappingKey(secretStr, salt);
    return crypto.subtle.unwrapKey(
      "raw",
      wrapped,
      wrapKey,
      { name: "AES-GCM", iv },
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptObj(dek, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      dek,
      enc.encode(JSON.stringify(obj))
    );
    return { iv: bufToB64(iv), data: bufToB64(cipher) };
  }

  async function decryptObj(dek, payload) {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ToBuf(payload.iv) },
      dek,
      b64ToBuf(payload.data)
    );
    return JSON.parse(dec.decode(plain));
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
        if (!db.objectStoreNames.contains("entries")) db.createObjectStore("entries", { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbGet(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbPut(storeName, val) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).put(val);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbDelete(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function dbGetAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbClear(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  const state = {
    dek: null,
    entries: [],
    activeTab: "write",
    editingId: null,
    selectedMoods: [],
    promptsOpen: false,
    searchQuery: "",
    autoLockMinutes: Number(localStorage.getItem("sd_autolock_min") || 10),
    idleTimer: null,
    pendingRecoveryKey: null,
    pendingDEK: null
  };

  let backdropEl = null;
  let toastEl = null;

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "sd-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  }

  function resetIdleTimer() {
    clearTimeout(state.idleTimer);
    if (!state.dek || state.autoLockMinutes <= 0) return;
    state.idleTimer = setTimeout(() => {
      lockDiary();
    }, state.autoLockMinutes * 60 * 1000);
  }

  function lockDiary() {
    state.dek = null;
    state.entries = [];
    state.editingId = null;
    state.selectedMoods = [];
    state.pendingRecoveryKey = null;
    state.pendingDEK = null;
    clearTimeout(state.idleTimer);
    closeModal();
  }

  function closeModal() {
    if (backdropEl) {
      backdropEl.classList.remove("is-open");
      setTimeout(() => {
        if (backdropEl) backdropEl.innerHTML = "";
      }, 280);
    }
  }

  function passwordStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 2) return { pct: 33, color: "#9e2a2b", label: t("strengthWeak") };
    if (score <= 3) return { pct: 66, color: "#c9a45c", label: t("strengthMed") };
    return { pct: 100, color: "#2d6a4f", label: t("strengthStrong") };
  }

  function renderCover() {
    const mount = document.getElementById("secretDiaryMount");
    if (!mount) return;
    mount.innerHTML = `
      <button type="button" class="sd-book-stage" id="sdOpenBookBtn" aria-label="${t("openDiary")}">
        <div class="sd-book-pages-edge"></div>
        <div class="sd-book-cover">
          <div class="sd-book-spine"></div>
          <div class="sd-cover-frame">
            <div class="sd-cover-emblem" aria-hidden="true">🔒</div>
            <div>
              <h3 class="sd-cover-title">${t("coverTitle")}</h3>
              <p class="sd-cover-subtitle">${t("coverSubtitle")}</p>
              <p class="sd-cover-desc">${t("coverDesc")}</p>
              <p class="sd-cover-subtitle" style="margin-top:0.65rem;font-size:0.78rem;">${t("coverSubtitleAlt")}</p>
            </div>
            <span class="sd-cover-cta">✦ ${t("openDiary")}</span>
          </div>
        </div>
      </button>
    `;
    document.getElementById("sdOpenBookBtn").addEventListener("click", handleBookClick);
  }

  async function handleBookClick() {
    const authMeta = await dbGet("meta", "auth");
    if (!authMeta) {
      openSetupDialog();
    } else {
      openUnlockDialog();
    }
  }

  function ensureBackdrop() {
    if (!backdropEl) {
      backdropEl = document.createElement("div");
      backdropEl.className = "sd-backdrop";
      document.body.appendChild(backdropEl);
      ["click", "keydown", "mousemove", "touchstart"].forEach((ev) => {
        document.addEventListener(ev, resetIdleTimer, { passive: true });
      });
    }
    return backdropEl;
  }

  function openSetupDialog() {
    const bd = ensureBackdrop();
    bd.innerHTML = `
      <div class="sd-dialog" role="dialog" aria-modal="true">
        <button type="button" class="sd-close-x" id="sdCloseBtn">&times;</button>
        <h3>${t("setupTitle")}</h3>
        <p class="sd-lead">${t("setupDesc")}</p>
        <div id="sdSetupErr"></div>
        <div class="sd-field">
          <label>${t("newPass")}</label>
          <div class="sd-input-wrap">
            <input type="password" class="sd-input" id="sdNewPass" autocomplete="new-password" />
            <button type="button" class="sd-eye-btn" data-toggle="sdNewPass">${t("show")}</button>
          </div>
          <div class="sd-strength-bar"><div class="sd-strength-fill" id="sdStrFill"></div></div>
          <div class="sd-strength-text" id="sdStrText"></div>
        </div>
        <div class="sd-field">
          <label>${t("confirmPass")}</label>
          <div class="sd-input-wrap">
            <input type="password" class="sd-input" id="sdConfPass" autocomplete="new-password" />
            <button type="button" class="sd-eye-btn" data-toggle="sdConfPass">${t("show")}</button>
          </div>
        </div>
        <button type="button" class="sd-btn sd-btn-primary" style="width:100%" id="sdSetupSubmit">${t("createDiaryBtn")}</button>
      </div>
    `;
    bd.classList.add("is-open");
    bindToggleButtons(bd);
    document.getElementById("sdCloseBtn").onclick = closeModal;

    const pwIn = document.getElementById("sdNewPass");
    pwIn.addEventListener("input", () => {
      const s = passwordStrength(pwIn.value);
      const fill = document.getElementById("sdStrFill");
      fill.style.width = pwIn.value ? s.pct + "%" : "0%";
      fill.style.backgroundColor = s.color;
      document.getElementById("sdStrText").textContent = pwIn.value ? s.label : "";
    });

    document.getElementById("sdSetupSubmit").onclick = async () => {
      const p1 = pwIn.value;
      const p2 = document.getElementById("sdConfPass").value;
      const errEl = document.getElementById("sdSetupErr");
      if (p1.length < 8) {
        errEl.innerHTML = `<div class="sd-alert sd-alert-error">${t("passTooShort")}</div>`;
        return;
      }
      if (p1 !== p2) {
        errEl.innerHTML = `<div class="sd-alert sd-alert-error">${t("passMismatch")}</div>`;
        return;
      }
      const dek = await generateDEK();
      const recoveryKey = generateRecoveryKey();
      const pwWrap = await wrapDEK(dek, p1);
      const rkWrap = await wrapDEK(dek, recoveryKey);
      await dbPut("meta", { key: "auth", pwWrap, rkWrap, createdAt: new Date().toISOString() });
      state.pendingDEK = dek;
      state.pendingRecoveryKey = recoveryKey;
      openRecoveryKeyConfirmDialog();
    };
  }

  function openRecoveryKeyConfirmDialog() {
    const bd = ensureBackdrop();
    const rk = state.pendingRecoveryKey;
    bd.innerHTML = `
      <div class="sd-dialog" role="dialog" aria-modal="true">
        <h3>${t("recoverySaveTitle")}</h3>
        <p class="sd-lead">${t("recoverySaveDesc")}</p>
        <div class="sd-recovery-box">${rk}</div>
        <div class="sd-btn-row" style="margin-bottom:1rem;justify-content:center;">
          <button type="button" class="sd-btn sd-btn-secondary" id="sdCopyRK">${t("copyKey")}</button>
          <button type="button" class="sd-btn sd-btn-secondary" id="sdDownloadRK">${t("downloadKey")}</button>
        </div>
        <label style="display:flex;gap:0.5rem;align-items:flex-start;font-size:0.86rem;margin-bottom:1rem;cursor:pointer;">
          <input type="checkbox" id="sdConfirmSavedChk" style="margin-top:0.2rem;" />
          <span>${t("confirmSaved")}</span>
        </label>
        <button type="button" class="sd-btn sd-btn-primary" style="width:100%;" id="sdFinishSetupBtn" disabled>${t("finishSetup")}</button>
      </div>
    `;
    document.getElementById("sdCopyRK").onclick = async () => {
      await navigator.clipboard.writeText(rk);
      showToast("✓ " + t("copyKey"));
    };
    document.getElementById("sdDownloadRK").onclick = () => {
      const blob = new Blob(
        [`İçsel Pusula - Gizli Günlük Kurtarma Anahtarı\n\n${rk}\n\nBu dosyayı güvenli bir yerde saklayın.`],
        { type: "text/plain;charset=utf-8" }
      );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "icsel-pusula-kurtarma-anahtari.txt";
      a.click();
    };
    const chk = document.getElementById("sdConfirmSavedChk");
    const fin = document.getElementById("sdFinishSetupBtn");
    chk.onchange = () => (fin.disabled = !chk.checked);
    fin.onclick = async () => {
      state.dek = state.pendingDEK;
      state.pendingDEK = null;
      state.pendingRecoveryKey = null;
      await loadEntries();
      openDiaryWorkspace();
    };
  }

  function openUnlockDialog() {
    const bd = ensureBackdrop();
    bd.innerHTML = `
      <div class="sd-dialog" role="dialog" aria-modal="true">
        <button type="button" class="sd-close-x" id="sdCloseBtn">&times;</button>
        <h3>${t("unlockTitle")}</h3>
        <p class="sd-lead">${t("unlockDesc")}</p>
        <div id="sdUnlockErr"></div>
        <div class="sd-field">
          <label>${t("enterPass")}</label>
          <div class="sd-input-wrap">
            <input type="password" class="sd-input" id="sdLoginPass" autocomplete="current-password" />
            <button type="button" class="sd-eye-btn" data-toggle="sdLoginPass">${t("show")}</button>
          </div>
        </div>
        <button type="button" class="sd-btn sd-btn-primary" style="width:100%;margin-bottom:0.5rem;" id="sdUnlockSubmit">${t("unlockBtn")}</button>
        <div style="text-align:center;">
          <button type="button" class="sd-btn-link" id="sdForgotLink">${t("forgotBtn")}</button>
        </div>
      </div>
    `;
    bd.classList.add("is-open");
    bindToggleButtons(bd);
    document.getElementById("sdCloseBtn").onclick = closeModal;
    document.getElementById("sdForgotLink").onclick = openRecoverDialog;

    const tryUnlock = async () => {
      const pw = document.getElementById("sdLoginPass").value;
      const auth = await dbGet("meta", "auth");
      try {
        state.dek = await unwrapDEK(auth.pwWrap, pw);
        await loadEntries();
        resetIdleTimer();
        openDiaryWorkspace();
      } catch {
        document.getElementById("sdUnlockErr").innerHTML =
          `<div class="sd-alert sd-alert-error">${t("wrongPass")}</div>`;
      }
    };
    document.getElementById("sdUnlockSubmit").onclick = tryUnlock;
    document.getElementById("sdLoginPass").addEventListener("keydown", (e) => {
      if (e.key === "Enter") tryUnlock();
    });
  }

  function openRecoverDialog() {
    const bd = ensureBackdrop();
    bd.innerHTML = `
      <div class="sd-dialog" role="dialog" aria-modal="true">
        <button type="button" class="sd-close-x" id="sdCloseBtn">&times;</button>
        <h3>${t("recoverTitle")}</h3>
        <p class="sd-lead">${t("recoverDesc")}</p>
        <div id="sdRecErr"></div>
        <div class="sd-field">
          <label>${t("recoverKeyLabel")}</label>
          <input type="text" class="sd-input" id="sdRecKeyIn" placeholder="XXXX-XXXX-XXXX-XXXX-..." />
        </div>
        <p style="font-size:0.78rem;color:var(--sd-muted);margin:0 0 1rem;">${t("recoverWarn")}</p>
        <button type="button" class="sd-btn sd-btn-primary" style="width:100%;" id="sdRecVerifyBtn">${t("recoverBtn")}</button>
      </div>
    `;
    document.getElementById("sdCloseBtn").onclick = closeModal;
    document.getElementById("sdRecVerifyBtn").onclick = async () => {
      const rk = document.getElementById("sdRecKeyIn").value.trim().toUpperCase();
      const auth = await dbGet("meta", "auth");
      try {
        const dek = await unwrapDEK(auth.rkWrap, rk);
        openResetPasswordAfterRecover(dek, auth);
      } catch {
        document.getElementById("sdRecErr").innerHTML =
          `<div class="sd-alert sd-alert-error">${t("recoverWrong")}</div>`;
      }
    };
  }

  function openResetPasswordAfterRecover(dek, auth) {
    const bd = ensureBackdrop();
    bd.innerHTML = `
      <div class="sd-dialog" role="dialog" aria-modal="true">
        <h3>${t("changePassTitle")}</h3>
        <div id="sdResetErr"></div>
        <div class="sd-field">
          <label>${t("newPass")}</label>
          <input type="password" class="sd-input" id="sdResP1" />
        </div>
        <div class="sd-field">
          <label>${t("confirmPass")}</label>
          <input type="password" class="sd-input" id="sdResP2" />
        </div>
        <button type="button" class="sd-btn sd-btn-primary" style="width:100%;" id="sdResSave">${t("setNewPassBtn")}</button>
      </div>
    `;
    document.getElementById("sdResSave").onclick = async () => {
      const p1 = document.getElementById("sdResP1").value;
      const p2 = document.getElementById("sdResP2").value;
      if (p1.length < 8) {
        document.getElementById("sdResetErr").innerHTML = `<div class="sd-alert sd-alert-error">${t("passTooShort")}</div>`;
        return;
      }
      if (p1 !== p2) {
        document.getElementById("sdResetErr").innerHTML = `<div class="sd-alert sd-alert-error">${t("passMismatch")}</div>`;
        return;
      }
      const newPwWrap = await wrapDEK(dek, p1);
      await dbPut("meta", { ...auth, pwWrap: newPwWrap });
      showToast("✓ " + t("changePassBtn"));
      openUnlockDialog();
    };
  }

  async function loadEntries() {
    const rows = await dbGetAll("entries");
    const list = [];
    for (const row of rows) {
      try {
        const plain = await decryptObj(state.dek, row.payload);
        list.push({ id: row.id, ...plain });
      } catch {}
    }
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    state.entries = list;
  }

  function openDiaryWorkspace() {
    const bd = ensureBackdrop();
    bd.classList.add("is-open");
    bd.innerHTML = `
      <div class="sd-dialog sd-diary-open" role="dialog" aria-modal="true">
        <div class="sd-open-shell">
          <div class="sd-open-topbar">
            <div class="sd-tabs">
              <button type="button" class="sd-tab-btn ${state.activeTab === "write" ? "is-active" : ""}" data-tab="write">${t("tabWrite")}</button>
              <button type="button" class="sd-tab-btn ${state.activeTab === "archive" ? "is-active" : ""}" data-tab="archive">${t("tabArchive")}</button>
              <button type="button" class="sd-tab-btn ${state.activeTab === "settings" ? "is-active" : ""}" data-tab="settings">${t("tabSettings")}</button>
            </div>
            <button type="button" class="sd-btn sd-btn-secondary" id="sdLockNowBtn">🔒 ${t("lockBtn")}</button>
          </div>
          <div class="sd-paper-body" id="sdPaperBody"></div>
        </div>
      </div>
    `;
    bd.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.activeTab = btn.dataset.tab;
        openDiaryWorkspace();
      };
    });
    document.getElementById("sdLockNowBtn").onclick = lockDiary;
    renderActiveTab();
  }

  function renderActiveTab() {
    const body = document.getElementById("sdPaperBody");
    if (!body) return;
    if (state.activeTab === "write") renderWriteTab(body);
    else if (state.activeTab === "archive") renderArchiveTab(body);
    else renderSettingsTab(body);
  }

  async function renderWriteTab(container) {
    const nowStr = new Date().toLocaleString(getLang() === "en" ? "en-US" : "tr-TR", {
      dateStyle: "long",
      timeStyle: "short"
    });
    const editing = state.editingId
      ? state.entries.find((e) => e.id === state.editingId)
      : null;

    let draft = null;
    if (!editing) {
      const rawDraft = await dbGet("meta", "draft");
      if (rawDraft && rawDraft.payload) {
        try {
          draft = await decryptObj(state.dek, rawDraft.payload);
        } catch {}
      }
    }

    const initTitle = editing ? editing.title : draft ? draft.title : "";
    const initBody = editing ? editing.body : draft ? draft.body : "";
    state.selectedMoods = editing ? [...(editing.moods || [])] : draft ? [...(draft.moods || [])] : [];

    container.innerHTML = `
      <div class="sd-paper-header">
        <div>
          <h2>${t("dearDiary")}</h2>
          <span>${t("takeTime")}</span>
        </div>
        <span>${nowStr}</span>
      </div>

      <div class="sd-field">
        <input type="text" class="sd-input" id="sdEntryTitle" placeholder="${t("titlePlaceholder")}" value="${escapeHtml(initTitle)}" />
      </div>

      <div class="sd-mood-grid" id="sdMoodGrid">
        ${t("moods")
          .map(
            (m) =>
              `<button type="button" class="sd-mood-chip ${state.selectedMoods.includes(m) ? "is-selected" : ""}" data-mood="${m}">${m}</button>`
          )
          .join("")}
      </div>

      <div style="margin-bottom:0.75rem;">
        <button type="button" class="sd-btn sd-btn-secondary" style="font-size:0.8rem;padding:0.35rem 0.7rem;" id="sdTogglePrompts">
          ✦ ${t("promptsToggle")}
        </button>
        <div class="sd-prompts-list" id="sdPromptsList" style="display:${state.promptsOpen ? "flex" : "none"};">
          ${t("prompts")
            .map((p) => `<button type="button" class="sd-prompt-chip" data-prompt="${escapeHtml(p)}">${p}</button>`)
            .join("")}
        </div>
      </div>

      <textarea class="sd-lined-textarea" id="sdEntryBody" placeholder="${t("bodyPlaceholder")}">${escapeHtml(initBody)}</textarea>

      <div class="sd-btn-row" style="margin-top:1rem;justify-content:space-between;">
        <div class="sd-btn-row">
          <button type="button" class="sd-btn sd-btn-primary" id="sdSaveEntryBtn">${t("saveBtn")}</button>
          <button type="button" class="sd-btn sd-btn-secondary" id="sdNewPageBtn">${t("newPageBtn")}</button>
          <button type="button" class="sd-btn sd-btn-secondary" id="sdSaveDraftBtn">${t("saveDraftBtn")}</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-mood]").forEach((btn) => {
      btn.onclick = () => {
        const m = btn.dataset.mood;
        if (state.selectedMoods.includes(m)) {
          state.selectedMoods = state.selectedMoods.filter((x) => x !== m);
          btn.classList.remove("is-selected");
        } else {
          state.selectedMoods.push(m);
          btn.classList.add("is-selected");
        }
      };
    });

    document.getElementById("sdTogglePrompts").onclick = () => {
      state.promptsOpen = !state.promptsOpen;
      document.getElementById("sdPromptsList").style.display = state.promptsOpen ? "flex" : "none";
    };

    const bodyEl = document.getElementById("sdEntryBody");
    container.querySelectorAll("[data-prompt]").forEach((btn) => {
      btn.onclick = () => {
        const sep = bodyEl.value ? "\n\n" : "";
        bodyEl.value += sep + btn.dataset.prompt + "\n";
        bodyEl.focus();
      };
    });

    const saveDraft = async (silent) => {
      if (state.editingId) return;
      const payload = await encryptObj(state.dek, {
        title: document.getElementById("sdEntryTitle").value,
        body: bodyEl.value,
        moods: state.selectedMoods
      });
      await dbPut("meta", { key: "draft", payload });
      if (!silent) showToast(t("draftSaved"));
    };

    document.getElementById("sdSaveDraftBtn").onclick = () => saveDraft(false);
    document.getElementById("sdNewPageBtn").onclick = async () => {
      state.editingId = null;
      await dbDelete("meta", "draft");
      renderWriteTab(container);
    };

    let draftTimer;
    bodyEl.addEventListener("input", () => {
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => saveDraft(true), 1000);
    });

    document.getElementById("sdSaveEntryBtn").onclick = async () => {
      const title = document.getElementById("sdEntryTitle").value.trim();
      const body = bodyEl.value.trim();
      if (!body) return;
      const id = state.editingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
      const entryObj = {
        title: title || t("dearDiary"),
        body,
        moods: state.selectedMoods,
        createdAt: editing ? editing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const payload = await encryptObj(state.dek, entryObj);
      await dbPut("entries", { id, payload });
      await dbDelete("meta", "draft");
      state.editingId = null;
      await loadEntries();
      showToast(t("savedToast"));
      renderWriteTab(container);
    };
  }

  function renderArchiveTab(container) {
    const q = state.searchQuery.toLowerCase();
    const filtered = state.entries.filter(
      (e) =>
        !q ||
        (e.title || "").toLowerCase().includes(q) ||
        (e.body || "").toLowerCase().includes(q) ||
        (e.moods || []).some((m) => m.toLowerCase().includes(q))
    );

    container.innerHTML = `
      <div class="sd-paper-header">
        <h2>${t("tabArchive")}</h2>
        <span>${filtered.length}</span>
      </div>
      <div class="sd-field">
        <input type="search" class="sd-input" id="sdSearchIn" placeholder="${t("searchPlaceholder")}" value="${escapeHtml(state.searchQuery)}" />
      </div>
      <div id="sdArchiveList">
        ${
          filtered.length === 0
            ? `<p style="color:var(--sd-muted);text-align:center;padding:2rem 0;">${t("noEntries")}</p>`
            : filtered
                .map((e) => {
                  const dateStr = new Date(e.createdAt).toLocaleString(
                    getLang() === "en" ? "en-US" : "tr-TR",
                    { dateStyle: "medium", timeStyle: "short" }
                  );
                  const preview = e.body.length > 140 ? e.body.slice(0, 140) + "..." : e.body;
                  return `
                    <article class="sd-entry-card" data-open-id="${e.id}">
                      <div class="sd-entry-meta">
                        <span>${dateStr}</span>
                        <span>${(e.moods || []).join(" · ")}</span>
                      </div>
                      <h4 class="sd-entry-title">${escapeHtml(e.title)}</h4>
                      <p class="sd-entry-preview">${escapeHtml(preview)}</p>
                    </article>
                  `;
                })
                .join("")
        }
      </div>
    `;

    document.getElementById("sdSearchIn").addEventListener("input", (ev) => {
      state.searchQuery = ev.target.value;
      renderArchiveTab(container);
    });

    container.querySelectorAll("[data-open-id]").forEach((card) => {
      card.onclick = () => renderSingleEntry(container, card.dataset.openId);
    });
  }

  function renderSingleEntry(container, id) {
    const idx = state.entries.findIndex((e) => e.id === id);
    if (idx === -1) return;
    const e = state.entries[idx];
    const dateStr = new Date(e.createdAt).toLocaleString(
      getLang() === "en" ? "en-US" : "tr-TR",
      { dateStyle: "full", timeStyle: "short" }
    );

    container.innerHTML = `
      <div class="sd-paper-header">
        <div>
          <h2>${escapeHtml(e.title)}</h2>
          <span>${dateStr} ${(e.moods || []).length ? " · " + e.moods.join(", ") : ""}</span>
        </div>
        <button type="button" class="sd-btn sd-btn-secondary" id="sdBackArchive">${t("tabArchive")}</button>
      </div>
      <div style="white-space:pre-wrap;font-family:Georgia,serif;line-height:1.85;font-size:1.02rem;padding:0.5rem 0 1.5rem;">
        ${escapeHtml(e.body)}
      </div>
      <div class="sd-btn-row" style="justify-content:space-between;border-top:1px solid rgba(142,107,62,0.25);padding-top:1rem;">
        <div class="sd-btn-row">
          <button type="button" class="sd-btn sd-btn-secondary" id="sdEditEntry">${t("editBtn")}</button>
          <button type="button" class="sd-btn sd-btn-danger" id="sdDelEntry">${t("deleteBtn")}</button>
        </div>
        <div class="sd-btn-row">
          <button type="button" class="sd-btn sd-btn-secondary" id="sdPrevEntry" ${idx === state.entries.length - 1 ? "disabled" : ""}>${t("prevBtn")}</button>
          <button type="button" class="sd-btn sd-btn-secondary" id="sdNextEntry" ${idx === 0 ? "disabled" : ""}>${t("nextBtn")}</button>
        </div>
      </div>
    `;

    document.getElementById("sdBackArchive").onclick = () => renderArchiveTab(container);
    document.getElementById("sdEditEntry").onclick = () => {
      state.editingId = id;
      state.activeTab = "write";
      openDiaryWorkspace();
    };
    document.getElementById("sdDelEntry").onclick = async () => {
      if (!confirm(t("deleteConfirm"))) return;
      await dbDelete("entries", id);
      await loadEntries();
      renderArchiveTab(container);
    };
    document.getElementById("sdPrevEntry").onclick = () => {
      if (idx < state.entries.length - 1) renderSingleEntry(container, state.entries[idx + 1].id);
    };
    document.getElementById("sdNextEntry").onclick = () => {
      if (idx > 0) renderSingleEntry(container, state.entries[idx - 1].id);
    };
  }

  function renderSettingsTab(container) {
    container.innerHTML = `
      <div class="sd-paper-header">
        <h2>${t("tabSettings")}</h2>
      </div>
      <div class="sd-field">
        <label>${t("autoLockLabel")}</label>
        <select class="sd-select" id="sdAutoLockSel" style="max-width:240px;">
          <option value="5" ${state.autoLockMinutes === 5 ? "selected" : ""}>${t("min5")}</option>
          <option value="10" ${state.autoLockMinutes === 10 ? "selected" : ""}>${t("min10")}</option>
          <option value="30" ${state.autoLockMinutes === 30 ? "selected" : ""}>${t("min30")}</option>
          <option value="0" ${state.autoLockMinutes === 0 ? "selected" : ""}>${t("never")}</option>
        </select>
      </div>
      <hr style="border:none;border-top:1px solid rgba(142,107,62,0.25);margin:1.25rem 0;" />
      <p style="font-size:0.86rem;color:var(--sd-muted);margin-bottom:0.8rem;">${t("backupNote")}</p>
      <div class="sd-btn-row" style="margin-bottom:1.25rem;">
        <button type="button" class="sd-btn sd-btn-primary" id="sdBackupBtn">${t("backupBtn")}</button>
        <label class="sd-btn sd-btn-secondary" style="margin:0;">
          ${t("restoreBtn")}
          <input type="file" id="sdRestoreFile" accept=".json" style="display:none;" />
        </label>
        <button type="button" class="sd-btn sd-btn-secondary" id="sdExportBtn">${t("exportBtn")}</button>
      </div>
      <hr style="border:none;border-top:1px solid rgba(142,107,62,0.25);margin:1.25rem 0;" />
      <button type="button" class="sd-btn sd-btn-danger" id="sdWipeAllBtn">${t("wipeBtn")}</button>
    `;

    document.getElementById("sdAutoLockSel").onchange = (ev) => {
      state.autoLockMinutes = Number(ev.target.value);
      localStorage.setItem("sd_autolock_min", String(state.autoLockMinutes));
      resetIdleTimer();
    };

    document.getElementById("sdBackupBtn").onclick = async () => {
      const auth = await dbGet("meta", "auth");
      const entries = await dbGetAll("entries");
      const blob = new Blob([JSON.stringify({ app: "icsel-pusula", version: 1, auth, entries })], {
        type: "application/json"
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `icsel-pusula-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
    };

    document.getElementById("sdExportBtn").onclick = () => {
      const text = state.entries
        .map((e) => `${e.createdAt}\n${e.title}\n${(e.moods || []).join(", ")}\n\n${e.body}\n\n---\n`)
        .join("\n");
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `icsel-pusula-gunlukler-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
    };

    document.getElementById("sdRestoreFile").onchange = async (ev) => {
      const file = ev.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data.auth || !Array.isArray(data.entries)) throw new Error();
        await dbPut("meta", data.auth);
        for (const item of data.entries) await dbPut("entries", item);
        await loadEntries();
        showToast("✓ " + t("restoreBtn"));
        renderSettingsTab(container);
      } catch {
        showToast("Geçersiz yedek dosyası.");
      }
    };

    document.getElementById("sdWipeAllBtn").onclick = async () => {
      if (!confirm(t("deleteConfirm"))) return;
      if (!confirm("Bu işlem geri alınamaz. Devam edilsin mi?")) return;
      await dbClear("entries");
      await dbDelete("meta", "draft");
      state.entries = [];
      showToast("Tüm günlükler silindi.");
    };
  }

  function bindToggleButtons(root) {
    root.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.onclick = () => {
        const input = document.getElementById(btn.dataset.toggle);
        const isPw = input.type === "password";
        input.type = isPw ? "text" : "password";
        btn.textContent = isPw ? t("hide") : t("show");
      };
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  document.addEventListener("DOMContentLoaded", renderCover);
})();
