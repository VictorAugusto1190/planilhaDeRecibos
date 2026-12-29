"use strict";

(() => {
  const STORAGE_KEY = "planilhaDeRecibos_v1";
  const CLOUD_CACHE_KEY = "planilhaDeRecibos_cloud_v1";
  const SYNCED_FLAG_KEY = "planilhaDeRecibos_cloud_synced";
  const PENDING_SYNC_KEY = "planilhaDeRecibos_pending_cloud";
  const SCHEDULE_HEIGHT_KEY = "planilhaDeRecibos_schedule_height";
  const DEFAULT_PAYER = "ANDRIEA CLEMENTE DA SILA SEVERINI";
  const COMPANY_PASSWORD_HASH = "b982cd9a7bb9e8b2789284f180d809b1b8b037e305350e459b6e1926f6a68731"; // senha: adm2026
  const MOMENTUM_CNPJ = "47.686.555/0001-00";
  const SLIM_CNPJ = "54.363.213/0001-07";
  const MOMENTUM_CLUBS = [
    { id: "nv1", enterprise: "Ninho Verde I Eco Residence", clubName: "Clube de Campo Ninho Verde I", city: "Porangaba", cnpj: SLIM_CNPJ },
    { id: "nv2-campo", enterprise: "Ninho Verde II Eco Residence", clubName: "Clube de Campo Ninho Verde II", city: "Pardinho", cnpj: "32.129.295/0001-97", defaultPayer: "ANDRIEA CLEMENTE DA SILA SEVERINI" },
    { id: "nv2-sabias", enterprise: "Ninho Verde II Eco Residence", clubName: "Clube Sabiás", city: "Pardinho", cnpj: SLIM_CNPJ },
    { id: "rsc1-solemar", enterprise: "Riviera de Santa Cristina I", clubName: "Clube Solemar", city: "Itaí", cnpj: SLIM_CNPJ },
    { id: "rsc1-iate", enterprise: "Riviera de Santa Cristina I", clubName: "Iate Clube I", city: "Itaí", cnpj: SLIM_CNPJ },
    { id: "rsc2-iate", enterprise: "Riviera de Santa Cristina II", clubName: "Iate Clube II", city: "Itaí", cnpj: SLIM_CNPJ },
    { id: "rsc3-iate", enterprise: "Riviera de Santa Cristina III", clubName: "Iate Clube III", city: "Itaí", cnpj: SLIM_CNPJ },
    { id: "rsc4-iate", enterprise: "Riviera de Santa Cristina IV", clubName: "Iate Clube IV", city: "Arandu", cnpj: SLIM_CNPJ },
    { id: "rsc13-marina", enterprise: "Riviera de Santa Cristina XIII", clubName: "Clube Marina", city: "Paranapanema", cnpj: SLIM_CNPJ },
    { id: "rsc13-iate", enterprise: "Riviera de Santa Cristina XIII", clubName: "Iate Clube XIII", city: "Paranapanema", cnpj: SLIM_CNPJ },
    { id: "sb1", enterprise: "Santa Bárbara Resort Residence", clubName: "Clube de Campo Santa Bárbara I", city: "Águas de Santa Bárbara", cnpj: "55.065.030/0001-78", defaultPayer: "AAB COMERCIO DE ALIMENTOS LTDA" },
    { id: "sb2", enterprise: "Santa Bárbara Resort Residence", clubName: "Clube de Campo Santa Bárbara II", city: "Águas de Santa Bárbara", cnpj: SLIM_CNPJ },
    { id: "tsc5-jurumirim", enterprise: "Terras de Sta. Cristina V", clubName: "Clube Jurumirim", city: "Itaí", cnpj: SLIM_CNPJ },
  ];
  const LEGACY_LUCAS_SEED_SHIFT = "seed-24|2026-11-30";
  const LUCAS_SEED_SHIFT = "seed-19|2026-11-30";
  const app = document.querySelector("#app");
  const toastNode = document.querySelector("#toast");
  const authStatusNode = document.querySelector("#auth-status");
  const tabsNav = document.querySelector(".tabs");

  const SEED_ROWS = [
    ["Augusto", "Manutenção", "D", [4, 11, 18]],
    ["Bruno", "Atendente", "N", [14, 28]],
    ["Carolina", "Garçom", "N", [1, 7, 13, 14, 19, 20, 21, 28]],
    ["Daniel", "Garçom", "D", [1, 7, 8, 9, 14, 15, 20, 21, 28]],
    ["Davi", "Garçom", "N", [1, 7, 8, 14, 15]],
    ["Edcarlos", "Gerente", "N", [1, 7, 14, 20, 21]],
    ["Gabriel", "Garçom", "D", [1, 7, 8, 9, 14, 15, 20, 21, 28, 29]],
    ["Giovanna", "Recepção", "N", [1, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 20, 21, 22, 28, 29]],
    ["Glenda", "Auxiliar de cozinha", "D", [1, 5, 6, 7, 8, 12, 13, 14, 15, 20, 21, 22, 27, 28]],
    ["Glenda", "Pizzaiolo", "N", [1, 7, 8, 13, 14, 19, 20, 21]],
    ["Gudryel", "Pizzaiolo", "N", [1, 7, 8, 13, 14, 19, 20, 21, 28]],
    ["Guilherme", "Pizzaiolo", "N", [1, 6, 7, 13, 14, 19, 20, 21, 28]],
    ["Jean", "Garçom", "N", [1, 6, 7, 8, 13, 14, 15, 20, 21, 28]],
    ["Jeniffer", "Auxiliar de cozinha", "D", [1, 2, 6, 7, 8, 13, 14, 15, 20, 21, 22]],
    ["Ketelen", "Garçom", "D", [1, 2, 7, 8, 9, 14, 15, 16, 20, 21, 22, 28]],
    ["Larissa", "Recepção", "D", [15, 20, 21]],
    ["Larissa", "Recepção", "N", [7, 14, 20, 21]],
    ["Leonardo", "Entregador", "N", [7, 8, 13, 14, 15, 19, 20, 21, 22, 27]],
    ["Liliane", "Garçom", "D", [6, 7, 8, 13, 14, 15, 19, 20, 21, 22, 27]],
    ["Liliane", "Garçom", "N", [14, 19, 20, 21, 22]],
    ["Lorena", "Recepção", "D", [1, 7, 8, 14, 15, 19, 20, 21, 28]],
    ["Lorena", "Atendente", "N", [2, 3, 19, 21]],
    ["Lucas", "Recepção", "D", [5, 6, 19, 20, 21, 22]],
    ["Lucas", "Recepção", "N", [1, 4, 5, 8, 9, 14, 15, 16, 19, 20, 21, 22, 29]],
    ["Lucia", "Garçom", "D", [1, 6, 7, 13, 14, 19, 20, 21, 28]],
    ["Lucia", "Atendente", "N", [1, 7, 8, 14, 15, 16, 20, 21, 22]],
    ["Lucia", "Garçom", "N", [1, 2, 3]],
    ["Luka", "Pizzaiolo", "N", [1, 2]],
    ["Malika", "Auxiliar de cozinha", "D", [1, 6, 7, 8, 9, 14, 15, 16, 20, 21, 22, 29]],
    ["Marcelo", "Garçom", "N", [1, 6, 7, 8, 14, 20, 21, 22]],
    ["Maria Luiza", "Garçom", "D", [1, 6, 7, 8, 13, 14, 15, 19, 20, 21, 22]],
    ["Maria Luiza", "Garçom", "N", [1, 2, 6, 7, 8, 9, 13, 14, 15, 16, 20, 21, 22, 28, 29]],
    ["Nilza", "Auxiliar de cozinha", "D", [1, 2, 7, 8, 9, 14, 15, 21, 22]],
    ["Pedro", "Garçom", "D", [7, 8, 14, 15, 20, 21, 22]],
    ["Pedro", "Garçom", "N", [1, 2, 7, 8, 9, 14, 15, 16, 20, 21, 22]],
    ["Rafael", "Pizzaiolo", "N", [1, 2, 4, 5, 7, 8, 9, 13, 14, 15, 16, 20, 21]],
    ["Rafaela", "Recepção", "D", [11, 12, 13, 14, 19, 20, 21, 22, 29]],
    ["Rafaela", "Garçom", "N", [1, 4, 5, 6, 7, 11, 12, 13, 14, 19, 20, 21, 22, 29]],
    ["Samuel", "Garçom", "D", [21, 22, 28]],
    ["Thalia Candido", "Garçom", "D", [20, 21, 22, 28, 29]],
    ["Victor", "Pizzaiolo", "N", [20, 21, 22, 28, 29]],
    ["Vilva", "Cozinheira", "N", [1, 2, 7, 8, 9, 14, 15, 16, 20, 21, 22, 28, 29]],
    ["Vivi", "Garçom", "D", [1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22]],
  ];

  let page = "escala";
  let selectedMonth = localMonthString();
  let summaryWeek = "all";
  let receiptStartDate = "";
  let receiptEndDate = "";
  let receiptHistoryFilter = "period";
  let selectedReceiptId = "";
  let editingReceiptId = "";
  let selectedPrintIds = new Set();
  let scheduleQuery = "";
  let scheduleMode = "quick";
  let scheduleExpanded = false;
  let scheduleResizeObserver = null;
  let teamQuery = "";
  let toastTimer;
  let cellPopoverState = null;
  let cloudSaveTimer = null;
  let cloudRetryTimer = null;
  let cloudRetryCount = 0;
  let cloudUpdatedAt = "";
  let cloudSaveInFlight = false;
  let cloudSaveQueued = null;
  let cloudConflict = false;
  let localSyncDismissed = false;
  let authState = {
    checking: true,
    username: null,
    role: "user",
    syncStatus: "idle",
    error: "",
    submitting: false,
  };
  let admUsers = [];
  let admLoading = false;
  let admEditingUsername = "";
  let admFormDraft = {
    presetId: "",
    enterprise: "",
    clubName: "",
    city: "Pardinho",
    cessionario: "",
    cnpj: "",
  };

  let receiptDraft = {
    personId: "",
    month: "",
    periodKey: "",
    checkedIds: null,
    reason: "",
    customReason: false,
    date: "",
    city: "",
  };

  let store = loadStore();

  function buildV1SeedShifts() {
    const shifts = {};
    SEED_ROWS.forEach(([, , type, days], index) => {
      const id = `seed-${String(index + 1).padStart(2, "0")}`;
      days.forEach((day) => {
        shifts[`${id}|2026-11-${String(day).padStart(2, "0")}`] = type;
      });
    });
    return shifts;
  }

  function isUntouchedV1Seed(parsed) {
    if (parsed?.version !== 1) return false;
    if (!Array.isArray(parsed.people) || parsed.people.length !== SEED_ROWS.length) return false;
    if (Array.isArray(parsed.receipts) && parsed.receipts.length > 0) return false;
    const allZero = parsed.people.every((p, idx) => (
      p.id === `seed-${String(idx + 1).padStart(2, "0")}`
      && Number(p.rateDay || 0) === 0
      && Number(p.rateNight || 0) === 0
    ));
    if (!allZero) return false;
    const expectedShifts = buildV1SeedShifts();
    const actualKeys = Object.keys(parsed.shifts || {});
    const expectedKeys = Object.keys(expectedShifts);
    const hasLegacyLucasShift = parsed.shifts?.[LEGACY_LUCAS_SEED_SHIFT] === "N";
    if (actualKeys.length !== expectedKeys.length + (hasLegacyLucasShift ? 1 : 0)) return false;
    return expectedKeys.every((key) => parsed.shifts[key] === expectedShifts[key])
      && actualKeys.every((key) => expectedShifts[key] !== undefined
        || (key === LEGACY_LUCAS_SEED_SHIFT && hasLegacyLucasShift));
  }

  function sortPeople(people = []) {
    return [...people].sort((a, b) => {
      const byName = String(a?.name || "").localeCompare(String(b?.name || ""), "pt-BR", { sensitivity: "base" });
      if (byName !== 0) return byName;
      return String(a?.role || "").localeCompare(String(b?.role || ""), "pt-BR", { sensitivity: "base" });
    });
  }

  function emptyStore() {
    const mergedMap = new Map();
    SEED_ROWS.forEach(([rawName, rawRole, type, days]) => {
      const name = rawName.trim();
      const key = name.toLowerCase();
      if (!mergedMap.has(key)) {
        mergedMap.set(key, {
          name,
          roles: new Set(),
          types: new Set(),
          dayShifts: new Map(),
        });
      }
      const entry = mergedMap.get(key);
      if (rawRole) entry.roles.add(rawRole.trim());
      entry.types.add(type);
      days.forEach((day) => {
        const existing = entry.dayShifts.get(day);
        if (!existing) entry.dayShifts.set(day, type);
        else if (existing !== type) entry.dayShifts.set(day, "DN");
      });
    });

    const people = [];
    const shifts = {};
    let index = 0;
    mergedMap.forEach((entry) => {
      index += 1;
      const id = `seed-${String(index).padStart(2, "0")}`;
      const defaultShiftType = entry.types.size > 1 ? "DN" : ([...entry.types][0] || "");
      people.push({
        id,
        name: entry.name,
        role: [...entry.roles].join(" / "),
        defaultShiftType,
        document: "",
        rateDay: 0,
        rateNight: 0,
        rateHour: 0,
      });
      entry.dayShifts.forEach((type, day) => {
        shifts[`${id}|2026-11-${String(day).padStart(2, "0")}`] = type;
      });
    });

    return {
      version: 5,
      people: sortPeople(people),
      shifts,
      hours: {},
      receipts: [],
      nextReceiptNo: 61,
      settings: {
        payer: DEFAULT_PAYER,
        city: "Pardinho",
        generalRateDay: 0,
        generalRateNight: 0,
        generalRateHour: 0,
      },
    };
  }

  function sanitizeHoursMap(rawHours) {
    const clean = {};
    if (!rawHours || typeof rawHours !== "object") return clean;
    Object.entries(rawHours).forEach(([key, value]) => {
      const parsed = Number(value);
      if (Number.isFinite(parsed) && parsed > 0) {
        clean[key] = Math.min(24, Math.round(parsed * 100) / 100);
      }
    });
    return clean;
  }

  function sanitizeStore(parsed) {
    const base = emptyStore();
    const previousVersion = Number(parsed.version || 0);
    const incomingSettings = parsed.settings || {};
    const payer = previousVersion < 3 && !String(incomingSettings.payer || "").trim()
      ? DEFAULT_PAYER
      : String(incomingSettings.payer ?? "");
    const rawReceipts = Array.isArray(parsed.receipts) ? parsed.receipts : [];
    let receipts = previousVersion < 3
      ? rawReceipts.map((receipt) => (receipt && !String(receipt.payer || "").trim() ? { ...receipt, payer: DEFAULT_PAYER } : receipt))
      : rawReceipts;
    const shifts = parsed.shifts && typeof parsed.shifts === "object" ? { ...parsed.shifts } : {};
    const hours = sanitizeHoursMap(parsed.hours);
    const lucasSeedShiftIsBilled = receipts.some((receipt) => (
      (Array.isArray(receipt?.shiftIds) && receipt.shiftIds.includes(LUCAS_SEED_SHIFT))
      || (Array.isArray(receipt?.shifts) && receipt.shifts.some((shift) => shift.id === LUCAS_SEED_SHIFT))
    ));
    if (
      previousVersion === 3
      && shifts[LUCAS_SEED_SHIFT] === "N"
      && Array.isArray(parsed.people)
      && parsed.people.some((person) => person.id === "seed-19" && String(person.name || "").toLowerCase() === "lucas")
      && !lucasSeedShiftIsBilled
    ) {
      delete shifts[LUCAS_SEED_SHIFT];
    }
    const people = sortPeople(Array.isArray(parsed.people)
      ? parsed.people.map((person) => ({
        ...person,
        rateDay: Number(person?.rateDay || 0),
        rateNight: Number(person?.rateNight || 0),
        rateHour: Number(person?.rateHour || 0),
      }))
      : []);
    receipts = receipts.map((receipt) => {
      if (!receipt || typeof receipt !== "object") return receipt;
      const person = people.find((entry) => entry.id === receipt.personId);
      const rawIds = Array.isArray(receipt.shiftIds)
        ? receipt.shiftIds
        : (Array.isArray(receipt.shifts)
          ? receipt.shifts.map((shift) => shift?.id || (receipt.personId && /^\d{4}-\d{2}-\d{2}$/.test(shift?.date || "") ? `${receipt.personId}|${shift.date}` : ""))
          : []);
      const uniqueIds = [...new Set(rawIds.filter((id) => String(id || "").startsWith(`${receipt.personId}|`)))];
      const rawShifts = Array.isArray(receipt.shifts) ? receipt.shifts : [];
      const normalizedShifts = uniqueIds.map((id) => {
        const saved = rawShifts.find((shift) => shift?.id === id);
        const date = String(id).includes("|") ? String(id).split("|").slice(1).join("|") : String(saved?.date || "");
        const rawType = saved?.type || shifts[id] || "";
        const type = rawType === "D" || rawType === "N" || rawType === "DN" ? rawType : "";
        const shiftHours = roundHours(saved?.hours > 0 ? saved.hours : (hours[id] || 0));
        return { id, date, type, hours: shiftHours };
      }).filter((shift) => /^\d{4}-\d{2}-\d{2}$/.test(shift.date));
      const savedAmount = roundMoney(receipt.amount || 0);
      return {
        ...receipt,
        personName: person?.name || receipt.personName || "",
        role: person?.role || receipt.role || "",
        document: person?.document || receipt.document || "",
        amount: savedAmount,
        amountWords: receipt.amountWords || (savedAmount > 0 ? amountInWords(savedAmount) : ""),
        shiftIds: normalizedShifts.map((shift) => shift.id),
        shifts: normalizedShifts,
      };
    });
    return {
      ...base,
      ...parsed,
      version: 5,
      people,
      shifts,
      hours,
      receipts,
      nextReceiptNo: Math.max(1, Number.parseInt(parsed.nextReceiptNo, 10) || base.nextReceiptNo),
      settings: {
        city: "Pardinho",
        generalRateDay: 0,
        generalRateNight: 0,
        generalRateHour: 0,
        ...incomingSettings,
        payer,
      },
    };
  }

  function loadStore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return emptyStore();
      const parsed = JSON.parse(saved);
      if (
        !parsed.version
        && Array.isArray(parsed.people)
        && parsed.people.length === 0
        && parsed.shifts
        && Object.keys(parsed.shifts).length === 0
        && Array.isArray(parsed.receipts)
        && parsed.receipts.length === 0
      ) {
        return emptyStore();
      }
      if (isUntouchedV1Seed(parsed)) {
        const upgraded = emptyStore();
        upgraded.settings = {
          city: "Pardinho",
          generalRateDay: 0,
          generalRateNight: 0,
          generalRateHour: 0,
          ...(parsed.settings || {}),
          payer: String(parsed.settings?.payer || "").trim() || DEFAULT_PAYER,
        };
        upgraded.nextReceiptNo = Math.max(1, Number.parseInt(parsed.nextReceiptNo, 10) || 61);
        return upgraded;
      }
      return sanitizeStore(parsed);
    } catch (error) {
      window.setTimeout(() => notify("Não foi possível carregar os dados salvos neste navegador."), 0);
      return emptyStore();
    }
  }

  function saveStore({ syncCloud = true, immediate = false, reason = "auto", force = false } = {}) {
    try {
      const targetKey = authState.username ? CLOUD_CACHE_KEY : STORAGE_KEY;
      localStorage.setItem(targetKey, JSON.stringify(store));
      if (syncCloud && authState.username) {
        localStorage.setItem(PENDING_SYNC_KEY, "1");
        if (immediate) {
          clearTimeout(cloudSaveTimer);
          pushStoreToCloud(store, { reason, force });
        } else {
          scheduleCloudSave(reason);
        }
      }
      return true;
    } catch (error) {
      notify("Falha ao salvar. Verifique o espaço disponível no navegador.");
      return false;
    }
  }

  function hasLocalBrowserBackup() {
    try {
      if (localStorage.getItem(SYNCED_FLAG_KEY) === "1") return false;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return false;
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.people)) return false;
      if (isUntouchedV1Seed(parsed)) return false;
      return parsed.people.length > 0 || (Array.isArray(parsed.receipts) && parsed.receipts.length > 0);
    } catch {
      return false;
    }
  }

  function renderAuthHeader() {
    if (tabsNav) tabsNav.style.display = authState.username ? "" : "none";
    const admTab = document.querySelector('[data-page="adm"]');
    if (admTab) admTab.hidden = authState.role !== "adm";
    if (!authStatusNode) return;
    if (!authState.username) {
      authStatusNode.innerHTML = "";
      return;
    }
    const syncText = authState.syncStatus === "saving"
      ? "Salvando na nuvem..."
      : authState.syncStatus === "error"
        ? "Erro ao sincronizar"
        : "Salvo na nuvem";
    const syncClass = authState.syncStatus === "saving"
      ? "saving"
      : authState.syncStatus === "error"
        ? "error"
        : "";
    const roleBadge = authState.role === "adm" ? " (ADM)" : "";
    authStatusNode.innerHTML = `<span class="sync-badge ${syncClass}">${escapeHTML(syncText)}</span><span class="user-pill">${escapeHTML(authState.username)}${roleBadge}</span><button class="btn outline small" type="button" data-logout>Sair</button>`;
  }

  let admLastLookedUpCnpj = "";

  async function lookupAdmCnpj(rawValue) {
    const digits = String(rawValue || "").replace(/\D/g, "");
    if (digits.length !== 14) return false;
    admLastLookedUpCnpj = digits;
    notify("Consultando CNPJ...");
    try {
      const response = await fetch(`/api/cnpj?cnpj=${encodeURIComponent(digits)}`, { credentials: "same-origin" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.razaoSocial) {
        notify(payload.error || "CNPJ não encontrado.");
        return false;
      }
      admFormDraft.cnpj = payload.cnpj || rawValue;
      admFormDraft.cessionario = payload.razaoSocial;
      const form = document.querySelector("#adm-user-form");
      if (form) {
        form.elements.cnpj.value = admFormDraft.cnpj;
        form.elements.cessionario.value = payload.razaoSocial;
        if (!admFormDraft.presetId && payload.cidade && !form.elements.city.value.trim()) {
          admFormDraft.city = payload.cidade;
          form.elements.city.value = payload.cidade;
        }
      }
      notify(`CNPJ encontrado: ${payload.razaoSocial}`);
      return true;
    } catch {
      notify("Erro ao consultar CNPJ.");
      return false;
    }
  }

  async function loadAdminUsers() {
    if (authState.role !== "adm") return;
    admLoading = true;
    render();
    try {
      const response = await fetch("/api/admin", { credentials: "same-origin" });
      if (response.ok) {
        const payload = await response.json();
        admUsers = Array.isArray(payload.users) ? payload.users : [];
      }
    } catch {
      notify("Não foi possível carregar a lista de usuários.");
    } finally {
      admLoading = false;
      render();
    }
  }

  async function pushStoreToCloud(payload = store, { keepalive = false, reason = "auto", force = false } = {}) {
    if (!authState.username) return false;
    if (cloudSaveInFlight && !keepalive) {
      cloudSaveQueued = { reason, force };
      return false;
    }
    clearTimeout(cloudSaveTimer);
    clearTimeout(cloudRetryTimer);
    if (!keepalive) cloudSaveInFlight = true;
    authState.syncStatus = "saving";
    renderAuthHeader();
    try {
      const response = await fetch("/api/store", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        keepalive,
        body: JSON.stringify({
          data: payload,
          reason,
          force,
          expectedUpdatedAt: force ? "" : cloudUpdatedAt,
        }),
      });
      if (response.status === 401) {
        authState.username = null;
        authState.syncStatus = "idle";
        authState.error = "Sua sessão expirou. Faça login novamente.";
        render();
        return false;
      }
      if (response.status === 409) {
        const conflictBody = await response.json().catch(() => ({}));
        cloudConflict = true;
        cloudSaveQueued = null;
        localStorage.removeItem(PENDING_SYNC_KEY);
        authState.syncStatus = "error";
        if (conflictBody.serverUpdatedAt) cloudUpdatedAt = conflictBody.serverUpdatedAt;
        render();
        notify("Conflito: outro navegador/aba salvou dados mais recentes. Puxe os dados do banco para atualizar.");
        return false;
      }
      if (!response.ok) throw new Error("Falha ao salvar");
      const savedBody = await response.json().catch(() => ({}));
      if (savedBody.updatedAt) cloudUpdatedAt = savedBody.updatedAt;
      cloudConflict = false;
      cloudRetryCount = 0;
      localStorage.removeItem(PENDING_SYNC_KEY);
      authState.syncStatus = "saved";
      renderAuthHeader();
      return true;
    } catch {
      authState.syncStatus = "error";
      renderAuthHeader();
      if (!keepalive && cloudRetryCount < 3) {
        cloudRetryCount += 1;
        notify("Falha momentânea ao salvar na nuvem. Tentando novamente...");
        cloudRetryTimer = setTimeout(() => {
          pushStoreToCloud(store, { reason: "retry", force });
        }, 2000 * cloudRetryCount);
      } else if (!keepalive) {
        notify("Atenção: não foi possível salvar na nuvem. Verifique sua conexão.");
      }
      return false;
    } finally {
      if (!keepalive) {
        cloudSaveInFlight = false;
        if (cloudSaveQueued) {
          const next = cloudSaveQueued;
          cloudSaveQueued = null;
          pushStoreToCloud(store, next);
        }
      }
    }
  }

  async function refreshFromCloudIfIdle() {
    if (!authState.username || cloudSaveInFlight || cloudConflict) return;
    if (localStorage.getItem(PENDING_SYNC_KEY) === "1") return;
    if (authState.role === "adm" && page === "adm") {
      loadAdminUsers();
    }
    try {
      const response = await fetch("/api/store", { credentials: "same-origin" });
      if (!response.ok) return;
      const payload = await response.json();
      if (payload.updatedAt && payload.updatedAt !== cloudUpdatedAt && payload.data) {
        cloudUpdatedAt = payload.updatedAt;
        store = sanitizeStore(payload.data);
        saveStore({ syncCloud: false });
        render();
        notify("Dados atualizados automaticamente da nuvem.");
      }
    } catch {
      // Ignore background refresh errors
    }
  }

  function scheduleCloudSave(reason = "auto") {
    if (!authState.username) return;
    authState.syncStatus = "saving";
    renderAuthHeader();
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => {
      pushStoreToCloud(store, { reason });
    }, 150);
  }

  async function checkSession() {
    authState.checking = true;
    render();
    try {
      const response = await fetch("/api/store", { credentials: "same-origin" });
      if (response.ok) {
        const payload = await response.json();
        authState.username = payload.username || "marcos";
        authState.role = payload.role || "user";
        authState.syncStatus = "saved";
        authState.error = "";
        cloudUpdatedAt = payload.updatedAt || "";
        if (authState.role === "adm") {
          page = "adm";
          loadAdminUsers();
        }
        const hasPending = localStorage.getItem(PENDING_SYNC_KEY) === "1";
        const pendingCached = hasPending ? localStorage.getItem(CLOUD_CACHE_KEY) : null;
        if (pendingCached) {
          try {
            store = sanitizeStore(JSON.parse(pendingCached));
            await pushStoreToCloud(store, { reason: "recover-pending", force: true });
            notify("Alterações pendentes enviadas para a nuvem.");
          } catch {
            if (payload.data) store = sanitizeStore(payload.data);
          }
        } else if (payload.data) {
          store = sanitizeStore(payload.data);
          saveStore({ syncCloud: false });
        }
      } else {
        authState.username = null;
      }
    } catch {
      authState.username = null;
      authState.error = "Não foi possível conectar ao banco de dados.";
    } finally {
      authState.checking = false;
      render();
    }
  }

  async function syncLocalBackupToCloud() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return notify("Nenhum dado local encontrado neste navegador.");
      const parsed = JSON.parse(saved);
      const nextStore = sanitizeStore(parsed);
      store = nextStore;
      localSyncDismissed = true;
      const ok = await pushStoreToCloud(store, { reason: "sync-local-browser", force: true });
      if (ok) {
        localStorage.setItem(SYNCED_FLAG_KEY, "1");
        saveStore({ syncCloud: false });
        render();
        notify("Dados deste navegador sincronizados com o banco de dados!");
      } else {
        notify("Não foi possível enviar os dados para o banco.");
      }
    } catch {
      notify("Erro ao ler os dados locais do navegador.");
    }
  }

  async function verifyCompanyPassword(password) {
    const encodedPassword = new TextEncoder().encode(password);
    const digest = await window.crypto.subtle.digest("SHA-256", encodedPassword);
    const hash = [...new Uint8Array(digest)]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
    return hash === COMPANY_PASSWORD_HASH;
  }

  async function requestCompanyNameAuthorization(nextPayer) {
    if (authState.role === "adm") return true;
    if (nextPayer === store.settings.payer) return true;
    const password = window.prompt("Digite a senha para alterar o nome da empresa:");
    if (password === null) return false;
    try {
      const authorized = await verifyCompanyPassword(password);
      if (!authorized) notify("Senha incorreta. A alteração do nome da empresa foi cancelada.");
      return authorized;
    } catch (error) {
      notify("Não foi possível verificar a senha neste navegador.");
      return false;
    }
  }

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
  }

  function roundMoney(value) {
    return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
  }

  function roundHours(value) {
    const parsed = Number(value || 0);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return Math.round((parsed + Number.EPSILON) * 100) / 100;
  }

  function clampDayHours(value) {
    const normalized = String(value ?? "").trim().replace(",", ".");
    if (!normalized) return 0;
    const parsed = Number(normalized);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return Math.min(24, Math.round((parsed + Number.EPSILON) * 100) / 100);
  }

  function formatHoursNumber(hours) {
    const rounded = roundHours(hours);
    return rounded.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  function formatHoursShort(hours) {
    return `${formatHoursNumber(hours)}h`;
  }

  function formatHoursWords(hours) {
    const rounded = roundHours(hours);
    return `${formatHoursNumber(rounded)} ${rounded === 1 ? "hora" : "horas"}`;
  }

  function getShiftHours(key) {
    return clampDayHours(store.hours?.[key] || 0);
  }

  function money(value) {
    return roundMoney(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function notify(message) {
    toastNode.textContent = message;
    toastNode.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastNode.classList.remove("show"), 3600);
  }

  function localDateString(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function localMonthString(date = new Date()) {
    return localDateString(date).slice(0, 7);
  }

  function monthParts(month = selectedMonth) {
    const [year, monthNumber] = month.split("-").map(Number);
    return { year, monthNumber };
  }

  function monthDays(month = selectedMonth) {
    const { year, monthNumber } = monthParts(month);
    return new Date(year, monthNumber, 0).getDate();
  }

  function dateKey(day, month = selectedMonth) {
    return `${month}-${String(day).padStart(2, "0")}`;
  }

  function shiftKey(personId, date) {
    return `${personId}|${date}`;
  }

  function monthLabel(month = selectedMonth) {
    const { year, monthNumber } = monthParts(month);
    return new Date(year, monthNumber - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }

  function dateLabel(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("pt-BR");
  }

  function shortDateLabel(isoDate) {
    const [, month, day] = isoDate.split("-");
    return `${day}/${month}`;
  }

  function longDateLabel(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function monthWeeks(month = selectedMonth) {
    const { year, monthNumber } = monthParts(month);
    const firstOfMonth = new Date(year, monthNumber - 1, 1);
    const lastOfMonth = new Date(year, monthNumber, 0);
    const offsetToMonday = (firstOfMonth.getDay() + 6) % 7;
    const cursor = new Date(year, monthNumber - 1, 1 - offsetToMonday);
    const weeks = [];
    let index = 0;

    while (cursor <= lastOfMonth) {
      index += 1;
      const startDate = new Date(cursor);
      const endDate = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 6);
      const start = localDateString(startDate);
      const end = localDateString(endDate);
      weeks.push({
        key: String(index),
        index,
        start,
        end,
        label: `Semana ${index} (${shortDateLabel(start)} a ${shortDateLabel(end)} · Seg a Dom)`,
        shortLabel: `Sem ${index} · ${shortDateLabel(start)}–${shortDateLabel(end)}`,
      });
      cursor.setDate(cursor.getDate() + 7);
    }
    return weeks;
  }

  function resolveWeek(weekKey, month = selectedMonth) {
    if (!weekKey || weekKey === "all") return null;
    const weeks = monthWeeks(month);
    return weeks.find((week) => week.key === weekKey) || weeks[0] || null;
  }

  function nextShiftType(current) {
    if (current === "") return "D";
    if (current === "D") return "N";
    if (current === "N") return "DN";
    return "";
  }

  function shiftTypeClass(type, hours = 0) {
    if (type === "D") return "day";
    if (type === "N") return "night";
    if (type === "DN") return "double";
    if (roundHours(hours) > 0) return "hours-only";
    return "";
  }

  function shiftTypeLabel(type, hours = 0) {
    const h = roundHours(hours);
    const hourSuffix = h > 0 ? ` + ${formatHoursShort(h)}` : "";
    if (type === "D") return `Diária de dia${hourSuffix}`;
    if (type === "N") return `Diária de noite${hourSuffix}`;
    if (type === "DN") return `Dobra (dia e noite)${hourSuffix}`;
    if (h > 0) return `${formatHoursWords(h)} trabalhada${h === 1 ? "" : "s"}`;
    return "Folga";
  }

  function shiftShortLabel(type, hours = 0) {
    const h = roundHours(hours);
    const hourSuffix = h > 0 ? ` +${formatHoursShort(h)}` : "";
    if (type === "D") return `Dia${hourSuffix}`;
    if (type === "N") return `Noite${hourSuffix}`;
    if (type === "DN") return `Dia + Noite${hourSuffix}`;
    if (h > 0) return formatHoursShort(h);
    return "Folga";
  }

  function shiftToken(type, hours = 0) {
    const h = roundHours(hours);
    if (type && h > 0) return `${type}+${formatHoursShort(h)}`;
    if (type) return type;
    if (h > 0) return formatHoursShort(h);
    return "";
  }

  function shiftAmount(person, type, hours = 0) {
    const dayRate = Number(person?.rateDay || 0);
    const nightRate = Number(person?.rateNight || 0);
    const hourRate = Number(person?.rateHour || 0);
    const h = roundHours(hours);
    let total = 0;
    if (type === "D") total += dayRate;
    else if (type === "N") total += nightRate;
    else if (type === "DN") total += dayRate + nightRate;
    if (h > 0) total += h * hourRate;
    return roundMoney(total);
  }

  function shiftHasZeroRate(person, type, hours = 0) {
    const dayRate = Number(person?.rateDay || 0);
    const nightRate = Number(person?.rateNight || 0);
    const hourRate = Number(person?.rateHour || 0);
    if ((type === "D" || type === "DN") && dayRate <= 0) return true;
    if ((type === "N" || type === "DN") && nightRate <= 0) return true;
    if (roundHours(hours) > 0 && hourRate <= 0) return true;
    return false;
  }

  function shiftsForPeriod(personId, month = selectedMonth, week = null) {
    const prefix = `${personId}|`;
    const keySet = new Set();
    Object.keys(store.shifts || {}).forEach((key) => {
      if (key.startsWith(prefix)) keySet.add(key);
    });
    Object.keys(store.hours || {}).forEach((key) => {
      if (key.startsWith(prefix)) keySet.add(key);
    });

    const entries = [];
    keySet.forEach((key) => {
      const rawType = store.shifts?.[key] || "";
      const type = rawType === "D" || rawType === "N" || rawType === "DN" ? rawType : "";
      const hours = getShiftHours(key);
      if (!type && hours <= 0) return;
      const date = key.slice(prefix.length);
      const inPeriod = week
        ? (date >= week.start && date <= week.end)
        : date.startsWith(`${month}-`);
      if (!inPeriod) return;
      entries.push({ id: key, date, type, hours });
    });

    return entries.sort((a, b) => a.date.localeCompare(b.date));
  }

  function shiftTotalsForPeriod(personId, month = selectedMonth, week = null) {
    const person = store.people.find((entry) => entry.id === personId);
    const shifts = shiftsForPeriod(personId, month, week);
    let days = 0;
    let nights = 0;
    let doubles = 0;
    let hours = 0;
    let value = 0;
    shifts.forEach((shift) => {
      if (shift.type === "D") days += 1;
      else if (shift.type === "N") nights += 1;
      else if (shift.type === "DN") {
        days += 1;
        nights += 1;
        doubles += 1;
      }
      if (shift.hours > 0) hours += shift.hours;
      value += shiftAmount(person, shift.type, shift.hours);
    });
    return {
      days,
      nights,
      doubles,
      hours: roundHours(hours),
      count: days + nights,
      value: roundMoney(value),
      shifts,
    };
  }

  function periodTotals(month = selectedMonth, week = null) {
    const totals = store.people.reduce((acc, person) => {
      const row = shiftTotalsForPeriod(person.id, month, week);
      acc.days += row.days;
      acc.nights += row.nights;
      acc.doubles += row.doubles;
      acc.hours += row.hours;
      acc.value += row.value;
      return acc;
    }, { days: 0, nights: 0, doubles: 0, hours: 0, value: 0 });
    totals.hours = roundHours(totals.hours);
    totals.value = roundMoney(totals.value);
    return totals;
  }

  function findEditingReceipt() {
    if (!editingReceiptId) return null;
    const found = store.receipts.find((receipt) => receipt.id === editingReceiptId) || null;
    if (!found) editingReceiptId = "";
    return found;
  }

  function receiptForShift(shiftId, { ignoreEditing = true } = {}) {
    return store.receipts.find((receipt) => (
      (!ignoreEditing || receipt.id !== editingReceiptId)
      && Array.isArray(receipt.shiftIds)
      && receipt.shiftIds.includes(shiftId)
    )) || null;
  }

  function isReceiptIssued(shiftId) {
    return Boolean(receiptForShift(shiftId));
  }

  function matchesPersonFilter(person, query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return true;
    return (
      person.name.toLowerCase().includes(normalized)
      || (person.role || "").toLowerCase().includes(normalized)
    );
  }

  function countZeroRateWarnings(month = selectedMonth, week = null) {
    let missingCount = 0;
    store.people.forEach((person) => {
      const shifts = shiftsForPeriod(person.id, month, week);
      if (shifts.some((shift) => shiftHasZeroRate(person, shift.type, shift.hours))) {
        missingCount += 1;
      }
    });
    return missingCount;
  }

  function closeCellPopover() {
    const existing = document.querySelector("#cell-popover");
    if (existing) existing.remove();
    document.querySelectorAll(".shift-cell.active-editing").forEach((el) => el.classList.remove("active-editing"));
    cellPopoverState = null;
  }

  function renderLoginScreen() {
    const errorBox = authState.error
      ? `<div class="auth-error">${escapeHTML(authState.error)}</div>`
      : "";
    return `<section class="auth-screen"><div class="auth-card"><div class="eyebrow">Escala & Recibos · Banco de Dados</div><h1>Entrar no sistema</h1><p class="subtitle">Acesse com seu usuário e senha para carregar e salvar seus recibos na nuvem.</p>${errorBox}<form id="login-form"><div class="field"><label for="login-username">Usuário</label><input id="login-username" name="username" autocomplete="username" placeholder="Digite seu usuário" required></div><div class="field"><label for="login-password">Senha</label><input id="login-password" name="password" type="password" autocomplete="current-password" required></div><div class="actions" style="margin-top:16px"><button class="btn" type="submit" style="width:100%" ${authState.submitting ? "disabled" : ""}>${authState.submitting ? "Entrando..." : "Entrar"}</button></div></form></div></section>`;
  }

  function render() {
    closeCellPopover();
    renderAuthHeader();
    if (authState.checking) {
      app.innerHTML = '<section class="auth-screen"><div class="auth-card"><div class="eyebrow">Escala & Recibos</div><h1>Conectando...</h1><p class="subtitle">Carregando dados do banco de dados.</p></div></section>';
      return;
    }
    if (!authState.username) {
      app.innerHTML = renderLoginScreen();
      return;
    }
    document.querySelectorAll("[data-page]").forEach((button) => {
      button.classList.toggle("active", button.dataset.page === page);
    });
    const views = {
      escala: renderSchedule,
      resumo: renderSummary,
      recibos: renderReceipts,
      equipe: renderTeam,
      configuracoes: renderSettings,
      adm: renderAdmin,
    };
    const conflictBanner = cloudConflict
      ? '<div class="warn-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span><strong>Conflito de edição:</strong> outro navegador ou aba salvou alterações mais recentes no banco de dados. Clique ao lado para carregar a versão mais recente antes de continuar.</span><button class="btn small" type="button" data-pull-cloud-now>Carregar dados mais recentes</button></div>'
      : "";
    const syncBanner = authState.username === "marcos" && !localSyncDismissed && hasLocalBrowserBackup()
      ? '<div class="sync-banner"><span>Encontramos dados salvos localmente neste navegador. Deseja enviá-los para o banco de dados na nuvem?</span><div class="actions"><button class="btn small" type="button" data-sync-local-cloud>Enviar dados deste navegador para a nuvem</button><button class="btn outline small" type="button" data-dismiss-local-sync>Agora não</button></div></div>'
      : "";
    app.innerHTML = `${conflictBanner}${syncBanner}${(views[page] || renderSchedule)()}`;
    observeScheduleResize();
  }

  function observeScheduleResize() {
    if (scheduleResizeObserver) {
      scheduleResizeObserver.disconnect();
      scheduleResizeObserver = null;
    }
    const wrap = document.querySelector(".schedule-wrap");
    if (!wrap || scheduleExpanded || typeof ResizeObserver === "undefined") return;
    let initial = true;
    scheduleResizeObserver = new ResizeObserver((entries) => {
      if (initial) {
        initial = false;
        return;
      }
      const height = Math.round(entries[0]?.contentRect?.height || 0);
      if (height >= 220) {
        localStorage.setItem(SCHEDULE_HEIGHT_KEY, String(height));
      }
    });
    scheduleResizeObserver.observe(wrap);
  }

  function pageHeader(title, subtitle, actions = "") {
    return `<div class="page-head"><div><div class="eyebrow">Escala & Recibos · ${escapeHTML(monthLabel())}</div><h1>${title}</h1><p class="subtitle">${subtitle}</p></div><div class="actions">${actions}</div></div>`;
  }

  function monthPicker() {
    const currentBtn = selectedMonth !== localMonthString()
      ? '<button class="btn outline small" type="button" data-month-current>Mês atual</button>'
      : "";
    return `<div class="month-tools"><button class="btn outline small" data-month-shift="-1" aria-label="Mês anterior">←</button><input class="input-month" type="month" data-month value="${escapeHTML(selectedMonth)}" aria-label="Mês da escala"><button class="btn outline small" data-month-shift="1" aria-label="Próximo mês">→</button>${currentBtn}</div>`;
  }

  function periodSelect(currentValue, dataAttr) {
    const weeks = monthWeeks();
    const resolved = currentValue === "all" ? "all" : (resolveWeek(currentValue)?.key || "1");
    return `<select class="period-select" ${dataAttr} aria-label="Selecionar semana"><option value="all" ${resolved === "all" ? "selected" : ""}>Mês inteiro (${escapeHTML(monthLabel())})</option>${weeks.map((week) => `<option value="${week.key}" ${resolved === week.key ? "selected" : ""}>${escapeHTML(week.label)}</option>`).join("")}</select>`;
  }

  function selectedReceiptPeriod() {
    const monthStart = `${selectedMonth}-01`;
    const monthEnd = `${selectedMonth}-${String(monthDays()).padStart(2, "0")}`;
    const start = receiptStartDate.startsWith(`${selectedMonth}-`) ? receiptStartDate : monthStart;
    const end = receiptEndDate.startsWith(`${selectedMonth}-`) ? receiptEndDate : monthEnd;
    return { start, end, isMonth: start === monthStart && end === monthEnd };
  }

  function receiptPeriodLabel(period) {
    return period.isMonth ? monthLabel() : `${dateLabel(period.start)} a ${dateLabel(period.end)}`;
  }

  function receiptShiftsForPeriod(personId, period = selectedReceiptPeriod(), includeEditingReceipt = false) {
    const shifts = shiftsForPeriod(personId, selectedMonth, null)
      .filter((shift) => shift.date >= period.start && shift.date <= period.end);
    if (!includeEditingReceipt) return shifts;

    const editingReceipt = findEditingReceipt();
    if (!editingReceipt || editingReceipt.personId !== personId) return shifts;
    const existingIds = new Set(shifts.map((shift) => shift.id));
    const retained = normalizeReceiptShifts(personId, editingReceipt.shifts)
      .filter((shift) => !existingIds.has(shift.id) && !isReceiptIssued(shift.id));
    return [...shifts, ...retained].sort((a, b) => a.date.localeCompare(b.date));
  }

  function receiptPeriodControls() {
    const period = selectedReceiptPeriod();
    const monthStart = `${selectedMonth}-01`;
    const monthEnd = `${selectedMonth}-${String(monthDays()).padStart(2, "0")}`;
    const readyToBatch = store.people.filter((person) => {
      const pending = receiptShiftsForPeriod(person.id, period).filter((shift) => !isReceiptIssued(shift.id));
      const amount = roundMoney(pending.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
      return pending.length > 0 && amount > 0;
    }).length;
    const batchButton = readyToBatch
      ? `<button class="btn secondary" type="button" data-emit-period-all>Emitir recibos para todos (${readyToBatch})</button>`
      : "";
    return `<section class="receipt-period-controls" aria-label="Período dos recibos"><div class="receipt-period-fields"><div class="field"><label for="receipt-period-start">Data inicial</label><input id="receipt-period-start" type="date" data-receipt-start min="${monthStart}" max="${period.end}" value="${period.start}"></div><div class="field"><label for="receipt-period-end">Data final</label><input id="receipt-period-end" type="date" data-receipt-end min="${period.start}" max="${monthEnd}" value="${period.end}"></div></div><button class="btn ${period.isMonth ? "secondary" : "outline"}" type="button" data-receipt-month>Mês inteiro</button><span class="helper">${escapeHTML(receiptPeriodLabel(period))}. O intervalo será aplicado a todos; a data do recibo preenchida abaixo também será usada para todos na emissão em lote.</span>${batchButton}</section>`;
  }

  function scheduleCellAriaLabel(personName, date, type, hours, billedReceipt) {
    const base = `${personName}, ${dateLabel(date)}, ${shiftTypeLabel(type, hours)}`;
    return billedReceipt ? `${base} (bloqueado, Recibo nº ${billedReceipt.number})` : base;
  }

  function scheduleCellInnerHTML(type, hours = 0) {
    const h = roundHours(hours);
    if (type && h > 0) {
      return `<span>${escapeHTML(type)}</span><span class="shift-cell-hours">+${escapeHTML(formatHoursShort(h))}</span>`;
    }
    if (type) return escapeHTML(type);
    if (h > 0) return escapeHTML(formatHoursShort(h));
    return "·";
  }

  function scheduleCellClasses(type, hours = 0, billedReceipt = null) {
    const h = roundHours(hours);
    return [
      "shift-cell",
      shiftTypeClass(type, h),
      type && h > 0 ? "has-hours" : "",
      billedReceipt ? "billed" : "",
    ].filter(Boolean).join(" ");
  }

  function scheduleRowSummaryText(person, totals) {
    const doubleInfo = totals.doubles ? ` · ${totals.doubles} dobra(s)` : "";
    const hoursInfo = totals.hours > 0 ? ` · ${formatHoursShort(totals.hours)}` : "";
    const daysPreview = totals.shifts.length > 0 && totals.shifts.length <= 5
      ? ` · dias: ${totals.shifts.map((shift) => `${Number(shift.date.slice(-2))}(${shiftToken(shift.type, shift.hours)})`).join(", ")}`
      : "";
    return `${person.role || "Sem função"} · ${totals.count} diária(s)${doubleInfo}${hoursInfo}${daysPreview}`;
  }

  function scheduleRowAllDaysTitle(totals) {
    return totals.shifts.length
      ? `Dias marcados: ${totals.shifts.map((shift) => `${Number(shift.date.slice(-2))}(${shiftToken(shift.type, shift.hours)})`).join(", ")}`
      : "Nenhuma diária ou hora marcada";
  }

  function scheduleRowsMarkup() {
    const days = monthDays();
    const { year, monthNumber } = monthParts();
    const filtered = store.people.filter((person) => matchesPersonFilter(person, scheduleQuery));
    if (!filtered.length) {
      return `<tr><td colspan="${days + 2}" style="text-align:center;padding:24px;color:var(--muted)">Nenhum funcionário encontrado para "${escapeHTML(scheduleQuery)}".</td></tr>`;
    }
    return filtered.map((person) => {
      const cells = Array.from({ length: days }, (_, index) => {
        const day = index + 1;
        const date = dateKey(day);
        const key = shiftKey(person.id, date);
        const type = store.shifts[key] || "";
        const hours = getShiftHours(key);
        const hasEntry = Boolean(type || hours > 0);
        const weekday = new Date(year, monthNumber - 1, day).getDay();
        const billedReceipt = hasEntry ? receiptForShift(key) : null;
        const classes = scheduleCellClasses(type, hours, billedReceipt);
        const title = billedReceipt
          ? `Já incluído no Recibo nº ${billedReceipt.number} (${shiftTypeLabel(type, hours)})`
          : `${shiftTypeLabel(type, hours)} · Botão direito para editar horas`;
        return `<td class="${weekday === 0 || weekday === 6 ? "weekend" : ""}"><button class="${classes}" data-shift="${escapeHTML(person.id)}" data-date="${date}" title="${escapeHTML(title)}" aria-label="${escapeHTML(scheduleCellAriaLabel(person.name, date, type, hours, billedReceipt))}">${scheduleCellInnerHTML(type, hours)}</button></td>`;
      }).join("");
      const totals = shiftTotalsForPeriod(person.id, selectedMonth, null);
      const clearLink = totals.shifts.some((shift) => !isReceiptIssued(shift.id))
        ? ` <button class="button-link" type="button" data-clear-person-month="${escapeHTML(person.id)}" title="Limpar marcações sem recibo deste funcionário no mês" style="font-size:10px;padding:0 2px">Limpar</button>`
        : "";
      const allDaysTitle = scheduleRowAllDaysTitle(totals);
      return `<tr data-person-row="${escapeHTML(person.id)}"><td class="person-col"><strong>${escapeHTML(person.name)}</strong><div class="sub-cell" title="${escapeHTML(allDaysTitle)}">${escapeHTML(scheduleRowSummaryText(person, totals))}${clearLink}</div></td>${cells}<td class="numeric"><strong>${money(totals.value)}</strong></td></tr>`;
    }).join("");
  }

  function renderSchedule() {
    const days = monthDays();
    const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const actions = `${monthPicker()}<button class="btn secondary" data-page="equipe">＋ Adicionar pessoa</button>`;
    const top = pageHeader("Escala mensal", "Clique para marcar diárias (D, N, DN) ou use botão direito / Modo +Horas para incluir horas trabalhadas.", actions);
    if (!store.people.length) {
      return `${top}<section class="card section"><div class="empty">Sua equipe ainda não foi cadastrada.<br>Adicione funcionários e configure os valores das diárias e horas para começar.<br><br><button class="btn" data-page="equipe">Cadastrar equipe</button></div></section>`;
    }
    const { year, monthNumber } = monthParts();
    const header = Array.from({ length: days }, (_, index) => {
      const day = index + 1;
      const weekday = new Date(year, monthNumber - 1, day).getDay();
      return `<th class="${weekday === 0 || weekday === 6 ? "weekend" : ""}"><span class="day-head">${day}<br>${weekdays[weekday]}</span></th>`;
    }).join("");
    const zeroRateCount = countZeroRateWarnings(selectedMonth, null);
    const editing = findEditingReceipt();
    const editingBanner = editing
      ? `<div class="warn-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span>Editando <strong>Recibo nº ${editing.number} (${escapeHTML(editing.personName)})</strong>: adicione ou remova diárias/horas na tabela abaixo e depois volte para reemitir.</span><div class="actions"><button class="btn small" type="button" data-page="recibos">Voltar para Recibos e reemitir</button><button class="btn outline small" type="button" data-cancel-edit-receipt>Cancelar edição</button></div></div>`
      : "";
    const warning = zeroRateCount
      ? `<div class="warn-box" data-zero-rate-warn>Há <strong>${zeroRateCount}</strong> funcionário(s) com diárias ou horas marcadas neste mês e valor de dia, noite ou hora ainda zerado (R$ 0,00). Configure os valores na aba <button class="button-link" type="button" data-page="equipe">Equipe</button>.</div>`
      : '<div data-zero-rate-warn></div>';
    const hasClearableMonth = store.people.some((person) => (
      shiftsForPeriod(person.id, selectedMonth, null).some((shift) => !isReceiptIssued(shift.id))
    ));
    const clearMonthBtn = hasClearableMonth
      ? '<button class="btn outline small" type="button" data-clear-month>Limpar mês</button>'
      : "";
    const savedHeight = Number.parseInt(localStorage.getItem(SCHEDULE_HEIGHT_KEY) || "", 10);
    const wrapStyle = !scheduleExpanded && Number.isFinite(savedHeight) && savedHeight >= 220
      ? ` style="height:${savedHeight}px"`
      : "";
    const expandBtn = `<button class="btn outline small" type="button" data-toggle-schedule-expand title="Alternar entre altura ajustável e tabela expandida">${scheduleExpanded ? "Altura ajustável" : "Expandir tudo"}</button>`;
    const modeSwitch = `<div class="mode-switch" role="group" aria-label="Modo de edição da escala"><button type="button" class="mode-btn ${scheduleMode === "quick" ? "active" : ""}" data-schedule-mode="quick" title="Clique alterna rápido entre D, N, DN e folga">Clique rápido (D/N/DN)</button><button type="button" class="mode-btn ${scheduleMode === "hours" ? "active" : ""}" data-schedule-mode="hours" title="Clique abre a caixinha de Turno + Horas">Modo +Horas</button></div>`;
    return `${top}${editingBanner}${warning}<section class="card section"><div class="section-head"><div><h2>Turnos e horas da equipe</h2><p>Clique rápido alterna <strong>D</strong> → <strong>N</strong> → <strong>DN</strong> → folga. Use <strong>botão direito</strong> ou <strong>Modo +Horas</strong> para somar horas extras (ex.: D + 1h) ou lançar horas avulsas.</p></div><div class="shift-legend"><span class="legend-item"><i class="legend-dot day">D</i> Dia</span><span class="legend-item"><i class="legend-dot night">N</i> Noite</span><span class="legend-item"><i class="legend-dot double">DN</i> Dobra</span><span class="legend-item"><i class="legend-dot hours">1h</i> Horas</span><span class="legend-item"><i class="legend-dot billed">•</i> Com recibo</span></div></div><div class="toolbar"><input class="search-input" type="search" data-schedule-search value="${escapeHTML(scheduleQuery)}" placeholder="Filtrar por nome ou função..." aria-label="Filtrar escala por nome ou função"><div class="actions">${modeSwitch}${expandBtn}<span class="helper" style="margin:0">${store.people.length} funcionário(s)</span>${clearMonthBtn}</div></div><div class="schedule-wrap ${scheduleExpanded ? "expanded" : ""}"${wrapStyle}><table class="schedule"><thead><tr><th class="person-col">Funcionário / função</th>${header}<th>Valor</th></tr></thead><tbody data-schedule-body>${scheduleRowsMarkup()}</tbody></table></div><p class="helper">Dica: arraste a borda inferior direita da tabela para ajustar a altura da escala como preferir. Clique com o botão direito em qualquer célula (ou ative o <strong>Modo +Horas</strong>) para incluir horas extras ou lançar horas trabalhadas.</p></section>`;
  }

  function renderSummary() {
    const week = resolveWeek(summaryWeek);
    const totals = periodTotals(selectedMonth, week);
    const periodText = week ? week.label : monthLabel();
    const zeroRateCount = countZeroRateWarnings(selectedMonth, week);
    const warning = zeroRateCount
      ? `<div class="warn-box">Atenção: <strong>${zeroRateCount}</strong> funcionário(s) com turnos ou horas marcados têm valor de dia, noite ou hora zerado. O total abaixo pode estar subestimado.</div>`
      : "";
    const rows = store.people.map((person) => {
      const row = shiftTotalsForPeriod(person.id, selectedMonth, week);
      const hoursCell = row.hours > 0 ? formatHoursShort(row.hours) : "0h";
      return `<tr><td><strong class="name-cell">${escapeHTML(person.name)}</strong><div class="sub-cell">${escapeHTML(person.role || "Sem função")}</div></td><td class="numeric">${row.days}</td><td class="numeric">${row.nights}</td><td class="numeric">${row.doubles}</td><td class="numeric">${escapeHTML(hoursCell)}</td><td class="numeric">${money(person.rateDay)}</td><td class="numeric">${money(person.rateNight)}</td><td class="numeric">${money(person.rateHour)}</td><td class="numeric"><strong>${money(row.value)}</strong></td></tr>`;
    }).join("");
    const totalHoursCell = totals.hours > 0 ? formatHoursShort(totals.hours) : "0h";
    const table = store.people.length
      ? `<div class="table-scroll"><table class="data-table"><thead><tr><th>Funcionário</th><th class="numeric">Diárias dia</th><th class="numeric">Diárias noite</th><th class="numeric">Dobras (DN)</th><th class="numeric">Horas</th><th class="numeric">Valor dia</th><th class="numeric">Valor noite</th><th class="numeric">Valor hora</th><th class="numeric">Total</th></tr></thead><tbody>${rows}<tr><td><strong>Total da equipe</strong></td><td class="numeric"><strong>${totals.days}</strong></td><td class="numeric"><strong>${totals.nights}</strong></td><td class="numeric"><strong>${totals.doubles}</strong></td><td class="numeric"><strong>${escapeHTML(totalHoursCell)}</strong></td><td></td><td></td><td></td><td class="numeric"><strong>${money(totals.value)}</strong></td></tr></tbody></table></div>`
      : '<div class="empty">Cadastre funcionários para ver o resumo.</div>';
    return `${pageHeader("Resumo das diárias e horas", "Confira as diárias, dobras, horas trabalhadas e valores por semana (segunda a domingo) ou pelo mês inteiro.", `${monthPicker()}${periodSelect(summaryWeek, "data-summary-week")}<button class="btn outline" data-export-csv ${store.people.length ? "" : "disabled"}>Exportar CSV</button><button class="btn secondary" data-print="summary" ${store.people.length ? "" : "disabled"}>Imprimir / PDF</button>`)}<div class="summary-cards"><div class="metric"><small>Pessoas na equipe</small><strong>${store.people.length}</strong><span>cadastradas no sistema</span></div><div class="metric"><small>Diárias de dia</small><strong>${totals.days}</strong><span>inclui ${totals.doubles} dobra(s)</span></div><div class="metric"><small>Diárias de noite</small><strong>${totals.nights}</strong><span>inclui ${totals.doubles} dobra(s)</span></div><div class="metric"><small>Horas trabalhadas</small><strong>${escapeHTML(totalHoursCell)}</strong><span>extras e horas avulsas</span></div><div class="metric"><small>Total a pagar</small><strong>${money(totals.value)}</strong><span>${escapeHTML(periodText)}</span></div></div>${warning}<section class="card section"><div class="section-head"><div><h2>Fechamento · ${escapeHTML(periodText)}</h2><p>Cada dobra (DN) soma 1 diária de dia + 1 diária de noite; horas extras e avulsas somam ao valor da hora.</p></div></div>${table}</section>`;
  }

  function buildDefaultReason(shifts, month = selectedMonth, week = null) {
    if (!shifts.length) {
      return week
        ? `Diárias semana ${week.index} (${shortDateLabel(week.start)} a ${shortDateLabel(week.end)})`
        : `Diárias ${monthLabel(month)}`;
    }
    const hasDiaria = shifts.some((shift) => shift.type === "D" || shift.type === "N" || shift.type === "DN");
    const hasHours = shifts.some((shift) => roundHours(shift.hours) > 0);
    const kindLabel = hasDiaria && hasHours
      ? "Diárias e horas"
      : (hasHours ? "Horas trabalhadas" : "Diárias");
    const distinctMonths = new Set(shifts.map((shift) => shift.date.slice(0, 7)));
    const dayTokens = shifts.map((shift) => {
      const label = distinctMonths.size > 1
        ? shortDateLabel(shift.date)
        : String(Number(shift.date.slice(-2)));
      const h = roundHours(shift.hours);
      const token = shiftToken(shift.type, h);
      return token ? `${label} (${token})` : label;
    });
    if (distinctMonths.size === 1) {
      const onlyMonth = [...distinctMonths][0];
      return `${kindLabel} ${monthLabel(onlyMonth)}, dias: ${dayTokens.join(", ")}`;
    }
    const prefix = week
      ? `${kindLabel} semana ${week.index} (${shortDateLabel(week.start)} a ${shortDateLabel(week.end)})`
      : `${kindLabel} ${monthLabel(month)}`;
    return `${prefix}, dias: ${dayTokens.join(", ")}`;
  }

  function firstAvailablePersonInPeriod(period) {
    return store.people.find((person) => (
      receiptShiftsForPeriod(person.id, period).some((shift) => !isReceiptIssued(shift.id))
    )) || store.people[0] || null;
  }

  function ensureReceiptDraft() {
    const period = selectedReceiptPeriod();
    const activePeriodKey = `${period.start}|${period.end}`;
    const editing = findEditingReceipt();

    if (editing) {
      receiptDraft.personId = editing.personId;
      receiptDraft.month = selectedMonth;
      receiptDraft.periodKey = activePeriodKey;
      const person = store.people.find((entry) => entry.id === editing.personId) || null;
      if (!receiptDraft.customReason) {
        const available = person ? receiptShiftsForPeriod(person.id, period, true).filter((shift) => !isReceiptIssued(shift.id)) : [];
        const selected = receiptDraft.checkedIds === null
          ? available
          : available.filter((shift) => receiptDraft.checkedIds.has(shift.id));
        receiptDraft.reason = buildDefaultReason(selected, selectedMonth);
      }
      if (!receiptDraft.date) receiptDraft.date = editing.date || localDateString();
      if (!receiptDraft.city) receiptDraft.city = editing.city || store.settings.city || "Pardinho";
      return person;
    }

    const monthChanged = receiptDraft.month !== selectedMonth;
    const periodChanged = receiptDraft.periodKey !== activePeriodKey;
    let person = store.people.find((entry) => entry.id === receiptDraft.personId) || null;

    if (!person || monthChanged || periodChanged) {
      const currentHasPending = person
        ? receiptShiftsForPeriod(person.id, period).some((shift) => !isReceiptIssued(shift.id))
        : false;
      if (!person || !currentHasPending) {
        person = firstAvailablePersonInPeriod(period);
      }
      receiptDraft.personId = person ? person.id : "";
      receiptDraft.month = selectedMonth;
      receiptDraft.periodKey = activePeriodKey;
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      const available = person ? receiptShiftsForPeriod(person.id, period).filter((shift) => !isReceiptIssued(shift.id)) : [];
      receiptDraft.reason = buildDefaultReason(available, selectedMonth);
    }

    if (!receiptDraft.date) receiptDraft.date = localDateString();
    if (!receiptDraft.city) receiptDraft.city = store.settings.city || "Pardinho";

    return person;
  }

  function getSelectedReceiptShifts(person) {
    const period = selectedReceiptPeriod();
    if (!person) return { available: [], selected: [], period };
    const available = receiptShiftsForPeriod(person.id, period, Boolean(findEditingReceipt())).filter((shift) => !isReceiptIssued(shift.id));
    if (receiptDraft.checkedIds === null) {
      return { available, selected: available, period };
    }
    const selected = available.filter((shift) => receiptDraft.checkedIds.has(shift.id));
    return { available, selected, period };
  }

  function periodRosterSection(period) {
    if (!store.people.length) return "";
    const entries = store.people.map((person) => {
      const all = receiptShiftsForPeriod(person.id, period);
      if (!all.length) return null;
      const pending = all.filter((shift) => !isReceiptIssued(shift.id));
      const issuedNumbers = [...new Set(all.map((shift) => receiptForShift(shift.id)?.number).filter(Boolean))];
      const pendingAmount = roundMoney(pending.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
      const totalAmount = roundMoney(all.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
      return { person, all, pending, issuedNumbers, pendingAmount, totalAmount };
    }).filter(Boolean);

    const body = entries.length
      ? `<div class="weekly-queue">${entries.map(({ person, all, pending, issuedNumbers, pendingAmount, totalAmount }) => {
        const dayText = all.map((shift) => {
          const d = Number(shift.date.slice(-2));
          const h = roundHours(shift.hours);
          if (shift.type === "DN" && h > 0) return `${d} (DN+${formatHoursShort(h)})`;
          if (shift.type === "DN") return `${d} (DN)`;
          if (shift.type === "D" || shift.type === "N") return `${d} (${shiftShortLabel(shift.type, h)})`;
          if (shift.type && h > 0) return `${d} (+${formatHoursShort(h)})`;
          if (!shift.type && h > 0) return `${d} (${formatHoursShort(h)})`;
          return String(d);
        }).join(", ");
        const isActive = person.id === receiptDraft.personId;
        const badge = pending.length
          ? `<span class="status-pill">${pending.length} pendente(s)</span>`
          : `<span class="status-pill paid">Emitido nº ${issuedNumbers.join(", ")}</span>`;
        const actions = pending.length
          ? `<div class="actions"><button class="btn outline small" type="button" data-select-period-person="${escapeHTML(person.id)}">Selecionar</button><button class="btn small" type="button" data-emit-period-person="${escapeHTML(person.id)}" ${pendingAmount <= 0 ? "disabled" : ""}>Emitir ${money(pendingAmount)}</button></div>`
          : "";
        return `<div class="weekly-card ${isActive ? "active" : ""}"><div class="weekly-card-top"><div><strong>${escapeHTML(person.name)}</strong><div class="weekly-card-meta">${escapeHTML(person.role || "Sem função")} · Dias: ${escapeHTML(dayText)}</div></div>${badge}</div><div class="weekly-card-top"><strong>${money(pending.length ? pendingAmount : totalAmount)}</strong>${actions}</div></div>`;
      }).join("")}</div>`
      : `<div class="empty">Nenhum funcionário tem diárias ou horas em ${escapeHTML(receiptPeriodLabel(period))}.</div>`;

    return `<section class="card section"><div class="section-head"><div><h2>Equipe · ${escapeHTML(receiptPeriodLabel(period))}</h2><p>Confira os lançamentos no período e emita recibos individuais.</p></div></div>${body}</section>`;
  }

  function receiptForm() {
    if (!store.people.length) {
      return '<section class="card section"><div class="section-head"><div><h2>Emitir recibo</h2><p>Escolha o período e as diárias ainda não incluídas em outro recibo.</p></div></div><div class="empty">Cadastre pessoas na aba Equipe antes de emitir recibos.</div></section>';
    }

    const person = ensureReceiptDraft();
    const editing = findEditingReceipt();
    const { available, selected, period } = getSelectedReceiptShifts(person);
    const amount = roundMoney(selected.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
    const hasMissingRate = selected.some((shift) => shiftHasZeroRate(person, shift.type, shift.hours));

    const periodHeading = `Diárias e horas disponíveis · ${receiptPeriodLabel(period)}`;

    const shiftOptions = available.length
      ? available.map((shift) => {
        const isChecked = receiptDraft.checkedIds === null || receiptDraft.checkedIds.has(shift.id);
        const shiftValue = shiftAmount(person, shift.type, shift.hours);
        return `<label class="shift-option"><input type="checkbox" data-receipt-shift value="${escapeHTML(shift.id)}" ${isChecked ? "checked" : ""}><span>${dateLabel(shift.date)} · ${escapeHTML(shiftTypeLabel(shift.type, shift.hours))}</span><strong>${money(shiftValue)}</strong></label>`;
      }).join("")
      : `<div class="empty">Não há diárias ou horas pendentes para ${escapeHTML(person?.name || "este funcionário")} neste período.</div>`;

    const toggleAllBtn = available.length
      ? `<button class="button-link" type="button" data-toggle-all-shifts>${selected.length === available.length ? "Desmarcar todas" : "Selecionar todas"}</button>`
      : "";

    let rateHint = "";
    if (selected.length && amount <= 0) {
      rateHint = '<p class="helper" style="color:#aa4031">Configure um valor de diária ou hora maior que zero na aba Equipe antes de emitir este recibo.</p>';
    } else if (selected.length && hasMissingRate) {
      rateHint = '<p class="helper" style="color:#845308">Atenção: há lançamento(s) selecionado(s) com valor de dia, noite ou hora zerado (R$ 0,00) na aba Equipe.</p>';
    }

    const personOptions = store.people.map((entry) => {
      const pending = receiptShiftsForPeriod(entry.id, period).filter((shift) => !isReceiptIssued(shift.id));
      const pendingValue = roundMoney(pending.reduce((sum, shift) => sum + shiftAmount(entry, shift.type, shift.hours), 0));
      const countText = pending.length
        ? ` — ${pending.length} pendente(s) (${money(pendingValue)})`
        : " — sem pendentes";
      return `<option value="${escapeHTML(entry.id)}" ${entry.id === person?.id ? "selected" : ""}>${escapeHTML(entry.name)}${entry.role ? ` · ${escapeHTML(entry.role)}` : ""}${escapeHTML(countText)}</option>`;
    }).join("");

    const formTitle = editing
      ? `Editando Recibo nº ${editing.number} · ${escapeHTML(editing.personName)}`
      : "Emitir recibo";
    const formSubtitle = editing
      ? "Adicione ou remova diárias abaixo (ou clique em Ajustar dias na Escala) e salve para reemitir este recibo."
      : "Confira os lançamentos trabalhados no intervalo escolhido; apenas os dias selecionados serão incluídos.";
    const formTopActions = editing
      ? `<div class="actions"><button class="btn outline small" type="button" data-page="escala">Ajustar dias na Escala</button><button class="btn outline small" type="button" data-cancel-edit-receipt>Cancelar edição</button></div>`
      : "";
    const submitLabel = editing
      ? `Salvar e reemitir recibo nº ${editing.number}`
      : `Emitir recibo nº ${store.nextReceiptNo}`;
    const cancelBtn = editing
      ? `<button class="btn outline" type="button" data-cancel-edit-receipt>Cancelar</button>`
      : "";

    const rosterSection = periodRosterSection(period);
    return `<section class="card section"><div class="section-head"><div><h2>${formTitle}</h2><p>${formSubtitle}</p></div>${formTopActions}</div><form id="receipt-form"><div class="receipt-form"><div><div class="field"><label for="receipt-person">Funcionário</label><select id="receipt-person" data-receipt-person ${editing ? "disabled" : ""}>${personOptions}</select></div><div class="field"><label for="receipt-reason">Referente a</label><input id="receipt-reason" name="reason" value="${escapeHTML(receiptDraft.reason)}" required></div><div class="form-grid"><div class="field wide"><label for="receipt-date">Data do recibo</label><input id="receipt-date" name="date" type="date" value="${escapeHTML(receiptDraft.date)}" required></div><div class="field wide"><label for="receipt-city">Cidade</label><input id="receipt-city" name="city" value="${escapeHTML(receiptDraft.city)}" required></div></div><div class="receipt-total"><span>Valor total</span><strong data-receipt-total>${money(amount)}</strong></div><div data-receipt-rate-hint>${rateHint}</div><div class="actions"><button class="btn" type="submit" ${!selected.length || amount <= 0 ? "disabled" : ""}>${submitLabel}</button>${cancelBtn}</div></div><div><div class="shift-options-head"><h3>${escapeHTML(periodHeading)}</h3>${toggleAllBtn}</div><div class="shift-options">${shiftOptions}</div></div></div></form></section>${rosterSection}`;
  }

  function filteredReceipts() {
    const records = [...store.receipts].sort((a, b) => b.number - a.number);
    const period = selectedReceiptPeriod();
    if (receiptHistoryFilter === "period") {
      return records.filter((receipt) => (
        (Array.isArray(receipt.shifts) && receipt.shifts.some((shift) => shift.date >= period.start && shift.date <= period.end))
        || (String(receipt.date || "") >= period.start && String(receipt.date || "") <= period.end)
      ));
    }
    if (receiptHistoryFilter === "month") {
      return records.filter((receipt) => (
        (Array.isArray(receipt.shifts) && receipt.shifts.some((shift) => String(shift.date || "").startsWith(`${selectedMonth}-`)))
        || String(receipt.date || "").startsWith(`${selectedMonth}-`)
      ));
    }
    return records;
  }

  function receiptPreviewMarkup(records) {
    const chosen = records.find((receipt) => receipt.id === selectedReceiptId) || records[0];
    if (!chosen) return "";
    const personSignature = `${chosen.personName}${chosen.role ? ` · ${chosen.role}` : ""}${chosen.document ? ` · ${chosen.document}` : ""}`;
    return `<section class="card section"><div class="section-head"><div><h2>Prévia do Recibo nº ${chosen.number}</h2><p>${escapeHTML(chosen.personName)}${chosen.role ? ` · ${escapeHTML(chosen.role)}` : ""}</p></div><div class="actions"><button class="btn outline" type="button" data-edit-receipt="${escapeHTML(chosen.id)}">Voltar e editar</button><button class="btn secondary" data-print-receipt="${escapeHTML(chosen.id)}">Imprimir recibo / PDF</button><button class="btn danger" data-delete-receipt="${escapeHTML(chosen.id)}">Excluir recibo</button></div></div><div class="receipt-preview"><div class="receipt-preview-head"><div class="receipt-box-group"><strong>RECIBO Nº</strong><span class="receipt-gray-box">${chosen.number}</span></div><div class="receipt-box-group"><strong>VALOR</strong><span class="receipt-gray-box">${money(chosen.amount)}</span></div></div><div class="receipt-line-row"><span>Recebi(emos) de</span><span class="receipt-underline">${escapeHTML(chosen.payer || "")}</span></div><div class="receipt-line-row"><span>O valor de</span><span class="receipt-underline">${escapeHTML(chosen.amountWords.toLocaleUpperCase("pt-BR"))}</span></div><div class="receipt-line-row"><span>Correspondente a</span><span class="receipt-underline receipt-multiline">${escapeHTML(chosen.reason)}</span></div><div class="receipt-date-right">${escapeHTML(chosen.city)}, ${escapeHTML(longDateLabel(chosen.date))}</div><div class="receipt-line-row"><span>Nome / Função</span><span class="receipt-underline">${escapeHTML(personSignature)}</span></div><div class="receipt-line-row"><span>Assinatura</span><span class="receipt-underline" style="border-bottom-style:dotted"></span></div></div></section>`;
  }

  function renderReceipts() {
    const period = selectedReceiptPeriod();
    const records = filteredReceipts();
    const validIds = new Set(store.receipts.map((entry) => entry.id));
    selectedPrintIds = new Set([...selectedPrintIds].filter((id) => validIds.has(id)));
    const selectedInView = records.filter((entry) => selectedPrintIds.has(entry.id));

    const filterTitle = receiptHistoryFilter === "period"
      ? receiptPeriodLabel(period)
      : receiptHistoryFilter === "month"
        ? monthLabel()
        : "Todos os meses";

    const history = records.length
      ? `<div class="receipt-list">${records.map((receipt) => {
        const isChecked = selectedPrintIds.has(receipt.id);
        return `<div class="receipt-row ${isChecked ? "selected" : ""}"><label class="receipt-row-main"><input type="checkbox" data-print-select="${escapeHTML(receipt.id)}" ${isChecked ? "checked" : ""}><div><strong>Recibo nº ${receipt.number} · ${escapeHTML(receipt.personName)}</strong><small>${escapeHTML(receipt.reason)} · Emitido em ${dateLabel(receipt.date)}</small></div></label><div class="actions"><strong>${money(receipt.amount)}</strong><button class="btn outline small" data-open-receipt="${escapeHTML(receipt.id)}">Visualizar</button><button class="btn outline small" type="button" data-edit-receipt="${escapeHTML(receipt.id)}">Editar</button><button class="btn secondary small" data-print-receipt="${escapeHTML(receipt.id)}">Imprimir / PDF</button><button class="btn danger small" data-delete-receipt="${escapeHTML(receipt.id)}">Excluir</button></div></div>`;
      }).join("")}</div>`
      : `<div class="empty">Nenhum recibo emitido para "${escapeHTML(filterTitle)}".</div>`;

    const selectionBar = records.length
      ? `<div class="toolbar" style="margin-bottom:12px"><div class="actions"><button class="btn small" type="button" data-print="selected-receipts" ${selectedPrintIds.size ? "" : "disabled"}>Imprimir selecionados (${selectedPrintIds.size})</button><button class="btn outline small" type="button" data-select-print-batch="4">Selecionar até 4</button><button class="btn outline small" type="button" data-select-print-batch="all">Selecionar todos (${records.length})</button>${selectedPrintIds.size ? '<button class="button-link" type="button" data-select-print-batch="none">Limpar seleção</button>' : ""}</div><span class="helper" style="margin:0">${selectedInView.length ? `${selectedInView.length} selecionado(s) nesta lista · cabem até 4 por folha A4` : "Marque até 4 recibos para imprimir juntos na mesma folha A4"}</span></div>`
      : "";

    const filterButtons = store.receipts.length
      ? `<div class="actions"><button class="btn ${receiptHistoryFilter === "period" ? "secondary" : "outline"} small" type="button" data-receipt-filter="period">Período selecionado</button><button class="btn ${receiptHistoryFilter === "month" ? "secondary" : "outline"} small" type="button" data-receipt-filter="month">Mês inteiro</button><button class="btn ${receiptHistoryFilter === "all" ? "secondary" : "outline"} small" type="button" data-receipt-filter="all">Todos</button><button class="btn danger small" type="button" data-delete-all-receipts>Excluir todos</button></div>`
      : "";

    return `${pageHeader("Recibos", "Emita recibos dos dias trabalhados em um intervalo escolhido ou no mês inteiro.", `${monthPicker()}<button class="btn outline" data-print="all-receipts" ${records.length ? "" : "disabled"}>Imprimir todos (${records.length})</button>`)}${receiptPeriodControls()}${receiptForm()}<div data-receipt-preview-box>${receiptPreviewMarkup(records)}</div><section class="card section"><div class="section-head"><div><h2>Recibos emitidos · ${escapeHTML(filterTitle)}</h2><p>Marque os recibos desejados e clique em Imprimir selecionados para colocar até 4 na mesma folha sulfite.</p></div>${filterButtons}</div>${selectionBar}${history}</section>`;
  }

  function teamListMarkup() {
    if (!store.people.length) {
      return '<div class="empty">Cadastre a equipe para começar sua escala.</div>';
    }
    const filtered = store.people.filter((person) => matchesPersonFilter(person, teamQuery));
    if (!filtered.length) {
      return `<div class="empty">Nenhum funcionário encontrado para "${escapeHTML(teamQuery)}".</div>`;
    }
    return `<div class="team-list">${filtered.map((person) => `<div class="team-row"><div><div class="person-name">${escapeHTML(person.name)}</div><div class="person-meta">${escapeHTML(person.role || "Função não informada")}${person.defaultShiftType ? ` · Turno: ${escapeHTML(shiftShortLabel(person.defaultShiftType))}` : ""}${person.document ? ` · CPF/RG ${escapeHTML(person.document)}` : ""}</div></div><div class="rates"><span class="rate">Dia <strong>${money(person.rateDay)}</strong></span><span class="rate">Noite <strong>${money(person.rateNight)}</strong></span><span class="rate">Hora <strong>${money(person.rateHour)}</strong></span><button class="btn outline small" data-edit-person="${escapeHTML(person.id)}">Editar</button><button class="btn danger small" data-remove-person="${escapeHTML(person.id)}">Remover</button></div></div>`).join("")}</div>`;
  }

  function renderTeam() {
    const searchToolbar = store.people.length
      ? `<div class="toolbar"><input class="search-input" type="search" data-team-search value="${escapeHTML(teamQuery)}" placeholder="Buscar funcionário por nome ou função..." aria-label="Buscar funcionário"></div>`
      : "";
    return `${pageHeader("Equipe", "Cadastre os funcionários, funções e valores das diárias e da hora trabalhada.")}<section class="card section"><div class="section-head"><div><h2>Valores gerais da equipe</h2><p>Aplicar atualiza os valores de todas as pessoas cadastradas. Depois, você pode ajustar qualquer funcionário manualmente.</p></div></div><form id="team-rates-form"><div class="form-grid"><div class="field"><label for="team-day-rate">Valor geral do dia (R$)</label><input id="team-day-rate" name="rateDay" type="number" min="0" step="0.01" value="${escapeHTML(store.settings.generalRateDay)}" required></div><div class="field"><label for="team-night-rate">Valor geral da noite (R$)</label><input id="team-night-rate" name="rateNight" type="number" min="0" step="0.01" value="${escapeHTML(store.settings.generalRateNight)}" required></div><div class="field"><label for="team-hour-rate">Valor geral da hora (R$)</label><input id="team-hour-rate" name="rateHour" type="number" min="0" step="0.01" value="${escapeHTML(store.settings.generalRateHour)}" required></div></div><button class="btn" type="submit">Aplicar valores à equipe</button></form></section><section class="card section"><div class="section-head"><div><h2 data-person-form-title>Adicionar funcionário</h2><p>Os valores de dia, noite e hora podem ser diferentes; dobras (DN) somam dia + noite e horas extras somam ao valor da hora.</p></div></div><form id="person-form"><input type="hidden" name="id"><div class="form-grid"><div class="field"><label for="person-name">Nome *</label><input id="person-name" name="name" autocomplete="name" required></div><div class="field"><label for="person-role">Função</label><input id="person-role" name="role" placeholder="Ex.: Garçom"></div><div class="field"><label for="person-shift-type">Turno principal</label><select id="person-shift-type" name="defaultShiftType"><option value="">Não informado</option><option value="D">Dia</option><option value="N">Noite</option><option value="DN">Ambos / Dobra</option></select></div><div class="field"><label for="person-document">CPF/RG (opcional)</label><input id="person-document" name="document"></div><div class="field"><label for="person-day">Diária de dia (R$) *</label><input id="person-day" name="rateDay" type="number" min="0" step="0.01" value="${escapeHTML(store.settings.generalRateDay)}" required></div><div class="field"><label for="person-night">Diária de noite (R$) *</label><input id="person-night" name="rateNight" type="number" min="0" step="0.01" value="${escapeHTML(store.settings.generalRateNight)}" required></div><div class="field"><label for="person-hour">Valor da hora (R$) *</label><input id="person-hour" name="rateHour" type="number" min="0" step="0.01" value="${escapeHTML(store.settings.generalRateHour)}" required></div></div><div class="actions"><button class="btn" type="submit" data-person-submit>Adicionar funcionário</button><button class="btn outline" type="button" data-cancel-edit hidden>Cancelar edição</button></div></form></section><section class="card section"><div class="section-head"><div><h2>Funcionários cadastrados</h2><p>${store.people.length} pessoa(s) na equipe.</p></div></div>${searchToolbar}<div data-team-list>${teamListMarkup()}</div></section>`;
  }

  function renderAdmin() {
    if (authState.role !== "adm") {
      return '<section class="card section"><div class="empty">Acesso restrito ao administrador.</div></section>';
    }
    const clubOptions = MOMENTUM_CLUBS.map((club) => (
      `<option value="${escapeHTML(club.id)}" ${admFormDraft.presetId === club.id ? "selected" : ""}>${escapeHTML(club.enterprise)} · ${escapeHTML(club.clubName)} (${escapeHTML(club.city)})</option>`
    )).join("");

    const isEditing = Boolean(admEditingUsername);
    const userRows = admUsers.length
      ? admUsers.map((entry) => {
        const clubInfo = [entry.enterprise, entry.clubName].filter(Boolean).join(" · ") || "—";
        const updatedLabel = entry.updatedAt ? new Date(entry.updatedAt).toLocaleString("pt-BR") : "—";
        return `<tr>
          <td><strong>${escapeHTML(entry.username)}</strong> <span class="badge-role ${entry.role === "adm" ? "adm" : ""}">${escapeHTML(entry.role)}</span></td>
          <td>${escapeHTML(clubInfo)}<div class="sub-cell">${escapeHTML(entry.city || "—")}</div></td>
          <td>${escapeHTML(entry.payer || "—")}${entry.cnpj ? `<div class="sub-cell">CNPJ: ${escapeHTML(entry.cnpj)}</div>` : ""}</td>
          <td class="numeric">${entry.peopleCount}</td>
          <td class="numeric">${entry.receiptsCount}</td>
          <td>${escapeHTML(updatedLabel)}</td>
          <td><div class="actions"><button class="btn outline small" type="button" data-adm-edit-user="${escapeHTML(entry.username)}">Editar</button>${entry.username !== "adm" ? `<button class="btn danger small" type="button" data-adm-delete-user="${escapeHTML(entry.username)}">Excluir</button>` : ""}</div></td>
        </tr>`;
      }).join("")
      : `<tr><td colspan="7" style="text-align:center;padding:18px;color:var(--muted)">${admLoading ? "Carregando usuários..." : "Nenhum usuário encontrado."}</td></tr>`;

    const clubRefRows = MOMENTUM_CLUBS.map((club) => (
      `<tr><td>${escapeHTML(club.clubName)}</td><td>${escapeHTML(club.enterprise)}</td><td>${escapeHTML(club.city)}</td><td>${escapeHTML(club.cnpj)}</td></tr>`
    )).join("");

    return `${pageHeader("Painel ADM · Usuários e Clubes", "Crie acessos individuais para cada clube/cessionário e configure exatamente quem aparece no campo 'Recebi(emos) de' do recibo.", '<button class="btn outline" type="button" data-adm-refresh>Atualizar lista</button>')}
    <section class="card section">
      <div class="adm-info-box">
        <strong>Referência oficial Momentum / SLIM:</strong><br>
        • <strong>Momentum Empreendimentos Imobiliários Ltda.:</strong> CNPJ <code>${MOMENTUM_CNPJ}</code><br>
        • <strong>SLIM (Sistema de Lazer Integrado — 13 clubes):</strong> CNPJ <code>${SLIM_CNPJ}</code><br>
        • <strong>Cessionários individuais</strong> (restaurantes/lanchonetes terceirizados de cada clube, como <em>ANDRIEA CLEMENTE DA SILA SEVERINI</em> em Pardinho) não são divulgados em lista única pública pela Momentum; preencha o nome e o CNPJ do cessionário abaixo ao criar o acesso para sair correto no recibo.
      </div>
      <div class="section-head"><div><h2>${isEditing ? `Editando usuário: ${escapeHTML(admEditingUsername)}` : "Criar novo usuário"}</h2><p>${isEditing ? "Atualize o cessionário, clube, cidade ou defina uma nova senha." : "Escolha o clube da Momentum/SLIM ou preencha manualmente o cessionário que aparecerá nos recibos."}</p></div></div>
      <form id="adm-user-form">
        <input type="hidden" name="mode" value="${isEditing ? "update" : "create"}">
        <div class="form-grid">
          <div class="field wide">
            <label for="adm-club-preset">Selecionar Clube / Empreendimento Momentum</label>
            <select id="adm-club-preset" data-adm-club-preset>
              <option value="">Personalizado / escolher manualmente...</option>
              ${clubOptions}
            </select>
          </div>
          <div class="field">
            <label for="adm-enterprise">Empreendimento</label>
            <input id="adm-enterprise" name="enterprise" value="${escapeHTML(admFormDraft.enterprise)}" placeholder="Ex.: Ninho Verde II Eco Residence">
          </div>
          <div class="field">
            <label for="adm-club-name">Nome do Clube</label>
            <input id="adm-club-name" name="clubName" value="${escapeHTML(admFormDraft.clubName)}" placeholder="Ex.: Clube de Campo Ninho Verde II">
          </div>
          <div class="field">
            <label for="adm-city">Cidade padrão</label>
            <input id="adm-city" name="city" value="${escapeHTML(admFormDraft.city)}" required>
          </div>
          <div class="field wide">
            <label for="adm-cessionario">Cessionário / Empresa (aparece no recibo em "Recebi(emos) de") *</label>
            <input id="adm-cessionario" name="cessionario" value="${escapeHTML(admFormDraft.cessionario)}" placeholder="Ex.: ANDREIA CLEMENTE DA SILVA SEVERINI LTDA" required>
          </div>
          <div class="field">
            <label for="adm-cnpj">CNPJ do Cessionário (digite 14 dígitos para buscar o nome)</label>
            <div class="password-field-row">
              <input id="adm-cnpj" name="cnpj" data-adm-cnpj value="${escapeHTML(admFormDraft.cnpj)}" placeholder="00.000.000/0001-00">
              <button class="btn outline small" type="button" data-adm-lookup-cnpj>Buscar</button>
            </div>
          </div>
          <div class="field">
            <label for="adm-username">Usuário de login *</label>
            <input id="adm-username" name="username" value="${escapeHTML(admEditingUsername)}" placeholder="ex.: joao.nv2" ${isEditing ? "readonly" : "required"}>
          </div>
          <div class="field">
            <label for="adm-password">${isEditing ? "Nova senha (deixe em branco para manter)" : "Senha de acesso *"}</label>
            <input id="adm-password" name="password" type="password" placeholder="${isEditing ? "Manter senha atual" : "Mínimo 3 caracteres"}" ${isEditing ? "" : "required"}>
          </div>
          ${isEditing ? "" : `<div class="field"><label for="adm-seed-mode">Base inicial do usuário</label><select id="adm-seed-mode" name="seedMode"><option value="empty">Planilha vazia (0 funcionários - recomendado)</option><option value="template">Com equipe modelo do Marcos (37 funcionários)</option></select></div>`}
        </div>
        <div class="actions">
          <button class="btn" type="submit">${isEditing ? "Salvar alterações do usuário" : "Criar usuário e banco"}</button>
          ${isEditing ? '<button class="btn outline" type="button" data-adm-cancel-edit>Cancelar edição</button>' : ""}
        </div>
      </form>
    </section>
    <section class="card section">
      <div class="section-head"><div><h2>Usuários cadastrados (${admUsers.length})</h2><p>Cada usuário possui banco de dados isolado no Neon Postgres.</p></div></div>
      <div class="table-scroll"><table class="data-table"><thead><tr><th>Usuário</th><th>Clube / Empreendimento</th><th>Pagador no Recibo (Cessionário)</th><th class="numeric">Equipe</th><th class="numeric">Recibos</th><th>Atualizado em</th><th>Ações</th></tr></thead><tbody>${userRows}</tbody></table></div>
    </section>
    <section class="card section">
      <div class="section-head"><div><h2>Catálogo dos 13 Clubes SLIM · Momentum</h2><p>Consulte rapidamente os empreendimentos, cidades e CNPJ base do SLIM.</p></div></div>
      <div class="table-scroll"><table class="data-table"><thead><tr><th>Clube</th><th>Empreendimento</th><th>Cidade</th><th>CNPJ SLIM</th></tr></thead><tbody>${clubRefRows}</tbody></table></div>
    </section>`;
  }

  function renderSettings() {
    return `${pageHeader("Configurações", "Dados usados nos recibos, numeração e backup do sistema.")}<section class="card section"><h2>Dados de pagamento e numeração</h2><form id="settings-form"><div class="form-grid"><div class="field wide"><label for="payer">Quem está pagando / empresa</label><input id="payer" name="payer" value="${escapeHTML(store.settings.payer)}" placeholder="Nome da empresa ou responsável"></div><div class="field wide"><label for="company-password">Senha para alterar o nome da empresa</label><div class="password-field-row"><input id="company-password" name="companyPassword" type="password" autocomplete="off" aria-label="Senha para alterar o nome da empresa"><button class="btn outline" type="button" data-toggle-company-password aria-pressed="false">Ver senha</button></div></div><div class="field"><label for="city">Cidade padrão</label><input id="city" name="city" value="${escapeHTML(store.settings.city)}" required></div><div class="field"><label for="next-receipt-no">Próximo nº do recibo</label><input id="next-receipt-no" name="nextReceiptNo" type="number" min="1" step="1" value="${store.nextReceiptNo}" required></div></div><button class="btn" type="submit">Salvar configurações</button></form><div class="hint-box">Os dados ficam sincronizados automaticamente com o banco de dados na nuvem (${escapeHTML(authState.username || "usuário")}). Para gerar um PDF, use os botões de impressão e escolha “Salvar como PDF” na janela de impressão.</div></section><section class="card section"><div class="section-head"><div><h2>Banco de dados na nuvem</h2><p>Puxe os dados atuais do servidor, envie os dados salvos neste navegador ou resete o banco para o padrão inicial.</p></div></div><div class="actions"><button class="btn secondary" type="button" data-pull-cloud>Puxar dados atuais do banco</button><button class="btn outline" type="button" data-sync-local-cloud>Enviar dados deste navegador para o banco</button><button class="btn danger" type="button" data-reset-store>Resetar banco de dados</button></div></section><section class="card section"><div class="section-head"><div><h2>Backup e restauração</h2><p>Exporte um arquivo JSON para guardar cópia de segurança ou transferir para outro computador.</p></div></div><div class="actions"><button class="btn secondary" type="button" data-export-backup>Exportar backup (JSON)</button><label class="btn outline" style="margin:0">Importar backup (JSON)<input type="file" accept=".json,application/json" data-import-backup hidden></label></div></section>`;
  }

  function integerWords(number) {
    const units = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];
    const teens = ["dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
    const tens = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
    const hundreds = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
    const underThousand = (value) => {
      if (value === 0) return "";
      if (value === 100) return "cem";
      const parts = [];
      const hundred = Math.floor(value / 100);
      const remainder = value % 100;
      if (hundred) parts.push(hundreds[hundred]);
      if (remainder >= 10 && remainder < 20) parts.push(teens[remainder - 10]);
      else {
        const ten = Math.floor(remainder / 10);
        const unit = remainder % 10;
        if (ten) parts.push(tens[ten]);
        if (unit) parts.push(units[unit]);
      }
      return parts.join(" e ");
    };
    if (number === 0) return "zero";
    if (number > 999999999) return String(number);
    const millions = Math.floor(number / 1000000);
    const thousands = Math.floor((number % 1000000) / 1000);
    const remainder = number % 1000;
    const groups = [];
    if (millions) groups.push(`${millions === 1 ? "um milhão" : `${underThousand(millions)} milhões`}`);
    if (thousands) groups.push(thousands === 1 ? "mil" : `${underThousand(thousands)} mil`);
    if (remainder) groups.push(underThousand(remainder));
    return groups.join(" e ");
  }

  function amountInWords(value) {
    const cents = Math.round(Number(value || 0) * 100);
    const reais = Math.floor(cents / 100);
    const centavos = cents % 100;
    if (reais === 0 && centavos > 0) {
      return `${integerWords(centavos)} ${centavos === 1 ? "centavo" : "centavos"}`;
    }
    const needsDe = reais >= 1000000 && reais % 1000000 === 0;
    const realText = `${integerWords(reais)} ${needsDe ? "de reais" : (reais === 1 ? "real" : "reais")}`;
    return centavos ? `${realText} e ${integerWords(centavos)} ${centavos === 1 ? "centavo" : "centavos"}` : realText;
  }

  function printWithHiddenIframe(html) {
    const existing = document.querySelector("#print-fallback-frame");
    if (existing) existing.remove();
    const iframe = document.createElement("iframe");
    iframe.id = "print-fallback-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);
    const frameDoc = iframe.contentWindow?.document;
    if (!frameDoc) {
      notify("Não foi possível abrir a impressão neste navegador.");
      return;
    }
    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();
    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch {
        notify("Não foi possível iniciar a impressão.");
      }
    }, 250);
  }

  function printDocument(title, content, { isReceipts = false } = {}) {
    const toolbar = isReceipts
      ? '<div class="print-toolbar"><span>Visualização de impressão · até <strong>4 recibos por folha A4</strong></span><button type="button" onclick="window.print()">Imprimir / Salvar PDF</button></div>'
      : "";
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapeHTML(title)}</title><style>
      @page{size:A4 portrait;margin:8mm 10mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111;margin:0;font-size:10.5px;line-height:1.3}
      .print-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;max-width:210mm;margin:0 auto 10px;padding:10px 14px;background:#193b32;color:#fff;border-radius:8px;font-size:12px}
      .print-toolbar button{border:0;background:#fff;color:#193b32;font-weight:bold;padding:7px 14px;border-radius:6px;cursor:pointer}
      .receipt-page{display:flex;flex-direction:column;gap:3.5mm;width:190mm;margin:0 auto}
      .receipt-page:not(:last-child){page-break-after:always;break-after:page}
      .receipt{width:190mm;max-width:100%;height:63.5mm;background:#fff;border:1.5px solid #111;border-radius:14px;padding:3mm 5.5mm;margin:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;page-break-inside:avoid;break-inside:avoid}
      .receipt-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:1.5mm}
      .receipt-head-group{display:flex;align-items:center;gap:8px}
      .receipt-head-label{font-size:14px;font-weight:bold}
      .receipt-box{background:#dcdedf;padding:1mm 4mm;min-width:23mm;text-align:center;font-size:13.5px;font-weight:bold;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .receipt-row{display:flex;align-items:baseline;gap:6px;margin:1mm 0}
      .receipt-row-label{white-space:nowrap;font-weight:bold}
      .receipt-line{flex:1;min-width:0;border-bottom:1px solid #222;padding:0 5px 1px;min-height:4mm;word-break:break-word}
      .receipt-line.multiline{border-bottom:0;line-height:4mm;background-image:linear-gradient(to bottom,transparent calc(4mm - 1px),#222 calc(4mm - 1px));background-size:100% 4mm;background-repeat:repeat-y}
      .receipt-line.dotted{border-bottom-style:dotted}
      .receipt-right{text-align:right;font-weight:bold;margin:0;white-space:nowrap}
      .report h1{font-size:21px;margin:0 0 5px}.report p{color:#444}.report table{width:100%;border-collapse:collapse;font-size:11px}.report th,.report td{padding:7px 8px;border:1px solid #ccc;text-align:left}.report th{background:#f0f2f0}.report td.num,.report th.num{text-align:right}.report .total{font-weight:bold}.report .metrics{display:flex;gap:12px;margin:14px 0}.report .metrics div{border:1px solid #ccc;padding:9px;flex:1}.report .metrics strong{display:block;font-size:15px;margin-top:4px}
      @media screen{body{padding:14px;background:#dfe4e1}.receipt-page{width:210mm;min-height:297mm;padding:8mm 10mm;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.12);margin:0 auto 16px}.report{max-width:190mm;margin:0 auto;background:#fff;padding:16px;border-radius:8px}}
      @media print{body{background:#fff;padding:0}.print-toolbar{display:none}.receipt-page{width:190mm;min-height:0;padding:0;margin:0;box-shadow:none}.report{break-after:page}}
    </style></head><body>${toolbar}${content}</body></html>`;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      printWithHiddenIframe(html);
      return;
    }
    try {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      const triggerPrint = () => {
        setTimeout(() => {
          try {
            printWindow.focus();
            printWindow.print();
          } catch {
            // Ignored if window was closed by user
          }
        }, 250);
      };
      if (printWindow.document.readyState === "complete") {
        triggerPrint();
      } else {
        printWindow.addEventListener("load", triggerPrint, { once: true });
      }
    } catch {
      printWithHiddenIframe(html);
    }
  }

  function receiptMarkup(receipt) {
    const personSignature = `${receipt.personName}${receipt.role ? ` · ${receipt.role}` : ""}${receipt.document ? ` · ${receipt.document}` : ""}`;
    return `<article class="receipt"><div class="receipt-head"><div class="receipt-head-group"><span class="receipt-head-label">RECIBO Nº</span><span class="receipt-box">${receipt.number}</span></div><div class="receipt-head-group"><span class="receipt-head-label">VALOR</span><span class="receipt-box">${escapeHTML(money(receipt.amount))}</span></div></div><div class="receipt-row"><span class="receipt-row-label">Recebi(emos) de</span><span class="receipt-line">${escapeHTML(receipt.payer || "")}</span></div><div class="receipt-row"><span class="receipt-row-label">O valor de</span><span class="receipt-line">${escapeHTML(receipt.amountWords.toLocaleUpperCase("pt-BR"))}</span></div><div class="receipt-row"><span class="receipt-row-label">Correspondente a</span><span class="receipt-line multiline">${escapeHTML(receipt.reason)}</span></div><p class="receipt-right">${escapeHTML(receipt.city)}, ${escapeHTML(longDateLabel(receipt.date))}</p><div class="receipt-row"><span class="receipt-row-label">Nome / Função</span><span class="receipt-line">${escapeHTML(personSignature)}</span></div><div class="receipt-row"><span class="receipt-row-label">Assinatura</span><span class="receipt-line dotted"></span></div></article>`;
  }

  function receiptPagesMarkup(records) {
    const pages = [];
    for (let i = 0; i < records.length; i += 4) {
      const chunk = records.slice(i, i + 4);
      pages.push(`<section class="receipt-page">${chunk.map(receiptMarkup).join("")}</section>`);
    }
    return pages.join("");
  }

  function printReceipt(receiptId) {
    const receipt = store.receipts.find((entry) => entry.id === receiptId);
    if (!receipt) return notify("Este recibo não foi encontrado.");
    printDocument(`Recibo ${receipt.number}`, receiptPagesMarkup([receipt]), { isReceipts: true });
  }

  function printSelectedReceipts() {
    const records = store.receipts
      .filter((entry) => selectedPrintIds.has(entry.id))
      .sort((a, b) => a.number - b.number);
    if (!records.length) return notify("Marque ao menos um recibo na lista para imprimir junto.");
    printDocument(`Recibos selecionados (${records.length})`, receiptPagesMarkup(records), { isReceipts: true });
  }

  function printAllReceipts() {
    const records = filteredReceipts().sort((a, b) => a.number - b.number);
    if (!records.length) return notify("Não há recibos para imprimir neste filtro.");
    printDocument("Recibos", receiptPagesMarkup(records), { isReceipts: true });
  }

  function printSummary() {
    const week = resolveWeek(summaryWeek);
    const periodText = week ? week.label : monthLabel();
    const rows = store.people.map((person) => {
      const totals = shiftTotalsForPeriod(person.id, selectedMonth, week);
      const hoursCell = totals.hours > 0 ? formatHoursShort(totals.hours) : "0h";
      return `<tr><td>${escapeHTML(person.name)}<br><span style="color:#666">${escapeHTML(person.role || "")}</span></td><td class="num">${totals.days}</td><td class="num">${totals.nights}</td><td class="num">${totals.doubles}</td><td class="num">${escapeHTML(hoursCell)}</td><td class="num">${money(person.rateDay)}</td><td class="num">${money(person.rateNight)}</td><td class="num">${money(person.rateHour)}</td><td class="num">${money(totals.value)}</td></tr>`;
    }).join("");
    const totals = periodTotals(selectedMonth, week);
    const totalHoursCell = totals.hours > 0 ? formatHoursShort(totals.hours) : "0h";
    const payerLine = store.settings.payer ? `${escapeHTML(store.settings.payer)} · ` : "";
    const cityLine = store.settings.city ? `${escapeHTML(store.settings.city)} · ` : "";
    printDocument(
      `Resumo ${periodText}`,
      `<main class="report"><h1>Resumo de diárias e horas</h1><p>${payerLine}${cityLine}${escapeHTML(periodText)} · Emitido em ${new Date().toLocaleDateString("pt-BR")}</p><div class="metrics"><div>Pessoas<strong>${store.people.length}</strong></div><div>Diárias de dia<strong>${totals.days}</strong></div><div>Diárias de noite<strong>${totals.nights}</strong></div><div>Dobras (DN)<strong>${totals.doubles}</strong></div><div>Horas<strong>${escapeHTML(totalHoursCell)}</strong></div><div>Total a pagar<strong>${money(totals.value)}</strong></div></div><table><thead><tr><th>Funcionário / função</th><th class="num">Dia</th><th class="num">Noite</th><th class="num">Dobras</th><th class="num">Horas</th><th class="num">Valor dia</th><th class="num">Valor noite</th><th class="num">Valor hora</th><th class="num">Total</th></tr></thead><tbody>${rows}<tr class="total"><td>Total da equipe</td><td class="num">${totals.days}</td><td class="num">${totals.nights}</td><td class="num">${totals.doubles}</td><td class="num">${escapeHTML(totalHoursCell)}</td><td></td><td></td><td></td><td class="num">${money(totals.value)}</td></tr></tbody></table></main>`,
    );
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSummaryCSV() {
    if (!store.people.length) return;
    const week = resolveWeek(summaryWeek);
    const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const header = ["Recibo", "Valor", "Correspondente a", "Data", "Nome", "CPF/RG", "Extenso"];
    const lines = [header.map(csvCell).join(";")];

    const receiptInPeriod = (receipt) => {
      if (!Array.isArray(receipt.shifts) || !receipt.shifts.length) {
        return week
          ? receipt.date >= week.start && receipt.date <= week.end
          : String(receipt.date || "").startsWith(`${selectedMonth}-`);
      }
      return week
        ? receipt.shifts.some((shift) => shift.date >= week.start && shift.date <= week.end)
        : receipt.shifts.some((shift) => String(shift.date || "").startsWith(`${selectedMonth}-`));
    };

    store.people.forEach((person) => {
      const personReceipts = store.receipts
        .filter((receipt) => receipt.personId === person.id && receiptInPeriod(receipt))
        .sort((a, b) => a.number - b.number);
      const displayName = `${person.name}${person.role ? ` - ${person.role}` : ""}`;

      if (personReceipts.length) {
        personReceipts.forEach((receipt) => {
          lines.push([
            receipt.number,
            money(receipt.amount),
            receipt.reason,
            dateLabel(receipt.date),
            displayName,
            person.document || "",
            receipt.amountWords,
          ].map(csvCell).join(";"));
        });
        const unbilled = shiftsForPeriod(person.id, selectedMonth, week)
          .filter((shift) => !receiptForShift(shift.id, { ignoreEditing: false }));
        if (unbilled.length) {
          const pendingValue = roundMoney(unbilled.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
          lines.push([
            "",
            money(pendingValue),
            buildDefaultReason(unbilled, selectedMonth, week),
            dateLabel(localDateString()),
            displayName,
            person.document || "",
            amountInWords(pendingValue),
          ].map(csvCell).join(";"));
        }
      } else {
        const totals = shiftTotalsForPeriod(person.id, selectedMonth, week);
        lines.push([
          "",
          money(totals.value),
          buildDefaultReason(totals.shifts, selectedMonth, week),
          dateLabel(localDateString()),
          displayName,
          person.document || "",
          amountInWords(totals.value),
        ].map(csvCell).join(";"));
      }
    });

    const suffix = week ? `${selectedMonth}-semana-${week.index}` : selectedMonth;
    downloadFile(`resumo-${suffix}.csv`, `\uFEFF${lines.join("\r\n")}`, "text/csv;charset=utf-8");
    notify("Resumo exportado em CSV.");
  }

  function startEditReceipt(receipt, targetPage = "recibos") {
    if (!receipt) return;
    editingReceiptId = receipt.id;
    selectedReceiptId = receipt.id;

    const shiftDates = (receipt.shifts || []).map((shift) => shift.date).filter(Boolean).sort();
    if (shiftDates.length) {
      const targetMonth = shiftDates[0].slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(targetMonth)) selectedMonth = targetMonth;
      const monthEnd = `${selectedMonth}-${String(monthDays()).padStart(2, "0")}`;
      receiptStartDate = shiftDates[0].startsWith(`${selectedMonth}-`) ? shiftDates[0] : `${selectedMonth}-01`;
      receiptEndDate = shiftDates[shiftDates.length - 1].startsWith(`${selectedMonth}-`) ? shiftDates[shiftDates.length - 1] : monthEnd;
    }

    const period = selectedReceiptPeriod();
    const autoReason = buildDefaultReason(receipt.shifts || [], selectedMonth);
    receiptDraft = {
      personId: receipt.personId,
      month: selectedMonth,
      periodKey: `${period.start}|${period.end}`,
      checkedIds: new Set(receipt.shiftIds || []),
      reason: receipt.reason || autoReason,
      customReason: Boolean(receipt.reason && receipt.reason !== autoReason),
      date: receipt.date || localDateString(),
      city: receipt.city || store.settings.city || "Pardinho",
    };

    page = targetPage;
    render();
    if (targetPage === "recibos") {
      document.querySelector("#receipt-form")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function cancelEditReceipt() {
    editingReceiptId = "";
    receiptDraft.checkedIds = null;
    receiptDraft.customReason = false;
    receiptDraft.periodKey = "";
    render();
  }

  function releaseDeletedReceipt(receipt) {
    if (!receipt) return;
    const releasedIds = new Set([
      ...(Array.isArray(receipt.shiftIds) ? receipt.shiftIds : []),
      ...(Array.isArray(receipt.shifts) ? receipt.shifts.map((shift) => shift?.id).filter(Boolean) : []),
    ]);
    selectedPrintIds = new Set([...selectedPrintIds].filter((id) => id !== receipt.id));
    if (receiptDraft.checkedIds instanceof Set) {
      releasedIds.forEach((id) => receiptDraft.checkedIds.delete(id));
    }
  }

  function normalizeReceiptShifts(personId, shifts) {
    const prefix = `${personId}|`;
    const unique = new Map();
    (Array.isArray(shifts) ? shifts : []).forEach((shift) => {
      if (!shift?.id || !String(shift.id).startsWith(prefix)) return;
      const date = String(shift.id).slice(prefix.length);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const type = shift.type === "D" || shift.type === "N" || shift.type === "DN" ? shift.type : "";
      unique.set(shift.id, { id: shift.id, date, type, hours: roundHours(shift.hours) });
    });
    return [...unique.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  function updateReceiptRecord(existingReceipt, person, shifts, { reason, date, city }) {
    const normalizedShifts = normalizeReceiptShifts(person?.id, shifts);
    const amount = roundMoney(normalizedShifts.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
    if (!existingReceipt || !person || !normalizedShifts.length || amount <= 0) return null;
    const updated = {
      ...existingReceipt,
      personId: person.id,
      personName: person.name,
      role: person.role,
      document: person.document,
      payer: store.settings.payer,
      reason,
      date,
      city,
      amount,
      amountWords: amountInWords(amount),
      shiftIds: normalizedShifts.map((shift) => shift.id),
      shifts: normalizedShifts,
    };
    const index = store.receipts.findIndex((entry) => entry.id === existingReceipt.id);
    if (index >= 0) store.receipts[index] = updated;
    return updated;
  }

  function nextAvailableReceiptNo() {
    const usedNumbers = new Set(store.receipts.map((entry) => Number(entry.number)));
    let candidate = Math.max(1, Number.parseInt(store.nextReceiptNo, 10) || 1);
    while (usedNumbers.has(candidate)) {
      candidate += 1;
    }
    return candidate;
  }

  function issueReceiptForPerson(person, shifts, { reason, date, city }) {
    const normalizedShifts = normalizeReceiptShifts(person?.id, shifts);
    const amount = roundMoney(normalizedShifts.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
    if (!person || !normalizedShifts.length || amount <= 0) return null;
    const receiptNumber = nextAvailableReceiptNo();
    const receipt = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      number: receiptNumber,
      personId: person.id,
      personName: person.name,
      role: person.role,
      document: person.document,
      payer: store.settings.payer,
      reason,
      date,
      city,
      amount,
      amountWords: amountInWords(amount),
      shiftIds: normalizedShifts.map((shift) => shift.id),
      shifts: normalizedShifts,
    };
    store.receipts.push(receipt);
    store.nextReceiptNo = receiptNumber + 1;
    return receipt;
  }

  function syncReceiptFormLive() {
    const person = store.people.find((entry) => entry.id === receiptDraft.personId);
    const { available, selected } = getSelectedReceiptShifts(person);
    const amount = roundMoney(selected.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
    const hasMissingRate = selected.some((shift) => shiftHasZeroRate(person, shift.type, shift.hours));

    if (!receiptDraft.customReason) {
      receiptDraft.reason = buildDefaultReason(selected, selectedMonth);
      const reasonInput = document.querySelector("#receipt-reason");
      if (reasonInput) reasonInput.value = receiptDraft.reason;
    }

    const totalEl = document.querySelector("[data-receipt-total]");
    const submitBtn = document.querySelector("#receipt-form button[type=submit]");
    const toggleBtn = document.querySelector("[data-toggle-all-shifts]");
    const hintBox = document.querySelector("[data-receipt-rate-hint]");

    if (totalEl) totalEl.textContent = money(amount);
    if (submitBtn) submitBtn.disabled = selected.length === 0 || amount <= 0;
    if (toggleBtn) toggleBtn.textContent = selected.length === available.length ? "Desmarcar todas" : "Selecionar todas";
    if (hintBox) {
      if (selected.length && amount <= 0) {
        hintBox.innerHTML = '<p class="helper" style="color:#aa4031">Configure um valor de diária ou hora maior que zero na aba Equipe antes de emitir este recibo.</p>';
      } else if (selected.length && hasMissingRate) {
        hintBox.innerHTML = '<p class="helper" style="color:#845308">Atenção: há lançamento(s) selecionado(s) com valor de dia, noite ou hora zerado (R$ 0,00) na aba Equipe.</p>';
      } else {
        hintBox.innerHTML = "";
      }
    }
  }

  function resetPersonForm() {
    const form = document.querySelector("#person-form");
    if (!form) return;
    form.reset();
    form.elements.id.value = "";
    form.elements.defaultShiftType.value = "";
    form.elements.rateDay.value = store.settings.generalRateDay;
    form.elements.rateNight.value = store.settings.generalRateNight;
    form.elements.rateHour.value = store.settings.generalRateHour;
    const title = document.querySelector("[data-person-form-title]");
    if (title) title.textContent = "Adicionar funcionário";
    form.querySelector("[data-person-submit]").textContent = "Adicionar funcionário";
    form.querySelector("[data-cancel-edit]").hidden = true;
  }

  function syncZeroRateWarningBanner() {
    const warnSlot = document.querySelector("[data-zero-rate-warn]");
    if (!warnSlot) return;
    const zeroRateCount = countZeroRateWarnings(selectedMonth, null);
    if (zeroRateCount > 0) {
      warnSlot.className = "warn-box";
      warnSlot.innerHTML = `Há <strong>${zeroRateCount}</strong> funcionário(s) com diárias ou horas marcadas neste mês e valor de dia, noite ou hora ainda zerado (R$ 0,00). Configure os valores na aba <button class="button-link" type="button" data-page="equipe">Equipe</button>.`;
    } else {
      warnSlot.className = "";
      warnSlot.innerHTML = "";
    }
  }

  function commitScheduleCell(personId, date, nextType, nextHours, shiftButton) {
    const key = shiftKey(personId, date);
    const cleanType = nextType === "D" || nextType === "N" || nextType === "DN" ? nextType : "";
    const cleanHours = clampDayHours(nextHours);
    if (cleanType) store.shifts[key] = cleanType;
    else delete store.shifts[key];
    if (cleanHours > 0) store.hours[key] = cleanHours;
    else delete store.hours[key];

    if (!saveStore()) return false;

    const hasEntry = Boolean(cleanType || cleanHours > 0);
    const editing = findEditingReceipt();
    if (editing && editing.personId === personId && receiptDraft.checkedIds) {
      if (hasEntry) receiptDraft.checkedIds.add(key);
      else receiptDraft.checkedIds.delete(key);
    }

    const person = store.people.find((entry) => entry.id === personId);
    if (shiftButton) {
      shiftButton.innerHTML = scheduleCellInnerHTML(cleanType, cleanHours);
      shiftButton.className = scheduleCellClasses(cleanType, cleanHours, null);
      shiftButton.title = `${shiftTypeLabel(cleanType, cleanHours)} · Botão direito para editar horas`;
      shiftButton.setAttribute("aria-label", scheduleCellAriaLabel(person?.name || "", date, cleanType, cleanHours, null));

      const row = shiftButton.closest("tr");
      if (row && person) {
        const totals = shiftTotalsForPeriod(personId, selectedMonth, null);
        const subCell = row.querySelector(".sub-cell");
        const valueCell = row.querySelector("td:last-child strong");
        if (subCell) {
          const clearLink = totals.shifts.some((shift) => !isReceiptIssued(shift.id))
            ? ` <button class="button-link" type="button" data-clear-person-month="${escapeHTML(person.id)}" title="Limpar marcações sem recibo deste funcionário no mês" style="font-size:10px;padding:0 2px">Limpar</button>`
            : "";
          subCell.title = scheduleRowAllDaysTitle(totals);
          subCell.innerHTML = `${escapeHTML(scheduleRowSummaryText(person, totals))}${clearLink}`;
        }
        if (valueCell) valueCell.textContent = money(totals.value);
      }
    }
    syncZeroRateWarningBanner();
    return true;
  }

  function refreshCellPopoverUI() {
    if (!cellPopoverState) return;
    const pop = document.querySelector("#cell-popover");
    if (!pop) return;
    const person = store.people.find((entry) => entry.id === cellPopoverState.personId);
    const { type, hours } = cellPopoverState;
    pop.querySelectorAll("[data-pop-type]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.popType === type);
    });
    const hoursInput = pop.querySelector("[data-pop-hours]");
    if (hoursInput && document.activeElement !== hoursInput) {
      hoursInput.value = hours > 0 ? String(hours) : "0";
    }
    const previewVal = pop.querySelector("[data-pop-value]");
    if (previewVal) {
      previewVal.textContent = money(shiftAmount(person, type, hours));
    }
    const warnEl = pop.querySelector("[data-pop-warn]");
    if (warnEl) {
      if ((type || hours > 0) && shiftHasZeroRate(person, type, hours)) {
        warnEl.textContent = "Atenção: o valor configurado para este turno/hora na aba Equipe está R$ 0,00.";
        warnEl.hidden = false;
      } else {
        warnEl.textContent = "";
        warnEl.hidden = true;
      }
    }
  }

  function openCellPopover(shiftButton) {
    const personId = shiftButton.dataset.shift;
    const date = shiftButton.dataset.date;
    const key = shiftKey(personId, date);
    const issued = receiptForShift(key);
    if (issued) {
      if (window.confirm(`Este lançamento está incluído no Recibo nº ${issued.number} (${issued.personName}). Deseja reabrir este recibo para editar os dias/horas?`)) {
        startEditReceipt(issued, "escala");
        notify(`Recibo nº ${issued.number} reaberto. Agora você pode alterar os dias e horas na Escala.`);
      }
      return;
    }

    const person = store.people.find((entry) => entry.id === personId);
    if (!person) return;

    closeCellPopover();
    const currentType = store.shifts[key] || "";
    const currentHours = getShiftHours(key);
    cellPopoverState = {
      personId,
      date,
      type: currentType,
      hours: currentHours,
      buttonEl: shiftButton,
    };
    shiftButton.classList.add("active-editing");

    const pop = document.createElement("div");
    pop.id = "cell-popover";
    pop.className = "cell-popover";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", `Editar turno e horas de ${person.name}`);
    pop.innerHTML = `
      <div class="cell-popover-head">
        <div>
          <strong>${escapeHTML(person.name)}</strong>
          <small>${escapeHTML(dateLabel(date))}${person.role ? ` · ${escapeHTML(person.role)}` : ""}</small>
        </div>
        <button type="button" class="cell-popover-close" data-pop-close aria-label="Fechar">×</button>
      </div>
      <span class="cell-popover-label">Turno (diária)</span>
      <div class="shift-type-pills">
        <button type="button" class="shift-type-pill" data-pop-type="">Folga</button>
        <button type="button" class="shift-type-pill" data-pop-type="D">D · Dia</button>
        <button type="button" class="shift-type-pill" data-pop-type="N">N · Noite</button>
        <button type="button" class="shift-type-pill" data-pop-type="DN">DN · Dobra</button>
      </div>
      <label class="cell-popover-label" for="pop-hours-input">Horas trabalhadas / extras</label>
      <div class="hours-stepper">
        <button type="button" data-pop-step="-0.5" aria-label="Diminuir 0,5 hora">−0,5</button>
        <input id="pop-hours-input" type="number" min="0" max="24" step="0.5" data-pop-hours value="${currentHours > 0 ? currentHours : 0}" aria-label="Horas trabalhadas">
        <button type="button" data-pop-step="0.5" aria-label="Somar 0,5 hora">+0,5</button>
      </div>
      <div class="hours-quick-row">
        <button type="button" class="hours-chip" data-pop-add="0.5">+0,5h</button>
        <button type="button" class="hours-chip" data-pop-add="1">+1h</button>
        <button type="button" class="hours-chip" data-pop-add="2">+2h</button>
        <button type="button" class="hours-chip muted" data-pop-set-hours="0">Zerar</button>
      </div>
      <div class="cell-popover-preview">
        <span>Valor do dia</span>
        <strong data-pop-value>${money(shiftAmount(person, currentType, currentHours))}</strong>
      </div>
      <div class="cell-popover-warn" data-pop-warn hidden></div>
      <div class="cell-popover-actions">
        <button type="button" class="btn" data-pop-save>Salvar</button>
        <button type="button" class="btn outline" data-pop-clear>Limpar</button>
      </div>
    `;
    document.body.appendChild(pop);
    refreshCellPopoverUI();

    const rect = shiftButton.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const margin = 12;
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - popRect.width - margin));
    let top = rect.bottom + 8;
    if (top + popRect.height > window.innerHeight - margin) {
      top = rect.top - popRect.height - 8;
    }
    top = Math.max(margin, Math.min(top, window.innerHeight - popRect.height - margin));
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    const hoursInput = pop.querySelector("[data-pop-hours]");
    if (hoursInput) hoursInput.focus();
  }

  document.addEventListener("contextmenu", (event) => {
    const shiftButton = event.target.closest("[data-shift]");
    if (!shiftButton) return;
    event.preventDefault();
    openCellPopover(shiftButton);
  });

  document.addEventListener("keydown", (event) => {
    if (!cellPopoverState) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeCellPopover();
      return;
    }
    if (event.key === "Enter" && event.target.matches("[data-pop-hours]")) {
      event.preventDefault();
      const { personId, date, type, hours, buttonEl } = cellPopoverState;
      commitScheduleCell(personId, date, type, hours, buttonEl);
      closeCellPopover();
    }
  });

  document.addEventListener("click", async (event) => {
    const toggleCompanyPasswordBtn = event.target.closest("[data-toggle-company-password]");
    if (toggleCompanyPasswordBtn) {
      const passwordInput = document.querySelector("#company-password");
      if (passwordInput) {
        const showPassword = passwordInput.type === "password";
        passwordInput.type = showPassword ? "text" : "password";
        toggleCompanyPasswordBtn.textContent = showPassword ? "Ocultar senha" : "Ver senha";
        toggleCompanyPasswordBtn.setAttribute("aria-pressed", String(showPassword));
      }
      return;
    }

    if (cellPopoverState) {
      const pop = document.querySelector("#cell-popover");
      const closeBtn = event.target.closest("[data-pop-close]");
      if (closeBtn) {
        closeCellPopover();
        return;
      }
      const typeBtn = event.target.closest("[data-pop-type]");
      if (typeBtn) {
        cellPopoverState.type = typeBtn.dataset.popType;
        refreshCellPopoverUI();
        return;
      }
      const stepBtn = event.target.closest("[data-pop-step]");
      if (stepBtn) {
        const delta = Number(stepBtn.dataset.popStep || 0);
        cellPopoverState.hours = clampDayHours(cellPopoverState.hours + delta);
        const input = pop?.querySelector("[data-pop-hours]");
        if (input) input.value = String(cellPopoverState.hours);
        refreshCellPopoverUI();
        return;
      }
      const addBtn = event.target.closest("[data-pop-add]");
      if (addBtn) {
        const delta = Number(addBtn.dataset.popAdd || 0);
        cellPopoverState.hours = clampDayHours(cellPopoverState.hours + delta);
        const input = pop?.querySelector("[data-pop-hours]");
        if (input) input.value = String(cellPopoverState.hours);
        refreshCellPopoverUI();
        return;
      }
      const setHoursBtn = event.target.closest("[data-pop-set-hours]");
      if (setHoursBtn) {
        cellPopoverState.hours = clampDayHours(setHoursBtn.dataset.popSetHours);
        const input = pop?.querySelector("[data-pop-hours]");
        if (input) input.value = String(cellPopoverState.hours);
        refreshCellPopoverUI();
        return;
      }
      const savePopBtn = event.target.closest("[data-pop-save]");
      if (savePopBtn) {
        const { personId, date, type, hours, buttonEl } = cellPopoverState;
        commitScheduleCell(personId, date, type, hours, buttonEl);
        closeCellPopover();
        return;
      }
      const clearPopBtn = event.target.closest("[data-pop-clear]");
      if (clearPopBtn) {
        const { personId, date, buttonEl } = cellPopoverState;
        commitScheduleCell(personId, date, "", 0, buttonEl);
        closeCellPopover();
        return;
      }
      if (pop && !pop.contains(event.target) && !event.target.closest("[data-shift]")) {
        closeCellPopover();
      }
    }

    const modeBtn = event.target.closest("[data-schedule-mode]");
    if (modeBtn) {
      scheduleMode = modeBtn.dataset.scheduleMode === "hours" ? "hours" : "quick";
      closeCellPopover();
      document.querySelectorAll("[data-schedule-mode]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.scheduleMode === scheduleMode);
      });
      notify(scheduleMode === "hours"
        ? "Modo +Horas ativo: clique em qualquer célula para editar turno e horas."
        : "Modo clique rápido ativo: clique para alternar D / N / DN (botão direito edita horas).");
      return;
    }

    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
      event.preventDefault();
      page = pageButton.dataset.page;
      if (page === "adm" && authState.role === "adm") {
        loadAdminUsers();
      } else {
        render();
      }
      return;
    }

    const monthShift = event.target.closest("[data-month-shift]");
    if (monthShift) {
      const { year, monthNumber } = monthParts();
      const next = new Date(year, monthNumber - 1 + Number(monthShift.dataset.monthShift), 1);
      selectedMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
      receiptStartDate = "";
      receiptEndDate = "";
      render();
      return;
    }

    const monthCurrent = event.target.closest("[data-month-current]");
    if (monthCurrent) {
      selectedMonth = localMonthString();
      receiptStartDate = "";
      receiptEndDate = "";
      render();
      return;
    }

    const receiptMonthBtn = event.target.closest("[data-receipt-month]");
    if (receiptMonthBtn) {
      receiptStartDate = "";
      receiptEndDate = "";
      render();
      return;
    }

    const selectPeriodPersonBtn = event.target.closest("[data-select-period-person]");
    if (selectPeriodPersonBtn) {
      receiptDraft.personId = selectPeriodPersonBtn.dataset.selectPeriodPerson;
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      const person = store.people.find((entry) => entry.id === receiptDraft.personId);
      const available = person
        ? receiptShiftsForPeriod(person.id).filter((shift) => !isReceiptIssued(shift.id))
        : [];
      receiptDraft.reason = buildDefaultReason(available, selectedMonth);
      render();
      document.querySelector("#receipt-form")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    const emitPeriodPersonBtn = event.target.closest("[data-emit-period-person]");
    if (emitPeriodPersonBtn) {
      const person = store.people.find((entry) => entry.id === emitPeriodPersonBtn.dataset.emitPeriodPerson);
      if (!person) return;
      const pending = receiptShiftsForPeriod(person.id).filter((shift) => !isReceiptIssued(shift.id));
      const date = receiptDraft.date || localDateString();
      const city = (receiptDraft.city || store.settings.city || "Pardinho").trim();
      const reason = buildDefaultReason(pending, selectedMonth);
      const receipt = issueReceiptForPerson(person, pending, { reason, date, city });
      if (!receipt) {
        notify(`Configure o valor de diária ou hora de ${person.name} na aba Equipe antes de emitir.`);
        return;
      }
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      if (saveStore({ immediate: true, reason: "emit-period-person" })) {
        selectedReceiptId = receipt.id;
        selectedPrintIds.add(receipt.id);
        render();
        notify(`Recibo nº ${receipt.number} emitido para ${person.name}.`);
      }
      return;
    }

    const emitPeriodAllBtn = event.target.closest("[data-emit-period-all]");
    if (emitPeriodAllBtn) {
      const period = selectedReceiptPeriod();
      const date = String(receiptDraft.date || "").trim();
      const city = (receiptDraft.city || store.settings.city || "Pardinho").trim();
      if (!date) {
        notify("Informe a data do recibo que será aplicada a todos os funcionários.");
        return;
      }
      const candidates = store.people.map((person) => {
        const pending = receiptShiftsForPeriod(person.id, period).filter((shift) => !isReceiptIssued(shift.id));
        const amount = roundMoney(pending.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
        return { person, pending, amount };
      }).filter((item) => item.pending.length > 0 && item.amount > 0);

      if (!candidates.length) {
        notify(`Nenhum funcionário com valor configurado possui diárias ou horas pendentes em ${receiptPeriodLabel(period)}.`);
        return;
      }
      if (!window.confirm(`Emitir ${candidates.length} recibo(s) no período ${receiptPeriodLabel(period)}? A data do recibo será ${dateLabel(date)} para todos.`)) return;

      const created = [];
      candidates.forEach(({ person, pending }) => {
        const reason = buildDefaultReason(pending, selectedMonth);
        const receipt = issueReceiptForPerson(person, pending, { reason, date, city });
        if (receipt) created.push(receipt);
      });

      if (created.length && saveStore({ immediate: true, reason: "emit-period-all" })) {
        selectedReceiptId = created[0].id;
        created.forEach((receipt) => selectedPrintIds.add(receipt.id));
        receiptDraft.checkedIds = null;
        receiptDraft.customReason = false;
        render();
        notify(`${created.length} recibo(s) emitido(s) para ${receiptPeriodLabel(period)}.`);
      }
      return;
    }

    const receiptFilterBtn = event.target.closest("[data-receipt-filter]");
    if (receiptFilterBtn) {
      receiptHistoryFilter = receiptFilterBtn.dataset.receiptFilter;
      render();
      return;
    }

    const shiftButton = event.target.closest("[data-shift]");
    if (shiftButton) {
      const personId = shiftButton.dataset.shift;
      const date = shiftButton.dataset.date;
      const key = shiftKey(personId, date);
      const issued = receiptForShift(key);
      if (issued) {
        if (window.confirm(`Este lançamento está incluído no Recibo nº ${issued.number} (${issued.personName}). Deseja reabrir este recibo para editar os dias/horas?`)) {
          startEditReceipt(issued, "escala");
          notify(`Recibo nº ${issued.number} reaberto. Agora você pode alterar os dias e horas na Escala.`);
        }
        return;
      }
      const currentHours = getShiftHours(key);
      if (scheduleMode === "hours" || currentHours > 0) {
        openCellPopover(shiftButton);
        return;
      }
      closeCellPopover();
      const current = store.shifts[key] || "";
      const next = nextShiftType(current);
      commitScheduleCell(personId, date, next, 0, shiftButton);
      return;
    }

    const clearPersonMonthBtn = event.target.closest("[data-clear-person-month]");
    if (clearPersonMonthBtn) {
      const personId = clearPersonMonthBtn.dataset.clearPersonMonth;
      const person = store.people.find((entry) => entry.id === personId);
      if (!person) return;
      const clearable = shiftsForPeriod(personId, selectedMonth, null).filter((shift) => !isReceiptIssued(shift.id));
      if (!clearable.length) return;
      if (!window.confirm(`Limpar ${clearable.length} dia(s) marcado(s) de ${person.name} em ${monthLabel()}?`)) return;
      clearable.forEach((shift) => {
        delete store.shifts[shift.id];
        delete store.hours[shift.id];
        if (editingReceiptId && receiptDraft.checkedIds) receiptDraft.checkedIds.delete(shift.id);
      });
      if (saveStore({ immediate: true, reason: "clear-person-month" })) {
        render();
        notify(`Marcações de ${person.name} limpas.`);
      }
      return;
    }

    const clearMonthBtn = event.target.closest("[data-clear-month]");
    if (clearMonthBtn) {
      const clearable = [];
      store.people.forEach((person) => {
        shiftsForPeriod(person.id, selectedMonth, null).forEach((shift) => {
          if (!isReceiptIssued(shift.id)) clearable.push(shift.id);
        });
      });
      if (!clearable.length) return notify("Não há marcações sem recibo para limpar neste mês.");
      if (!window.confirm(`Limpar todas as ${clearable.length} marcações sem recibo de ${monthLabel()}? Recibos já emitidos serão preservados.`)) return;
      clearable.forEach((id) => {
        delete store.shifts[id];
        delete store.hours[id];
        if (editingReceiptId && receiptDraft.checkedIds) receiptDraft.checkedIds.delete(id);
      });
      if (saveStore({ immediate: true, reason: "clear-month" })) {
        render();
        notify(`Escala de ${monthLabel()} limpa.`);
      }
      return;
    }

    const editReceiptBtn = event.target.closest("[data-edit-receipt]");
    if (editReceiptBtn) {
      const receipt = store.receipts.find((entry) => entry.id === editReceiptBtn.dataset.editReceipt);
      if (!receipt) return;
      startEditReceipt(receipt, "recibos");
      notify(`Editando Recibo nº ${receipt.number}. Ajuste os dias e salve para reemitir.`);
      return;
    }

    const cancelEditReceiptBtn = event.target.closest("[data-cancel-edit-receipt]");
    if (cancelEditReceiptBtn) {
      cancelEditReceipt();
      notify("Edição do recibo cancelada.");
      return;
    }

    const toggleAllBtn = event.target.closest("[data-toggle-all-shifts]");
    if (toggleAllBtn) {
      const person = store.people.find((entry) => entry.id === receiptDraft.personId);
      const { available, selected } = getSelectedReceiptShifts(person);
      const selectAll = selected.length !== available.length;
      receiptDraft.checkedIds = selectAll ? new Set(available.map((shift) => shift.id)) : new Set();
      document.querySelectorAll("[data-receipt-shift]").forEach((input) => {
        input.checked = selectAll;
      });
      syncReceiptFormLive();
      return;
    }

    const receiptButton = event.target.closest("[data-print-receipt]");
    if (receiptButton) return printReceipt(receiptButton.dataset.printReceipt);

    const selectedPrintBtn = event.target.closest('[data-print="selected-receipts"]');
    if (selectedPrintBtn) return printSelectedReceipts();

    const batchSelectBtn = event.target.closest("[data-select-print-batch]");
    if (batchSelectBtn) {
      const mode = batchSelectBtn.dataset.selectPrintBatch;
      const records = filteredReceipts();
      if (mode === "none") {
        selectedPrintIds.clear();
      } else if (mode === "4") {
        selectedPrintIds = new Set(records.slice(0, 4).map((entry) => entry.id));
      } else if (mode === "all") {
        selectedPrintIds = new Set(records.map((entry) => entry.id));
      }
      render();
      return;
    }

    const allButton = event.target.closest('[data-print="all-receipts"]');
    if (allButton) return printAllReceipts();

    const summaryButton = event.target.closest('[data-print="summary"]');
    if (summaryButton) return printSummary();

    const exportCsvBtn = event.target.closest("[data-export-csv]");
    if (exportCsvBtn) return exportSummaryCSV();

    const openButton = event.target.closest("[data-open-receipt]");
    if (openButton) {
      selectedReceiptId = openButton.dataset.openReceipt;
      const previewBox = document.querySelector("[data-receipt-preview-box]");
      if (previewBox) {
        previewBox.innerHTML = receiptPreviewMarkup(filteredReceipts());
        previewBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        render();
      }
      return;
    }

    const deleteReceiptBtn = event.target.closest("[data-delete-receipt]");
    if (deleteReceiptBtn) {
      const receipt = store.receipts.find((entry) => entry.id === deleteReceiptBtn.dataset.deleteReceipt);
      if (!receipt) return;
      if (!window.confirm(`Excluir o Recibo nº ${receipt.number} de ${receipt.personName}? As diárias incluídas voltarão a ficar disponíveis na Escala e em Recibos.`)) return;
      releaseDeletedReceipt(receipt);
      store.receipts = store.receipts.filter((entry) => entry.id !== receipt.id);
      if (selectedReceiptId === receipt.id) selectedReceiptId = "";
      if (editingReceiptId === receipt.id) editingReceiptId = "";
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      receiptDraft.periodKey = "";
      if (saveStore({ immediate: true, reason: "delete-receipt" })) {
        render();
        notify(`Recibo nº ${receipt.number} excluído. Diárias liberadas.`);
      }
      return;
    }

    const deleteAllReceiptsBtn = event.target.closest("[data-delete-all-receipts]");
    if (deleteAllReceiptsBtn) {
      const count = store.receipts.length;
      if (!count) return;
      if (!window.confirm(`Excluir todos os ${count} recibo(s) emitidos? Todas as diárias e horas incluídas voltarão a ficar disponíveis para reemitir.`)) return;
      store.receipts.forEach((receipt) => releaseDeletedReceipt(receipt));
      store.receipts = [];
      selectedReceiptId = "";
      editingReceiptId = "";
      selectedPrintIds.clear();
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      receiptDraft.periodKey = "";
      if (saveStore({ immediate: true, reason: "delete-all-receipts" })) {
        render();
        notify(`${count} recibo(s) excluído(s). Diárias e horas liberadas.`);
      }
      return;
    }

    const editButton = event.target.closest("[data-edit-person]");
    if (editButton) {
      const person = store.people.find((entry) => entry.id === editButton.dataset.editPerson);
      if (!person) return;
      const form = document.querySelector("#person-form");
      form.elements.id.value = person.id;
      form.elements.name.value = person.name;
      form.elements.role.value = person.role || "";
      form.elements.defaultShiftType.value = person.defaultShiftType || "";
      form.elements.document.value = person.document || "";
      form.elements.rateDay.value = person.rateDay;
      form.elements.rateNight.value = person.rateNight;
      form.elements.rateHour.value = person.rateHour ?? 0;
      const title = document.querySelector("[data-person-form-title]");
      if (title) title.textContent = `Editando ${person.name}`;
      form.querySelector("[data-person-submit]").textContent = "Salvar alterações";
      form.querySelector("[data-cancel-edit]").hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      form.elements.name.focus();
      return;
    }

    const cancelEdit = event.target.closest("[data-cancel-edit]");
    if (cancelEdit) return resetPersonForm();

    const removeButton = event.target.closest("[data-remove-person]");
    if (removeButton) {
      const person = store.people.find((entry) => entry.id === removeButton.dataset.removePerson);
      if (!person) return;
      if (!window.confirm(`Remover ${person.name} e apagar suas marcações de escala? Recibos já emitidos serão preservados.`)) return;
      store.people = store.people.filter((entry) => entry.id !== person.id);
      Object.keys(store.shifts).filter((key) => key.startsWith(`${person.id}|`)).forEach((key) => delete store.shifts[key]);
      Object.keys(store.hours).filter((key) => key.startsWith(`${person.id}|`)).forEach((key) => delete store.hours[key]);
      if (receiptDraft.personId === person.id) {
        receiptDraft.personId = "";
        receiptDraft.checkedIds = null;
        receiptDraft.customReason = false;
      }
      if (saveStore({ immediate: true, reason: "remove-person" })) {
        render();
        notify(`${person.name} removido(a).`);
      }
      return;
    }

    const exportBackupBtn = event.target.closest("[data-export-backup]");
    if (exportBackupBtn) {
      downloadFile(`escala-recibos-backup-${localDateString()}.json`, JSON.stringify(store, null, 2), "application/json");
      notify("Backup JSON exportado.");
      return;
    }

    const toggleExpandBtn = event.target.closest("[data-toggle-schedule-expand]");
    if (toggleExpandBtn) {
      scheduleExpanded = !scheduleExpanded;
      render();
      return;
    }

    const admLookupBtn = event.target.closest("[data-adm-lookup-cnpj]");
    if (admLookupBtn) {
      const input = document.querySelector("#adm-cnpj");
      const digits = String(input?.value || "").replace(/\D/g, "");
      if (digits.length !== 14) {
        notify("Digite os 14 números do CNPJ para buscar.");
        return;
      }
      await lookupAdmCnpj(digits);
      return;
    }

    const admRefreshBtn = event.target.closest("[data-adm-refresh]");
    if (admRefreshBtn) {
      await loadAdminUsers();
      notify("Lista de usuários atualizada.");
      return;
    }

    const admCancelBtn = event.target.closest("[data-adm-cancel-edit]");
    if (admCancelBtn) {
      admEditingUsername = "";
      admLastLookedUpCnpj = "";
      admFormDraft = { presetId: "", enterprise: "", clubName: "", city: "Pardinho", cessionario: "", cnpj: "" };
      render();
      return;
    }

    const admEditBtn = event.target.closest("[data-adm-edit-user]");
    if (admEditBtn) {
      const target = admUsers.find((entry) => entry.username === admEditBtn.dataset.admEditUser);
      if (!target) return;
      admEditingUsername = target.username;
      admLastLookedUpCnpj = "";
      const cleanCessionario = String(target.payer || "").replace(/\s*·\s*CNPJ\s*.*$/i, "").trim();
      admFormDraft = {
        presetId: "",
        enterprise: target.enterprise || "",
        clubName: target.clubName || "",
        city: target.city || "Pardinho",
        cessionario: cleanCessionario,
        cnpj: target.cnpj || "",
      };
      render();
      return;
    }

    const admDeleteBtn = event.target.closest("[data-adm-delete-user]");
    if (admDeleteBtn) {
      const targetUsername = admDeleteBtn.dataset.admDeleteUser;
      if (!window.confirm(`Excluir o usuário "${targetUsername}" e todos os dados dele no banco de dados? Esta ação não pode ser desfeita.`)) return;
      try {
        const response = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ action: "delete", username: targetUsername }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) return notify(payload.error || "Erro ao excluir usuário.");
        if (admEditingUsername === targetUsername) admEditingUsername = "";
        await loadAdminUsers();
        notify(`Usuário "${targetUsername}" excluído.`);
      } catch {
        notify("Erro de conexão ao excluir usuário.");
      }
      return;
    }

    const logoutBtn = event.target.closest("[data-logout]");
    if (logoutBtn) {
      if (authState.username && localStorage.getItem(PENDING_SYNC_KEY) === "1") {
        await pushStoreToCloud(store, { reason: "logout" });
      }
      await fetch("/api/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
      authState.username = null;
      authState.role = "user";
      authState.syncStatus = "idle";
      authState.error = "";
      admUsers = [];
      admEditingUsername = "";
      admLastLookedUpCnpj = "";
      render();
      return;
    }

    const pullNowBtn = event.target.closest("[data-pull-cloud-now]");
    if (pullNowBtn) {
      try {
        const response = await fetch("/api/store", { credentials: "same-origin" });
        if (response.ok) {
          const payload = await response.json();
          if (payload.data) {
            cloudUpdatedAt = payload.updatedAt || "";
            cloudConflict = false;
            store = sanitizeStore(payload.data);
            saveStore({ syncCloud: false });
            authState.syncStatus = "saved";
            render();
            notify("Dados atualizados com a versão mais recente do banco.");
          }
        }
      } catch {
        notify("Erro ao carregar dados do banco.");
      }
      return;
    }

    const pullCloudBtn = event.target.closest("[data-pull-cloud]");
    if (pullCloudBtn) {
      if (!window.confirm(
        "PUXAR DADOS ATUAIS DO BANCO DE DADOS:\n\n"
        + "Esta opção busca os dados mais recentes salvos no banco de dados na nuvem e atualiza o que você vê na tela agora.\n\n"
        + "Ela NÃO apaga nada no servidor.\n\n"
        + "Deseja puxar os dados do banco agora?",
      )) return;
      try {
        const response = await fetch("/api/store", { credentials: "same-origin" });
        if (response.status === 401) {
          authState.username = null;
          authState.error = "Sua sessão expirou. Faça login novamente.";
          render();
          return;
        }
        if (!response.ok) throw new Error("Falha ao buscar");
        const payload = await response.json();
        if (payload.data) {
          cloudUpdatedAt = payload.updatedAt || "";
          cloudConflict = false;
          store = sanitizeStore(payload.data);
          saveStore({ syncCloud: false });
        }
        authState.syncStatus = "saved";
        render();
        notify(`Dados do banco carregados: ${store.people.length} funcionário(s) e ${store.receipts.length} recibo(s).`);
      } catch {
        notify("Erro ao puxar os dados do banco de dados.");
      }
      return;
    }

    const syncLocalBtn = event.target.closest("[data-sync-local-cloud]");
    if (syncLocalBtn) {
      if (!localStorage.getItem(STORAGE_KEY)) {
        window.alert(
          "ENVIAR DADOS DESTE NAVEGADOR PARA O BANCO:\n\n"
          + "Não foi encontrado nenhum cache antigo salvo localmente neste navegador.\n\n"
          + "Se quiser enviar um arquivo de backup, use a opção 'Importar backup (JSON)' logo abaixo.",
        );
        return;
      }
      if (!window.confirm(
        "ENVIAR DADOS DESTE NAVEGADOR PARA O BANCO:\n\n"
        + "ATENÇÃO: Esta opção APAGA os dados atuais que estão no banco de dados na nuvem e os SUBSTITUI pelos dados salvos no cache local deste navegador.\n\n"
        + "Use apenas no navegador que possui os dados mais recentes que você deseja manter.\n\n"
        + "Deseja continuar e substituir os dados do banco?",
      )) return;
      await syncLocalBackupToCloud();
      return;
    }

    const dismissSyncBtn = event.target.closest("[data-dismiss-local-sync]");
    if (dismissSyncBtn) {
      localSyncDismissed = true;
      render();
      return;
    }

    const resetBtn = event.target.closest("[data-reset-store]");
    if (resetBtn) {
      if (!window.confirm(
        "RESETAR BANCO DE DADOS:\n\n"
        + "ATENÇÃO: Esta opção APAGA todos os funcionários adicionados, marcações, horas e recibos emitidos (tanto na tela quanto no banco de dados na nuvem) e restaura os dados iniciais de novembro de 2026.\n\n"
        + "Deseja realmente resetar todo o banco?",
      )) return;
      const initialStore = authState.username === "marcos"
        ? emptyStore()
        : {
          version: 5,
          people: [],
          shifts: {},
          hours: {},
          receipts: [],
          nextReceiptNo: 1,
          settings: { ...store.settings },
        };
      if (!(await requestCompanyNameAuthorization(initialStore.settings.payer))) return;
      store = initialStore;
      selectedMonth = authState.username === "marcos" ? "2026-11" : localMonthString();
      summaryWeek = "all";
      receiptStartDate = "";
      receiptEndDate = "";
      selectedReceiptId = "";
      editingReceiptId = "";
      selectedPrintIds.clear();
      receiptDraft = { personId: "", month: "", periodKey: "", checkedIds: null, reason: "", customReason: false, date: "", city: "" };
      if (saveStore({ syncCloud: false })) {
        await pushStoreToCloud(store, { reason: "reset-store", force: true });
        render();
        notify("Banco de dados resetado para os dados iniciais.");
      }
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.matches("[data-adm-cnpj]")) {
      const digits = String(event.target.value || "").replace(/\D/g, "");
      if (digits.length === 14 && digits !== admLastLookedUpCnpj) {
        lookupAdmCnpj(digits);
      }
      return;
    }
    if (event.target.matches("[data-pop-hours]") && cellPopoverState) {
      cellPopoverState.hours = clampDayHours(event.target.value);
      refreshCellPopoverUI();
      return;
    }
    if (event.target.matches("[data-schedule-search]")) {
      closeCellPopover();
      scheduleQuery = event.target.value;
      const body = document.querySelector("[data-schedule-body]");
      if (body) body.innerHTML = scheduleRowsMarkup();
    }
    if (event.target.matches("[data-team-search]")) {
      teamQuery = event.target.value;
      const list = document.querySelector("[data-team-list]");
      if (list) list.innerHTML = teamListMarkup();
    }
    if (event.target.matches("#receipt-reason")) {
      receiptDraft.reason = event.target.value;
      receiptDraft.customReason = true;
    }
    if (event.target.matches("#receipt-date")) {
      receiptDraft.date = event.target.value;
    }
    if (event.target.matches("#receipt-city")) {
      receiptDraft.city = event.target.value;
    }
  });

  document.addEventListener("change", async (event) => {
    if (event.target.matches("[data-month]")) {
      if (!/^\d{4}-\d{2}$/.test(event.target.value)) return;
      selectedMonth = event.target.value;
      receiptStartDate = "";
      receiptEndDate = "";
      render();
      return;
    }

    if (event.target.matches("[data-summary-week]")) {
      summaryWeek = event.target.value;
      render();
      return;
    }

    if (event.target.matches("[data-receipt-start]")) {
      const period = selectedReceiptPeriod();
      if (!event.target.value.startsWith(`${selectedMonth}-`) || event.target.value > period.end) {
        notify("A data inicial deve estar dentro do mês e não pode ser posterior à data final.");
        render();
        return;
      }
      receiptStartDate = event.target.value;
      render();
      return;
    }

    if (event.target.matches("[data-receipt-end]")) {
      const period = selectedReceiptPeriod();
      if (!event.target.value.startsWith(`${selectedMonth}-`) || event.target.value < period.start) {
        notify("A data final deve estar dentro do mês e não pode ser anterior à data inicial.");
        render();
        return;
      }
      receiptEndDate = event.target.value;
      render();
      return;
    }

    if (event.target.matches("[data-receipt-person]")) {
      receiptDraft.personId = event.target.value;
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      const person = store.people.find((entry) => entry.id === receiptDraft.personId);
      const available = person ? receiptShiftsForPeriod(person.id).filter((shift) => !isReceiptIssued(shift.id)) : [];
      receiptDraft.reason = buildDefaultReason(available, selectedMonth);
      render();
      return;
    }

    if (event.target.matches("[data-receipt-shift]")) {
      receiptDraft.checkedIds = new Set(
        [...document.querySelectorAll("[data-receipt-shift]:checked")].map((input) => input.value),
      );
      syncReceiptFormLive();
      return;
    }

    if (event.target.matches("[data-adm-club-preset]")) {
      const club = MOMENTUM_CLUBS.find((entry) => entry.id === event.target.value);
      admFormDraft.presetId = event.target.value;
      if (club) {
        const defaultPayer = club.defaultPayer || `SLIM - ${club.clubName}`;
        admFormDraft.enterprise = club.enterprise;
        admFormDraft.clubName = club.clubName;
        admFormDraft.city = club.city;
        admFormDraft.cessionario = defaultPayer;
        admFormDraft.cnpj = club.cnpj;
        const form = document.querySelector("#adm-user-form");
        if (form) {
          form.elements.enterprise.value = club.enterprise;
          form.elements.clubName.value = club.clubName;
          form.elements.city.value = club.city;
          form.elements.cessionario.value = defaultPayer;
          form.elements.cnpj.value = club.cnpj;
        }
      }
      return;
    }

    if (event.target.matches("[data-print-select]")) {
      const id = event.target.dataset.printSelect;
      if (event.target.checked) selectedPrintIds.add(id);
      else selectedPrintIds.delete(id);
      render();
      return;
    }

    if (event.target.matches("[data-import-backup]")) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || !Array.isArray(parsed.people) || !parsed.shifts || typeof parsed.shifts !== "object" || !Array.isArray(parsed.receipts)) {
            notify("Arquivo de backup inválido.");
            return;
          }
          if (!window.confirm("Importar este backup? Os dados atuais neste navegador serão substituídos.")) return;
          const importedStore = sanitizeStore(parsed);
          if (!(await requestCompanyNameAuthorization(importedStore.settings.payer))) return;
          store = importedStore;
          selectedReceiptId = "";
          editingReceiptId = "";
          receiptStartDate = "";
          receiptEndDate = "";
          receiptDraft = { personId: "", month: "", periodKey: "", checkedIds: null, reason: "", customReason: false, date: "", city: "" };
          if (saveStore({ immediate: true, reason: "import-backup", force: true })) {
            render();
            notify("Backup importado com sucesso.");
          }
        } catch (error) {
          notify("Não foi possível ler o arquivo JSON selecionado.");
        }
      };
      reader.readAsText(file);
    }
  });

  document.addEventListener("submit", async (event) => {
    if (event.target.matches("#login-form")) {
      event.preventDefault();
      const data = new FormData(event.target);
      const username = String(data.get("username") || "").trim();
      const password = String(data.get("password") || "");
      authState.submitting = true;
      authState.error = "";
      render();
      try {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ username, password }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          authState.error = payload.error || "Usuário ou senha inválidos.";
          authState.submitting = false;
          render();
          return;
        }
        authState.username = payload.username || username.toLowerCase();
        authState.role = payload.role || "user";
        authState.syncStatus = "saved";
        authState.error = "";
        authState.submitting = false;
        cloudUpdatedAt = payload.updatedAt || "";
        cloudConflict = false;
        if (payload.data) {
          store = sanitizeStore(payload.data);
          saveStore({ syncCloud: false });
        }
        if (authState.role === "adm") {
          page = "adm";
          loadAdminUsers();
        } else if (page === "adm") {
          page = "escala";
        }
        render();
        notify(`Bem-vindo, ${authState.username}!`);
      } catch {
        authState.error = "Erro de conexão ao tentar entrar.";
        authState.submitting = false;
        render();
      }
      return;
    }

    if (event.target.matches("#adm-user-form")) {
      event.preventDefault();
      const data = new FormData(event.target);
      const mode = String(data.get("mode") || "create");
      const username = String(data.get("username") || "").trim().toLowerCase();
      const password = String(data.get("password") || "");
      const cessionario = String(data.get("cessionario") || "").trim();
      const cnpj = String(data.get("cnpj") || "").trim();
      const clubName = String(data.get("clubName") || "").trim();
      const enterprise = String(data.get("enterprise") || "").trim();
      const city = String(data.get("city") || "").trim();
      const seedMode = String(data.get("seedMode") || "empty");
      try {
        const response = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            action: mode === "update" ? "update" : "create",
            username,
            password,
            cessionario,
            cnpj,
            clubName,
            enterprise,
            city,
            seedMode,
          }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) return notify(payload.error || "Erro ao salvar usuário.");
        admEditingUsername = "";
        admLastLookedUpCnpj = "";
        admFormDraft = { presetId: "", enterprise: "", clubName: "", city: "Pardinho", cessionario: "", cnpj: "" };
        await loadAdminUsers();
        notify(mode === "update" ? `Usuário "${username}" atualizado!` : `Usuário "${username}" criado com sucesso!`);
      } catch {
        notify("Erro de conexão ao salvar usuário.");
      }
      return;
    }

    if (event.target.matches("#team-rates-form")) {
      event.preventDefault();
      const data = new FormData(event.target);
      const rateDay = Number(data.get("rateDay"));
      const rateNight = Number(data.get("rateNight"));
      const rateHour = Number(data.get("rateHour"));
      if (!Number.isFinite(rateDay) || !Number.isFinite(rateNight) || !Number.isFinite(rateHour) || rateDay < 0 || rateNight < 0 || rateHour < 0) {
        notify("Informe valores gerais de diária e hora válidos.");
        return;
      }
      store.settings.generalRateDay = rateDay;
      store.settings.generalRateNight = rateNight;
      store.settings.generalRateHour = rateHour;
      store.people = store.people.map((person) => ({ ...person, rateDay, rateNight, rateHour }));
      if (saveStore({ immediate: true, reason: "team-rates" })) {
        render();
        notify("Valores gerais aplicados a toda a equipe.");
      }
    }

    if (event.target.matches("#person-form")) {
      event.preventDefault();
      const form = event.target;
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const rateDay = Number(data.get("rateDay"));
      const rateNight = Number(data.get("rateNight"));
      const rateHour = Number(data.get("rateHour"));
      if (!name || !Number.isFinite(rateDay) || !Number.isFinite(rateNight) || !Number.isFinite(rateHour) || rateDay < 0 || rateNight < 0 || rateHour < 0) {
        notify("Informe nome e valores de diária e hora válidos.");
        return;
      }
      const id = String(data.get("id") || "");
      const values = {
        name,
        role: String(data.get("role") || "").trim(),
        defaultShiftType: String(data.get("defaultShiftType") || ""),
        document: String(data.get("document") || "").trim(),
        rateDay,
        rateNight,
        rateHour,
      };
      if (!id && store.people.some((person) => person.name.trim().toLowerCase() === name.toLowerCase())) {
        if (!window.confirm(`Já existe um funcionário chamado "${name}" na equipe. Deseja cadastrar mesmo assim?`)) {
          return;
        }
      }
      if (id) {
        const index = store.people.findIndex((person) => person.id === id);
        if (index >= 0) store.people[index] = { ...store.people[index], ...values };
      } else {
        store.people.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...values });
      }
      store.people = sortPeople(store.people);
      if (saveStore({ immediate: true, reason: id ? "edit-person" : "add-person" })) {
        render();
        notify(id ? "Funcionário atualizado e salvo na nuvem." : "Funcionário cadastrado e salvo na nuvem.");
      }
    }

    if (event.target.matches("#settings-form")) {
      event.preventDefault();
      const data = new FormData(event.target);
      const payer = String(data.get("payer") || "").trim();
      const city = String(data.get("city") || "").trim();
      const nextReceiptNo = Number.parseInt(String(data.get("nextReceiptNo") || ""), 10);
      if (!city || !Number.isFinite(nextReceiptNo) || nextReceiptNo < 1) {
        notify("Informe a cidade padrão e um número de recibo válido.");
        return;
      }
      let payerToSave = store.settings.payer;
      let payerChangeRejected = false;
      if (payer !== store.settings.payer) {
        const password = String(data.get("companyPassword") || "");
        try {
          if (await verifyCompanyPassword(password)) payerToSave = payer;
          else payerChangeRejected = true;
        } catch (error) {
          notify("Não foi possível verificar a senha neste navegador.");
          return;
        }
      }
      store.settings = { ...store.settings, payer: payerToSave, city };
      store.nextReceiptNo = nextReceiptNo;
      receiptDraft.city = city;
      if (saveStore({ immediate: true, reason: "settings" })) {
        render();
        notify(payerChangeRejected
          ? "Senha incorreta. O nome da empresa não foi alterado; as demais configurações foram salvas."
          : "Configurações salvas.");
      }
    }

    if (event.target.matches("#receipt-form")) {
      event.preventDefault();
      const existingEditing = findEditingReceipt();
      const personId = event.target.querySelector("[data-receipt-person]").value;
      const person = store.people.find((entry) => entry.id === personId);
      const form = new FormData(event.target);
      const selectedIds = [...event.target.querySelectorAll("[data-receipt-shift]:checked")].map((input) => input.value);
      const shifts = person
        ? receiptShiftsForPeriod(person.id, selectedReceiptPeriod(), Boolean(existingEditing))
          .filter((shift) => selectedIds.includes(shift.id) && !isReceiptIssued(shift.id))
        : [];
      if (!person || !shifts.length) {
        notify("Selecione ao menos uma diária ou hora disponível.");
        return;
      }
      const reason = String(form.get("reason") || "").trim();
      const date = String(form.get("date") || "");
      const city = String(form.get("city") || "").trim();
      if (!reason || !date || !city) {
        notify("Preencha a referência, a data e a cidade do recibo.");
        return;
      }
      const amount = roundMoney(shifts.reduce((sum, shift) => sum + shiftAmount(person, shift.type, shift.hours), 0));
      if (amount <= 0) {
        notify("Configure o valor da diária ou da hora na aba Equipe antes de emitir o recibo.");
        return;
      }
      const receipt = existingEditing
        ? updateReceiptRecord(existingEditing, person, shifts, { reason, date, city })
        : issueReceiptForPerson(person, shifts, { reason, date, city });
      if (!receipt) return;
      editingReceiptId = "";
      receiptDraft.checkedIds = null;
      receiptDraft.customReason = false;
      receiptDraft.periodKey = "";
      if (saveStore({ immediate: true, reason: existingEditing ? "edit-receipt" : "issue-receipt" })) {
        selectedReceiptId = receipt.id;
        selectedPrintIds.add(receipt.id);
        render();
        notify(existingEditing ? `Recibo nº ${receipt.number} atualizado e reemitido.` : `Recibo nº ${receipt.number} emitido.`);
      }
    }
  });

  window.addEventListener("resize", () => {
    if (cellPopoverState) closeCellPopover();
  });

  document.addEventListener("scroll", (event) => {
    if (!cellPopoverState) return;
    const pop = document.querySelector("#cell-popover");
    if (pop && pop.contains(event.target)) return;
    closeCellPopover();
  }, true);

  window.addEventListener("pagehide", () => {
    if (authState.username && localStorage.getItem(PENDING_SYNC_KEY) === "1") {
      pushStoreToCloud(store, { keepalive: true, reason: "pagehide" });
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && authState.username && localStorage.getItem(PENDING_SYNC_KEY) === "1") {
      pushStoreToCloud(store, { keepalive: true, reason: "hidden" });
    } else if (document.visibilityState === "visible") {
      refreshFromCloudIfIdle();
    }
  });

  window.addEventListener("focus", () => {
    refreshFromCloudIfIdle();
  });

  checkSession();
})();
