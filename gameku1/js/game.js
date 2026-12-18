// =========================================================
// WARUNG SIMULATOR 3D — GAME ENGINE & LOGIC (js/game.js)
// =========================================================

// Polyfill roundRect (mendukung radius angka tunggal maupun array [tl, tr, br, bl])
if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii = 0) {
        if (w < 0) { x += w; w = -w; }
        if (h < 0) { y += h; h = -h; }
        const rArr = Array.isArray(radii) ? radii : [radii];
        const getR = i => Math.max(0, Math.min(w / 2, h / 2, Number(rArr[i] ?? rArr[0] ?? 0) || 0));
        const tl = getR(0), tr = rArr.length > 1 ? getR(1) : tl;
        const br = rArr.length > 2 ? getR(2) : tl, bl = rArr.length > 3 ? getR(3) : tr;
        this.moveTo(x + tl, y);
        this.lineTo(x + w - tr, y);
        if (tr > 0) this.arcTo(x + w, y, x + w, y + tr, tr);
        this.lineTo(x + w, y + h - br);
        if (br > 0) this.arcTo(x + w, y + h, x + w - br, y + h, br);
        this.lineTo(x + bl, y + h);
        if (bl > 0) this.arcTo(x, y + h, x, y + h - bl, bl);
        this.lineTo(x, y + tl);
        if (tl > 0) this.arcTo(x, y, x + tl, y, tl);
        this.closePath();
        return this;
    };
}

if (typeof THREE === "undefined") {
    alert("Gagal memuat library Three.js (r128). Pastikan koneksi internet aktif lalu muat ulang halaman.");
}

// =========================================================
// 0. CRAZYGAMES SDK V3 INTEGRATION (AMAN OFFLINE & ONLINE)
// =========================================================
let cgSdkReady = false;
(async function initCrazyGamesSdk() {
    try {
        if (window.CrazyGames && window.CrazyGames.SDK) {
            await window.CrazyGames.SDK.init();
            cgSdkReady = true;
        }
    } catch (e) { }
})();
function cgGameplayStart() {
    try { if (cgSdkReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) window.CrazyGames.SDK.game.gameplayStart(); } catch (e) { }
}
function cgGameplayStop() {
    try { if (cgSdkReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) window.CrazyGames.SDK.game.gameplayStop(); } catch (e) { }
}

// =========================================================
// 1. WEB AUDIO SYNTHESIZER (EFEK SUARA INTERAKSI TANPA FILE LUAR)
// =========================================================
let audioCtx = null;
let soundEnabled = true;

function playSfx(type) {
    if (!soundEnabled) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === "pickup") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            osc.start(now); osc.stop(now + 0.09);
        } else if (type === "pour") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(360, now);
            osc.frequency.linearRampToValueAtTime(620, now + 0.16);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
            osc.start(now); osc.stop(now + 0.17);
        } else if (type === "chop") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(240 + Math.random() * 55, now);
            osc.frequency.exponentialRampToValueAtTime(95, now + 0.055);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.start(now); osc.stop(now + 0.06);
        } else if (type === "tingnong") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(1046.5, now);
            osc.frequency.setValueAtTime(1318.5, now + 0.11);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.start(now); osc.stop(now + 0.42);
        } else if (type === "cash") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.setValueAtTime(1318, now + 0.07);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.start(now); osc.stop(now + 0.28);
        } else if (type === "error") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.linearRampToValueAtTime(130, now + 0.15);
            gain.gain.setValueAtTime(0.09, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now); osc.stop(now + 0.16);
        } else if (type === "clean") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(640, now);
            osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
            gain.gain.setValueAtTime(0.11, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now); osc.stop(now + 0.15);
        } else if (type === "whistle") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(1320, now);
            osc.frequency.exponentialRampToValueAtTime(1760, now + 0.22);
            osc.frequency.setValueAtTime(1720, now + 0.24);
            osc.frequency.exponentialRampToValueAtTime(1860, now + 0.52);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            osc.start(now); osc.stop(now + 0.55);
        } else if (type === "boil") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(280 + Math.random() * 140, now);
            osc.frequency.exponentialRampToValueAtTime(520 + Math.random() * 180, now + 0.06);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
            osc.start(now); osc.stop(now + 0.07);
        }
    } catch (e) { }
}

// =========================================================
// 2. DATA AKUN, MENU & STATE PERMAINAN
// =========================================================
const ACCOUNTS_KEY = "warung_sim_accounts_v4";
const CURRENT_USER_KEY = "warung_sim_active_user_v4";

// DAFTAR MENU & ITEM WARUNG (SESUAI SPESIFIKASI TEKNIS & MODUL 2/5)
const ITEMS = {
    nasi_putih: { id: "nasi_putih", baseId: "nasi", name: "Nasi Putih", icon: "🍚", price: 4000, cost: 1000, hand: "right", minLv: 1 },
    lauk_ayam: { id: "lauk_ayam", name: "Ayam Goreng", icon: "🍗", price: 8000, cost: 3500, hand: "right", isLauk: true, minLv: 1 },
    lauk_telur: { id: "lauk_telur", name: "Telur Dadar / Balado", icon: "🥚", price: 6000, cost: 2500, hand: "right", isLauk: true, minLv: 1 },
    lauk_orek: { id: "lauk_orek", name: "Tempe & Sayur Tumis", icon: "🥗", price: 5000, cost: 2000, hand: "right", isLauk: true, minLv: 1 },
    gorengan: { id: "gorengan", name: "Bakwan & Tempe", icon: "🍘", price: 5000, cost: 1750, hand: "right", isLauk: true, minLv: 1 },
    indomie: { id: "indomie", name: "Mie Goreng / Rebus", icon: "🍜", price: 8000, cost: 3000, hand: "right", minLv: 1 },
    teh_manis: { id: "teh_manis", name: "Teh Manis", icon: "🍵", price: 4000, cost: 650, hand: "left", minLv: 1 },
    esteh: { id: "esteh", name: "Es Teh", icon: "🧋", price: 4000, cost: 850, hand: "left", minLv: 1 },
    kopi: { id: "kopi", name: "Kopi Panas", icon: "☕", price: 4000, cost: 1500, hand: "left", minLv: 1 },
    teh_tawar: { id: "teh_tawar", name: "Teh Tanpa Gula", icon: "🫖", price: 0, cost: 300, hand: "left", minLv: 1 },
    // Alias kompatibilitas lama
    nasi_rames: { id: "nasi_putih", baseId: "nasi", name: "Nasi Putih", icon: "🍚", price: 4000, cost: 1000, hand: "right", minLv: 1 },
    nasi: { id: "nasi_putih", baseId: "nasi", name: "Nasi Putih", icon: "🍚", price: 4000, cost: 1000, hand: "right", minLv: 1 },
    nasi_half: { id: "nasi_putih", baseId: "nasi", name: "Nasi Putih", icon: "🍚", price: 4000, cost: 1000, hand: "right", minLv: 1 },
    tahu: { id: "tahu", name: "Tempe & Sayur Tumis", icon: "🥗", price: 5000, cost: 2000, hand: "right", isLauk: true, minLv: 1 },
    ayam: { id: "ayam", name: "Ayam Goreng", icon: "🍗", price: 8000, cost: 3500, hand: "right", isLauk: true, minLv: 1 },
    kerupuk: { id: "kerupuk", name: "Bakwan & Tempe", icon: "🍘", price: 5000, cost: 1750, hand: "right", isLauk: true, minLv: 1 },
    kerupuk_kaleng: { id: "kerupuk_kaleng", name: "Kerupuk Putih", icon: "🍥", price: 2000, cost: 700, hand: "right", isLauk: true, minLv: 1 }
};

const KETTLE_MAX_QUOTA = 5;
const KETTLE_HOT_DURATION = 180;
const GALLON_MAX_UNITS = 80; // 19 Liter = 80 gelas / 8x rebus ceret (10 unit per rebus ceret / masak nasi)

// DAFTAR HARGA BELI BAHAN BAKU DI TOKO SEMBAKO TERDEKAT (SESUAI SPESIFIKASI BAGIAN 2!)
const SHOP_CATALOG = {
    beras: { id: "beras", icon: "🌾", name: "Beras (1 Karung Mini / 3 kg)", desc: "3 kg = 2x masak Magic Com (30 porsi nasi)", cost: 30000, addUnits: 2, unitLbl: "x masak (1,5 kg)" },
    galon: { id: "galon", icon: "💧", name: "Galon Air Isi Ulang (19 Liter)", desc: "19 Liter = 80 gelas / 8x rebus ceret", cost: 6000, addUnits: 80, unitLbl: "gelas air" },
    gula: { id: "gula", icon: "🍬", name: "Gula Pasir (1 kg)", desc: "1 kg = 50 takaran gelas minuman (@ 20 gr)", cost: 17000, addUnits: 50, unitLbl: "takaran" },
    teh: { id: "teh", icon: "🏷️", name: "Teh Celup (1 Kotak)", desc: "25 kantong teh (1 kantong maks. 2 gelas)", cost: 7000, addUnits: 25, unitLbl: "kantong" },
    kopi: { id: "kopi", icon: "☕", name: "Kopi Sachet (1 Renceng)", desc: "10 sachet kopi siap seduh air panas", cost: 15000, addUnits: 10, unitLbl: "sachet" },
    mie: { id: "mie", icon: "🍜", name: "Mie Instan (1 Dus)", desc: "10 bungkus mie instan mentah (1 bungkus = 1 porsi)", cost: 30000, addUnits: 10, unitLbl: "bungkus" },
    lauk: { id: "lauk", icon: "🍗", name: "Paket Lauk & Gorengan", desc: "Total 20 porsi bahan Ayam, Telur, Orek Sayur & Gorengan", cost: 35000, addUnits: 20, unitLbl: "porsi lauk" },
    es: { id: "es", icon: "🧊", name: "Es Batu (1 Kantong)", desc: "25 sekop es batu untuk Es Teh", cost: 5000, addUnits: 25, unitLbl: "sekop es" },
    kerupuk_kaleng: { id: "kerupuk_kaleng", icon: "🍥", name: "Kerupuk Putih (1 Bal / 15 pcs)", desc: "15 pcs kerupuk kaleng renyah (isi ulang Kaleng Kerupuk biru di counter, jual Rp 2.000/pcs)", cost: 10000, addUnits: 15, unitLbl: "pcs" },
    styrofoam: { id: "styrofoam", icon: "🥡", name: "Pak Styrofoam Makanan (Isi 10 pcs)", desc: "10 pcs styrofoam putih untuk membungkus Nasi, Lauk, & Mie", cost: 8000, addUnits: 10, unitLbl: "pcs" },
    gelas_plastik: { id: "gelas_plastik", icon: "🥤", name: "Pak Gelas Plastik + Tutup & Sedotan (Isi 10 pcs)", desc: "10 pcs gelas plastik bertutup untuk Es Teh, Teh Hangat, & Kopi", cost: 5000, addUnits: 10, unitLbl: "pcs" },
    kantong_plastik: { id: "kantong_plastik", icon: "🛍️", name: "Pak Kantong Plastik / Kresek (Isi 15 pcs)", desc: "15 pcs kantong plastik untuk menyatukan Styrofoam & Gelas Plastik", cost: 4000, addUnits: 15, unitLbl: "pcs" }
};

const RAW_RECIPES = {
    lauk_ayam: { rawName: "Ayam Potong + Bumbu Kuning", rawCost: 35000, batchYield: 4, cookTime: 12, verb: "Menggoreng", mixLabel: "Ayam Ungkep Kuning" },
    lauk_telur: { rawName: "2 Butir Telur + Daun Bawang / Balado", rawCost: 35000, batchYield: 4, cookTime: 6, verb: "Menggoreng", mixLabel: "Adonan Telur Siap Goreng" },
    lauk_orek: { rawName: "Papan Tempe + Sayur + Kecap", rawCost: 35000, batchYield: 5, cookTime: 7, verb: "Menumis", mixLabel: "Bahan Tumis Siap Masak" },
    gorengan: { rawName: "Tempe/Sayur + Tepung Terigu + Air", rawCost: 35000, batchYield: 6, cookTime: 8, verb: "Menggoreng", mixLabel: "Adonan Gorengan Mentah" },
    nasi: { rawName: "Beras Karung (1,5 kg + 2L Air)", rawCost: 30000, batchYield: 15, cookTime: 8, verb: "Menanak" },
    indomie: { rawName: "Mie Instan Mentah (1 Bungkus)", rawCost: 30000, batchYield: 1, cookTime: 5, verb: "Memasak" },
    teh_manis: { rawName: "Kantong Teh & Gula Pasir", rawCost: 7000, batchYield: 1, cookTime: 2, verb: "Mengaduk" },
    esteh: { rawName: "Teh Manis + Sekop Es Batu", rawCost: 5000, batchYield: 1, cookTime: 2, verb: "Mengaduk" },
    kopi: { rawName: "Sachet Kopi + Air Panas", rawCost: 15000, batchYield: 1, cookTime: 2, verb: "Mengaduk" }
};

const LAUK_WARM_DURATION = {
    gorengan: 90,    // 90 detik (1,5 menit) — paling cepat dingin/melempem
    lauk_telur: 120, // 120 detik (2 menit) — cepat dingin
    lauk_orek: 160,  // 160 detik (~2,6 menit) — sedang (> 240 dtk bisa layu/basi)
    lauk_ayam: 200   // 200 detik (~3,3 menit) — paling awet menyimpan panas
};

const DAILY_EVENTS = {
    hari_normal: { id: "hari_normal", badge: "☀️ Hari Normal", desc: "Hari cerah biasa — operasional warung stabil." },
    promo_sembako: { id: "promo_sembako", badge: "🏷️ Promo Pak Haji -20%", desc: "Semua bahan baku di Toko Sembako Pak Haji diskon 20% hari ini!" },
    hujan_berkah: { id: "hujan_berkah", badge: "🌧️ Hujan Berkah (+2rb)", desc: "Hujan deras! Pelanggan ramai pesan Mie, Kopi Panas & Teh Manis (+Rp 2.000/item hangat)." },
    jam_istirahat: { id: "jam_istirahat", badge: "🔥 Ramai Proyek (+2rb)", desc: "Pekerja proyek ramai & kasih bonus +Rp 2.000 tiap pesanan Nasi + Lauk!" },
    warga_ramai: { id: "warga_ramai", badge: "🎉 Arisan Warga (2x ★)", desc: "Warga kampung ramai mampir! Reputasi warung naik 2x lebih cepat (+0.10 ★)." }
};

function getShopPrice(baseCost) {
    return (state && state.dailyEvent === "promo_sembako") ? Math.round(baseCost * 0.8) : baseCost;
}

function rollDailyWeatherAndEvent(dayNum) {
    if (dayNum <= 1) {
        state.dailyEvent = "hari_normal";
        state.weather = "cerah";
        return;
    }
    const pool = ["promo_sembako", "hujan_berkah", "jam_istirahat", "warga_ramai", "hari_normal"];
    const ev = pool[Math.floor(Math.random() * pool.length)];
    state.dailyEvent = ev;
    if (ev === "hujan_berkah") {
        state.weather = "hujan";
    } else {
        const r = Math.random();
        state.weather = r < 0.22 ? "hujan" : r < 0.48 ? "mendung" : "cerah";
    }
}

function getMaxRiceCapacity() {
    return (state && state.upgrades && state.upgrades.magic_com_pro) ? 20 : 15;
}
function getMaxBagSlots() {
    return (state && state.upgrades && state.upgrades.motor_bebek) ? 20 : 10;
}
function getUsedBagSlots() {
    if (!state || !state.bag) return 0;
    return Object.keys(SHOP_CATALOG).reduce((sum, k) => {
        const qty = state.bag[k] || 0;
        const unit = SHOP_CATALOG[k].addUnits || 1;
        return sum + (qty > 0 ? Math.ceil(qty / unit) : 0);
    }, 0);
}
function getDailyStaffPayroll() {
    const up = (state && state.upgrades) || {};
    let total = 0;
    if (up.cleaner) total += 5000;        // Mas Udin: Rp 5.000 / hari
    if (up.cook_assistant) total += 8000; // Mbak Sari: Rp 8.000 / hari
    if (up.auto_cashier) total += 7000;   // Pak Budi: Rp 7.000 / hari
    return total;
}
function getCookTimeMultiplier() {
    const up = (state && state.upgrades) || {};
    let mult = 1.0;
    if (up.wajan_pro) mult *= 0.6;      // Wajan Jumbo: 40% lebih cepat
    if (up.cook_assistant) mult *= 0.7; // Mbak Sari: +30% lebih cepat
    return mult;
}
function getPatienceDrainMultiplier() {
    const up = (state && state.upgrades) || {};
    let mult = 1.0;
    if (up.kipas) mult *= 0.70;     // Kipas Angin: +30% lebih awet
    if (up.tv_tabung) mult *= 0.75; // TV Tabung: +25% lebih sabar
    return mult;
}
function getGallonPct() {
    const u = (state && state.raw && state.raw.galon) || 0;
    return Math.max(0, Math.min(100, Math.round((u / GALLON_MAX_UNITS) * 100)));
}
function hasBagItems() {
    if (!state || !state.bag) return false;
    return Object.values(state.bag).some(v => (v || 0) > 0);
}
function hasAnyLaukReady() {
    if (!state || !state.stock) return false;
    return ((state.stock.lauk_ayam || 0) + (state.stock.lauk_telur || 0) + (state.stock.lauk_orek || 0) + (state.stock.gorengan || 0)) > 0;
}

function defaultState() {
    return {
        day: 1, minute: 360, saldo: 150000, reputasi: 4.8, level: 1, xp: 0, kasbon: 0, energy: 100,
        weather: "cerah",
        dailyEvent: "hari_normal",
        tutorialDone: false,
        restockTutorialDone: false,
        mieTutorialDone: false,
        takeawayTutorialDone: false,
        guideDone: { mie: false, teh: false, kopi: false },
        guideDone: { mie: false, teh: false, kopi: false, online_lv25: false, lauk_ayam: false, lauk_telur: false, gorengan: false, lauk_orek: false },
        unpackedOnce: false,
        kettleQuota: 0,
        kettleHotTimer: 0,
        riceStale: false,
        teaHalfUsed: false,
        tabletOnlineActive: false,
        onlineOrderSeq: 100,
        expenseToday: 0,
        revenueToday: 0,
        monthlyRevenue: 0,
        dailyHistory: [],
        stock: { nasi: 0, lauk_ayam: 0, lauk_telur: 0, lauk_orek: 0, gorengan: 0, indomie: 0, teh_manis: 0, esteh: 0, kopi: 0 },
        raw: { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0, kerupuk_kaleng: 0, styrofoam: 0, gelas_plastik: 0, kantong_plastik: 0 },
        bag: { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0, kerupuk_kaleng: 0, styrofoam: 0, gelas_plastik: 0, kantong_plastik: 0 },
        ingredients: { gorengan: 0, nasi: 0, tahu: 0, indomie: 0, kerupuk: 0, ayam: 0, esteh: 0, kopi: 0 },
        bills: { dueDay: 31, listrik: 25000, air: 15000, sewa: 35000, lateFee: 0 },
        loan: { active: false, daysLeft: 0, dailyInstallment: 25000, totalRemaining: 0 },
        laukWarmth: { lauk_ayam: 100, lauk_telur: 100, lauk_orek: 100, gorengan: 100 },
        laukStale: { lauk_ayam: false, lauk_telur: false, lauk_orek: false, gorengan: false },
        laukAge: { lauk_ayam: 0, lauk_telur: 0, lauk_orek: 0, gorengan: 0 },
        upgrades: {
            kipas: false, sepatu: false, wajan_pro: false, kompor_turbo: false,
            magic_com_pro: false, wastafel_pro: false, cleaner: false,
            cook_assistant: false, auto_cashier: false, display_warmer: false,
            tv_tabung: false, cctv_guard: false, motor_bebek: false,
            tablet_online: false
        },
        missions: { served: 0, servedTarget: 3, restocked: 0, restockTarget: 10, cleaned: 0, cleanTarget: 1, exploredGrosir: 0 }
    };
}

function getAccounts() {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {}; } catch (e) { return {}; }
}
function saveAccounts(acc) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(acc)); } catch (e) { }
}

let currentUser = localStorage.getItem(CURRENT_USER_KEY) || "Budi";
let state = defaultState();
let lang = "id";

function loadUserSave(username) {
    const acc = getAccounts();
    const d = defaultState();
    if (acc[username] && acc[username].save) {
        const s = acc[username].save;
        state = {
            ...d, ...s,
            stock: { ...d.stock, ...(s.stock || {}) },
            raw: { ...d.raw, ...(s.raw || {}) },
            bag: { ...d.bag, ...(s.bag || {}) },
            ingredients: { ...d.ingredients, ...(s.ingredients || {}) },
            bills: { ...d.bills, ...(s.bills || {}) },
            loan: { ...d.loan, ...(s.loan || {}) },
            laukWarmth: { ...d.laukWarmth, ...(s.laukWarmth || {}) },
            laukStale: { ...d.laukStale, ...(s.laukStale || {}) },
            laukAge: { ...d.laukAge, ...(s.laukAge || {}) },
            guideDone: { ...d.guideDone, ...(s.guideDone || {}) },
            missions: { ...d.missions, ...(s.missions || {}) },
            upgrades: { ...d.upgrades, ...(s.upgrades || {}) }
        };
    } else {
        state = d;
    }
    if (typeof runtime !== "undefined") {
        runtime.revenueToday = state.revenueToday || 0;
        runtime.expenseToday = state.expenseToday || 0;
        runtime.kettleQuota = typeof state.kettleQuota === "number" ? Math.min(KETTLE_MAX_QUOTA, state.kettleQuota) : 0;
        runtime.kettleHotTimer = typeof state.kettleHotTimer === "number" ? Math.max(0, Math.min(KETTLE_HOT_DURATION, state.kettleHotTimer)) : (runtime.kettleQuota > 0 ? KETTLE_HOT_DURATION : 0);
    }
}

function saveGame() {
    if (!currentUser) return;
    if (typeof runtime !== "undefined" && typeof runtime.kettleQuota === "number") {
        state.kettleQuota = runtime.kettleQuota;
        state.kettleHotTimer = Math.round(runtime.kettleHotTimer || 0);
    }
    const acc = getAccounts();
    if (!acc[currentUser]) acc[currentUser] = { pass: "", save: state };
    else acc[currentUser].save = state;
    saveAccounts(acc);
}

function rp(n) {
    const v = Math.round(Number(n) || 0);
    return (v < 0 ? "-Rp " : "Rp ") + Math.abs(v).toLocaleString("id-ID");
}

function refreshMenuViews() {
    const acc = getAccounts();
    if (!acc[currentUser]) {
        acc[currentUser] = { pass: "", save: defaultState() };
        saveAccounts(acc);
    }
    loadUserSave(currentUser);
    const subEl = document.getElementById("menuContinueSub");
    if (subEl) subEl.textContent = (lang === "id" ? `Hari ${state.day} • ` : `Day ${state.day} • `) + rp(state.saldo);
    const accEl = document.getElementById("menuActiveAccount");
    if (accEl) accEl.textContent = `• 👤 ${currentUser}`;
}

const runtime = {
    inMenu: true,
    warungOpen: false,
    needMorningShop: false,
    nightCloseWarned: false,
    shutterAnim: 0,
    prepCooked: false,
    prepTahu: false,
    prepRice: false,
    prepBrewed: false,
    tutorialActive: false,
    tutorialStep: 0,
    restockTutorialActive: false,
    restockBought: false,
    restockItemLabel: "",
    mieTutorialActive: false,
    forceNight: false,
    menuAngle: 0,
    slot: 3,
    leftHand: null,
    rightPlate: [],
    placedPlate: null,
    placedDrink: null,
    holdingEmptyPlate: false,
    holdingDirtyDishes: false,
    dirtyDishesCount: 0,
    holdingCleanDishes: false,
    cleanDishesCount: 0,
    cleanPlatesOnRack: 6,
    cleanGlassesOnRack: 6,
    combo: 0,
    handActionAnim: null,
    aimedTarget: null,
    aimedMesh: null,
    aimedObject: null,
    lastHighlightedMesh: null,
    tableDirty: false,
    trashFull: false,
    wokCooking: false,
    wokReady: false,
    wokItem: "lauk_ayam",
    wokBatchYield: 5,
    wokTimer: 0,
    laukPrepDish: null, // "lauk_ayam" | "lauk_telur" | "gorengan" | "lauk_orek" | null
    laukPrepStage: 0, // 0: kosong, 1: sudah dipotong di Talenan, 2: sudah diracik di Mangkuk (siap Wajan)
    laukPrepReady: null, // dishId siap masuk Wajan
    laukPrepYield: 4,
    talenanFlashTimer: 0,
    riceCooking: false,
    riceReady: false,
    riceStage: 0, // 0: kosong (tunggu beras), 1: ada beras 1,5 kg (tunggu 2L air galon), 2: siap tekan [E] Masak Nasi (8 dtk), 3: sedang menanak
    riceTimer: 0,
    kettleBoiling: false,
    kettleReheating: false,
    kettleReady: false,
    kettleQuota: 0, // Kapasitas 5/5 gelas air panas
    kettleHotTimer: 0, // Durasi panas 180 detik sebelum dingin & wajib dipanaskan lagi
    kettleStage: 0, // 0: kosong (tunggu air galon), 1: terisi air galon (siap nyalakan kompor 6 dtk)
    kettleTimer: 0,
    kettleBoilSfxTimer: 0,
    drinkHasGlass: false,
    drinkType: null,
    drinkBrewedType: null, // null | "teh_manis" | "teh_tawar" | "esteh" | "kopi"
    drinkHasSugar: false,
    drinkHasTea: false,
    drinkHasKopi: false,
    drinkStage: 0,
    expenseToday: 0,
    miePotBoiling: false,
    miePotWaterHot: false,
    miePotCooking: false,
    miePotReady: false,
    miePotDirty: false,
    miePotInSink: false,
    miePotTimer: 0,
    miePlateHasPlate: false,
    miePlateHasBumbu: false,
    miePlateHasRawMie: false,
    kasirTab: "staf", // "staf" | "dapur" | "suasana" | "logistik"
    sariTimer: 0,
    budiTimer: 0,
    ngeloyorCheckTimer: 18,
    prepTool: null, // "empty_glass" | "sugar" | "tea" | "hot_water" | "cold_water" | "ice" | "kopi_powder" | "mie_bumbu" | "raw_mie" | "cooked_mie"
    activeCraft: null,
    busyAction: null, // { label, timer, duration, onDone }
    handAnimPush: 0,
    handPickupBounce: 0,
    activeCustomer: null,
    customerQueue: [],
    queueSpawnTimer: 7.0,
    diningCustomers: [],
    departingCustomers: [],
    passersby: [],
    customerDeck: [],
    lastCustomerId: null,
    lastPasserbyId: null,
    spawnTimer: 2.0,
    crowdPhase: "normal",
    crowdTimer: 26,
    holdingOnlineBag: null,
    holdingStyrofoam: null, // { items: [] }
    holdingPlasticCup: null, // "esteh" | "teh_manis" | "kopi" | null
    holdingTakeawayWrap: null, // { items: [], tied: true } -> sudah dalam Kantong Plastik!
    activeMiniGuide: null, // "takeaway" | "mie" | "teh" | "kopi" | null
    backDoorOpen: false,
    ojol: {
        state: "idle", // idle | returning | waiting | delivering
        orderId: "#OJ-101",
        driverName: "Bang Dedi",
        order: ["nasi_putih", "lauk_ayam", "esteh"],
        packedItems: [],
        bagSealed: false,
        reward: 16560,
        timer: 10,
        maxTimer: 80,
        walkCycle: 0
    },
    cleaner: {
        state: "idle", // idle | to_table | picking | to_sink | washing | to_rack | placing | to_standby
        waypoints: [],
        targetTable: null,
        timer: 0,
        carrying: null, // null | "dirty" | "clean"
        walkCycle: 0
    },
    revenueToday: 0,
    servedToday: 0,
    bobPhase: 0,
    yaw: 0.08,
    pitch: -0.05,
    camPos: { x: -0.25, y: 1.65, z: 1.45 },
    keys: {},
    turnLeft: false,
    turnRight: false,
    motorX: -18,
    motorDir: 1
};

function toast(msg, cls = "") {
    const w = document.getElementById("toastWrap");
    // Cegah duplikasi notifikasi yang sama bertumpuk ke bawah
    const existing = Array.from(w.children).find(el => el.textContent === msg);
    if (existing) {
        existing.remove();
    }
    while (w.children.length >= 3) {
        w.firstElementChild.remove();
    }
    const d = document.createElement("div");
    d.className = "toast-msg " + cls;
    d.textContent = msg;
    w.appendChild(d);
    setTimeout(() => { if (d.parentNode) d.remove(); }, 2500);
}

function spawnFloatPop(text, color = "#4ade80") {
    const w = document.getElementById("floatPopWrap");
    if (!w) return;
    const d = document.createElement("div");
    d.className = "float-pop";
    d.style.color = color;
    d.textContent = text;
    w.appendChild(d);
    setTimeout(() => { if (d.parentNode) d.remove(); }, 1350);
}

// =========================================================
// 3. DUNIA 3D LOW-POLY STYLIZED KAMPUNG INDONESIA
// =========================================================
// HD: semua tekstur kanvas dicatat agar bisa diberi anisotropic filtering maksimal setelah renderer dibuat
const __hdTextures = [];
let __maxAniso = 0;
function makeTex(w, h, fn) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    fn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    if (__maxAniso) t.anisotropy = __maxAniso;
    else __hdTextures.push(t);
    t.needsUpdate = true;
    return t;
}

const woodTex = makeTex(512, 512, (ctx, w, h) => {
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, "#8f5932");
    baseGrad.addColorStop(0.5, "#7e4d29");
    baseGrad.addColorStop(1, "#89542e");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);
    // Serat kayu halus berlapis HD + sambungan papan kayu
    for (let i = 0; i < 140; i++) {
        const y = (i * 11) % h;
        ctx.fillStyle = i % 3 === 0 ? "rgba(48,22,7,0.16)" : i % 3 === 1 ? "rgba(218,158,98,0.11)" : "rgba(68,34,12,0.09)";
        ctx.fillRect(0, y, w, 2 + (i % 3));
    }
    ctx.fillStyle = "rgba(38,16,5,0.28)";
    [128, 256, 384].forEach(py => {
        ctx.fillRect(0, py, w, 2);
        ctx.fillStyle = "rgba(235,182,124,0.12)";
        ctx.fillRect(0, py + 2, w, 1.5);
        ctx.fillStyle = "rgba(38,16,5,0.28)";
    });
    // Mata kayu halus natural
    [[110, 74, 24, 7], [370, 196, 28, 8], [210, 322, 22, 6], [420, 446, 26, 7]].forEach(([kx, ky, rx, ry]) => {
        ctx.strokeStyle = "rgba(52,24,8,0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(kx, ky, rx, ry, 0.05, 0, Math.PI * 2); ctx.stroke();
    });
});
woodTex.wrapS = THREE.RepeatWrapping;
woodTex.wrapT = THREE.RepeatWrapping;

// Tekstur HD Keramik Lantai Warung (512x512, nat bersih & kilau keramik hangat)
const floorTileTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#78716c";
    ctx.fillRect(0, 0, w, h);
    const cells = 4, step = w / cells, pad = 3;
    for (let gy = 0; gy < cells; gy++) {
        for (let gx = 0; gx < cells; gx++) {
            const tx = gx * step + pad, ty = gy * step + pad, tw = step - pad * 2;
            const tg = ctx.createLinearGradient(tx, ty, tx + tw, ty + tw);
            const warmShift = (gx + gy) % 2 === 0;
            tg.addColorStop(0, warmShift ? "#dfd8ce" : "#d9d1c6");
            tg.addColorStop(1, warmShift ? "#cbc2b5" : "#c5bcb0");
            ctx.fillStyle = tg;
            ctx.fillRect(tx, ty, tw, tw);
            // Bevel highlight tipis di tepi keramik
            ctx.strokeStyle = "rgba(255,255,255,0.34)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(tx + 1, ty + 1, tw - 2, tw - 2);
            // Corak marmer halus samar
            ctx.strokeStyle = "rgba(120,113,108,0.10)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(tx + 14, ty + tw * 0.35);
            ctx.quadraticCurveTo(tx + tw * 0.5, ty + tw * 0.55, tx + tw - 12, ty + tw * 0.42);
            ctx.stroke();
        }
    }
});
floorTileTex.wrapS = THREE.RepeatWrapping;
floorTileTex.wrapT = THREE.RepeatWrapping;
floorTileTex.repeat.set(6, 4);

// Tekstur HD Aspal Jalan Raya (512x512 micro-grain realistis)
const asphaltTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#3f4652";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
        const ax = (i * 73) % w;
        const ay = (i * 137 + Math.floor(i / 7) * 19) % h;
        ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.18)";
        ctx.fillRect(ax, ay, 2, 2);
    }
    // Jejak ban halus di dua lajur jalan
    ctx.fillStyle = "rgba(15,23,42,0.10)";
    ctx.fillRect(0, h * 0.22, w, h * 0.14);
    ctx.fillRect(0, h * 0.64, w, h * 0.14);
});
asphaltTex.wrapS = THREE.RepeatWrapping;
asphaltTex.wrapT = THREE.RepeatWrapping;
asphaltTex.repeat.set(20, 2);

// Tekstur HD Dinding Plester Krem Hangat + Lis Bawah Dapur
const wallPlasterTex = makeTex(512, 512, (ctx, w, h) => {
    const wg = ctx.createLinearGradient(0, 0, 0, h);
    wg.addColorStop(0, "#e7e2d8");
    wg.addColorStop(0.76, "#dcd5c9");
    wg.addColorStop(0.77, "#85522d");
    wg.addColorStop(0.79, "#c7bfb2");
    wg.addColorStop(1, "#bfb6a8");
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
        const px = (i * 97) % w, py = (i * 53) % h;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(87,83,78,0.05)";
        ctx.fillRect(px, py, 3, 3);
    }
});
wallPlasterTex.wrapS = THREE.RepeatWrapping;
wallPlasterTex.wrapT = THREE.RepeatWrapping;
wallPlasterTex.repeat.set(3, 1);

const roofSignTex = makeTex(640, 180, (ctx, w, h) => {
    ctx.fillStyle = "#f2e5c8"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#6e4323"; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = "#a8321e"; ctx.font = "bold 54px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("WARUNG SIMULATOR", w / 2, 82);
    ctx.fillStyle = "#5c3a21"; ctx.font = "italic bold 32px Georgia, serif";
    ctx.fillText("Makan & Sembako", w / 2, 136);
});

const signGrosirTex = makeTex(512, 220, (ctx, w, h) => {
    ctx.fillStyle = "#fef08a"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = "#1e3a8a"; ctx.textAlign = "center";
    ctx.font = "bold 52px sans-serif"; ctx.fillText("AGEN GROSIR", w / 2, 82);
    ctx.font = "bold 44px sans-serif"; ctx.fillText("PAK HAJI", w / 2, 138);
    ctx.fillStyle = "#b91c1c"; ctx.font = "bold 26px sans-serif"; ctx.fillText("Kulakan Diskon 25%!", w / 2, 186);
});

const kerupukTinTex = makeTex(256, 320, (ctx, w, h) => {
    ctx.fillStyle = "#1d5bbf"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#16438f"; ctx.fillRect(0, 0, w, 24); ctx.fillRect(0, h - 20, w, 20);
    ctx.fillStyle = "#fff"; ctx.font = "bold 34px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("KERUPUK", w / 2, 66);
    ctx.beginPath(); ctx.arc(w / 2, 185, 70, 0, Math.PI * 2); ctx.fillStyle = "#1e293b"; ctx.fill();
    [[-22, -22], [22, -20], [-20, 22], [22, 22], [0, 0]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(w / 2 + dx, 185 + dy, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#fef3c7"; ctx.fill(); ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2; ctx.stroke();
    });
});

function makeBlurredTex(w, h, blurPx, drawFn) {
    const tmp = document.createElement("canvas");
    tmp.width = w; tmp.height = h;
    drawFn(tmp.getContext("2d"), w, h);
    return makeTex(w, h, (ctx, cw, ch) => {
        ctx.filter = `blur(${blurPx}px)`;
        ctx.drawImage(tmp, 0, 0, cw, ch);
        ctx.filter = "none";
    });
}

function makeKopiRentengTex() {
    return makeBlurredTex(256, 192, 2.4, (ctx, w, h) => {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#3b1808");
        bg.addColorStop(0.5, "#1a0b04");
        bg.addColorStop(1, "#2d1206");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // Aksen hijau-putih-merah khas kemasan cappuccino
        ctx.fillStyle = "#16a34a";
        ctx.beginPath(); ctx.moveTo(12, 24); ctx.lineTo(104, 16); ctx.lineTo(88, h - 12); ctx.lineTo(12, h - 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath(); ctx.moveTo(104, 16); ctx.lineTo(176, 16); ctx.lineTo(160, h - 12); ctx.lineTo(88, h - 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#b91c1c";
        ctx.beginPath(); ctx.moveTo(176, 16); ctx.lineTo(w - 12, 24); ctx.lineTo(w - 12, h - 12); ctx.lineTo(160, h - 12); ctx.closePath(); ctx.fill();
        // Ilustrasi busa cangkir cappuccino di bawah tengah
        const foam = ctx.createRadialGradient(132, 138, 10, 132, 138, 56);
        foam.addColorStop(0, "#7c2d12");
        foam.addColorStop(0.45, "#fde68a");
        foam.addColorStop(1, "#451a03");
        ctx.fillStyle = foam;
        ctx.beginPath(); ctx.ellipse(132, 142, 62, 30, 0, 0, Math.PI * 2); ctx.fill();
        // Badge kuning pojok kiri atas
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(92, 10); ctx.lineTo(78, 46); ctx.lineTo(8, 46); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#991b1b"; ctx.font = "900 13px Segoe UI"; ctx.textAlign = "left";
        ctx.fillText("BELI 2 +1", 13, 33);
        // Nama merek original (soft-blur)
        ctx.save();
        ctx.translate(134, 78); ctx.rotate(-0.14);
        ctx.font = "900 26px Segoe UI"; ctx.textAlign = "center";
        ctx.lineWidth = 4; ctx.strokeStyle = "#1c1917";
        ctx.strokeText("KOPWAR", 0, -4);
        ctx.fillStyle = "#fef3c7"; ctx.fillText("KOPWAR", 0, -4);
        ctx.font = "italic 900 28px Georgia, serif";
        ctx.strokeText("Mantapino", 0, 24);
        ctx.fillStyle = "#ffffff"; ctx.fillText("Mantapino", 0, 24);
        ctx.restore();
    });
}

function makeMieKuahRentengTex(variant = "kari") {
    const isSoto = variant === "soto";
    return makeBlurredTex(256, 192, 2.4, (ctx, w, h) => {
        ctx.fillStyle = isSoto ? "#bef264" : "#fde047";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = isSoto ? "#15803d" : "#dc2626";
        ctx.fillRect(14, 12, 114, h - 24);
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(14, 68); ctx.quadraticCurveTo(72, 46, 134, 62);
        ctx.lineTo(134, 80); ctx.quadraticCurveTo(72, 64, 14, 86); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#16a34a";
        ctx.beginPath();
        ctx.moveTo(14, 80); ctx.quadraticCurveTo(72, 64, 134, 78);
        ctx.lineTo(134, 102); ctx.quadraticCurveTo(72, 86, 14, 106); ctx.closePath(); ctx.fill();
        // Mangkuk hitam mie kuah + telur + ayam
        ctx.fillStyle = "#1e293b";
        ctx.beginPath(); ctx.arc(178, 114, 54, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.arc(178, 114, 46, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 4;
        for (let m = -20; m <= 16; m += 9) {
            ctx.beginPath(); ctx.moveTo(142, 108 + m); ctx.quadraticCurveTo(174, 96 + m, 212, 110 + m); ctx.stroke();
        }
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(156, 134, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(156, 134, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.ellipse(200, 134, 18, 10, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(238, 24); ctx.lineTo(192, 74); ctx.stroke();
        ctx.font = "italic 900 20px Segoe UI"; ctx.textAlign = "left";
        ctx.lineWidth = 4; ctx.strokeStyle = "#ffffff";
        ctx.strokeText("WarungMie", 18, 48);
        ctx.fillStyle = "#0284c7"; ctx.fillText("WarungMie", 18, 48);
        ctx.fillStyle = "#ffffff"; ctx.font = "800 12px Segoe UI";
        ctx.fillText("Mi Kuah Instan", 22, 94);
        ctx.font = "italic 900 17px Segoe UI";
        ctx.fillText(isSoto ? "Soto Spesial" : "Kari Ayam", 18, 138);
    });
}

function makeTeaBoxTex() {
    return makeBlurredTex(256, 144, 2.2, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#15803d");
        g.addColorStop(0.55, "#16a34a");
        g.addColorStop(1, "#14532d");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#dc2626";
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(54, 0); ctx.lineTo(54, 48); ctx.lineTo(34, 40); ctx.lineTo(14, 48); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.font = "800 9px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText("Kemasan", 34, 18); ctx.fillText("BARU!", 34, 30);
        ctx.fillStyle = "#1e3a8a"; ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(68, 22, 118, 44, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.font = "900 20px Georgia, serif"; ctx.textAlign = "center";
        ctx.fillText("TehWangi", 127, 46);
        ctx.fillStyle = "#fde047"; ctx.font = "700 8px Segoe UI";
        ctx.fillText("Sejak 1998", 127, 58);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 13px Segoe UI";
        ctx.fillText("100% TEH CELUP", 118, 86);
        ctx.fillStyle = "#dcfce7"; ctx.font = "600 8.5px Segoe UI";
        ctx.fillText("Aroma Asli Kebun Nusantara", 118, 100);
        ctx.fillStyle = "rgba(250, 204, 21, 0.85)"; ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(214, 88, 26, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.ellipse(214, 88, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4ade80";
        ctx.beginPath(); ctx.ellipse(186, 116, 12, 6, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(198, 120, 10, 5, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(34, 112, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#16a34a"; ctx.beginPath(); ctx.ellipse(34, 112, 9, 5, -0.4, 0, Math.PI * 2); ctx.fill();
    });
}

const canvas3d = document.getElementById("sceneCanvas");
const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
// Optimasi 60 FPS: batasi pixelRatio maks 1.15x agar tidak berat di layar laptop HiDPI namun tetap tajam dengan MSAA + tekstur 512px
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
__maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
__hdTextures.forEach(t => { t.anisotropy = __maxAniso; t.needsUpdate = true; });
__hdTextures.length = 0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x93c5fd);
scene.fog = new THREE.Fog(0xdbeafe, 22, 65);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.rotation.order = "YXZ";

const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x9c8265, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.15);
sunLight.position.set(16, 26, -14);
sunLight.castShadow = true;
// Shadow map 1024x1024 PCF ringan & stabil 60 FPS
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.left = -11;
sunLight.shadow.camera.right = 11;
sunLight.shadow.camera.top = 11;
sunLight.shadow.camera.bottom = -11;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 70;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.02;
scene.add(sunLight);
scene.add(sunLight.target);

const indoorLight = new THREE.PointLight(0xffedd5, 0.65, 9);
indoorLight.position.set(-0.4, 2.6, 1.0);
scene.add(indoorLight);

const frontWarmLight = new THREE.PointLight(0xffb74d, 1.1, 12);
frontWarmLight.position.set(-0.5, 2.65, -1.5);
scene.add(frontWarmLight);

const interactables = [];
function registerInteractable(mesh, info) {
    mesh.userData.interact = info;
    interactables.push(mesh);
}

const colliders = [];
function addCollider(minX, maxX, minZ, maxZ) {
    colliders.push({ minX, maxX, minZ, maxZ });
}

// AWAN 3D LOW-POLY MENGAMBANG DI LANGIT
const cloudsGroup = new THREE.Group();
scene.add(cloudsGroup);
const cloudMat = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 4, flatShading: true });

// MATAHARI, BULAN & BINTANG 3D DINAMIS (BERGERAK MENGIKUTI JAM 06:00 - 23:00!)
const sunDiscMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
);
sunDiscMesh.position.set(18, 22, -38);
scene.add(sunDiscMesh);

const moonDiscMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
);
moonDiscMesh.position.set(-16, 20, -38);
moonDiscMesh.visible = false;
scene.add(moonDiscMesh);

const starGeo = new THREE.BufferGeometry();
const starVerts = [];
for (let i = 0; i < 120; i++) {
    starVerts.push((Math.random() - 0.5) * 95, 16 + Math.random() * 24, -42 + (Math.random() - 0.5) * 30);
}
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starVerts, 3));
const starMat = new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.28, transparent: true, opacity: 0 });
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

// PARTIKEL HUJAN 3D RINGAN (350 TETES AIR — HANYA DI LUAR WARUNG, AKTIF SAAT CUACA HUJAN!)
const RAIN_COUNT = 340;
const rainPositions = new Float32Array(RAIN_COUNT * 3);
for (let i = 0; i < RAIN_COUNT; i++) {
    let rx = (Math.random() - 0.5) * 34;
    let rz = (Math.random() - 0.5) * 28 - 4;
    if (rx > -4.2 && rx < 4.2 && rz > -1.2 && rz < 4.0) rz -= 6.5; // Cegah hujan tembus atap warung!
    rainPositions[i * 3] = rx;
    rainPositions[i * 3 + 1] = Math.random() * 14;
    rainPositions[i * 3 + 2] = rz;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
const rainMat = new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.14, transparent: true, opacity: 0.72 });
const rainSystem = new THREE.Points(rainGeo, rainMat);
rainSystem.visible = false;
scene.add(rainSystem);

// LAMPU GANTUNG WARUNG + LAMPION TERAS HANGAT (DIGESER KE z=-1.82 AGAR TIDAK TEMBUS ROLLING DOOR z=-1.35!)
const warmLampBulbMat = new THREE.MeshBasicMaterial({ color: 0x64748b });
const hangingLampsGrp = new THREE.Group();
[[-0.4, 2.75, 1.0], [-2.1, 2.70, -1.82], [1.4, 2.70, -1.82]].forEach(([lx, ly, lz]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.64, 6), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    cord.position.set(lx, ly + 0.34, lz);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 10), new THREE.MeshLambertMaterial({ color: 0x15803d }));
    shade.position.set(lx, ly + 0.04, lz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), warmLampBulbMat);
    bulb.position.set(lx, ly - 0.04, lz);
    hangingLampsGrp.add(cord, shade, bulb);
});
scene.add(hangingLampsGrp);

// DEKORASI WARUNG: PAPAN DAFTAR MENU KAYU DI DINDING BELAKANG + TANAMAN POT TERAS!
const menuBoardTex = makeTex(320, 220, (ctx, w, h) => {
    ctx.fillStyle = "#1c1917"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = "#fde047"; ctx.font = "900 24px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("📋 MENU WARUNG", w / 2, 38);
    ctx.fillStyle = "#f8fafc"; ctx.font = "700 17px Segoe UI"; ctx.textAlign = "left";
    [
        ["🍚 Nasi + Ayam Goreng", "12rb"],
        ["🥚 Nasi + Telur Balado", "10rb"],
        ["🥗 Nasi + Tempe / Bakwan", "9rb"],
        ["🍜 Mie Goreng / Rebus", "8rb"],
        ["🧋 Es Teh / Teh / Kopi", "4rb"]
    ].forEach(([nm, pr], idx) => {
        const y = 74 + idx * 29;
        ctx.fillStyle = "#e2e8f0"; ctx.fillText(nm, 22, y);
        ctx.fillStyle = "#4ade80"; ctx.textAlign = "right"; ctx.fillText(pr, w - 22, y);
        ctx.textAlign = "left";
    });
});
const menuBoardMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.80, 0.04), new THREE.MeshLambertMaterial({ map: menuBoardTex }));
menuBoardMesh.position.set(2.35, 2.25, 3.44);
scene.add(menuBoardMesh);

// 2 Pot Tanaman Hijau Segar di Samping Teras Depan Warung
[[-4.15, -1.05], [4.15, -0.55]].forEach(([px, pz]) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, 0, pz);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 10), new THREE.MeshLambertMaterial({ color: 0xb45309 }));
    pot.position.y = 0.17; pot.castShadow = true;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 10), new THREE.MeshLambertMaterial({ color: 0x451a03 }));
    soil.position.y = 0.33;
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
    for (let l = 0; l < 5; l++) {
        const lf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), leafMat);
        const ang = (l / 5) * Math.PI * 2;
        lf.position.set(Math.cos(ang) * 0.09, 0.48 + (l % 2) * 0.06, Math.sin(ang) * 0.09);
        lf.rotation.set(Math.sin(ang) * 0.35, ang, -Math.cos(ang) * 0.35);
        pGrp.add(lf);
    }
    pGrp.add(pot, soil);
    scene.add(pGrp);
});

// PARTIKEL UAP / ASAP GORENGAN 3D DI ATAS WAJAN (MUNCUL SAAT WAJAN MENGGORENG!)
const wokSmokePuffs = [];
const wokSmokeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45 });
for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), wokSmokeMat.clone());
    puff.position.set(-2.04, 1.25 + i * 0.14, 3.08);
    puff.visible = false;
    scene.add(puff);
    wokSmokePuffs.push({ mesh: puff, phase: i * 0.2 });
}
function makeCloudCluster(x, y, z, s) {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    [[0, 0, 0, 1.4], [-1.2, -0.2, 0.2, 1.0], [1.25, -0.15, -0.1, 1.05], [0.4, 0.45, 0.3, 0.9]].forEach(([cx, cy, cz, cr]) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(cr * s, 1), cloudMat);
        puff.position.set(cx * s, cy * s, cz * s);
        cg.add(puff);
    });
    cloudsGroup.add(cg);
    return cg;
}
const cloudList = [
    makeCloudCluster(-14, 13, -24, 1.4),
    makeCloudCluster(10, 14.5, -28, 1.6),
    makeCloudCluster(24, 12.5, -16, 1.2),
    makeCloudCluster(-25, 13.5, -10, 1.3)
];

// TANAH SANDY WARM, TROTOAR BETON & JALAN RAYA KAMPUNG
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshLambertMaterial({ color: 0xd4a977 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);

const grassFar = new THREE.Mesh(new THREE.PlaneGeometry(100, 36), new THREE.MeshLambertMaterial({ color: 0x769e52 }));
grassFar.rotation.x = -Math.PI / 2; grassFar.position.set(0, 0.006, -26);
scene.add(grassFar);

const floorWarung = new THREE.Mesh(
    new THREE.PlaneGeometry(8.0, 5.2),
    new THREE.MeshLambertMaterial({ map: floorTileTex })
);
floorWarung.rotation.x = -Math.PI / 2; floorWarung.position.set(0, 0.015, 1.2);
floorWarung.receiveShadow = true;
scene.add(floorWarung);

// Jalan Aspal + Trotoar Pinggir Jalan (Curbs)
const mainRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 6.0),
    new THREE.MeshLambertMaterial({ map: asphaltTex })
);
mainRoad.rotation.x = -Math.PI / 2; mainRoad.position.set(0, 0.02, -7.4);
mainRoad.receiveShadow = true;
scene.add(mainRoad);

const curbMat = new THREE.MeshLambertMaterial({ color: 0xb5afa8 });
const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(100, 0.12, 0.45), curbMat);
curbSouth.position.set(0, 0.06, -4.25);
const curbNorth = new THREE.Mesh(new THREE.BoxGeometry(100, 0.12, 0.45), curbMat);
curbNorth.position.set(0, 0.06, -10.55);
scene.add(curbSouth, curbNorth);

for (let x = -36; x <= 36; x += 4) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.16), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
    dash.rotation.x = -Math.PI / 2; dash.position.set(x, 0.03, -7.4);
    scene.add(dash);
}

// TIANG LISTRIK & KABEL KAMPUNG
const poleMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
const polePositions = [-16, -2, 12, 26];
const wirePoints = [];
polePositions.forEach(px => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 6.4, 8), poleMat);
    pole.position.set(px, 3.2, -10.9);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.1), poleMat);
    cross.position.set(px, 6.1, -10.9);
    scene.add(pole, cross);
    wirePoints.push(new THREE.Vector3(px, 6.1, -10.9));
});
const wireGeo = new THREE.BufferGeometry().setFromPoints(wirePoints);
scene.add(new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x334155 })));

// BANGUNAN WARUNG UTAMA (DIPERLUAS AGAR LEGA & TIDAK MEPET!) + JENDELA SAMPING + KRAT BOTOL
const wallMat = new THREE.MeshLambertMaterial({ map: wallPlasterTex });
const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.4, 5.2), wallMat);
leftWall.position.set(-3.9, 1.7, 1.2); leftWall.castShadow = true;
addCollider(-4.15, -3.65, -1.4, 3.8);

// Dinding Kanan dibagi dua agar memiliki celah PINTU BELAKANG (z = 1.30..2.40) untuk belanja pagi!
const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.4, 2.7), wallMat);
rightWallFront.position.set(3.9, 1.7, -0.05); rightWallFront.castShadow = true;
addCollider(3.65, 4.15, -1.4, 1.30);

const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.4, 1.4), wallMat);
rightWallBack.position.set(3.9, 1.7, 3.10); rightWallBack.castShadow = true;
addCollider(3.65, 4.15, 2.40, 3.8);

const rightWallLintel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.15, 1.12), wallMat);
rightWallLintel.position.set(3.9, 2.825, 1.85); rightWallLintel.castShadow = true;

const backDoorCollider = { minX: 3.65, maxX: 4.15, minZ: 1.30, maxZ: 2.40, disabled: false };
const backDoorOpenLeafCollider = { minX: 3.92, maxX: 4.88, minZ: 2.22, maxZ: 2.52, disabled: true };
colliders.push(backDoorCollider, backDoorOpenLeafCollider);

// 3D PINTU BELAKANG WARUNG (KUSEN KAYU + DAUN PINTU ENGSEL DI BELAKANG z=2.34 AGAR TIDAK MENGHALANGI JALAN KE DEPAN!)
const backDoorFrameGrp = new THREE.Group();
const bdFrameMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
const bdJambF = new THREE.Mesh(new THREE.BoxGeometry(0.30, 2.26, 0.08), bdFrameMat);
bdJambF.position.set(3.9, 1.13, 1.32);
const bdJambB = bdJambF.clone(); bdJambB.position.z = 2.38;
const bdTopBar = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.08, 1.14), bdFrameMat);
bdTopBar.position.set(3.9, 2.24, 1.85);
// Papan petunjuk kecil di atas Pintu Belakang
const bdSignTex = makeTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = "#e0f2fe"; ctx.font = "bold 20px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("PINTU BELAKANG", w / 2, 29);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 14px Segoe UI";
    ctx.fillText("Akses Belanja Pagi", w / 2, 50);
});
const bdSignMat = new THREE.MeshBasicMaterial({ map: bdSignTex });
const bdSign = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.86), [bdSignMat, bdSignMat, bdFrameMat, bdFrameMat, bdFrameMat, bdFrameMat]);
bdSign.position.set(3.88, 2.48, 1.85);
backDoorFrameGrp.add(bdJambF, bdJambB, bdTopBar, bdSign);
scene.add(backDoorFrameGrp);

// Daun pintu berengsel di kusen belakang z = 2.34 (mengayun ke luar belakang agar jalan ke depan lega & tidak tembus!)
const backDoorPivot = new THREE.Group();
backDoorPivot.position.set(3.9, 0, 2.34);
const bdLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.18, 0.98), new THREE.MeshLambertMaterial({ color: 0x92400e }));
bdLeaf.position.set(0, 1.09, -0.49);
const bdPanel = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.82, 0.72), new THREE.MeshLambertMaterial({ color: 0x78350f }));
bdPanel.position.set(0, 1.50, -0.49);
const bdPanelLow = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.72), new THREE.MeshLambertMaterial({ color: 0x78350f }));
bdPanelLow.position.set(0, 0.58, -0.49);
const bdHandleIn = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.14), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
bdHandleIn.position.set(0, 1.04, -0.84);
backDoorPivot.add(bdLeaf, bdPanel, bdPanelLow, bdHandleIn);
scene.add(backDoorPivot);

const backDoorHit = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.24, 1.12), new THREE.MeshBasicMaterial({ visible: false }));
backDoorHit.position.set(3.9, 1.12, 1.85);
backDoorHit.userData.highlightMesh = bdLeaf;
registerInteractable(backDoorHit, {
    type: "toggle_back_door", keyCap: "[E]",
    worldLabel: () => runtime.backDoorOpen ? "🚪 Pintu Belakang (Terbuka • [E] Tutup)" : "🚪 Pintu Belakang ([E] Buka untuk Belanja Pagi)",
    title: "Pintu Belakang Warung",
    sub: () => runtime.backDoorOpen
        ? "🚪 Pintu Belakang TERBUKA — lewat sini untuk belanja pagi ke Toko Sembako! Tekan [E] untuk menutup."
        : "🚪 Pintu Belakang TERTUTUP — tekan [E] untuk membuka akses keluar belanja pagi tanpa buka warung dulu!"
});
backDoorFrameGrp.add(backDoorHit);

// Batu pijakan jalan setapak di luar Pintu Belakang menuju jalan depan
const stepStoneMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
[[4.55, 1.85], [5.15, 1.45], [5.25, 0.65], [5.25, -0.25], [5.25, -1.15]].forEach(([sx, sz]) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.48), stepStoneMat);
    st.position.set(sx, 0.015, sz); st.receiveShadow = true;
    scene.add(st);
});

const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.0, 3.4, 0.26), wallMat);
backWall.position.set(0, 1.7, 3.7); backWall.castShadow = true;
addCollider(-4.1, 4.1, 3.45, 3.95);
scene.add(leftWall, rightWallFront, rightWallBack, rightWallLintel, backWall);

// Kanopi Jendela Samping Kiri + Krat Botol Merah/Kuning/Biru
const sideAwning = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 1.5), new THREE.MeshLambertMaterial({ color: 0x78472a }));
sideAwning.position.set(-4.35, 2.35, 1.0); sideAwning.rotation.z = 0.25;
scene.add(sideAwning);

[[-4.25, 0.22, -0.4, 0xdc2626], [-4.25, 0.62, -0.4, 0xeab308], [-4.25, 0.22, 0.15, 0x2563eb]].forEach(([cx, cy, cz, col]) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.44), new THREE.MeshLambertMaterial({ color: col }));
    crate.position.set(cx, cy, cz); crate.castShadow = true;
    scene.add(crate);
});

const greenDoorMat = new THREE.MeshLambertMaterial({ color: 0x1e5631 });
const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.42, 0.22), greenDoorMat);
doorL.position.set(-3.65, 1.71, -1.35);
const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.42, 0.22), greenDoorMat);
doorR.position.set(3.65, 1.71, -1.35);
// Rumah gulungan atas Rolling Door agar menyatu rapat ke atap tanpa celah!
const shutterHood = new THREE.Mesh(new THREE.BoxGeometry(7.68, 0.36, 0.24), greenDoorMat);
shutterHood.position.set(0, 3.24, -1.35);
scene.add(doorL, doorR, shutterHood);
addCollider(-3.90, -3.44, -1.48, -1.22);
addCollider(3.44, 3.90, -1.48, -1.22);

// COLLIDER PINTU DEPAN (ROLLING SHUTTER): Saat Warung TUTUP tidak bisa ditembus!
const frontShutterCollider = { minX: -3.50, maxX: 3.50, minZ: -1.48, maxZ: -1.22, disabled: false };
colliders.push(frontShutterCollider);

// ROLLING SHUTTER KAYU & PAPAN BUKA / TUTUP WARUNG INTERAKTIF
const shutterTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#5c3a21"; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) {
        ctx.fillStyle = y % 44 === 0 ? "#6e4628" : "#4e301a";
        ctx.fillRect(0, y, w, 19);
        ctx.fillStyle = "#2d1a0d";
        ctx.fillRect(0, y + 19, w, 3);
    }
});
const warungShutter = new THREE.Mesh(
    new THREE.BoxGeometry(7.24, 3.10, 0.12),
    new THREE.MeshLambertMaterial({ map: shutterTex })
);
warungShutter.scale.y = 0.08;
warungShutter.position.set(0, 2.98, -1.35);
scene.add(warungShutter);

const signClosedTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#991b1b"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 44px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("TUTUP", w / 2, 66);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 20px Segoe UI";
    ctx.fillText("[E] BUKA WARUNG", w / 2, 102);
});
const signOpenTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#166534"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#86efac"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 44px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("BUKA", w / 2, 66);
    ctx.fillStyle = "#bbf7d0"; ctx.font = "bold 20px Segoe UI";
    ctx.fillText("[E] TUTUP WARUNG", w / 2, 102);
});
const openSignMat = new THREE.MeshLambertMaterial({ map: signOpenTex });
const openSignMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.06), openSignMat);
openSignMesh.position.set(2.05, 2.02, -0.35);
openSignMesh.userData.highlightMesh = openSignMesh;
scene.add(openSignMesh);
const signChainL = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.24, 6), new THREE.MeshBasicMaterial({ color: 0x334155 }));
signChainL.position.set(1.79, 2.80, -0.35);
const signChainR = signChainL.clone(); signChainR.position.x = 2.31;
scene.add(signChainL, signChainR);
registerInteractable(openSignMesh, {
    type: "toggle_warung_open", keyCap: "[E]",
    title: "Papan Status Warung (BUKA / TUTUP)",
    sub: () => runtime.warungOpen
        ? "🟢 Warung BUKA • Tekan [E] untuk Menutup Warung Sementara"
        : "🔴 Warung TUTUP • Tekan [E] untuk Membuka Warung!"
});

const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 7.2), new THREE.MeshLambertMaterial({ color: 0x64748b }));
mainRoof.position.set(0, 3.32, 0.4); mainRoof.rotation.x = -0.06; mainRoof.castShadow = true;
scene.add(mainRoof);

// Papan Besar Atas Atap + Penyangga Segitiga Kayu
const roofBillboard = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.96, 0.14), new THREE.MeshLambertMaterial({ map: roofSignTex }));
roofBillboard.position.set(-0.45, 3.86, -2.55);
const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
strutL.position.set(-1.9, 3.7, -2.2); strutL.rotation.x = -0.5;
const strutR = strutL.clone(); strutR.position.x = 1.0;
scene.add(roofBillboard, strutL, strutR);

const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
[-1.85, -0.65, 0.55].forEach(bx => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
    cord.position.set(bx, 3.0, -1.65);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), bulbMat);
    bulb.position.set(bx, 2.84, -1.65);
    scene.add(cord, bulb);
});

// COUNTER KAYU WARUNG DENGAN KOLONG TERBUKA + RAK BESI 2 TINGKAT UNTUK BAHAN LAUK MENTAH!
const counterMat = new THREE.MeshPhongMaterial({ map: woodTex, shininess: 16 });
const counterWoodDark = new THREE.MeshLambertMaterial({ color: 0x6e4323 });
const counterInnerMat = new THREE.MeshLambertMaterial({ color: 0x8a5a32 });
const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.1, 1.16), counterMat);
counterTop.position.set(-0.80, 0.98, 0.22); counterTop.castShadow = true; counterTop.receiveShadow = true;
// Kabinet solid kiri (-3.675..-2.00) & kanan (+1.05..+2.075), tengah (-2.00..+1.05) BERONGGA (KOLONG: Rak Bahan + Karung Beras!)
const counterBodyL = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.94, 1.06), counterWoodDark);
counterBodyL.position.set(-2.84, 0.47, 0.22); counterBodyL.castShadow = true;
const counterBodyR = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.94, 1.06), counterWoodDark);
counterBodyR.position.set(1.56, 0.47, 0.22); counterBodyR.castShadow = true;
// Dinding belakang kolong (sisi pelanggan -Z tetap tertutup rapi!) + lantai alas kolong
const kolongBackWall = new THREE.Mesh(new THREE.BoxGeometry(3.09, 0.94, 0.12), counterWoodDark);
kolongBackWall.position.set(-0.475, 0.47, -0.25);
const kolongInnerPanel = new THREE.Mesh(new THREE.BoxGeometry(3.03, 0.88, 0.03), counterInnerMat);
kolongInnerPanel.position.set(-0.475, 0.47, -0.17);
const kolongFloor = new THREE.Mesh(new THREE.BoxGeometry(3.07, 0.06, 0.98), counterInnerMat);
kolongFloor.position.set(-0.475, 0.03, 0.26); kolongFloor.receiveShadow = true;
scene.add(counterTop, counterBodyL, counterBodyR, kolongBackWall, kolongInnerPanel, kolongFloor);
addCollider(-3.75, 2.15, -0.38, 0.80);

// RAK BESI HITAM 2 TINGKAT DI DALAM KOLONG MEJA (PERSIS GAMBAR REFERENSI!)
const underCounterLaukGrp = new THREE.Group();
const rackSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
const rackShelfMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.42 });
// 6 tiang besi vertikal (kiri, tengah, kanan x depan & belakang)
[-1.92, -0.75, 0.42].forEach(rx => {
    [0.14, 0.66].forEach(rz => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.84, 0.032), rackSteelMat);
        post.position.set(rx, 0.48, rz); post.castShadow = true;
        underCounterLaukGrp.add(post);
    });
    // Palang samping atas & bawah
    [0.20, 0.52, 0.86].forEach(ry => {
        const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.54), rackSteelMat);
        sideBar.position.set(rx, ry, 0.40);
        underCounterLaukGrp.add(sideBar);
    });
});
// 2 ambalan besi (tingkat bawah y=0.20 & tingkat atas y=0.52) + rel pembatas
[0.20, 0.52].forEach(ry => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.024, 0.54), rackShelfMat);
    shelf.position.set(-0.75, ry, 0.40); shelf.receiveShadow = true;
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.024, 0.024), rackSteelMat);
    frontRail.position.set(-0.75, ry + 0.045, 0.66);
    underCounterLaukGrp.add(shelf, frontRail);
});
// Tingkat bawah kolong dibiarkan bersih & kosong tanpa dekorasi yang tidak terpakai
scene.add(underCounterLaukGrp);

// 4 WADAH BAHAN LAUK MENTAH 3D DI TINGKAT ATAS RAK KOLONG (AYAM, TELUR, BAKWAN/TEMPE, OREK SAYUR)
const rawLaukCrateVisuals = {};
const RAW_LAUK_CRATE_SPECS = [
    { id: "lauk_ayam", x: -1.62, crateCol: 0x0284c7, label: "🍗 Ayam Mentah", title: "Wadah Ayam Potong Mentah" },
    { id: "lauk_telur", x: -1.04, crateCol: 0xd97706, label: "🥚 Telur Mentah", title: "Rak Telur & Daun Bawang" },
    { id: "gorengan", x: -0.46, crateCol: 0x16a34a, label: "🍘 Bahan Bakwan & Tempe", title: "Keranjang Tempe & Sayur Bakwan" },
    { id: "lauk_orek", x: 0.12, crateCol: 0x9333ea, label: "🥗 Bahan Orek & Sayur", title: "Wadah Tempe, Sayur & Kecap" }
];
RAW_LAUK_CRATE_SPECS.forEach(sp => {
    const cg = new THREE.Group();
    cg.position.set(sp.x, 0.535, 0.44);
    const crateBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.34), new THREE.MeshLambertMaterial({ color: sp.crateCol }));
    crateBase.position.y = 0.055; crateBase.castShadow = true;
    const crateInner = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.09, 0.28), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    crateInner.position.y = 0.07;
    const foodGrp = new THREE.Group();
    foodGrp.position.y = 0.11;
    if (sp.id === "lauk_ayam") {
        const rawMeatMat = new THREE.MeshLambertMaterial({ color: 0xfca5a5 });
        [-0.11, 0, 0.11].forEach(ox => {
            const pc = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), rawMeatMat);
            pc.scale.set(1.1, 0.72, 0.95); pc.position.set(ox, 0.032, (ox === 0 ? 0.03 : -0.02));
            foodGrp.add(pc);
        });
    } else if (sp.id === "lauk_telur") {
        const eggMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
        for (let ei = 0; ei < 6; ei++) {
            const egg = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), eggMat);
            egg.scale.set(0.85, 1.15, 0.85);
            egg.position.set(-0.11 + (ei % 3) * 0.11, 0.035, ei < 3 ? -0.05 : 0.05);
            foodGrp.add(egg);
        }
    } else if (sp.id === "gorengan") {
        const tempeMat = new THREE.MeshLambertMaterial({ color: 0xfef9c3 });
        const carrotMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
        [-0.10, 0.02].forEach(ox => {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.044, 0.16), tempeMat);
            slab.position.set(ox, 0.025, 0); foodGrp.add(slab);
        });
        const veg = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), carrotMat);
        veg.position.set(0.13, 0.036, 0); foodGrp.add(veg);
    } else {
        const tempeMat = new THREE.MeshLambertMaterial({ color: 0xfde68a });
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x22c55e });
        const tBlock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.048, 0.14), tempeMat);
        tBlock.position.set(-0.09, 0.028, 0);
        const greens = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), leafMat);
        greens.scale.set(1.2, 0.65, 1.0); greens.position.set(0.07, 0.036, 0.01);
        const kecapBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0x1c1917 }));
        kecapBtl.position.set(0.16, 0.06, -0.04);
        foodGrp.add(tBlock, greens, kecapBtl);
    }
    cg.add(crateBase, crateInner, foodGrp);
    underCounterLaukGrp.add(cg);
    rawLaukCrateVisuals[sp.id] = foodGrp;

    const cHit = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.46), new THREE.MeshBasicMaterial({ visible: false }));
    cHit.position.set(0, 0.12, 0.12);
    cHit.userData.highlightMesh = crateBase;
    registerInteractable(cHit, {
        type: "take_raw_lauk", dishId: sp.id, keyCap: "[E]",
        worldLabel: () => `${sp.label} (Stok: ${state.raw?.lauk || 0})`,
        title: sp.title,
        sub: () => (state.raw?.lauk || 0) > 0
            ? `Ambil ${sp.label} → Talenan`
            : "Stok habis! Beli di Toko Sembako"
    });
    cg.add(cHit);
});


function makeFrontStool(x, z, col) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const m = new THREE.MeshLambertMaterial({ color: col });
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.32), m); s.position.y = 0.45; g.add(s);
    [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.04), m); leg.position.set(lx, 0.225, lz); g.add(leg);
    });
    scene.add(g);
}
// 4 BANGKU TUNGGU DI PINGGIR KIRI & KANAN + 2 SPOT BERDIRI ANTRE (TENGAH KOSONG KHUSUS PESAN!)
const WAITING_SPOTS = [
    { type: "sit", x: -2.70, z: -0.92, color: 0xdc2626, occupant: null },
    { type: "sit", x: -1.95, z: -0.92, color: 0x0d9488, occupant: null },
    { type: "sit", x: 1.18, z: -0.92, color: 0x0d9488, occupant: null },
    { type: "sit", x: 1.88, z: -0.92, color: 0xdc2626, occupant: null },
    { type: "stand", x: -1.25, z: -1.68, occupant: null },
    { type: "stand", x: 0.62, z: -1.68, occupant: null }
];
WAITING_SPOTS.filter(s => s.type === "sit").forEach(s => makeFrontStool(s.x, s.z, s.color));

// ETALASE KACA & NAMPAN LAUK INTERAKTIF (GESER KIRI AGAR LEGA DARI NAMPAN MINUMAN!)
const etalaseGroup = new THREE.Group();
etalaseGroup.position.set(-2.68, 1.03, 0.14);
scene.add(etalaseGroup);

const aluMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, metalness: 0.68, roughness: 0.26 });
const glassMat = new THREE.MeshPhongMaterial({ color: 0xe0f2fe, specular: 0xffffff, shininess: 140, transparent: true, opacity: 0.28 });
const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.76, 0.64), glassMat);
glassBox.position.set(0, 0.38, 0);
etalaseGroup.add(glassBox);

[[-0.72, -0.31], [0.72, -0.31], [-0.72, 0.31], [0.72, 0.31]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.04), aluMat);
    post.position.set(px, 0.39, pz); etalaseGroup.add(post);
});
const midShelf = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.02, 0.62), glassMat);
midShelf.position.set(0, 0.38, 0); etalaseGroup.add(midShelf);

const tahuFryTex = makeTex(128, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#facc15");
    g.addColorStop(0.65, "#eab308");
    g.addColorStop(1, "#a16207");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Tekstur kulit tahu goreng keemasan
    ctx.fillStyle = "rgba(180, 83, 9, 0.28)";
    for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        ctx.ellipse((i * 29) % w, (i * 47) % h, 8, 5, i, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.strokeStyle = "rgba(146, 64, 14, 0.45)"; ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
});

const tempeFryTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#b45309"; ctx.fillRect(0, 0, w, h);
    // Butiran kedelai tempe keemasan rapat (persis foto!)
    for (let y = 8; y < h; y += 16) {
        for (let x = 8; x < w; x += 18) {
            const ox = (y % 32 === 8 ? 0 : 7);
            ctx.fillStyle = ((x + y) % 3 === 0) ? "#f59e0b" : "#eab308";
            ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(x + ox, y, 7, 5, ((x * 7 + y) % 5) * 0.35, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }
    }
    // Keratan pisau bumbu khas tempe goreng
    ctx.strokeStyle = "#5c2408"; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(22, 16); ctx.lineTo(106, 46);
    ctx.moveTo(20, 56); ctx.lineTo(108, 86);
    ctx.moveTo(24, 96); ctx.lineTo(104, 118);
    ctx.stroke();
});

const bakwanCrispyTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#c98329"; ctx.fillRect(0, 0, w, h);
    // Tekstur tepung gorengan krispi bergelombang & renyah (persis foto!)
    for (let i = 0; i < 42; i++) {
        const bx = (i * 37) % w, by = (i * 53) % h;
        ctx.fillStyle = i % 3 === 0 ? "#f3d28f" : i % 3 === 1 ? "#a15c16" : "#dfa248";
        ctx.beginPath();
        ctx.ellipse(bx, by, 10 + (i % 6), 6 + (i % 4), i * 0.7, 0, Math.PI * 2);
        ctx.fill();
    }
    // Bintik daun bawang & wortel halus
    for (let j = 0; j < 10; j++) {
        ctx.fillStyle = j % 2 === 0 ? "#3f6212" : "#ea580c";
        ctx.fillRect((j * 29 + 11) % (w - 10), (j * 41 + 9) % (h - 10), 6, 4);
    }
});

const mendoanTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#e3b464"; ctx.fillRect(0, 0, w, h);
    // Pinggiran tepung keriting keemasan
    ctx.strokeStyle = "#b06d1c"; ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    for (let i = 0; i < 24; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#f6dca2" : "#c68128";
        ctx.beginPath();
        ctx.ellipse((i * 31) % w, (i * 43) % h, 11, 7, i * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    // Potongan daun bawang di tepung tempe
    ctx.fillStyle = "#365314";
    [[24, 30], [72, 42], [44, 86], [90, 92], [58, 58]].forEach(([sx, sy]) => {
        ctx.fillRect(sx, sy, 9, 5);
    });
});

const nasiGrainTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#f1f5f9"; ctx.fillRect(0, 0, w, h);
    // Tekstur butiran nasi putih pulen rapat (persis foto!)
    for (let y = 4; y < h; y += 7) {
        for (let x = 4; x < w; x += 9) {
            const ang = ((x * 13 + y * 7) % 10) * 0.31;
            ctx.fillStyle = (x + y) % 3 === 0 ? "#ffffff" : "#f8fafc";
            ctx.strokeStyle = "rgba(148, 163, 184, 0.38)";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.ellipse(x + (y % 2) * 3, y, 4.2, 2.0, ang, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }
    }
});

const trayFoodGroups = {};
function createFoodTray(lx, ly, itemId, label, foodColor) {
    const trayGrp = new THREE.Group();
    trayGrp.position.set(lx, ly, 0);
    const baseTray = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.46), aluMat.clone());
    trayGrp.add(baseTray);
    const piecesGrp = new THREE.Group();
    if (itemId === "gorengan") {
        // Tumpukan kiri: Tahu isi & bakwan tepung krispi menggunung (persis foto etalase!)
        const bakMat = new THREE.MeshPhongMaterial({ map: bakwanCrispyTex, shininess: 6, flatShading: true });
        const leftSpots = [
            [-0.18, 0.06, -0.09], [-0.07, 0.06, -0.10], [-0.19, 0.06, 0.04],
            [-0.08, 0.06, 0.06], [-0.15, 0.12, -0.03], [-0.09, 0.12, 0.00], [-0.13, 0.17, -0.02]
        ];
        leftSpots.forEach(([px, py, pz], k) => {
            const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.058, 0), bakMat);
            p.scale.set(1.15, 0.85, 1.05);
            p.position.set(px, py, pz);
            p.rotation.set(k * 0.5, k * 0.8, k * 0.3);
            piecesGrp.add(p);
        });
        // Tumpukan kanan: Tempe tepung / mendoan pipih berlapis + kremesan
        const menMat = new THREE.MeshLambertMaterial({ map: mendoanTex });
        const rightSpots = [
            [0.10, 0.048, -0.06, 0.18], [0.16, 0.052, 0.05, -0.22],
            [0.08, 0.082, 0.02, 0.35], [0.15, 0.095, -0.03, -0.15], [0.12, 0.125, 0.01, 0.12]
        ];
        rightSpots.forEach(([px, py, pz, ry]) => {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.12), menMat);
            slab.position.set(px, py, pz);
            slab.rotation.set(0.14, ry, -0.12);
            piecesGrp.add(slab);
        });
    } else if (itemId === "tahu") {
        // Baris belakang: 4 kotak tahu kuning goreng tebal & gembung (persis gambar!)
        const tahuMat = new THREE.MeshLambertMaterial({ map: tahuFryTex });
        for (let i = 0; i < 4; i++) {
            const cube = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.095, 0.115), tahuMat);
            cube.position.set(-0.18 + i * 0.12, 0.072, -0.095);
            cube.rotation.y = (i - 1.5) * 0.12;
            piecesGrp.add(cube);
        }
        // Baris depan: 4 potong tempe goreng pipih berbutir kedelai & keratan bumbu!
        const tempeMat = new THREE.MeshLambertMaterial({ map: tempeFryTex });
        for (let i = 0; i < 4; i++) {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.14), tempeMat);
            slab.position.set(-0.18 + i * 0.122, 0.045, 0.095);
            slab.rotation.y = -0.18 + i * 0.06;
            piecesGrp.add(slab);
        }
    } else if (itemId === "lauk_ayam") {
        // Slot 1 Etalase: Nampan Ayam Goreng Keemasan (Paha & Dada Ayam Krispi)
        const ayamMat = new THREE.MeshPhongMaterial({ color: 0xc26a1b, shininess: 14, flatShading: true });
        const boneMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
        [[-0.17, -0.07], [0.0, -0.08], [0.17, -0.07], [-0.14, 0.08], [0.05, 0.08], [0.18, 0.07]].forEach(([ax, az], idx) => {
            const meat = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 0), ayamMat);
            meat.scale.set(1.25, 0.78, 0.92);
            meat.position.set(ax, 0.062, az);
            meat.rotation.y = (idx - 2) * 0.35;
            const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 6), boneMat);
            bone.rotation.z = Math.PI / 2;
            bone.position.set(ax + 0.06, 0.058, az);
            piecesGrp.add(meat, bone);
        });
    } else if (itemId === "lauk_telur") {
        // Slot 2 Etalase: Nampan Telur Dadar / Telur Balado Merah Menggoda!
        const eggWhiteMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });
        const sambalMat = new THREE.MeshPhongMaterial({ color: 0xdc2626, shininess: 22 });
        [[-0.17, -0.08], [0.0, -0.08], [0.17, -0.08], [-0.17, 0.08], [0.0, 0.08], [0.17, 0.08]].forEach(([ex, ez], idx) => {
            const egg = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), eggWhiteMat);
            egg.scale.set(1.15, 0.58, 0.92);
            egg.position.set(ex, 0.052, ez);
            const balado = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), sambalMat);
            balado.scale.set(1.1, 0.45, 0.9);
            balado.position.set(ex + (idx % 2 === 0 ? 0.008 : -0.008), 0.075, ez);
            piecesGrp.add(egg, balado);
        });
    } else if (itemId === "lauk_orek") {
        // Slot 3 Etalase: Wadah Orek Tempe Kecap & Sayur Tumis Hijau Segar!
        const panRim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.38), aluMat);
        panRim.position.y = 0.032;
        piecesGrp.add(panRim);
        const orekMat = new THREE.MeshLambertMaterial({ map: tempeFryTex });
        const vegMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
        for (let i = 0; i < 14; i++) {
            const isVeg = i % 3 === 0;
            const bit = new THREE.Mesh(
                new THREE.BoxGeometry(isVeg ? 0.09 : 0.075, 0.026, isVeg ? 0.028 : 0.045),
                isVeg ? vegMat : orekMat
            );
            bit.position.set(-0.18 + (i % 5) * 0.09, 0.065 + (i % 2) * 0.012, -0.10 + Math.floor(i / 5) * 0.095);
            bit.rotation.y = i * 0.45;
            piecesGrp.add(bit);
        }
    } else {
        const fMat = new THREE.MeshPhongMaterial({ color: foodColor, shininess: 6, flatShading: true });
        for (let i = 0; i < 6; i++) {
            const piece = new THREE.Mesh(new THREE.IcosahedronGeometry(0.068, 0), fMat);
            piece.scale.set(1.2, 0.65, 1.0);
            piece.position.set(-0.15 + (i % 3) * 0.15, 0.06, -0.08 + Math.floor(i / 3) * 0.16);
            piecesGrp.add(piece);
        }
    }
    trayGrp.add(piecesGrp);
    trayFoodGroups[itemId] = piecesGrp;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.52), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.08;
    hit.userData.highlightMesh = baseTray;
    registerInteractable(hit, {
        type: "pickup", itemId, keyCap: "[E]",
        worldLabel: () => {
            const st = state.stock[itemId] || 0;
            if (st > 0 && state.laukStale && state.laukStale[itemId]) {
                return `⚠️ ${label} BASI! ([E] Angkat & Buang [R])`;
            }
            return `Etalase Lauk: ${label} (${st} porsi)`;
        },
        title: `Etalase Lauk — ${label}`,
        sub: () => {
            const st = state.stock[itemId] || 0;
            if (st > 0 && state.laukStale && state.laukStale[itemId]) {
                return `🤢 LAUK BASI (${st} porsi)! Tekan [E] Angkat lauk basi lalu buang ke Tempat Sampah [R]!`;
            }
            const warmPct = Math.round((state.laukWarmth && state.laukWarmth[itemId] !== undefined) ? state.laukWarmth[itemId] : 100);
            const canReheat = (itemId === "gorengan" || itemId === "lauk_ayam") && warmPct < 30;
            const warmStatus = warmPct >= 30
                ? `🔥 Hangat ${warmPct}%`
                : itemId === "gorengan"
                    ? `❄️ Dingin / Melempem ${warmPct}%`
                    : `❄️ Dingin ${warmPct}%`;
            return st > 0
                ? `🍛 Stok: ${st} porsi • ${warmStatus} • ${canReheat ? "[E] Ambil / Hangatkan Ulang" : "[E] Ambil ke Piring/Bungkus"}`
                : `⚪ Stok Habis (0 porsi)! Ambil bahan di Kolong Meja lalu potong di Talenan`;
        }
    });
    trayGrp.add(hit);
    etalaseGroup.add(trayGrp);
}
// MODUL 2: Nasi putih dihapus dari Etalase Kaca (hanya dari Magic Com) — diganti 4 Slot Lauk Baru!
createFoodTray(-0.35, 0.42, "lauk_ayam", "Nampan Ayam Goreng", 0xc26a1b);
createFoodTray(0.35, 0.42, "lauk_telur", "Nampan Telur Dadar / Balado", 0xdc2626);
createFoodTray(-0.35, 0.05, "lauk_orek", "Wadah Orek Tempe & Sayur Tumis", 0x92400e);
createFoodTray(0.35, 0.05, "gorengan", "Nampan Gorengan (Bakwan & Tempe)", 0xd97706);

// KOMPOR, WAJAN, TALENAN & MANGKUK RACIK, & MAGIC COM SEJAJAR DI ATAS MEJA KONTER DAPUR UTAMA!
const stoveGrp = new THREE.Group();
stoveGrp.position.set(-1.78, 0, 3.10);
scene.add(stoveGrp);
const stoveTable = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.88, 0.76), counterMat);
stoveTable.position.set(0.56, 0.44, 0);
stoveGrp.add(stoveTable);

// Tungku Kompor Gas Hitam di bawah Wajan
const burnerBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 0.56), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
burnerBase.position.set(-0.26, 0.93, 0);
const burnerGrate = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.05, 10), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
burnerGrate.position.set(-0.26, 0.99, 0);
const wokFlameMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.05, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
);
wokFlameMesh.position.set(-0.26, 1.00, 0);
wokFlameMesh.visible = false;
stoveGrp.add(burnerBase, burnerGrate, wokFlameMesh);

// Wajan Penggorengan Aluminium Bundar Mengkilap + Dua Kuping Pegangan (Persis Gambar!)
const wokAluMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.78,
    roughness: 0.24,
    side: THREE.DoubleSide
});
const wokProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.12, 0.01),
    new THREE.Vector2(0.23, 0.055),
    new THREE.Vector2(0.32, 0.13),
    new THREE.Vector2(0.36, 0.195),
    new THREE.Vector2(0.375, 0.205)
];
const wokMesh = new THREE.Mesh(new THREE.LatheGeometry(wokProfile, 26), wokAluMat);
wokMesh.position.set(-0.26, 1.01, 0);
wokMesh.castShadow = true;

// Dua Kuping Pegangan Melengkung di Kiri & Kanan Wajan + Paku Keling
const earGeo = new THREE.TorusGeometry(0.082, 0.017, 8, 16, Math.PI * 1.15);
const earL = new THREE.Mesh(earGeo, wokAluMat);
earL.position.set(-0.62, 1.19, 0);
earL.rotation.z = Math.PI * 0.42;
const earR = new THREE.Mesh(earGeo, wokAluMat);
earR.position.set(0.10, 1.19, 0);
earR.rotation.z = -Math.PI * 0.57;

const rivetGeo = new THREE.SphereGeometry(0.011, 6, 6);
const rivetMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
[[-0.59, 1.18, 0.035], [-0.59, 1.18, -0.035], [0.07, 1.18, 0.035], [0.07, 1.18, -0.035]].forEach(([rx, ry, rz]) => {
    const rv = new THREE.Mesh(rivetGeo, rivetMat);
    rv.position.set(rx, ry, rz);
    stoveGrp.add(rv);
});

// Minyak Goreng Keemasan & Potongan Makanan di Dalam Wajan
const oilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.16, 0.025, 18),
    new THREE.MeshPhongMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85, shininess: 80 })
);
oilMesh.position.set(-0.26, 1.09, 0);

const wokFoodGrp = new THREE.Group();
wokFoodGrp.position.set(-0.26, 1.11, 0);
wokFoodGrp.visible = false;
const wokFoodMat = new THREE.MeshPhongMaterial({ color: 0xd97706, shininess: 10, flatShading: true });
for (let fi = 0; fi < 5; fi++) {
    const ang = (fi / 5) * Math.PI * 2;
    const fp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), wokFoodMat);
    fp.scale.set(1.25, 0.55, 1.0);
    fp.position.set(Math.cos(ang) * 0.11, 0, Math.sin(ang) * 0.11);
    wokFoodGrp.add(fp);
}
stoveGrp.add(wokMesh, earL, earR, oilMesh, wokFoodGrp);

// Magic Com / Penanak Nasi 3D (Kapasitas 15/15 Porsi + Tutup Engsel + Panci Dalam + Indikator COOK & WARM!)
const riceCookerGrp = new THREE.Group();
riceCookerGrp.position.set(1.36, 0.88, 0);
const rcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.215, 0.28, 18), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
rcBody.position.y = 0.14;
const rcStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.209, 0.209, 0.075, 18), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
rcStripe.position.y = 0.15;
// Panci Aluminium Dalam Magic Com + Isi Beras Mentah + Air Takaran + Nasi Matang Hangat!
const rcInnerPotGrp = new THREE.Group();
rcInnerPotGrp.position.y = 0.17;
const rcInnerRim = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.165, 0.21, 16), wokAluMat);
const rcCavityDark = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.145, 0.02, 16), new THREE.MeshLambertMaterial({ color: 0x334155 }));
rcCavityDark.position.y = 0.098;
const rcRawRiceMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.142, 0.035, 16), new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
rcRawRiceMesh.position.y = 0.098;
rcRawRiceMesh.visible = false;
const rcWaterMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.150, 0.146, 0.045, 16), new THREE.MeshPhongMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.62 }));
rcWaterMesh.position.y = 0.106;
rcWaterMesh.visible = false;
const rcCookedRiceMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshLambertMaterial({ map: nasiGrainTex })
);
rcCookedRiceMesh.scale.set(1, 0.58, 1);
rcCookedRiceMesh.position.y = 0.092;
rcCookedRiceMesh.visible = false;
rcInnerPotGrp.add(rcInnerRim, rcCavityDark, rcRawRiceMesh, rcWaterMesh, rcCookedRiceMesh);

// Tutup Berengsel Belakang (Terbuka saat panci kosong / tahap isi beras & cuci, Tertutup saat Cook & Warm!)
const rcLidPivot = new THREE.Group();
rcLidPivot.position.set(0, 0.28, 0.17);
const rcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.205, 0.055, 18), new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
rcLid.position.set(0, 0.025, -0.17);
const rcHandle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.05), new THREE.MeshLambertMaterial({ color: 0x334155 }));
rcHandle.position.set(0, 0.065, -0.17);
const rcVent = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 10), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
rcVent.position.set(0.06, 0.056, -0.12);
rcLidPivot.add(rcLid, rcHandle, rcVent);

// Panel Sakelar Tuas COOK & 2 Lampu Indikator (🔴 COOK & 🟢 WARM) di Sisi Depan (-Z menghadap pemain di dapur)
const rcSwitchHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.026), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
rcSwitchHousing.position.set(0, 0.115, -0.204);
const rcCookLampMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
const rcWarmLampMat = new THREE.MeshBasicMaterial({ color: 0x14532d });
const rcCookLamp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), rcCookLampMat);
rcCookLamp.position.set(-0.026, 0.142, -0.216);
const rcWarmLamp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), rcWarmLampMat);
rcWarmLamp.position.set(0.026, 0.142, -0.216);
const rcCookLever = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.022, 0.032), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
rcCookLever.position.set(0, 0.096, -0.216);
const rcSteamMesh = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62 }));
rcSteamMesh.position.set(0.06, 0.38, 0.05);
rcSteamMesh.visible = false;

// Panel LED Digital untuk Upgrade Magic Com Digital Jumbo
const rcDigitalPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.025), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
rcDigitalPanel.position.set(0, 0.215, -0.198);
const rcLedScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 0.032), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }));
rcLedScreen.position.set(0, 0.215, -0.212);
const rcDigitalGrp = new THREE.Group();
rcDigitalGrp.add(rcDigitalPanel, rcLedScreen);
rcDigitalGrp.visible = false;
riceCookerGrp.add(rcBody, rcStripe, rcInnerPotGrp, rcLidPivot, rcSwitchHousing, rcCookLamp, rcWarmLamp, rcCookLever, rcSteamMesh, rcDigitalGrp);
stoveGrp.add(riceCookerGrp);

// 3D KARUNG & WADAH BERAS MENTAH + GAYUNG TAKAR BERAS (DI SUDUT KIRI DAPUR BELAKANG!)
const riceSackGrp = new THREE.Group();
riceSackGrp.position.set(0.75, 0.06, 0.44);
riceSackGrp.scale.setScalar(0.92);
scene.add(riceSackGrp);
const riceSackTex = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = "#e7d3b0"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(161, 128, 82, 0.28)"; c.lineWidth = 2;
    for (let x = 0; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = "#16a34a"; c.fillRect(24, 48, w - 48, 34);
    c.fillStyle = "#ffffff"; c.font = "900 20px Segoe UI, sans-serif"; c.textAlign = "center";
    c.fillText("BERAS PULEN", w / 2, 72);
    c.fillStyle = "#dc2626"; c.font = "900 22px Segoe UI, sans-serif";
    c.fillText("CAP WARUNG", w / 2, 118);
    c.fillStyle = "#1e293b"; c.font = "700 16px Segoe UI, sans-serif";
    c.fillText("KUALITAS SUPER • 25 KG", w / 2, 152);
});
const rsPallet = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.54), counterMat);
rsPallet.position.y = 0.04;
const rsBag = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.62, 16), new THREE.MeshLambertMaterial({ map: riceSackTex }));
rsBag.scale.set(1.06, 1, 0.92);
rsBag.position.y = 0.38; rsBag.castShadow = true;
const rsCuff = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 8, 16), new THREE.MeshLambertMaterial({ color: 0xd6bfa0 }));
rsCuff.rotation.x = Math.PI / 2; rsCuff.position.y = 0.68;
const rsRiceMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshLambertMaterial({ map: nasiGrainTex })
);
rsRiceMound.scale.set(1.04, 0.55, 0.90);
rsRiceMound.position.y = 0.65;
// Gayung / Gelas Takar Beras Biru tertancap di atas beras
const rsScoopCup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.09, 12), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
rsScoopCup.position.set(0.05, 0.75, -0.02); rsScoopCup.rotation.z = -0.35;
const rsScoopHandle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.022), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
rsScoopHandle.position.set(0.11, 0.78, -0.02); rsScoopHandle.rotation.z = -0.35;
riceSackGrp.add(rsPallet, rsBag, rsCuff, rsRiceMound, rsScoopCup, rsScoopHandle);

const riceSackHit = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 0.66), new THREE.MeshBasicMaterial({ visible: false }));
riceSackHit.position.set(0, 0.44, 0.08); riceSackHit.userData.highlightMesh = rsBag;
registerInteractable(riceSackHit, {
    type: "take_raw_rice", keyCap: "[E]",
    worldLabel: () => `Karung Beras (${((state.raw?.beras || 0) * 1.5).toFixed(1)} kg)`,
    title: "Karung Beras",
    sub: () => (state.raw?.beras || 0) > 0
        ? `🌾 Stok Beras: ${((state.raw.beras) * 1.5).toFixed(1)} kg (${state.raw.beras}x masak Magic Com) • Tekan [E] Ambil 1,5 kg Beras`
        : "⚪ Karung Beras Kosong (0 kg)! Beli Beras 3 kg (Rp 30.000) di Toko Sembako Terdekat."
});
riceSackGrp.add(riceSackHit);

// 3D KIPAS ANGIN PLAFON (TERPASANG & BERPUTAR SAAT UPGRADE KIPAS DIBELI!)
const ceilingFanGrp = new THREE.Group();
ceilingFanGrp.position.set(0, 3.16, 1.35);
const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8), new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
fanRod.position.y = -0.10;
const fanMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.10, 14), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
fanMotor.position.y = -0.28;
const fanBladesGrp = new THREE.Group();
fanBladesGrp.position.y = -0.28;
const fanBladeMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.14), fanBladeMat);
    const ang = (b / 4) * Math.PI * 2;
    blade.position.set(Math.cos(ang) * 0.36, 0, Math.sin(ang) * 0.36);
    blade.rotation.y = -ang;
    fanBladesGrp.add(blade);
}
ceilingFanGrp.add(fanRod, fanMotor, fanBladesGrp);
ceilingFanGrp.visible = false;
scene.add(ceilingFanGrp);

// 3D ETALASE KACA PENGHANGAT / DISPLAY WARMER (LAMPU PEMANAS KUNING HANGAT + ELEMEN PEMANAS DI DALAM ETALASE!)
const displayWarmerGrp = new THREE.Group();
const dwBar1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.035, 0.05), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
dwBar1.position.set(0, 0.88, 0.02);
const dwHousing = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.045, 0.12), new THREE.MeshLambertMaterial({ color: 0x334155 }));
dwHousing.position.set(0, 0.91, 0.02);
const dwBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
const dwBulbL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), dwBulbMat);
dwBulbL.position.set(-0.42, 0.85, 0.02);
const dwBulbR = dwBulbL.clone();
dwBulbR.position.set(0.42, 0.85, 0.02);
const dwWarmLight = new THREE.PointLight(0xffb703, 0, 2.6);
dwWarmLight.position.set(0, 0.72, 0.05);
displayWarmerGrp.add(dwHousing, dwBar1, dwBulbL, dwBulbR);
displayWarmerGrp.visible = false;
etalaseGroup.add(displayWarmerGrp, dwWarmLight);

// 3D KOMPOR TURBO 2 TUNGKU STAINLESS (MENGGANTI / MELAPISI KOMPOR LAMA SAAT UPGRADE KOMPOR TURBO DIBELI!)
const komporTurboGrp = new THREE.Group();
const ktBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.11, 0.56), new THREE.MeshPhongMaterial({ color: 0xe2e8f0, shininess: 95 }));
ktBody.position.set(-0.82, 0.92, 3.06);
const ktKnob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
ktKnob1.rotation.x = Math.PI / 2; ktKnob1.position.set(-1.35, 0.91, 2.77);
const ktKnob2 = ktKnob1.clone(); ktKnob2.position.set(-0.30, 0.91, 2.77);
komporTurboGrp.add(ktBody, ktKnob1, ktKnob2);
komporTurboGrp.visible = false;
scene.add(komporTurboGrp);

// 3D TV TABUNG HIBURAN WARUNG (RAK KAYU SUDUT ATAS + TV TABUNG MENYALA + LAYAR ANIMASI!)
const tvTabungGrp = new THREE.Group();
tvTabungGrp.position.set(3.52, 2.15, 0.95);
tvTabungGrp.rotation.y = -Math.PI / 2 - 0.25;
const tvShelf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.44), counterMat);
tvShelf.position.set(0, -0.03, 0);
const tvBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.38), new THREE.MeshLambertMaterial({ color: 0x334155 }));
tvBody.position.set(0, 0.21, -0.02);
const tvBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.16), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
tvBack.position.set(0, 0.20, -0.26);
const tvScreenCanvas = document.createElement("canvas");
tvScreenCanvas.width = 128; tvScreenCanvas.height = 96;
const tvScreenCtx = tvScreenCanvas.getContext("2d");
const tvScreenTex = new THREE.CanvasTexture(tvScreenCanvas);
const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.30), new THREE.MeshBasicMaterial({ map: tvScreenTex }));
tvScreen.position.set(-0.02, 0.22, 0.175);
const tvAntL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.30, 6), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
tvAntL.position.set(-0.08, 0.54, 0); tvAntL.rotation.z = 0.45;
const tvAntR = tvAntL.clone(); tvAntR.position.set(0.08, 0.54, 0); tvAntR.rotation.z = -0.45;
tvTabungGrp.add(tvShelf, tvBody, tvBack, tvScreen, tvAntL, tvAntR);
tvTabungGrp.visible = false;
scene.add(tvTabungGrp);

// 3D CCTV & PAPAN PERINGATAN (KAMERA CCTV BERKEDIP MERAH DI PLAFON + POSTER PERINGATAN DINDING!)
const cctvGuardGrp = new THREE.Group();
const cctvMount = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
cctvMount.position.set(3.48, 3.04, -0.35);
const cctvCam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.24), new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
cctvCam.position.set(3.42, 2.94, -0.35);
cctvCam.rotation.set(0.32, -0.68, 0);
const cctvLens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
cctvLens.rotation.x = Math.PI / 2;
cctvLens.position.set(0, 0, -0.13);
const cctvLedMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
const cctvLed = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), cctvLedMat);
cctvLed.position.set(0.04, 0.03, -0.125);
cctvCam.add(cctvLens, cctvLed);
const cctvPosterTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = "#facc15"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = "#dc2626"; ctx.font = "900 26px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("⚠ AREA CCTV 24 JAM", w / 2, 56);
    ctx.fillStyle = "#0f172a"; ctx.font = "800 20px Segoe UI";
    ctx.fillText("DILARANG KABUR", w / 2, 98);
    ctx.fillText("TANPA BAYAR!", w / 2, 128);
});
const cctvPoster = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.42), new THREE.MeshLambertMaterial({ map: cctvPosterTex }));
cctvPoster.position.set(3.72, 2.08, -0.10);
cctvPoster.rotation.y = -Math.PI / 2;
cctvGuardGrp.add(cctvMount, cctvCam, cctvPoster);
cctvGuardGrp.visible = false;
scene.add(cctvGuardGrp);

// 3D MOTOR BEBEK & KERANJANG BELANJA (TERPARKIR DI HALAMAN DEPAN WARUNG!)
const motorBebekGrp = new THREE.Group();
motorBebekGrp.position.set(5.85, 0, -2.55);
motorBebekGrp.rotation.y = -0.58;
const mbWheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
const mbRimMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
[-0.58, 0.56].forEach(wz => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.11, 14), mbWheelMat);
    tire.rotation.z = Math.PI / 2; tire.position.set(0, 0.26, wz);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), mbRimMat);
    rim.rotation.z = Math.PI / 2; rim.position.set(0, 0.26, wz);
    motorBebekGrp.add(tire, rim);
});
const mbBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.02), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
mbBody.position.set(0, 0.56, -0.02); mbBody.castShadow = true;
const mbShield = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.22), new THREE.MeshLambertMaterial({ color: 0xb91c1c }));
mbShield.position.set(0, 0.72, 0.48); mbShield.rotation.x = -0.22;
const mbHeadlight = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.08), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
mbHeadlight.position.set(0, 0.94, 0.56);
const mbHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 8), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
mbHandle.rotation.z = Math.PI / 2; mbHandle.position.set(0, 1.02, 0.46);
const mbSeat = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.10, 0.62), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
mbSeat.position.set(0, 0.76, -0.14);
// Keranjang / Box Belanja di bagian belakang motor!
const mbBasket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.48), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
mbBasket.position.set(0, 0.96, -0.58); mbBasket.castShadow = true;
const mbCargo1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.20), new THREE.MeshLambertMaterial({ color: 0xfef3c7 }));
mbCargo1.position.set(-0.10, 1.16, -0.58);
const mbCargo2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshLambertMaterial({ color: 0x22c55e }));
mbCargo2.position.set(0.12, 1.15, -0.56);
motorBebekGrp.add(mbBody, mbShield, mbHeadlight, mbHandle, mbSeat, mbBasket, mbCargo1, mbCargo2);
motorBebekGrp.visible = false;
scene.add(motorBebekGrp);

// 3D PINJAMAN MODAL KOPERASI (TUMPUKAN UANG TUNAI DI LACI KASIR + BUKU CATATAN HUTANG DI MEJA KASIR!)
const coopLoanVisualGrp = new THREE.Group();
coopLoanVisualGrp.position.set(1.52, 1.03, 0.08);
const cashStack1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.075), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
cashStack1.position.set(-0.08, 0.016, 0.04); cashStack1.rotation.y = 0.18;
const cashStack2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.075), new THREE.MeshLambertMaterial({ color: 0x22c55e }));
cashStack2.position.set(-0.07, 0.048, 0.04); cashStack2.rotation.y = -0.12;
const cashBand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.068, 0.080), new THREE.MeshLambertMaterial({ color: 0xfef08a }));
cashBand.position.set(-0.075, 0.033, 0.04);
const loanBook = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.026, 0.24), new THREE.MeshLambertMaterial({ color: 0x991b1b }));
loanBook.position.set(0.11, 0.013, 0.0); loanBook.rotation.y = -0.22;
const loanBookStripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.04), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
loanBookStripe.position.set(0.11, 0.014, -0.02); loanBookStripe.rotation.y = -0.22;
coopLoanVisualGrp.add(cashStack1, cashStack2, cashBand, loanBook, loanBookStripe);
coopLoanVisualGrp.visible = false;
scene.add(coopLoanVisualGrp);

// 3D TABLET ORDER ONLINE (GOFOOD / GRABFOOD) DI MEJA KASIR + SPANDUK DEPAN + AREA BUNGKUS ONLINE
const onlineTabletGrp = new THREE.Group();
onlineTabletGrp.position.set(1.12, 1.03, 0.24);
onlineTabletGrp.rotation.y = -0.35;
const tabBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.14), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
tabBase.position.y = 0.009;
const tabNeck = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.025), new THREE.MeshLambertMaterial({ color: 0x334155 }));
tabNeck.position.set(0, 0.08, -0.02); tabNeck.rotation.x = -0.22;
const tabFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.018), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
tabFrame.position.set(0, 0.16, 0.01); tabFrame.rotation.x = -0.28; tabFrame.castShadow = true;
const tabScreenCanvas = document.createElement("canvas");
tabScreenCanvas.width = 256; tabScreenCanvas.height = 176;
const tabScreenCtx = tabScreenCanvas.getContext("2d");
const tabScreenTex = new THREE.CanvasTexture(tabScreenCanvas);
const tabScreenMat = new THREE.MeshBasicMaterial({ map: tabScreenTex });
const tabScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.145), tabScreenMat);
tabScreen.position.set(0, 0.16, 0.021); tabScreen.rotation.x = -0.28;
const tabLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
const tabLed = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), tabLedMat);
tabLed.position.set(0.095, 0.23, 0.01);
onlineTabletGrp.add(tabBase, tabNeck, tabFrame, tabScreen, tabLed);
onlineTabletGrp.visible = false;
scene.add(onlineTabletGrp);

let _lastTabScreenState = "";
function refreshOnlineTabletScreen() {
    const isOn = Boolean(state && state.tabletOnlineActive);
    const hasOrd = Boolean(runtime && runtime.ojol && runtime.ojol.state === "waiting");
    const key = `${isOn ? 1 : 0}|${hasOrd ? runtime.ojol.orderId : ""}`;
    if (_lastTabScreenState === key) return;
    _lastTabScreenState = key;
    const c = tabScreenCtx;
    c.fillStyle = isOn ? "#052e16" : "#2a0a0a";
    c.fillRect(0, 0, 256, 176);
    c.fillStyle = isOn ? "#16a34a" : "#dc2626";
    c.fillRect(0, 0, 256, 42);
    c.fillStyle = "#ffffff";
    c.font = "bold 20px sans-serif";
    c.textAlign = "center";
    c.fillText(isOn ? "● ONLINE (OJOL)" : "● OFFLINE", 128, 28);
    c.fillStyle = isOn ? "#bbf7d0" : "#fecaca";
    c.font = "bold 17px sans-serif";
    c.fillText(isOn ? (hasOrd ? `ORDER ${runtime.ojol.orderId}` : "GoFood / GrabFood") : "Tutup Sementara", 128, 88);
    c.fillStyle = "#e2e8f0";
    c.font = "14px sans-serif";
    c.fillText(isOn ? (hasOrd ? "Driver Menuju Warung" : "Menunggu Pesanan...") : "Klik [E] untuk ONLINE", 128, 128);
    tabScreenTex.needsUpdate = true;
    tabLedMat.color.setHex(isOn ? 0x22c55e : 0xef4444);
}
const onlineTabletHit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.26), new THREE.MeshBasicMaterial({ visible: false }));
onlineTabletHit.position.set(0, 0.14, 0);
onlineTabletHit.userData.highlightMesh = tabFrame;
registerInteractable(onlineTabletHit, {
    type: "toggle_online_tablet", keyCap: "[E]",
    worldLabel: () => !state.upgrades?.tablet_online
        ? ""
        : state.tabletOnlineActive
            ? "📱 Tablet Ojol (🟢 ONLINE • [E] Ubah Offline)"
            : "📱 Tablet Ojol (🔴 OFFLINE • [E] Aktifkan Online)",
    title: "Tablet Order Online (GoFood / GrabFood)",
    sub: () => state.tabletOnlineActive
        ? "🟢 Status: ONLINE (Menerima Orderan Ojol) • Klik [E] untuk ubah ke 🔴 OFFLINE"
        : "🔴 Status: OFFLINE (Tutup Sementara) • Klik [E] untuk mulai terima orderan 🟢 ONLINE"
});
onlineTabletGrp.add(onlineTabletHit);

// SPANDUK KECIL "TERIMA PESANAN ONLINE" DI DEPAN WARUNG
const onlineBannerGrp = new THREE.Group();
onlineBannerGrp.position.set(2.05, 2.24, -1.06);
const bannerCanvas = document.createElement("canvas");
bannerCanvas.width = 384; bannerCanvas.height = 112;
const bctx = bannerCanvas.getContext("2d");
bctx.fillStyle = "#15803d";
bctx.fillRect(0, 0, 384, 112);
bctx.strokeStyle = "#fde047"; bctx.lineWidth = 6;
bctx.strokeRect(5, 5, 374, 102);
bctx.fillStyle = "#ffffff";
bctx.font = "bold 26px sans-serif";
bctx.textAlign = "center";
bctx.fillText("TERIMA PESANAN ONLINE", 192, 46);
bctx.fillStyle = "#fde047";
bctx.font = "bold 20px sans-serif";
bctx.fillText("GoFood  •  GrabFood  •  Ojol", 192, 82);
const bannerTex = new THREE.CanvasTexture(bannerCanvas);
const bannerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.42, 0.04),
    [
        new THREE.MeshLambertMaterial({ color: 0x15803d }),
        new THREE.MeshLambertMaterial({ color: 0x15803d }),
        new THREE.MeshLambertMaterial({ color: 0x15803d }),
        new THREE.MeshLambertMaterial({ color: 0x15803d }),
        new THREE.MeshBasicMaterial({ map: bannerTex }),
        new THREE.MeshBasicMaterial({ map: bannerTex })
    ]
);
onlineBannerGrp.add(bannerMesh);
onlineBannerGrp.visible = false;
scene.add(onlineBannerGrp);

// 3D AREA BUNGKUS / KANTONG PESANAN ONLINE DI MEJA RACIK / KASIR
const onlinePackStationGrp = new THREE.Group();
onlinePackStationGrp.position.set(0.22, 1.03, 0.34);
const opPad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.016, 0.34), new THREE.MeshLambertMaterial({ color: 0x14532d }));
opPad.position.y = 0.008;
const opRim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.010, 0.36), new THREE.MeshLambertMaterial({ color: 0x4ade80 }));
opRim.position.y = 0.005;
// Kantong Kertas Cokelat Takeaway + Stiker Segel Hijau Ojol
const opBagGrp = new THREE.Group();
opBagGrp.position.set(0, 0.016, 0);
const opBagBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.16), new THREE.MeshLambertMaterial({ color: 0xb48454 }));
opBagBody.position.y = 0.12; opBagBody.castShadow = true;
const opBagFold = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.04, 0.17), new THREE.MeshLambertMaterial({ color: 0x92623a }));
opBagFold.position.y = 0.24;
const opSeal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.175), new THREE.MeshLambertMaterial({ color: 0x22c55e }));
opSeal.position.y = 0.23;
opBagGrp.add(opBagBody, opBagFold, opSeal);
opBagGrp.visible = false;
onlinePackStationGrp.add(opPad, opRim, opBagGrp);
onlinePackStationGrp.visible = false;
scene.add(onlinePackStationGrp);

const onlinePackHit = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.40), new THREE.MeshBasicMaterial({ visible: false }));
onlinePackHit.position.y = 0.15;
onlinePackHit.userData.highlightMesh = opPad;
registerInteractable(onlinePackHit, {
    type: "online_pack_station", keyCap: "[E]",
    worldLabel: () => {
        if (!state.upgrades?.tablet_online) return "";
        const oj = runtime.ojol;
        if (oj.state !== "waiting") return "📦 Area Bungkus Online (Belum ada order)";
        const packed = oj.packedItems || [];
        if (oj.bagSealed && !runtime.holdingOnlineBag) return `🛍️ Kantong ${oj.orderId} Tersegel! ([E] Ambil)`;
        return `📦 Bungkus Online ${oj.orderId} (${packed.length}/${oj.order.length})`;
    },
    title: "Area Bungkus / Kantong Pesanan Online",
    sub: () => {
        const oj = runtime.ojol;
        if (oj.state !== "waiting") return "Aktifkan Tablet Ojol (🟢 ONLINE) dan tunggu orderan masuk untuk membungkus!";
        if (runtime.holdingOnlineBag) return `🛍️ Kamu sudah membawa Kantong ${oj.orderId} — serahkan ke Driver ${oj.driverName} di depan!`;
        const packed = oj.packedItems || [];
        if (oj.bagSealed) return `✅ Kantong ${oj.orderId} sudah tersegel lengkap! Tekan [E] Ambil & serahkan ke Driver ${oj.driverName}!`;
        if (runtime.rightPlate.length > 0 || runtime.leftHand) {
            return `📦 Tekan [E] Masukkan makanan/minuman ke Kantong ${oj.orderId} (${packed.length}/${oj.order.length})`;
        }
        if (packed.length > 0) {
            return `📦 Isi Kantong ${oj.orderId}: ${packed.map(x => ITEMS[x]?.name || x).join(", ")} • Tekan [E] Ambil kantong atau tambah item kurang!`;
        }
        return `📦 Bawa item pesanan ${oj.orderId} (${formatOrderText(oj.order)}) lalu tekan [E] untuk mengemas ke Kantong Online!`;
    }
});
onlinePackStationGrp.add(onlinePackHit);

addCollider(-2.42, -0.02, 2.65, 3.55);

// 1. Talenan Kayu + Pisau Dapur Beranimasi (Sejajar rapi di atas meja konter dapur utama, samping kanan Wajan!)
const talenanGrp = new THREE.Group();
talenanGrp.position.set(0.34, 0.88, 0);
const talenanBoard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.028, 0.28), new THREE.MeshLambertMaterial({ color: 0xd6b084 }));
talenanBoard.position.y = 0.014; talenanBoard.castShadow = true;
const knifePivot = new THREE.Group();
knifePivot.position.set(0.02, 0.035, 0.06);
knifePivot.rotation.y = -0.35;
const knifeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.010, 0.048), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.25 }));
knifeBlade.position.set(0.05, 0, 0);
const knifeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.020, 0.026), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
knifeHandle.position.set(-0.075, 0.002, 0);
knifePivot.add(knifeBlade, knifeHandle);
const talenanFoodMat = new THREE.MeshLambertMaterial({ color: 0xfca5a5 });
const talenanFoodMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.12), talenanFoodMat);
talenanFoodMesh.position.set(-0.02, 0.048, -0.02);
talenanFoodMesh.visible = false;
// Partikel potongan bahan 3D kecil saat memotong
const chopBits = [];
for (let bi = 0; bi < 5; bi++) {
    const bit = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.020, 0.024), talenanFoodMat);
    bit.visible = false;
    talenanGrp.add(bit);
    chopBits.push({ mesh: bit, phase: bi * 0.22, dirX: (bi - 2) * 0.045, dirZ: (bi % 2 === 0 ? -1 : 1) * 0.04 });
}
const talenanFlashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.19, 0.24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
);
talenanFlashRing.rotation.x = -Math.PI / 2;
talenanFlashRing.position.y = 0.012;
talenanFlashRing.visible = false;
talenanGrp.add(talenanBoard, knifePivot, talenanFoodMesh, talenanFlashRing);
stoveGrp.add(talenanGrp);

const talenanHit = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.42), new THREE.MeshBasicMaterial({ visible: false }));
talenanHit.position.set(0, 0.14, 0);
talenanHit.userData.highlightMesh = talenanBoard;
registerInteractable(talenanHit, {
    type: "talenan_lauk", keyCap: "[E]",
    worldLabel: () => runtime.laukPrepStage === 1
        ? "🔪 Talenan (Sudah Potong → Mangkuk)"
        : "🔪 Talenan Racik ([E] Potong Lauk)",
    title: "Talenan & Pisau",
    sub: () => runtime.laukPrepStage === 1
        ? "Lanjut ke Mangkuk Racik [E]"
        : runtime.laukPrepReady
            ? "Siap goreng di Wajan [E]"
            : `Potong Lauk (Stok: ${state.raw?.lauk || 0})`
});
talenanGrp.add(talenanHit);

// 2. Mangkuk Racik Bumbu (Sejajar di atas meja konter dapur utama, di antara Talenan & Magic Com!)
const mangkukGrp = new THREE.Group();
mangkukGrp.position.set(0.76, 0.88, 0);
const mangkukBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.095, 0.11, 16), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
mangkukBowl.position.y = 0.055; mangkukBowl.castShadow = true;
const mangkukFillMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
const mangkukFillMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.10, 0.05, 14), mangkukFillMat);
mangkukFillMesh.position.y = 0.078;
mangkukFillMesh.visible = false;
const mangkukHighlightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.20, 24),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
);
mangkukHighlightRing.rotation.x = -Math.PI / 2;
mangkukHighlightRing.position.y = 0.012;
mangkukHighlightRing.visible = false;
mangkukGrp.add(mangkukBowl, mangkukFillMesh, mangkukHighlightRing);
stoveGrp.add(mangkukGrp);

const mangkukHit = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.42), new THREE.MeshBasicMaterial({ visible: false }));
mangkukHit.position.set(0, 0.14, 0);
mangkukHit.userData.highlightMesh = mangkukBowl;
registerInteractable(mangkukHit, {
    type: "mangkuk_racik", keyCap: "[E]",
    worldLabel: () => runtime.laukPrepStage === 1
        ? "🥣 Mangkuk Racik ([E] Bumbui)"
        : "🥣 Mangkuk Racik",
    title: "Mangkuk Racik",
    sub: () => runtime.laukPrepStage === 1
        ? `Racik Bumbu ${ITEMS[runtime.laukPrepDish]?.name || "Lauk"}`
        : runtime.laukPrepReady
            ? "Bawa ke Wajan [E]"
            : "Potong bahan di Talenan dulu"
});
mangkukGrp.add(mangkukHit);

const wokHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.85), new THREE.MeshBasicMaterial({ visible: false }));
wokHit.position.set(-0.26, 0.8, 0);
wokHit.userData.highlightMesh = wokMesh;
registerInteractable(wokHit, {
    type: "cook_wok", keyCap: "[E]",
    worldLabel: () => runtime.wokCooking
        ? `Wajan Lauk (Masak ${Math.ceil(runtime.wokTimer)} dtk)`
        : runtime.wokReady
            ? "Wajan Lauk (Matang! [E] Angkat ke Etalase)"
            : `Wajan Lauk (Bahan: ${state.raw?.lauk || 0} porsi)`,
    title: "Wajan Masak Lauk & Gorengan",
    sub: () => {
        const wi = ITEMS[runtime.wokItem] || ITEMS.gorengan;
        const wr = RAW_RECIPES[runtime.wokItem] || RAW_RECIPES.gorengan;
        const yld = runtime.wokBatchYield || wr.batchYield;
        if (runtime.wokReady) return `✅ ${wi.name} Matang! Tekan [E] Isi ke Etalase Lauk (+${yld} Porsi)`;
        if (runtime.wokCooking) return `🔥 Memasak ${wi.name}... (${Math.ceil(runtime.wokTimer)} dtk)`;
        return (state.raw?.lauk || 0) > 0
            ? `🍳 Bahan Lauk Tersedia: ${state.raw.lauk} porsi • Tekan [E] Pilih Lauk untuk Dimasak ke Etalase!`
            : "⚪ Bahan Lauk Mentah Habis (0)! Beli Paket Lauk & Gorengan (Rp 35.000) di Toko Sembako Terdekat.";
    }
});
stoveGrp.add(wokHit);

const riceHit = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.1, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
riceHit.position.set(1.36, 0.8, 0);
riceHit.userData.highlightMesh = rcBody;
registerInteractable(riceHit, {
    type: "cook_rice", keyCap: "[E]",
    worldLabel: () => {
        const maxCap = getMaxRiceCapacity();
        const cur = state.stock.nasi || 0;
        if (state.riceStale && cur > 0) return `Magic Com (${cur}/${maxCap} • ⚠️ BASI!)`;
        if (runtime.riceCooking) return `Magic Com (COOK ${Math.ceil(runtime.riceTimer)} dtk)`;
        return `Magic Com (${cur}/${maxCap}${cur > 0 ? " • WARM" : ""})`;
    },
    title: "Magic Com (Maks. 15 Porsi)",
    sub: () => {
        const maxCap = getMaxRiceCapacity();
        const curNasi = state.stock.nasi || 0;
        if (state.riceStale && curNasi > 0) {
            return `⚠️ NASI BASI / KERING (${curNasi} porsi menginap)! Tekan [E] Angkat lalu Buang ke Tempat Sampah [R]!`;
        }
        if (runtime.riceCooking) {
            return `🔴 MODE COOK • Menanak nasi (${Math.ceil(runtime.riceTimer)} dtk / 8 dtk) → otomatis WARM (${maxCap}/${maxCap} porsi)`;
        }
        if (curNasi >= 1) {
            return `🟢 MODE WARM (Segar) • Stok: ${curNasi}/${maxCap} porsi • Bawa Piring lalu Tekan [E] Ambil 1 Porsi Nasi`;
        }
        if (runtime.prepTool === "rice_cup") {
            return "🌾 Langkah 1/3: Tekan [E] Masukkan 1,5 kg Beras ke dalam Magic Com!";
        }
        if (runtime.riceStage === 0) {
            return (state.raw?.beras || 0) > 0
                ? `⚪ Magic Com 0/${maxCap} • Ambil Beras dulu dari Karung Beras lalu masukkan ke sini!`
                : `⚪ Magic Com 0/${maxCap} • Beras habis! Beli Beras (Rp 30.000) di Toko Sembako Terdekat.`;
        }
        if (runtime.riceStage === 1) {
            if (runtime.prepTool === "cold_water" || runtime.prepTool === "gallon_water") {
                return "💧 Langkah 2/3: Tekan [E] Isi 2 Liter Air Galon ke Panci Magic Com!";
            }
            return `💧 Beras sudah masuk! Ambil Air dari Galon Air (${getGallonPct()}%) lalu tuang ke sini!`;
        }
        return `🔴 Langkah 3/3: Beras & Air Siap! Tekan [E] Masak Nasi (8 detik → ${maxCap}/${maxCap} porsi)`;
    }
});
stoveGrp.add(riceHit);

// BAK CUCI PIRING / WASTAFEL DAPUR BELAKANG KANAN (CUCI PIRING KOTOR DARI MEJA LUAR!)
const sinkGrp = new THREE.Group();
sinkGrp.position.set(2.08, 0, 3.05);
scene.add(sinkGrp);
const sinkCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 0.72), new THREE.MeshLambertMaterial({ color: 0x64748b }));
sinkCabinet.position.y = 0.44;
const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.52), aluMat);
sinkBasin.position.set(0, 0.90, 0);
const sinkWater = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
sinkWater.rotation.x = -Math.PI / 2; sinkWater.position.set(0, 0.945, 0);
const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 8), aluMat);
faucetStem.position.set(0, 1.05, 0.22);
const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), aluMat);
faucetSpout.position.set(0, 1.18, 0.14);
// 3D Panci Mie Kotor di dalam Bak Cuci Piring (muncul saat ditaruh di wastafel!)
const sinkDirtyPotGrp = new THREE.Group();
sinkDirtyPotGrp.position.set(-0.14, 0.95, 0);
const sdpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.14, 14), wokAluMat);
sdpBody.position.y = 0.07;
const sdpDirt = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 12), new THREE.MeshLambertMaterial({ color: 0x92400e }));
sdpDirt.position.y = 0.125;
sinkDirtyPotGrp.add(sdpBody, sdpDirt);
sinkDirtyPotGrp.visible = false;
// 3D Keran Leher Angsa Chrome + Dispenser Sabun & Spons Otomatis (Upgrade Wastafel Pro!)
const wastafelProGrp = new THREE.Group();
const wpArc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.15 }));
wpArc.position.set(0, 1.24, 0.14); wpArc.rotation.y = Math.PI / 2;
const wpSoapBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
wpSoapBody.position.set(0.32, 1.01, 0.18);
const wpSoapHead = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.07), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
wpSoapHead.position.set(0.32, 1.09, 0.15);
const wpSponge = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.07), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
wpSponge.position.set(-0.32, 0.96, 0.18);
wastafelProGrp.add(wpArc, wpSoapBody, wpSoapHead, wpSponge);
wastafelProGrp.visible = false;
sinkGrp.add(sinkCabinet, sinkBasin, sinkWater, faucetStem, faucetSpout, sinkDirtyPotGrp, wastafelProGrp);
addCollider(1.50, 2.66, 2.65, 3.55);

const sinkHit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 0.85), new THREE.MeshBasicMaterial({ visible: false }));
sinkHit.position.y = 0.8;
sinkHit.userData.highlightMesh = sinkBasin;
registerInteractable(sinkHit, {
    type: "wash_dishes", keyCap: "[E]",
    title: "Bak Cuci Piring & Keran Air Dapur",
    sub: () => {
        if (runtime.prepTool === "empty_kettle") return "🚰 Tahap 1 Ceret: Tekan [E] Isi Ceret dengan Air Keran Mentah hingga Penuh!";
        if (runtime.prepTool === "rice_pot_unwashed") return "💧 Tahap 2 Nasi: Tekan [E] Cuci Beras (Bilas) & Isi Air sesuai Takaran Masak!";
        if (runtime.prepTool === "dirty_mie_pot") return "🍳 Tekan [E] Taruh Panci Mie Kotor di Bak Cuci (boleh dicuci kapan saja)";
        if (runtime.holdingDirtyDishes) return "🫧 Bawa piring kotor! Tekan [E] Cuci Piring sampai Bersih";
        if (runtime.miePotInSink) return "🫧 Ada Panci Mie Kotor di bak cuci! Tekan [E] Cuci & Kembalikan ke Kompor";
        if (runtime.holdingCleanDishes) return "✨ Piring sudah bersih! Taruh di Rak Piring di sebelah kiri";
        if (!runtime.prepTool && !runtime.holdingEmptyPlate && runtime.rightPlate.length === 0 && (runtime.riceStage === 1 || (runtime.kettleQuota <= 0 && !runtime.kettleBoiling && runtime.kettleStage === 0))) {
            return "🚰 Tekan [E] Ambil Air Keran Mentah (untuk Cuci Beras / Isi Ceret)";
        }
        return "Wastafel bersih — Bisa cuci piring kotor, cuci beras panci Magic Com, atau isi air Ceret di sini";
    }
});
sinkGrp.add(sinkHit);

// RAK PIRING BERTINGKAT DI SEBELAH KIRI BAK CUCI PIRING!
const dishRackGrp = new THREE.Group();
dishRackGrp.position.set(1.06, 0, 3.05);
scene.add(dishRackGrp);
const rackCab = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.68), new THREE.MeshLambertMaterial({ color: 0x64748b }));
rackCab.position.y = 0.44;
const rackTop = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.05, 0.70), counterMat);
rackTop.position.y = 0.90;
// Rangka Rak Piring Stainless 2 Tingkat
const rackWireMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 });
const rackFrame = new THREE.Group();
rackFrame.position.set(0, 0.93, 0);
[[-0.36, -0.22], [0.36, -0.22], [-0.36, 0.22], [0.36, 0.22]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 8), rackWireMat);
    post.position.set(px, 0.31, pz);
    rackFrame.add(post);
});
[0.08, 0.36].forEach(sy => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.02, 0.46), rackWireMat);
    shelf.position.y = sy;
    rackFrame.add(shelf);
});
// Kedua tingkat rak KHUSUS untuk Piring Bersih (3 atas + 3 bawah)
const dishRackPlateSlots = [];
const dishRackGlassSlots = [];
const cleanPlateMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
const cleanCupMat = new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.80 });
for (let i = 0; i < 6; i++) {
    const isTopRow = i < 3;
    const col = i % 3;
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.108, 0.024, 14), cleanPlateMat);
    pl.rotation.z = Math.PI / 2;
    pl.position.set(-0.20 + col * 0.20, isTopRow ? 0.49 : 0.21, 0);
    rackFrame.add(pl);
    dishRackPlateSlots.push(pl);
}
// GANTUNGAN GELAS STAINLESS DI ATAS RAK PIRING (MENEMPEL DINDING BELAKANG)
const glassHangerRail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 10), rackWireMat);
glassHangerRail.rotation.z = Math.PI / 2;
glassHangerRail.position.set(0, 0.92, 0.04);
rackFrame.add(glassHangerRail);
[-0.36, 0.36].forEach(bx => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.34), rackWireMat);
    bracket.position.set(bx, 0.92, 0.20);
    const wallPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.02), rackWireMat);
    wallPlate.position.set(bx, 0.92, 0.36);
    rackFrame.add(bracket, wallPlate);
});
for (let i = 0; i < 6; i++) {
    const gx = -0.275 + i * 0.11;
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), rackWireMat);
    hook.position.set(gx, 0.885, 0.04);
    rackFrame.add(hook);

    const cupGrp = new THREE.Group();
    const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.11, 12), cleanCupMat);
    cupBody.position.y = -0.055;
    const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 10), cleanCupMat);
    cupHandle.position.set(0.040, -0.055, 0);
    cupGrp.add(cupBody, cupHandle);
    cupGrp.position.set(gx, 0.85, 0.04);
    rackFrame.add(cupGrp);
    dishRackGlassSlots.push(cupGrp);
}
dishRackGrp.add(rackCab, rackTop, rackFrame);
addCollider(0.62, 1.50, 2.65, 3.55);

// Hitbox Seluruh Rak (2 Tingkat): Ambil Piring Bersih / Taruh Piring Habis Cuci
const dishRackPlateHit = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.62, 0.64), new THREE.MeshBasicMaterial({ visible: false }));
dishRackPlateHit.position.set(0, 1.24, 0);
dishRackPlateHit.userData.highlightMesh = dishRackPlateSlots[1];
registerInteractable(dishRackPlateHit, {
    type: "take_clean_plate", keyCap: "[E]",
    worldLabel: () => `Rak Piring (${runtime.cleanPlatesOnRack}/6)`,
    title: "Rak Piring",
    sub: () => {
        if (runtime.holdingCleanDishes) return "✨ Tekan [E] Susun Piring & Gelas Bersih ke Rak";
        if (runtime.holdingDirtyDishes) return "⚠️ Piring masih kotor! Cuci dulu di Bak Cuci Piring sebelah kanan";
        if (runtime.holdingEmptyPlate || runtime.rightPlate.length > 0) return `🍽️ Kamu sudah memegang piring! (Sisa di rak: ${runtime.cleanPlatesOnRack}/6)`;
        return `🍽️ Tekan [E] Ambil 1 Piring Bersih (Tersedia: ${runtime.cleanPlatesOnRack}/6)`;
    }
});
dishRackGrp.add(dishRackPlateHit);

// Hitbox Gantungan Atas: Ambil Gelas Kosong Bersih / Taruh Habis Cuci
const dishRackGlassHit = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.36, 0.56), new THREE.MeshBasicMaterial({ visible: false }));
dishRackGlassHit.position.set(0, 1.80, 0.04);
dishRackGlassHit.userData.highlightMesh = glassHangerRail;
registerInteractable(dishRackGlassHit, {
    type: "take_empty_glass", keyCap: "[E]",
    worldLabel: () => `Gantungan Gelas (${runtime.cleanGlassesOnRack}/6)`,
    title: "Gantungan Gelas",
    sub: () => {
        if (runtime.holdingCleanDishes) return "✨ Tekan [E] Susun Piring & Gelas Bersih ke Rak";
        if (runtime.holdingDirtyDishes) return "⚠️ Piring & gelas masih kotor! Cuci dulu di Bak Cuci Piring sebelah kanan";
        return `🥛 Tekan [E] Ambil 1 Gelas Bersih dari Gantungan (Tersedia: ${runtime.cleanGlassesOnRack}/6)`;
    }
});
dishRackGrp.add(dishRackGlassHit);

function syncDishRackVisuals() {
    dishRackPlateSlots.forEach((slot, i) => {
        slot.visible = i < Math.min(dishRackPlateSlots.length, runtime.cleanPlatesOnRack);
    });
    dishRackGlassSlots.forEach((slot, i) => {
        slot.visible = i < Math.min(dishRackGlassSlots.length, runtime.cleanGlassesOnRack);
    });
}

// 3D PANCI REBUS MIE DI KOMPOR (KIRI WAJAN)
const miePotGrp = new THREE.Group();
miePotGrp.position.set(-2.68, 0, 3.05);
scene.add(miePotGrp);
const mpStand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.64), counterMat);
mpStand.position.y = 0.44;
const mpBurner = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
mpBurner.position.y = 0.92;
const miePotFlame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.12, 0.05, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
);
miePotFlame.position.y = 0.97; miePotFlame.visible = false;
const miePotBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.16, 16), wokAluMat);
miePotBody.position.y = 1.05;
const miePotWater = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 14), new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 }));
miePotWater.position.y = 1.11;
const miePotNoodles = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
miePotNoodles.position.y = 1.12; miePotNoodles.visible = false;
const miePotSteam = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 }));
miePotSteam.position.set(0, 1.24, 0); miePotSteam.visible = false;
miePotGrp.add(mpStand, mpBurner, miePotFlame, miePotBody, miePotWater, miePotNoodles, miePotSteam);
addCollider(-3.00, -2.38, 2.68, 3.45);

const miePotHit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.72), new THREE.MeshBasicMaterial({ visible: false }));
miePotHit.position.y = 0.9; miePotHit.userData.highlightMesh = miePotBody;
registerInteractable(miePotHit, {
    type: "mie_pot", keyCap: "[E]",
    worldLabel: () => runtime.miePotBoiling
        ? `Panci Mie (Masak Air ${Math.ceil(runtime.miePotTimer)} dtk)`
        : runtime.miePotCooking
            ? `Panci Mie (Rebus Mie ${Math.ceil(runtime.miePotTimer)} dtk)`
            : runtime.miePotReady
                ? "Panci Mie (Mie Matang! [E] Tiriskan)"
                : runtime.miePotWaterHot
                    ? "Panci Mie (Air Mendidih • Siap Masukkan Mie)"
                    : "Panci Mie ([E] Masak Air)",
    title: "Panci Rebus Mie",
    sub: () => {
        if (runtime.miePotReady) {
            return "🍜 Mie sudah matang! Tekan [E] Tiriskan Mie lalu campur dengan bumbu di Piring Mie!";
        }
        if (runtime.miePotCooking) return `🔥 Merebus Mie di Panci... (${Math.ceil(runtime.miePotTimer)} dtk)`;
        if (runtime.miePotBoiling) return `🔥 Memasak Air di Panci Mie... (${Math.ceil(runtime.miePotTimer)} dtk)`;
        if (!runtime.miePotWaterHot) {
            return "🔥 Air panci belum mendidih! Tekan [E] Nyalakan Kompor untuk memasak air dulu!";
        }
        if (runtime.prepTool === "raw_mie") {
            return "🍜 Air sudah mendidih! Tekan [E] Masukkan Mie Mentah ke Panci (5 detik)!";
        }
        if (runtime.prepTool === "mie_bumbu") {
            return "🍽️ Buka bungkus & tuang bumbu mie dulu di Piring Mie (meja kasir), baru rebus mienya di sini!";
        }
        return "♨️ Air panci sudah mendidih! Ambil bungkus mie → tuang bumbu di Piring Mie → masukkan mie ke sini";
    }
});
miePotGrp.add(miePotHit);

// 3D TATAKAN & PIRING RACIK MIE (HARUS AMBIL PIRING DARI RAK CUCI PIRING DULU — TIDAK LANGSUNG ADA!)
const miePlateGrp = new THREE.Group();
miePlateGrp.position.set(0.26, 1.03, 0.48);
scene.add(miePlateGrp);
const mpCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.012, 16), new THREE.MeshLambertMaterial({ color: 0x7c2d12 }));
mpCoaster.position.y = 0.006;
const mpCeramic = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.028, 16), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
mpCeramic.position.y = 0.024; mpCeramic.visible = false;
const mpBumbu = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.014, 10), new THREE.MeshLambertMaterial({ color: 0x92400e }));
mpBumbu.position.set(-0.02, 0.042, 0); mpBumbu.visible = false;
const mpSambal = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.014, 8), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
mpSambal.position.set(0.04, 0.042, 0.02); mpSambal.visible = false;
// Visual 3D Blok Mie Mentah Kering yang ditaruh sementara di samping piring (agar tidak hilang saat lupa masak air!)
const mpRawMieBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.115, 0.032, 0.095),
    new THREE.MeshLambertMaterial({ color: 0xfde047 })
);
mpRawMieBlock.position.set(0.0, 0.056, -0.14);
mpRawMieBlock.rotation.y = 0.18;
mpRawMieBlock.visible = false;

// Visual 3D Indomie Matang + Telur Mata Sapi di atas Piring (agar selesai masak tidak menghilang!)
const mpCookedMieGrp = new THREE.Group();
const mpNoodleMound = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
mpNoodleMound.scale.set(1.05, 0.42, 1.05);
mpNoodleMound.position.y = 0.056;
const mpEggWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.012, 12), new THREE.MeshLambertMaterial({ color: 0xffffff }));
mpEggWhite.position.set(0.02, 0.083, 0.01);
const mpEggYolk = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshLambertMaterial({ color: 0xf97316 }));
mpEggYolk.scale.set(1, 0.65, 1);
mpEggYolk.position.set(0.022, 0.092, 0.01);
const mpScallion1 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.012), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
mpScallion1.position.set(-0.04, 0.084, -0.02);
const mpScallion2 = mpScallion1.clone();
mpScallion2.position.set(-0.02, 0.083, 0.04);
mpCookedMieGrp.add(mpNoodleMound, mpEggWhite, mpEggYolk, mpScallion1, mpScallion2);
mpCookedMieGrp.visible = false;

miePlateGrp.add(mpCoaster, mpCeramic, mpBumbu, mpSambal, mpRawMieBlock, mpCookedMieGrp);
const miePlateHit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.32), new THREE.MeshBasicMaterial({ visible: false }));
miePlateHit.position.y = 0.08; miePlateHit.userData.highlightMesh = mpCoaster;
registerInteractable(miePlateHit, {
    type: "mie_plate", keyCap: "[E]",
    title: "Tatakan Racik & Saji Mie",
    sub: () => {
        if ((state.stock.indomie || 0) > 0 && !runtime.miePlateHasBumbu) return `🍜 Ambil 1 Piring Indomie Matang! • Siap: ${state.stock.indomie} porsi • ${rp(ITEMS.indomie.price)}`;
        if (!runtime.miePlateHasPlate) {
            return runtime.holdingEmptyPlate
                ? "🍽️ Tekan [E] Taruh Piring Kosong di Tatakan Mie"
                : "🍽️ Belum ada piring! Ambil Piring Kosong dulu di Rak Cuci Piring lalu [E] ke sini";
        }
        if (runtime.prepTool === "mie_bumbu") return "🍽️ Tekan [E] Buka Bungkus & Tuang Bumbu Mie ke Piring";
        if (runtime.prepTool === "raw_mie" && !runtime.miePlateHasRawMie) return "🍜 Tekan [E] Taruh Mie Mentah sementara di sini (bisa diambil lagi setelah air panci mendidih!)";
        if (runtime.miePlateHasRawMie) return "🍜 Ada Mie Mentah di meja! Tekan [E] Ambil kembali Mie Mentah untuk direbus di Panci Mie";
        if (runtime.prepTool === "cooked_mie") return `🥢 Tekan [E] Taruh Mie Matang & Aduk Rata dengan Bumbu (+${RAW_RECIPES.indomie.batchYield} Indomie)`;
        if (runtime.miePlateHasBumbu) return "✅ Bumbu sudah di piring! Rebus Mie di Panci Dapur lalu bawa ke sini";
        return "🍽️ Piring siap — Ambil Sachet Mie di atas untuk menaruh bumbu di sini";
    }
});
miePlateGrp.add(miePlateHit);

// 3D MEJA SAJI / NAMPAN TARUH PIRING & GELAS MINUMAN SEMENTARA DI MEJA KASIR!
const servingTrayGrp = new THREE.Group();
servingTrayGrp.position.set(-0.42, 1.03, 0.34);
scene.add(servingTrayGrp);
const stTrayBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.018, 0.36),
    new THREE.MeshLambertMaterial({ color: 0x334155 })
);
stTrayBase.position.y = 0.009;
const stTrayRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.012, 0.38),
    new THREE.MeshLambertMaterial({ color: 0xf59e0b })
);
stTrayRim.position.y = 0.006;

const placedPlateMeshGrp = new THREE.Group();
placedPlateMeshGrp.position.set(-0.08, 0.018, 0);
const stCeramic = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.115, 0.026, 18),
    new THREE.MeshLambertMaterial({ color: 0xf8fafc })
);
stCeramic.position.y = 0.013;
const stRiceMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 12, 8),
    new THREE.MeshLambertMaterial({ color: 0xffffff })
);
stRiceMesh.scale.set(1.0, 0.55, 1.0);
stRiceMesh.position.set(-0.018, 0.040, 0.0);
const stLaukMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
const stLaukMesh = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.036, 0.068), stLaukMat);
stLaukMesh.position.set(0.052, 0.038, 0.012);
const stMieMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 8),
    new THREE.MeshLambertMaterial({ color: 0xfacc15 })
);
stMieMesh.scale.set(1.05, 0.42, 1.05);
stMieMesh.position.set(0, 0.038, 0);
placedPlateMeshGrp.add(stCeramic, stRiceMesh, stLaukMesh, stMieMesh);
placedPlateMeshGrp.visible = false;

// Visual 3D Gelas Minuman (Es Teh / Teh Manis / Kopi Panas) di sisi kanan Meja Saji!
const placedDrinkMeshGrp = new THREE.Group();
placedDrinkMeshGrp.position.set(0.16, 0.018, 0);
const stDrinkGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.038, 0.13, 14),
    new THREE.MeshPhongMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.48 })
);
stDrinkGlass.position.y = 0.065;
const stDrinkLiqMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
const stDrinkLiq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.040, 0.033, 0.10, 12),
    stDrinkLiqMat
);
stDrinkLiq.position.y = 0.056;
const stDrinkIce = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.022, 0.032),
    new THREE.MeshLambertMaterial({ color: 0xe0f2fe })
);
stDrinkIce.position.set(0, 0.105, 0);
const stDrinkStraw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6),
    new THREE.MeshLambertMaterial({ color: 0xf8fafc })
);
stDrinkStraw.position.set(0.015, 0.095, 0);
stDrinkStraw.rotation.z = -0.22;
placedDrinkMeshGrp.add(stDrinkGlass, stDrinkLiq, stDrinkIce, stDrinkStraw);
placedDrinkMeshGrp.visible = false;

servingTrayGrp.add(stTrayRim, stTrayBase, placedPlateMeshGrp, placedDrinkMeshGrp);
const servingTrayHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.30, 0.44),
    new THREE.MeshBasicMaterial({ visible: false })
);
servingTrayHit.position.y = 0.12;
servingTrayHit.userData.highlightMesh = stTrayBase;
registerInteractable(servingTrayHit, {
    type: "serving_tray", keyCap: "[E]",
    worldLabel: () => {
        if (runtime.placedPlate && runtime.placedDrink) return "Meja Saji (Piring & Gelas • [E] Ambil)";
        if (runtime.placedPlate) return "Meja Saji (Ada Piring • [E] Ambil / Taruh Gelas)";
        if (runtime.placedDrink) return "Meja Saji (Ada Gelas • [E] Ambil / Taruh Piring)";
        return "Meja Saji ([E] Taruh Piring / Gelas)";
    },
    title: "Meja Saji (Taruh / Ambil Piring & Gelas)",
    sub: () => {
        const onTray = [];
        if (runtime.placedPlate) {
            const its = runtime.placedPlate.items || [];
            const lbl = its.length === 0 ? "Piring Kosong" : its.map(x => ITEMS[x]?.name || x).join(" + ");
            onTray.push("🍽️ " + lbl);
        }
        if (runtime.placedDrink) {
            const di = ITEMS[runtime.placedDrink];
            onTray.push((di ? `${di.icon} ${di.name}` : runtime.placedDrink));
        }
        if ((runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate) && !runtime.placedPlate) {
            return "🍽️ Tekan [E] Taruh Piring di Meja Saji" + (onTray.length ? ` • Di meja: ${onTray.join(" + ")}` : "");
        }
        if (runtime.leftHand && !runtime.placedDrink) {
            return `🧋 Tekan [E] Taruh Gelas ${ITEMS[runtime.leftHand]?.name || "Minuman"} di Meja Saji` + (onTray.length ? ` • Di meja: ${onTray.join(" + ")}` : "");
        }
        if (onTray.length > 0) {
            return `Di meja: ${onTray.join(" + ")} • Tekan [E] Ambil kembali!`;
        }
        return "Meja Saji kosong — Taruh Piring atau Gelas Es Teh/Kopi di sini dengan [E]";
    }
});
servingTrayGrp.add(servingTrayHit);

// 3D RAK KEMASAN TAKEAWAY TERPADU (STYROFOAM + GELAS PLASTIK + KANTONG PLASTIK — TERBUKA DI LEVEL 10!)
const takeawayWrapGrp = new THREE.Group();
takeawayWrapGrp.position.set(3.76, 1.48, 0.75);
takeawayWrapGrp.rotation.y = -Math.PI / 2;
takeawayWrapGrp.visible = false;
scene.add(takeawayWrapGrp);

// Papan rak kayu + header biru menempel di tembok kanan
const twBackBoard = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.03), new THREE.MeshLambertMaterial({ color: 0x78350f }));
twBackBoard.position.set(0, 0, 0.015); twBackBoard.castShadow = true;
const twHeaderBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 0.038), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
twHeaderBar.position.set(0, 0.225, 0.02);
const twShelf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.028, 0.26), new THREE.MeshLambertMaterial({ color: 0x9a5b2c }));
twShelf.position.set(0, -0.20, 0.14); twShelf.castShadow = true;
const twFrontLip = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.022), new THREE.MeshLambertMaterial({ color: 0xb45309 }));
twFrontLip.position.set(0, -0.175, 0.26);

// 1. Tumpukan Styrofoam Putih (Kiri) — tinggi berubah sesuai stok!
const twStyroStack = new THREE.Group();
twStyroStack.position.set(-0.28, -0.185, 0.14);
for (let si = 0; si < 5; si++) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.042, 0.19), new THREE.MeshLambertMaterial({ color: si % 2 === 0 ? 0xf8fafc : 0xe2e8f0 }));
    box.position.y = 0.021 + si * 0.044; box.castShadow = true;
    twStyroStack.add(box);
}

// 2. Tumpukan Gelas Plastik Bertutup + Sedotan (Tengah) — tinggi berubah sesuai stok!
const twCupStack = new THREE.Group();
twCupStack.position.set(0.02, -0.185, 0.14);
const cupPlastMat = new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 });
const cupLidMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
for (let ci = 0; ci < 4; ci++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.065, 12), cupPlastMat);
    cup.position.y = 0.032 + ci * 0.052;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.051, 0.012, 12), cupLidMat);
    lid.position.y = 0.066 + ci * 0.052;
    twCupStack.add(cup, lid);
}
const twStrawBundle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), new THREE.MeshLambertMaterial({ color: 0xf97316 }));
twStrawBundle.position.set(0.09, 0.08, 0.02);
twCupStack.add(twStrawBundle);

// 3. Gantungan Kantong Plastik Kresek (Kanan) — berubah sesuai stok!
const twHookBar = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.14, 8), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
twHookBar.rotation.x = Math.PI / 2; twHookBar.position.set(0.30, 0.09, 0.09);
const twPlasticHang = new THREE.Group();
twPlasticHang.position.set(0.30, -0.06, 0.13);
const twPlasticBag1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.05), new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.90 }));
twPlasticBag1.castShadow = true;
const twPlasticStripe = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.038, 0.054), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
twPlasticStripe.position.y = -0.03;
twPlasticHang.add(twPlasticBag1, twPlasticStripe);

// Cincin highlight tutorial Takeaway
const twHighlightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.34, 0.40, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
);
twHighlightRing.position.set(0, -0.02, 0.28);
twHighlightRing.visible = false;

takeawayWrapGrp.add(
    twBackBoard, twHeaderBar, twShelf, twFrontLip,
    twStyroStack, twCupStack, twHookBar, twPlasticHang, twHighlightRing
);

const takeawayWrapHit = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.66, 0.44), new THREE.MeshBasicMaterial({ visible: false }));
takeawayWrapHit.position.set(0, 0, 0.16);
takeawayWrapHit.userData.highlightMesh = twBackBoard;
registerInteractable(takeawayWrapHit, {
    type: "takeaway_wrap_stack", keyCap: "[E]",
    worldLabel: () => `🛍️ Rak Kemasan Takeaway (Styrofoam: ${state.raw?.styrofoam || 0} | Gelas Plastik: ${state.raw?.gelas_plastik || 0} | Kantong Plastik: ${state.raw?.kantong_plastik || 0})`,
    title: "Rak Kemasan Takeaway (Styrofoam • Gelas Plastik • Kantong Plastik)",
    sub: () => {
        const sSty = state.raw?.styrofoam || 0;
        const sCup = state.raw?.gelas_plastik || 0;
        const sBag = state.raw?.kantong_plastik || 0;
        const stkLine = `Styrofoam: ${sSty} | Gelas Plastik: ${sCup} | Kantong Plastik: ${sBag}`;
        if (runtime.holdingTakeawayWrap) {
            return `🛍️ Paket Kantong Plastik siap diserahkan ke pelanggan! (${stkLine})`;
        }
        if ((runtime.holdingStyrofoam && runtime.holdingStyrofoam.items.length > 0) || runtime.holdingPlasticCup || runtime.leftHand) {
            return `🛍️ Tekan [E] Satukan Styrofoam / Gelas Plastik ke dalam Kantong Plastik! (${stkLine})`;
        }
        if (runtime.holdingStyrofoam) {
            return `🥡 Sedang memegang Styrofoam kosong — isi Nasi/Lauk/Mie dulu, atau [E] kembalikan (${stkLine})`;
        }
        return `🥡 Tekan [E] Ambil Styrofoam (atau bawa minuman untuk dikemas) • ${stkLine}`;
    }
});
takeawayWrapGrp.add(takeawayWrapHit);

// 3D CERET AIR PANAS & KOMPOR TUNGKU KE-2 (SEBELAH MAGIC COM)
const kettleGrp = new THREE.Group();
kettleGrp.position.set(0.28, 0, 3.05);
scene.add(kettleGrp);
const kStand = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.68), counterMat);
kStand.position.y = 0.44;
const kBurner = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
kBurner.position.y = 0.92;
const kettleFlame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.05, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
);
kettleFlame.position.y = 0.97; kettleFlame.visible = false;
const kettleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.22, 16), wokAluMat);
kettleBody.position.y = 1.09;
const kettleLidPivot = new THREE.Group();
kettleLidPivot.position.set(-0.08, 1.20, 0);
const kettleLid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 14), wokAluMat);
kettleLid.position.set(0.08, 0.02, 0);
const kettleLidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
kettleLidKnob.position.set(0.08, 0.05, 0);
kettleLidPivot.add(kettleLid, kettleLidKnob);
const kettleSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.16, 8), wokAluMat);
kettleSpout.position.set(0.16, 1.12, 0); kettleSpout.rotation.z = -0.65;
const kettleHandle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 6, 12, Math.PI), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
kettleHandle.position.set(0, 1.24, 0);
const kettleSteam = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
);
kettleSteam.position.set(0.22, 1.28, 0); kettleSteam.visible = false;
const kettleSteam2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.48 })
);
kettleSteam2.position.set(0.25, 1.38, 0); kettleSteam2.visible = false;
kettleGrp.add(kStand, kBurner, kettleFlame, kettleBody, kettleLidPivot, kettleSpout, kettleHandle, kettleSteam, kettleSteam2);
addCollider(-0.06, 0.62, 2.65, 3.55);

const kettleHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.35, 0.75), new THREE.MeshBasicMaterial({ visible: false }));
kettleHit.position.y = 0.9; kettleHit.userData.highlightMesh = kettleBody;
registerInteractable(kettleHit, {
    type: "kettle_water", keyCap: "[E]",
    worldLabel: () => runtime.kettleBoiling
        ? `Ceret Air (${runtime.kettleReheating ? "Panaskan" : "Rebus"} ${Math.ceil(runtime.kettleTimer)} dtk)`
        : runtime.kettleQuota > 0
            ? (runtime.kettleHotTimer > 0
                ? `♨️ Ceret Air (${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} • Panas ${Math.ceil(runtime.kettleHotTimer)} dtk)`
                : `❄️ Ceret Air DINGIN (${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} • [E] Panaskan Lagi)`)
            : `Ceret Air (0/${KETTLE_MAX_QUOTA})`,
    title: `Ceret Air Panas (Maks. ${KETTLE_MAX_QUOTA} Gelas)`,
    sub: () => {
        if (runtime.kettleBoiling) return `🔥 ${runtime.kettleReheating ? "Memanaskan ulang" : "Merebus"} air di Ceret... (${Math.ceil(runtime.kettleTimer)} dtk)`;
        if (runtime.kettleQuota > 0 && runtime.kettleHotTimer <= 0) {
            return `❄️ Air di Ceret (${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} gelas) sudah DINGIN! Tekan [E] Panaskan kembali di kompor!`;
        }
        if (runtime.kettleQuota > 0) return `♨️ Stok Air Panas: ${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} gelas (Panas ${Math.ceil(runtime.kettleHotTimer)} dtk lagi) • [E] Ambil 150 ml (-1)`;
        if (runtime.kettleStage === 1 || runtime.prepTool === "filled_kettle") return "🔥 Ceret sudah terisi air Galon! Tekan [E] Nyalakan Kompor (6 detik)";
        if (runtime.prepTool === "cold_water" || runtime.prepTool === "gallon_water") return "💧 Langkah 1/2: Tekan [E] Tuang Air Galon ke dalam Ceret!";
        return `⚪ Ceret 0/${KETTLE_MAX_QUOTA} • Ambil Air dari Galon Air (${getGallonPct()}%) lalu tuang ke Ceret & nyalakan kompor!`;
    }
});
kettleGrp.add(kettleHit);

// 3D GALON AIR ISI ULANG 19 LITER (MENEMPEL RAPAT DI DISPENSER + INDIKATOR EKSPLISIT GALON 0%-100%!)
const waterGallonGrp = new THREE.Group();
waterGallonGrp.position.set(-3.42, 0, 2.38);
scene.add(waterGallonGrp);
const dispStand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.85, 0.46), new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
dispStand.position.y = 0.425;
const gallonNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.06, 12), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
gallonNeck.position.y = 0.88;
const gallonBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.46, 14), new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.36 }));
gallonBody.position.y = 1.13;
const gallonWaterMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.43, 14), new THREE.MeshPhongMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.82 }));
gallonWaterMesh.position.y = 1.12;
waterGallonGrp.add(dispStand, gallonNeck, gallonBody, gallonWaterMesh);
addCollider(-3.75, -3.12, 2.08, 2.68);

const gallonHit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.5, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
gallonHit.position.y = 0.85; gallonHit.userData.highlightMesh = dispStand;
registerInteractable(gallonHit, {
    type: "take_cold_water", keyCap: "[E]",
    worldLabel: () => `Galon Air (${getGallonPct()}%)`,
    title: "Galon Air",
    sub: () => {
        const pct = getGallonPct();
        const u = state.raw?.galon || 0;
        if (u <= 0) return "⚠️ Galon 0% (HABIS)! Beli Galon Air Isi Ulang (Rp 6.000) di Toko Sembako Terdekat!";
        return `💧 Isi Galon: ${pct}% (${u}/${GALLON_MAX_UNITS} gelas) • Tekan [E] Ambil Air Galon (untuk Magic Com / Ceret Air)`;
    }
});
waterGallonGrp.add(gallonHit);

// 3D TOPLES GULA PASIR (MENEMPEL DI RAK BAHAN TINGKAT 3 — 1 KG = 50 TAKARAN GELAS)
const sugarGrp = new THREE.Group();
sugarGrp.position.set(-3.40, 1.05, 1.24);
scene.add(sugarGrp);
const sugarJar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 14), new THREE.MeshPhongMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.92 }));
sugarJar.position.y = 0.08;
const sugarContent = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.11, 12), new THREE.MeshLambertMaterial({ color: 0xffffff }));
sugarContent.position.y = 0.065;
const sugarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.032, 14), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
sugarLid.position.y = 0.172;
sugarGrp.add(sugarJar, sugarContent, sugarLid);
const sugarHit = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.30), new THREE.MeshBasicMaterial({ visible: false }));
sugarHit.position.y = 0.12; sugarHit.userData.highlightMesh = sugarJar;
registerInteractable(sugarHit, {
    type: "take_sugar", keyCap: "[E]",
    worldLabel: () => `Toples Gula (${state.raw?.gula || 0} takaran)`,
    title: "Toples Gula",
    sub: () => (state.raw?.gula || 0) > 0
        ? `🍬 Stok Gula: ${state.raw.gula} takaran (@ 20 gr) • Tekan [E] Ambil 1 Takaran Gula`
        : "⚪ Toples Gula Kosong (0)! Beli Gula Pasir (Rp 17.000) di Toko Sembako Terdekat."
});
sugarGrp.add(sugarHit);

// 3D KOTAK KANTONG TEH CELUP (MENEMPEL DI RAK BAHAN TINGKAT 3 — 1 KANTONG MAKS. 2 GELAS!)
const teaGrp = new THREE.Group();
teaGrp.position.set(-3.40, 1.05, 1.66);
teaGrp.rotation.y = Math.PI / 2;
scene.add(teaGrp);
const teaFrontTex = makeTeaBoxTex();
const teaSideMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
const teaFrontMat = new THREE.MeshLambertMaterial({ map: teaFrontTex });
const teaBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.115, 0.088),
    [teaSideMat, teaSideMat, teaSideMat, teaSideMat, teaFrontMat, teaFrontMat]
);
teaBox.position.y = 0.058;
teaGrp.add(teaBox);
const teaHit = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.28, 0.28), new THREE.MeshBasicMaterial({ visible: false }));
teaHit.position.y = 0.10; teaHit.userData.highlightMesh = teaBox;
registerInteractable(teaHit, {
    type: "take_tea", keyCap: "[E]",
    worldLabel: () => `Kantong Teh (${state.raw?.teh || 0} ktg${state.teaHalfUsed ? " + 1/2" : ""})`,
    title: "Kantong Teh",
    sub: () => ((state.raw?.teh || 0) > 0 || state.teaHalfUsed)
        ? `🏷️ Stok: ${state.raw?.teh || 0} kantong utuh${state.teaHalfUsed ? " (+1 kantong seduhan ke-2 siap)" : ""} • Tekan [E] Ambil Kantong Teh`
        : "⚪ Kantong Teh Habis (0)! Beli Teh Celup (Rp 7.000) di Toko Sembako Terdekat."
});
teaGrp.add(teaHit);

// 3D KULKAS ES / CHEST FREEZER ES BATU (MENEMPEL RAPAT DI LANTAI SUDUT KANAN DAPUR — BUG GELAS BIRU LANTAI DIHAPUS!)
const iceCoolerGrp = new THREE.Group();
iceCoolerGrp.position.set(3.00, 0, 3.05);
scene.add(iceCoolerGrp);
const coolerBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.86, 0.62), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
coolerBody.position.y = 0.43; coolerBody.castShadow = true;
const coolerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.12, 0.63), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
coolerStripe.position.y = 0.72;
const coolerLid = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.64), new THREE.MeshLambertMaterial({ color: 0xbae6fd }));
coolerLid.position.y = 0.89;
const coolerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.025, 0.04), new THREE.MeshLambertMaterial({ color: 0x334155 }));
coolerHandle.position.set(0, 0.935, -0.24);
const coolerBadge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
coolerBadge.position.set(0, 0.54, -0.315);
iceCoolerGrp.add(coolerBody, coolerStripe, coolerLid, coolerHandle, coolerBadge);
addCollider(2.66, 3.34, 2.68, 3.45);

const iceHit = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.10, 0.74), new THREE.MeshBasicMaterial({ visible: false }));
iceHit.position.y = 0.55; iceHit.userData.highlightMesh = coolerBody;
registerInteractable(iceHit, {
    type: "take_ice", keyCap: "[E]",
    worldLabel: () => `Kulkas Es (${state.raw?.es || 0} sekop)`,
    title: "Kulkas Es",
    sub: () => (state.raw?.es || 0) > 0
        ? `🧊 Stok Es Batu: ${state.raw.es} sekop • Tekan [E] Ambil 1 Sekop Es Batu (untuk Es Teh)`
        : "⚪ Es Batu Habis (0)! Beli Es Batu (Rp 5.000) di Toko Sembako Terdekat."
});
iceCoolerGrp.add(iceHit);

// 3D TEMPAT SAMPAH DALAM DAPUR (UNTUK BUANG NASI BASI ATAU PESANAN SALAH MENU DENGAN TOMBOL [R]!)
const kitchenBinGrp = new THREE.Group();
kitchenBinGrp.position.set(3.48, 0, 2.68);
scene.add(kitchenBinGrp);
const kBinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.56, 14), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
kBinBody.position.y = 0.28; kBinBody.castShadow = true;
const kBinRim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 14), new THREE.MeshLambertMaterial({ color: 0x14532d }));
kBinRim.rotation.x = Math.PI / 2; kBinRim.position.y = 0.56;
kitchenBinGrp.add(kBinBody, kBinRim);
const kitchenBinHit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.55), new THREE.MeshBasicMaterial({ visible: false }));
kitchenBinHit.position.y = 0.42; kitchenBinHit.userData.highlightMesh = kBinBody;
registerInteractable(kitchenBinHit, {
    type: "discard_bin", keyCap: "[R]",
    worldLabel: () => "Tempat Sampah ([R] Buang Item Salah / Nasi Basi)",
    title: "Tempat Sampah",
    sub: () => (runtime.prepTool === "stale_rice" || runtime.rightPlate.length > 0 || runtime.leftHand)
        ? "🗑️ Tekan [R] atau [E] untuk Membuang Nasi Basi / Pesanan Salah di Tangan!"
        : "Tempat Sampah Dapur — Gunakan tombol [R] di sini untuk membuang Nasi Basi atau pesanan salah menu"
});
kitchenBinGrp.add(kitchenBinHit);

// TEMPAT RACIK MINUMAN 3D GABUNGAN (1 NAMPAN LEBAR: TATAKAN RACIK TENGAH + DERETAN GELAS ES TEH & KOPI BERSEBELAHAN!)
const pitcherGrp = new THREE.Group();
pitcherGrp.position.set(-1.20, 1.03, 0.44);
const drinkTrayBase = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.018, 0.38), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
drinkTrayBase.position.y = 0.009; pitcherGrp.add(drinkTrayBase);

// 1. Tatakan Racik Utama (Tengah-Depan) — Khusus Meracik Es Teh & Kopi dari 0!
const craftSlotGrp = new THREE.Group();
craftSlotGrp.position.set(0, 0.018, 0.09);
pitcherGrp.add(craftSlotGrp);
const estehCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 16), new THREE.MeshLambertMaterial({ color: 0x15803d }));
estehCoaster.position.y = 0.006; craftSlotGrp.add(estehCoaster);
const pitcherBody = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.19, 14), new THREE.MeshPhongMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.40 }));
pitcherBody.position.y = 0.105; craftSlotGrp.add(pitcherBody);
const pitcherLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.16, 14), new THREE.MeshPhongMaterial({ color: 0x9a3412, transparent: true, opacity: 0.92 }));
pitcherLiquid.position.y = 0.090; craftSlotGrp.add(pitcherLiquid);
const drinkSugarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.050, 0.018, 12), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
drinkSugarMesh.position.y = 0.022; drinkSugarMesh.visible = false; craftSlotGrp.add(drinkSugarMesh);
const drinkKopiPowderMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.048, 0.026, 12), new THREE.MeshLambertMaterial({ color: 0x29140a }));
drinkKopiPowderMesh.position.y = 0.032; drinkKopiPowderMesh.visible = false; craftSlotGrp.add(drinkKopiPowderMesh);
const pitcherTeaBag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.042, 0.014), new THREE.MeshLambertMaterial({ color: 0x78350f }));
pitcherTeaBag.position.set(0, 0.046, 0); pitcherTeaBag.visible = false; craftSlotGrp.add(pitcherTeaBag);
const pitcherIceGrp = new THREE.Group();
[[-0.018, 0.155, 0.012], [0.020, 0.160, -0.012], [0, 0.158, 0.016]].forEach(([ix, iy, iz]) => {
    const ic = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.022, 0.024), new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 }));
    ic.position.set(ix, iy, iz); pitcherIceGrp.add(ic);
});
craftSlotGrp.add(pitcherIceGrp);

const pitcherHit = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.17), new THREE.MeshBasicMaterial({ visible: false }));
pitcherHit.position.y = 0.14; pitcherHit.userData.highlightMesh = estehCoaster;
registerInteractable(pitcherHit, {
    type: "drink_station", itemId: "esteh", keyCap: "[E]",
    worldLabel: () => !runtime.drinkHasGlass
        ? "Tatakan Racik Minuman"
        : runtime.drinkBrewedType === "teh_manis"
            ? "Gelas Teh Manis ([E] Ambil / +Es Batu)"
            : runtime.drinkBrewedType === "esteh"
                ? "Gelas Es Teh ([E] Ambil)"
                : runtime.drinkBrewedType === "kopi"
                    ? "Gelas Kopi Panas ([E] Ambil)"
                    : runtime.drinkBrewedType === "teh_tawar"
                        ? "Teh Tanpa Gula (+Gula / [E] Ambil)"
                        : "Tatakan Racik Minuman",
    title: "Tatakan Racik Minuman (Teh, Es Teh & Kopi)",
    sub: () => {
        if (!runtime.drinkHasGlass) return "🥛 Taruh Gelas Bersih dari Rak Gelas ke sini untuk meracik Teh Manis, Es Teh, atau Kopi Panas";
        if (runtime.drinkBrewedType === "teh_manis") {
            return runtime.prepTool === "ice"
                ? "🧊 Tekan [E] Tambahkan 1 Sekop Es Batu → menjadi Es Teh!"
                : "🍵 Teh Manis Siap! Tekan [E] Ambil Teh Manis (atau masukkan Es Batu dari Kulkas Es untuk Es Teh)";
        }
        if (runtime.drinkBrewedType === "teh_tawar") {
            return runtime.prepTool === "sugar"
                ? "🍬 Tekan [E] Tambahkan Gula Pasir → menjadi Teh Manis!"
                : "⚠️ Teh belum diberi Gula! Tambahkan Gula Pasir (atau tekan [E] ambil apa adanya)";
        }
        if (runtime.drinkBrewedType === "esteh") return "🧋 Es Teh Siap Saji! Tekan [E] Ambil ke Tangan";
        if (runtime.drinkBrewedType === "kopi") return "☕ Kopi Panas Siap Saji! Tekan [E] Ambil ke Tangan";
        if (runtime.drinkHasKopi) return "☕ Sachet Kopi sudah di gelas! Tuang Air Panas dari Ceret [E] (atau tangan kosong [E] ambil/pinggirkan)";
        if (runtime.drinkHasTea && runtime.drinkHasSugar) return "🍵 Teh + Gula lengkap! Tuang Air Panas dari Ceret [E] (atau tangan kosong [E] ambil/pinggirkan)";
        if (runtime.drinkHasTea && !runtime.drinkHasSugar) return "🏷️ Ada Kantong Teh! Masukkan Gula Pasir / Air Panas (atau tangan kosong [E] ambil/pinggirkan)";
        if (runtime.drinkHasSugar && !runtime.drinkHasTea) return "🍬 Ada Gula Pasir! Masukkan Kantong Teh / Sachet Kopi (atau tangan kosong [E] ambil/pinggirkan)";
        return "🥛 Gelas siap! Masukkan Kantong Teh / Sachet Kopi (atau tangan kosong [E] ambil/pinggirkan)";
    }
});
craftSlotGrp.add(pitcherHit);

// 2. Deretan 4 Gelas Teh / Es Teh Jadi (Sisi Kiri Nampan)
const readyEstehGrp = new THREE.Group();
pitcherGrp.add(readyEstehGrp);
const readyEstehSlots = [];
const estehGlassMat = new THREE.MeshPhongMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42 });
const estehLiqMat = new THREE.MeshPhongMaterial({ color: 0xb45309, transparent: true, opacity: 0.92 });
const estehIceMat = new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.88 });
[[-0.24, -0.10], [-0.12, -0.10], [-0.24, 0.04], [-0.12, 0.04]].forEach(([gx, gz]) => {
    const gSlot = new THREE.Group();
    gSlot.position.set(gx, 0.018, gz);
    const gMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.165, 12), estehGlassMat);
    gMesh.position.y = 0.083;
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.037, 0.135, 12), estehLiqMat);
    lMesh.position.y = 0.072;
    const i1 = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.018, 0.020), estehIceMat);
    i1.position.set(-0.011, 0.132, 0.008);
    const i2 = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.018, 0.020), estehIceMat);
    i2.position.set(0.012, 0.134, -0.008);
    gSlot.add(gMesh, lMesh, i1, i2);
    gSlot.visible = false;
    readyEstehGrp.add(gSlot);
    readyEstehSlots.push(gSlot);
});
const reHit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.28), new THREE.MeshBasicMaterial({ visible: false }));
reHit.position.set(-0.18, 0.12, -0.03); reHit.userData.highlightMesh = readyEstehSlots[0];
registerInteractable(reHit, {
    type: "pickup", itemId: "esteh", keyCap: "[E]",
    worldLabel: () => `Es Teh Siap (${state.stock.esteh || 0} gelas)`,
    title: "Es Teh (Siap Saji)",
    sub: () => `🧋 Ambil 1 Gelas Es Teh • Siap: ${state.stock.esteh || 0} gelas • ${rp(ITEMS.esteh.price)}`
});
readyEstehGrp.add(reHit);

// 3. Deretan 4 Gelas Kopi Panas Jadi (Sisi Kanan Nampan)
const readyKopiGrp = new THREE.Group();
pitcherGrp.add(readyKopiGrp);
const readyKopiSlots = [];
const kopiGlassMat = new THREE.MeshPhongMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 });
const kopiLiqMat = new THREE.MeshLambertMaterial({ color: 0x29140a });
[[0.12, -0.10], [0.24, -0.10], [0.12, 0.04], [0.24, 0.04]].forEach(([gx, gz]) => {
    const gSlot = new THREE.Group();
    gSlot.position.set(gx, 0.018, gz);
    const gMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.040, 0.15, 12), kopiGlassMat);
    gMesh.position.y = 0.075;
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.035, 0.12, 12), kopiLiqMat);
    lMesh.position.y = 0.066;
    gSlot.add(gMesh, lMesh);
    gSlot.visible = false;
    readyKopiGrp.add(gSlot);
    readyKopiSlots.push(gSlot);
});
const rkHit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.28), new THREE.MeshBasicMaterial({ visible: false }));
rkHit.position.set(0.18, 0.12, -0.03); rkHit.userData.highlightMesh = readyKopiSlots[0];
registerInteractable(rkHit, {
    type: "pickup", itemId: "kopi", keyCap: "[E]",
    worldLabel: () => `Kopi Panas Siap (${state.stock.kopi || 0} gelas)`,
    title: "Kopi Panas (Siap Saji)",
    sub: () => `☕ Ambil 1 Gelas Kopi Panas • Siap: ${state.stock.kopi || 0} gelas • ${rp(ITEMS.kopi.price)}`
});
readyKopiGrp.add(rkHit);

scene.add(pitcherGrp);

function syncWarungPrepVisuals() {
    // 4 Slot Lauk Etalase (Nasi putih hanya ada di Magic Com!)
    ["lauk_ayam", "lauk_telur", "lauk_orek", "gorengan"].forEach(k => {
        if (trayFoodGroups[k]) trayFoodGroups[k].visible = (state.stock[k] || 0) > 0;
    });

    // Visual Stok Bahan Baku (Hari 1 mulai dari 0 — baru muncul setelah belanja & ditata!)
    const raw = state.raw || {};
    const galRatio = Math.max(0, Math.min(1, (raw.galon || 0) / GALLON_MAX_UNITS));
    if (typeof gallonWaterMesh !== "undefined") {
        gallonWaterMesh.visible = galRatio > 0.01;
        gallonWaterMesh.scale.y = Math.max(0.05, galRatio);
        gallonWaterMesh.position.y = 0.905 + 0.215 * galRatio;
    }
    const hasBeras = (raw.beras || 0) > 0;
    rsBag.visible = hasBeras;
    rsCuff.visible = hasBeras;
    rsRiceMound.visible = hasBeras;
    rsScoopCup.visible = hasBeras && runtime.prepTool !== "rice_cup";
    rsScoopHandle.visible = hasBeras && runtime.prepTool !== "rice_cup";

    sugarContent.visible = (raw.gula || 0) > 0;
    teaBox.visible = (raw.teh || 0) > 0 || Boolean(state.teaHalfUsed);
    if (typeof kopiSachetGroups !== "undefined") {
        const kopiStrips = Math.ceil(Math.min(3, (raw.kopi || 0) / 3.4));
        kopiSachetGroups.forEach((g, idx) => { g.visible = idx < kopiStrips; });
    }
    if (typeof mieSachetGroups !== "undefined") {
        const mieStrips = Math.ceil(Math.min(3, (raw.mie || 0) / 3.4));
        mieSachetGroups.forEach((g, idx) => { g.visible = idx < mieStrips; });
    }
    if (typeof sachetBeam !== "undefined") {
        const showSachetBar = (raw.kopi || 0) > 0 || (raw.mie || 0) > 0;
        sachetBeam.visible = showSachetBar;
        sachetRodL.visible = showSachetBar;
        sachetRodR.visible = showSachetBar;
    }
    if (typeof rackUnpackHit !== "undefined") {
        rackUnpackHit.visible = hasBagItems();
    }
    if (typeof rackDecorItems !== "undefined") {
        rackDecorItems.forEach((m, idx) => {
            if (m.userData.rackTier === 0) m.visible = (raw.lauk || 0) > idx * 4;
            else if (m.userData.rackTier === 1) m.visible = (raw.mie || 0) > idx;
            else m.visible = (raw.kopi || 0) + (raw.teh || 0) > 0;
        });
    }

    // Deretan gelas Es Teh & Kopi tampil bersebelahan sesuai jumlah stok
    const estehCount = state.stock.esteh || 0;
    const kopiCount = state.stock.kopi || 0;
    readyEstehGrp.visible = estehCount > 0;
    reHit.visible = estehCount > 0;
    readyEstehSlots.forEach((slot, i) => { slot.visible = i < Math.min(readyEstehSlots.length, estehCount); });

    readyKopiGrp.visible = kopiCount > 0;
    rkHit.visible = kopiCount > 0;
    readyKopiSlots.forEach((slot, i) => { slot.visible = i < Math.min(readyKopiSlots.length, kopiCount); });

    // Tatakan racik tengah menampilkan gelas yang sedang diracik / siap diambil
    const showGlass = runtime.drinkHasGlass;
    pitcherBody.visible = showGlass;
    const brewed = runtime.drinkBrewedType;
    pitcherIceGrp.visible = showGlass && brewed === "esteh";
    drinkSugarMesh.visible = showGlass && runtime.drinkHasSugar && !brewed;
    drinkKopiPowderMesh.visible = showGlass && runtime.drinkHasKopi && !brewed;
    pitcherTeaBag.visible = showGlass && runtime.drinkHasTea && brewed !== "kopi";
    if (showGlass && brewed) {
        pitcherLiquid.visible = true;
        pitcherLiquid.scale.y = 0.84;
        pitcherLiquid.position.y = 0.090;
        pitcherLiquid.material.color.setHex(brewed === "kopi" ? 0x29140a : brewed === "teh_tawar" ? 0x92400e : 0xb45309);
    } else {
        pitcherLiquid.visible = false;
    }
    const nextOpenSignTex = runtime.warungOpen ? signOpenTex : signClosedTex;
    if (openSignMat.map !== nextOpenSignTex) {
        openSignMat.map = nextOpenSignTex;
        openSignMat.needsUpdate = true;
    }

    // Visual 3D Piring yang ditaruh sementara di Meja Saji (tengah meja kasir)
    if (typeof placedPlateMeshGrp !== "undefined") {
        const pp = runtime.placedPlate;
        placedPlateMeshGrp.visible = Boolean(pp);
        if (pp) {
            const its = pp.items || [];
            const hasMie = its.includes("indomie");
            const hasRice = its.includes("nasi_putih");
            const laukId = its.find(x => ITEMS[x] && ITEMS[x].isLauk);
            stMieMesh.visible = hasMie;
            stRiceMesh.visible = !hasMie && hasRice;
            stLaukMesh.visible = !hasMie && Boolean(laukId);
            if (laukId) {
                stLaukMat.color.setHex(
                    laukId === "lauk_ayam" ? 0xb45309
                        : laukId === "lauk_telur" ? 0xdc2626
                            : laukId === "lauk_orek" ? 0x15803d
                                : 0xd97706
                );
                stLaukMesh.position.x = hasRice ? 0.048 : 0.0;
            }
        }
    }

    if (typeof rawLaukCrateVisuals !== "undefined") {
        const hasRawLauk = (state.raw?.lauk || 0) > 0;
        Object.keys(rawLaukCrateVisuals).forEach(k => {
            if (rawLaukCrateVisuals[k]) rawLaukCrateVisuals[k].visible = hasRawLauk;
        });
    }
    if (typeof talenanFoodMesh !== "undefined") {
        talenanFoodMesh.visible = runtime.laukPrepStage === 1;
        if (runtime.laukPrepStage === 1) {
            talenanFoodMat.color.setHex(
                runtime.laukPrepDish === "lauk_ayam" ? 0xfca5a5
                    : runtime.laukPrepDish === "lauk_telur" ? 0x4ade80
                        : runtime.laukPrepDish === "lauk_orek" ? 0x16a34a
                            : 0xfde68a
            );
        }
    }
    if (typeof mangkukFillMesh !== "undefined") {
        mangkukFillMesh.visible = runtime.laukPrepStage === 1 && false;
        mangkukHighlightRing.visible = runtime.laukPrepStage === 1;
    }
    if (typeof takeawayWrapGrp !== "undefined") {
        takeawayWrapGrp.visible = (state.level || 1) >= 10;
    }
    if (typeof twStyroStack !== "undefined") {
        const sSty = state.raw?.styrofoam || 0;
        const sCup = state.raw?.gelas_plastik || 0;
        const sBag = state.raw?.kantong_plastik || 0;
        twStyroStack.visible = sSty > 0;
        if (sSty > 0) twStyroStack.scale.y = Math.max(0.22, Math.min(1.15, sSty / 10));
        twCupStack.visible = sCup > 0;
        if (sCup > 0) twCupStack.scale.y = Math.max(0.25, Math.min(1.15, sCup / 10));
        twPlasticHang.visible = sBag > 0;
        if (sBag > 0) twPlasticHang.scale.z = Math.max(0.35, Math.min(1.4, sBag / 15));
    }
    if (typeof placedDrinkMeshGrp !== "undefined") {
        const pd = runtime.placedDrink;
        const ppd = runtime.placedPrepDrink;
        placedDrinkMeshGrp.visible = Boolean(pd || ppd);
        if (pd) {
            stDrinkLiq.visible = true;
            stDrinkLiqMat.color.setHex(pd === "kopi" ? 0x29140a : pd === "teh_tawar" ? 0x92400e : 0xb45309);
            stDrinkIce.visible = pd === "esteh";
            stDrinkStraw.visible = pd === "esteh";
        } else if (ppd) {
            stDrinkLiq.visible = Boolean(ppd.hasSugar || ppd.hasTea || ppd.hasKopi);
            stDrinkLiqMat.color.setHex(ppd.hasKopi ? 0x3b1f0f : ppd.hasTea ? 0x92400e : 0xf8fafc);
            stDrinkIce.visible = false;
            stDrinkStraw.visible = false;
        }
    }

    // Visual 3D Ceret di Kompor
    const carryingKettle = runtime.prepTool === "hot_water" || runtime.prepTool === "empty_kettle" || runtime.prepTool === "filled_kettle" || runtime.handActionAnim === "pour_hot";
    kettleBody.visible = !carryingKettle;
    kettleLidPivot.visible = !carryingKettle;
    kettleSpout.visible = !carryingKettle;
    kettleHandle.visible = !carryingKettle;
    kettleLidPivot.rotation.z = (!carryingKettle && runtime.kettleQuota <= 0 && !runtime.kettleBoiling && runtime.kettleStage === 0) ? 0.78 : 0;

    // Visual 3D Penanak Nasi / Magic Com (Tutup engsel, panci dalam, beras, air, lampu COOK & WARM & warna Nasi Basi!)
    const hasWarmRice = (state.stock.nasi || 0) >= 1;
    const holdingRicePot = runtime.prepTool === "rice_pot_unwashed" || runtime.prepTool === "rice_pot_washed";
    rcInnerPotGrp.visible = !holdingRicePot;
    rcLidPivot.rotation.x = ((!hasWarmRice && !runtime.riceCooking && runtime.riceStage < 3) || state.riceStale) ? -0.98 : 0;
    rcRawRiceMesh.visible = !hasWarmRice && !runtime.riceCooking && (runtime.riceStage === 1 || runtime.riceStage === 2);
    rcWaterMesh.visible = !hasWarmRice && !runtime.riceCooking && runtime.riceStage === 2;
    rcCookedRiceMesh.visible = hasWarmRice;
    rcCookedRiceMesh.material.color.setHex(state.riceStale ? 0xd6b87c : 0xffffff);
    rcCookLampMat.color.setHex(runtime.riceCooking ? 0xff2e2e : 0x450a0a);
    rcWarmLampMat.color.setHex((hasWarmRice && !runtime.riceCooking && !state.riceStale) ? 0x22c55e : 0x14532d);
    rcCookLever.position.y = runtime.riceCooking ? 0.082 : 0.100;

    // Visual 3D Piring Mie & Wajan Mie
    mpCeramic.visible = runtime.miePlateHasPlate || (state.stock.indomie || 0) > 0;
    mpBumbu.visible = runtime.miePlateHasBumbu && (state.stock.indomie || 0) <= 0;
    mpSambal.visible = runtime.miePlateHasBumbu && (state.stock.indomie || 0) <= 0;
    mpRawMieBlock.visible = Boolean(runtime.miePlateHasRawMie);
    mpCookedMieGrp.visible = (state.stock.indomie || 0) > 0;

    const potAway = runtime.prepTool === "dirty_mie_pot" || runtime.miePotInSink;
    miePotBody.visible = !potAway;
    miePotWater.visible = !potAway;
    miePotWater.material.color.setHex(runtime.miePotDirty ? 0x92400e : 0x38bdf8);
    sinkDirtyPotGrp.visible = runtime.miePotInSink;

    // Visual 3D Semua Upgrade Peralatan, Staf NPC, & Pinjaman Koperasi yang Sudah Dibeli (Persisten via Save Data!)
    const up = state.upgrades || {};
    ceilingFanGrp.visible = Boolean(up.kipas);
    wastafelProGrp.visible = Boolean(up.wastafel_pro);
    rcDigitalGrp.visible = Boolean(up.magic_com_pro);
    riceCookerGrp.scale.setScalar(up.magic_com_pro ? 1.20 : 1.0);
    rcBody.material.color.setHex(up.magic_com_pro ? 0x1e293b : 0xf8fafc);
    rcStripe.material.color.setHex(up.magic_com_pro ? 0x0284c7 : 0xdc2626);
    const wScale = up.wajan_pro ? 1.25 : 1.0;
    wokMesh.scale.set(wScale, wScale, wScale);
    oilMesh.scale.set(wScale, 1, wScale);
    wokMesh.material.color.setHex(up.wajan_pro ? 0x111827 : 0xd4d8de);
    if (wokMesh.material.shininess !== undefined) wokMesh.material.shininess = up.wajan_pro ? 120 : 30;
    earL.position.x = up.wajan_pro ? -0.68 : -0.60;
    earR.position.x = up.wajan_pro ? 0.16 : 0.08;
    kBurner.material.color.setHex(up.kompor_turbo ? 0x0284c7 : 0x1e293b);
    mpBurner.material.color.setHex(up.kompor_turbo ? 0x0284c7 : 0x1e293b);
    kettleFlame.material.color.setHex(up.kompor_turbo ? 0x00e5ff : 0x38bdf8);
    miePotFlame.material.color.setHex(up.kompor_turbo ? 0x00e5ff : 0x38bdf8);
    if (typeof displayWarmerGrp !== "undefined") {
        displayWarmerGrp.visible = Boolean(up.display_warmer);
        if (typeof dwWarmLight !== "undefined") dwWarmLight.intensity = up.display_warmer ? 0.95 : 0;
    }
    if (typeof komporTurboGrp !== "undefined") komporTurboGrp.visible = Boolean(up.kompor_turbo);
    if (typeof tvTabungGrp !== "undefined") tvTabungGrp.visible = Boolean(up.tv_tabung);
    if (typeof cctvGuardGrp !== "undefined") cctvGuardGrp.visible = Boolean(up.cctv_guard);
    if (typeof motorBebekGrp !== "undefined") motorBebekGrp.visible = Boolean(up.motor_bebek);
    if (typeof coopLoanVisualGrp !== "undefined") {
        coopLoanVisualGrp.visible = Boolean(state.loan && state.loan.active && state.loan.daysLeft > 0);
    }
    if (typeof onlineTabletGrp !== "undefined") {
        const hasTab = Boolean(up.tablet_online);
        onlineTabletGrp.visible = hasTab;
        if (typeof onlineBannerGrp !== "undefined") onlineBannerGrp.visible = hasTab;
        if (typeof onlinePackStationGrp !== "undefined") onlinePackStationGrp.visible = hasTab;
        if (hasTab && typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
    }
    if (typeof cookAssistantNpc !== "undefined") cookAssistantNpc.visible = Boolean(up.cook_assistant);
    if (typeof autoCashierNpc !== "undefined") autoCashierNpc.visible = Boolean(up.auto_cashier);
    if (typeof cleanerNpc !== "undefined") {
        cleanerNpc.visible = Boolean(up.cleaner);
        cleanerHeldDirtyGrp.visible = runtime.cleaner.carrying === "dirty";
        cleanerHeldCleanGrp.visible = runtime.cleaner.carrying === "clean";
    }
}

// Kaleng kerupuk interaktif menempel rapi di permukaan meja counter (y = 1.23) — bisa dibeli & dijual!
function makeKerupukTin(x, z) {
    const tin = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.40, 0.30), new THREE.MeshLambertMaterial({ map: kerupukTinTex }));
    tin.position.set(x, 1.23, z);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 14), new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
    lid.position.set(x, 1.455, z);
    scene.add(tin, lid);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.42), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, 1.28, z);
    hit.userData.highlightMesh = tin;
    registerInteractable(hit, {
        type: "kerupuk_tin", keyCap: "[E]",
        worldLabel: () => `Kaleng Kerupuk (${(state.raw && state.raw.kerupuk_kaleng) || 0} pcs)`,
        title: "Kaleng Kerupuk Putih",
        sub: () => {
            const stok = (state.raw && state.raw.kerupuk_kaleng) || 0;
            if (stok <= 0) return "🍥 Kosong (0 pcs)! Beli Kerupuk Putih di Toko Sembako lalu tata di Rak Bahan [E]";
            return `🍥 Stok: ${stok} pcs (Rp 2.000/pcs) • Tekan [E] Ambil Kerupuk ke Piring / Styrofoam`;
        }
    });
    scene.add(hit);
}
makeKerupukTin(0.82, -0.04);

// 3D BUKU KAS & TUNGGAKAN (KOTAK-KOTAK HITAM PUTIH PERSIS GAMBAR — KALKULATOR DIHAPUS!)
const bukuKasTex = makeTex(256, 320, (c, w, h) => {
    c.fillStyle = "#18181b"; c.fillRect(0, 0, w, h);
    // Garis grid kotak-kotak putih tipis khas Buku Kas Folio Indonesia
    c.strokeStyle = "rgba(241, 245, 249, 0.42)"; c.lineWidth = 2;
    for (let x = 0; x <= w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    // Label kotak putih atas: BUKU KAS / TUNGGAKAN
    c.fillStyle = "#f8fafc"; c.strokeStyle = "#334155"; c.lineWidth = 3;
    c.beginPath(); c.roundRect(30, 34, w - 60, 56, 12); c.fill(); c.stroke();
    c.fillStyle = "#0f172a"; c.font = "900 22px Georgia, serif"; c.textAlign = "center";
    c.fillText("BUKU KAS", w / 2, 62);
    c.font = "700 10px Segoe UI, sans-serif";
    c.fillText("TUNGGAKAN & KASBON", w / 2, 79);
    // Kotak label nama bergaris di kanan bawah
    c.fillStyle = "#f8fafc"; c.strokeStyle = "#334155"; c.lineWidth = 2.5;
    c.beginPath(); c.roundRect(88, h - 102, w - 108, 66, 10); c.fill(); c.stroke();
    c.strokeStyle = "#94a3b8"; c.lineWidth = 1.5;
    for (let ly = h - 82; ly <= h - 48; ly += 14) {
        c.beginPath(); c.moveTo(100, ly); c.lineTo(w - 32, ly); c.stroke();
    }
});
const bukuTunggakanGrp = new THREE.Group();
bukuTunggakanGrp.position.set(0.82, 1.03, 0.48);
scene.add(bukuTunggakanGrp);
const pageMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
const coverMat = new THREE.MeshLambertMaterial({ map: bukuKasTex });
const spineMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
const bookMats = [pageMat, spineMat, coverMat, spineMat, pageMat, pageMat];
const bookBottom = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.022, 0.27), bookMats);
bookBottom.position.set(0.008, 0.011, 0.006); bookBottom.rotation.y = 0.06;
const bookTop = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.022, 0.27), bookMats);
bookTop.position.set(0, 0.034, 0); bookTop.rotation.y = -0.04;
// Pulpen biru di atas buku kas
const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), new THREE.MeshLambertMaterial({ color: 0x2563eb }));
penBody.rotation.z = Math.PI / 2; penBody.rotation.y = 0.35;
penBody.position.set(0.02, 0.052, 0.05);
bukuTunggakanGrp.add(bookBottom, bookTop, penBody);
const bukuHit = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.32), new THREE.MeshBasicMaterial({ visible: false }));
bukuHit.position.y = 0.07; bukuHit.userData.highlightMesh = bookTop;
registerInteractable(bukuHit, {
    type: "modal", mode: "tagihan", keyCap: "[E]",
    title: "Buku Tunggakan Bulanan",
    sub: () => `🧾 Lihat Tunggakan Bulanan (Jatuh Tempo Hari ke-${state.bills?.dueDay || 31})`
});
bukuTunggakanGrp.add(bukuHit);

// 3D MESIN KASIR MODERN "CASHBOX" (LACI TERBUKA + UANG HIJAU + KOIN + KEYPAD WARNA + STRUK + DISPLAY!)
const keypadTex = makeTex(256, 160, (c, w, h) => {
    c.fillStyle = "#cbd5e1"; c.fillRect(0, 0, w, h);
    const cols = [
        ["#f8fafc", "#f8fafc", "#f8fafc", "#f8fafc", "#3b82f6"],
        ["#f8fafc", "#f8fafc", "#f8fafc", "#f8fafc", "#3b82f6"],
        ["#f8fafc", "#f8fafc", "#f8fafc", "#ef4444", "#f8fafc"],
        ["#f8fafc", "#facc15", "#facc15", "#facc15", "#facc15"],
        ["#4ade80", "#4ade80", "#4ade80", "#4ade80", "#4ade80"],
        ["#f8fafc", "#f8fafc", "#f87171", "#f87171", "#f87171"]
    ];
    for (let col = 0; col < 6; col++) {
        for (let row = 0; row < 5; row++) {
            c.fillStyle = cols[col][row];
            c.beginPath();
            c.roundRect(14 + col * 38, 12 + row * 27, 28, 20, 5);
            c.fill();
        }
    }
});
const cashScreenTex = makeTex(192, 128, (c, w, h) => {
    c.fillStyle = "#1e293b"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#475569"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#38bdf8";
    [[22, 26, 95], [22, 46, 130], [22, 66, 80], [22, 86, 118], [22, 104, 64]].forEach(([x, y, lw]) => {
        c.beginPath(); c.roundRect(x, y, lw, 9, 4); c.fill();
    });
});
const cashboxSignTex = makeTex(256, 80, (c, w, h) => {
    c.fillStyle = "#1e293b"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#cbd5e1"; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#67e8f9"; c.font = "900 40px Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("CASHBOX", w / 2, h / 2 + 2);
});
const receiptTex = makeTex(96, 128, (c, w, h) => {
    c.fillStyle = "#f8fafc"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#94a3b8";
    for (let y = 18; y < h - 14; y += 18) c.fillRect(14, y, w - 28 - (y % 24), 6);
});

const cashboxGrp = new THREE.Group();
cashboxGrp.position.set(1.48, 1.03, 0.46);
scene.add(cashboxGrp);
const cbDarkMat = new THREE.MeshLambertMaterial({ color: 0x262930 });
const cbGrayMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
const cbMidMat = new THREE.MeshLambertMaterial({ color: 0x475569 });

// Base laci hitam + laci depan sedikit terbuka berisi uang kertas hijau & koin emas
const cbBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.085, 0.28), cbDarkMat);
cbBase.position.set(0, 0.043, -0.02);
const cbDrawerOpen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.068, 0.14), new THREE.MeshLambertMaterial({ color: 0x1e2026 }));
cbDrawerOpen.position.set(0, 0.036, 0.14);
const cbDrawerFront = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.078, 0.022), cbDarkMat);
cbDrawerFront.position.set(0, 0.041, 0.21);
cashboxGrp.add(cbBase, cbDrawerOpen, cbDrawerFront);

// 3 Tumpuk Uang Kertas Hijau & Koin Emas di dalam laci terbuka
const cashGreenMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 });
const coinGoldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
[-0.095, 0, 0.095].forEach(bx => {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.016, 0.095), cashGreenMat);
    bill.position.set(bx, 0.072, 0.145);
    cashboxGrp.add(bill);
});
[[-0.06, 0.09, 0.09], [-0.03, 0.09, 0.09], [0.08, 0.09, 0.095], [0.05, 0.082, 0.16], [-0.09, 0.082, 0.17]].forEach(([cx, cy, cz]) => {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.008, 10), coinGoldMat);
    coin.position.set(cx, cy, cz);
    cashboxGrp.add(coin);
});

// Badan keypad miring abu-abu terang
const cbSlope = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.17), cbGrayMat);
cbSlope.position.set(0, 0.115, 0.02); cbSlope.rotation.x = 0.22;
const cbKeypad = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshLambertMaterial({ map: keypadTex }));
cbKeypad.position.set(0, 0.150, 0.028); cbKeypad.rotation.x = -Math.PI / 2 + 0.22;
// Blok layar monitor kecil + printer struk di belakang
const cbTopBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.13), cbMidMat);
cbTopBlock.position.set(0, 0.145, -0.09);
const cbScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.095), new THREE.MeshLambertMaterial({ map: cashScreenTex }));
cbScreen.position.set(-0.07, 0.175, -0.022); cbScreen.rotation.x = -0.35;
// Kertas struk putih keluar dari printer atas
const cbReceipt = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.095, 0.008), new THREE.MeshLambertMaterial({ map: receiptTex }));
cbReceipt.position.set(0.075, 0.235, -0.085); cbReceipt.rotation.x = 0.28;
// Tiang & papan display CASHBOX di belakang kiri
const cbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 10), cbGrayMat);
cbPole.position.set(-0.13, 0.22, -0.12);
const cbSignBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.062, 0.024), cbGrayMat);
cbSignBox.position.set(-0.13, 0.305, -0.12);
const cbSignFace = new THREE.Mesh(new THREE.PlaneGeometry(0.168, 0.052), new THREE.MeshBasicMaterial({ map: cashboxSignTex }));
cbSignFace.position.set(-0.13, 0.305, -0.107);
cashboxGrp.add(cbSlope, cbKeypad, cbTopBlock, cbScreen, cbReceipt, cbPole, cbSignBox, cbSignFace);

const cashboxHit = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.38), new THREE.MeshBasicMaterial({ visible: false }));
cashboxHit.position.set(0, 0.16, 0.03); cashboxHit.userData.highlightMesh = cbBase;
registerInteractable(cashboxHit, {
    type: "modal", mode: "kasir", keyCap: "[E]",
    title: "Mesin Kasir (CASHBOX)",
    sub: () => `💵 Harian: ${rp(runtime.revenueToday || 0)} • Bulanan: ${rp(state.monthlyRevenue || 0)}`
});
cashboxGrp.add(cashboxHit);

// Helper 3D Renteng Sachet Menggembung (4 Bungkus 3D Nyata per Renteng + Segel Atas/Bawah!)
function build3DSachetStrip(frontTex, sideColor, sw, sh, sd, count = 4) {
    const grp = new THREE.Group();
    const sideMat = new THREE.MeshLambertMaterial({ color: sideColor });
    const faceMat = new THREE.MeshLambertMaterial({ map: frontTex });
    const mats = [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat];
    const crimpMat = new THREE.MeshLambertMaterial({ color: sideColor });
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, sh * count + 0.14, 6), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    wire.position.set(0, 0.04, 0);
    grp.add(wire);
    let firstPack = null;
    for (let k = 0; k < count; k++) {
        const py = ((count - 1) / 2 - k) * (sh + 0.022);
        const pack = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), mats);
        pack.position.set(0, py, 0);
        pack.castShadow = true;
        // Lipatan segel tipis atas & bawah sachet 3D
        const crimpTop = new THREE.Mesh(new THREE.BoxGeometry(sw * 1.03, 0.014, sd * 0.28), crimpMat);
        crimpTop.position.set(0, py + sh / 2 + 0.005, 0);
        const crimpBot = new THREE.Mesh(new THREE.BoxGeometry(sw * 1.03, 0.014, sd * 0.28), crimpMat);
        crimpBot.position.set(0, py - sh / 2 - 0.005, 0);
        grp.add(pack, crimpTop, crimpBot);
        if (!firstPack) firstPack = pack;
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.04, (sh + 0.022) * count + 0.04, sd + 0.06), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData.highlightMesh = firstPack;
    grp.add(hit);
    return { grp, hit };
}

// Batang Kayu Gantungan Sachet di Atas Meja Kasir (Menempel Rapat ke Plafon!)
const sachetBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 0.07), counterMat);
sachetBeam.position.set(-0.28, 2.83, -0.32);
const sachetRodL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), aluMat);
sachetRodL.position.set(-1.75, 3.14, -0.32);
const sachetRodR = sachetRodL.clone();
sachetRodR.position.x = 1.18;
scene.add(sachetBeam, sachetRodL, sachetRodR);

const kopiSachetGroups = [];
const kopiTex = makeKopiRentengTex();
for (let i = 0; i < 3; i++) {
    const { grp, hit } = build3DSachetStrip(kopiTex, 0x3b1808, 0.21, 0.165, 0.042, 4);
    grp.position.set(-1.68 + i * 0.26, 2.38, -0.32);
    scene.add(grp);
    kopiSachetGroups.push(grp);
    registerInteractable(hit, {
        type: "take_kopi_sachet", keyCap: "[E]",
        worldLabel: () => `Sachet Kopi (${state.raw?.kopi || 0} sachet)`,
        title: "Sachet Kopi",
        sub: () => (state.raw?.kopi || 0) > 0
            ? `☕ Stok: ${state.raw.kopi} sachet • Tekan [E] Ambil 1 Sachet Kopi (masukkan ke Gelas → Tuang Air Panas)`
            : "⚪ Sachet Kopi Habis (0)! Beli Kopi Sachet (Rp 15.000) di Toko Sembako Terdekat."
    });
}
const mieSachetGroups = [];
const mieRedTex = makeMieKuahRentengTex("kari");
const mieGreenTex = makeMieKuahRentengTex("soto");
for (let i = 0; i < 3; i++) {
    const isSoto = i % 2 !== 0;
    const { grp, hit } = build3DSachetStrip(isSoto ? mieGreenTex : mieRedTex, isSoto ? 0x65a30d : 0xeab308, 0.23, 0.175, 0.056, 4);
    grp.position.set(0.45 + i * 0.28, 2.40, -0.32);
    scene.add(grp);
    mieSachetGroups.push(grp);
    registerInteractable(hit, {
        type: "take_mie_raw", keyCap: "[E]",
        worldLabel: () => `Mie Instan Mentah (${state.raw?.mie || 0} bks)`,
        title: "Mie Instan Mentah",
        sub: () => (state.raw?.mie || 0) > 0
            ? `🍜 Stok: ${state.raw.mie} bungkus • Tekan [E] Ambil 1 Bungkus Mie Mentah (masak 5 detik di Wajan Mie)`
            : "⚪ Mie Instan Habis (0)! Beli Mie Instan 1 Dus (Rp 30.000) di Toko Sembako Terdekat."
    });
}

// 3D RAK SUSUN 4 TINGKAT MERAH-PUTIH BERODA (PERSIS GAMBAR 2 — TEMPAT GULA, TEH & BAHAN WARUNG!)
const rackGroup = new THREE.Group();
rackGroup.position.set(-3.45, 0, 1.48);
scene.add(rackGroup);
const rackRedMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
const rackBasketMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
const rackWheelMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
const wireBasketTex = makeTex(128, 64, (ctx, w, h) => {
    ctx.fillStyle = "rgba(248, 250, 252, 0.15)"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#f1f5f9"; ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.lineWidth = 6; ctx.strokeRect(0, 0, w, h);
});
const wireBasketMat = new THREE.MeshLambertMaterial({ map: wireBasketTex, transparent: true, side: THREE.DoubleSide });

// 4 Tiang Pipa Merah + 4 Roda Hitam di Bawah + 2 Lengkungan Pegangan Atas Merah
[[-0.22, -0.54], [0.22, -0.54], [-0.22, 0.54], [0.22, 0.54]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.66, 10), rackRedMat);
    post.position.set(px, 0.90, pz); post.castShadow = true;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 10), rackWheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(px, 0.04, pz);
    rackGroup.add(post, wheel);
});
[-0.54, 0.54].forEach(pz => {
    const topArc = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 8, 14, Math.PI), rackRedMat);
    topArc.position.set(0, 1.72, pz);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.022, 0.022), rackRedMat);
    botBar.position.set(0, 0.14, pz);
    rackGroup.add(topArc, botBar);
});

// 4 Keranjang Kawat Putih Bertingkat (Tingkat 3 = Gula & Teh interaktif; Tingkat 1, 2, 4 = Bahan Warung!)
const rackDecorItems = [];
const shelfHeights = [0.24, 0.64, 1.04, 1.44];
const packColors = [0xfacc15, 0x16a34a, 0x38bdf8, 0xf97316, 0xef4444, 0xa855f7];
shelfHeights.forEach((sy, idx) => {
    const bBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 1.06), rackBasketMat);
    bBase.position.set(0, sy, 0);
    // Pagar keranjang kawat putih depan, belakang, kiri, kanan
    const wallFront = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.13), wireBasketMat);
    wallFront.rotation.y = Math.PI / 2; wallFront.position.set(0.22, sy + 0.065, 0);
    const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.13), wireBasketMat);
    wallBack.rotation.y = Math.PI / 2; wallBack.position.set(-0.22, sy + 0.065, 0);
    const wallL = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.13), wireBasketMat);
    wallL.position.set(0, sy + 0.065, -0.53);
    const wallR = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.13), wireBasketMat);
    wallR.position.set(0, sy + 0.065, 0.53);
    rackGroup.add(bBase, wallFront, wallBack, wallL, wallR);

    // Isi bahan-bahan di tingkat 1, 2, dan 4 (hanya muncul setelah pemain belanja & menata bahan — Hari 1 stok awal 0!)
    if (idx !== 2) {
        for (let p = 0; p < 4; p++) {
            const col = packColors[(idx * 3 + p) % packColors.length];
            const itemPkg = new THREE.Mesh(
                new THREE.BoxGeometry(0.24, 0.16, 0.20),
                new THREE.MeshLambertMaterial({ color: col })
            );
            itemPkg.position.set(0.02, sy + 0.10, -0.36 + p * 0.24);
            itemPkg.rotation.z = -0.18;
            itemPkg.userData.rackTier = idx;
            rackGroup.add(itemPkg);
            rackDecorItems.push(itemPkg);
        }
    }
});
const rackUnpackHit = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 1.18), new THREE.MeshBasicMaterial({ visible: false }));
rackUnpackHit.position.set(0.04, 0.78, 0);
rackGroup.add(rackUnpackHit);
registerInteractable(rackUnpackHit, {
    type: "rack_unpack", keyCap: "[E]",
    worldLabel: () => hasBagItems() ? "Rak Bahan (📦 Tekan [E] Tata Belanjaan!)" : "Rak Penyimpanan Bahan",
    title: "Rak Penyimpanan Bahan Warung",
    sub: () => hasBagItems()
        ? "📦 Membawa Kantong Belanjaan! Tekan [E] untuk Menata Bahan ke Rak, Galon, Karung & Kulkas Es"
        : `📦 Lauk Mentah: ${state.raw?.lauk || 0} porsi • Mie: ${state.raw?.mie || 0} bks • Gula: ${state.raw?.gula || 0} • Teh: ${state.raw?.teh || 0}`
});
addCollider(-3.78, -3.12, 0.90, 2.06);

// =========================================================
// 4. KARAKTER STYLIZED PELANGGAN (6 ROSTER KHAS WARUNG) & LINGKUNGAN LUAR
// =========================================================
const CHAR_TEX_CACHE = {};
function getCharTex(key, w, h, drawFn) {
    if (!CHAR_TEX_CACHE[key]) {
        CHAR_TEX_CACHE[key] = makeTex(w, h, drawFn);
    }
    return CHAR_TEX_CACHE[key];
}

function makeFaceTexture(key, opts) {
    return getCharTex("face_" + key, 128, 128, (ctx, w, h) => {
        ctx.fillStyle = opts.skin || "#d59b74";
        ctx.fillRect(0, 0, w, h);

        // Pipi hangat / blush halus
        if (opts.blush) {
            ctx.fillStyle = "rgba(239, 115, 115, 0.28)";
            ctx.beginPath(); ctx.ellipse(28, 76, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(100, 76, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Stubble / jenggot tipis (Mas Joko)
        if (opts.stubble) {
            ctx.fillStyle = "rgba(65, 52, 42, 0.25)";
            ctx.fillRect(24, 82, 80, 38);
        }

        // Alis
        ctx.fillStyle = opts.browColor || "#241914";
        ctx.fillRect(24, 38, 28, 7);
        ctx.fillRect(76, 38, 28, 7);

        // Mata ekspresif
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(28, 50, 22, 16);
        ctx.fillRect(78, 50, 22, 16);
        ctx.fillStyle = "#1c1410";
        ctx.fillRect(34, 52, 12, 13);
        ctx.fillRect(82, 52, 12, 13);
        // Kilau mata
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(36, 54, 4, 4);
        ctx.fillRect(84, 54, 4, 4);

        // Kerutan ramah untuk lansia (Ibu Ratna / Pak Supri)
        if (opts.elder) {
            ctx.strokeStyle = "rgba(110, 68, 42, 0.42)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(22, 70); ctx.lineTo(32, 74); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(106, 70); ctx.lineTo(96, 74); ctx.stroke();
        }

        // Kacamata kotak (Pak Supri)
        if (opts.glasses) {
            ctx.strokeStyle = "#1e1b18";
            ctx.lineWidth = 5;
            ctx.strokeRect(22, 46, 34, 24);
            ctx.strokeRect(72, 46, 34, 24);
            ctx.beginPath(); ctx.moveTo(56, 57); ctx.lineTo(72, 57); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(6, 54); ctx.lineTo(22, 54); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(106, 54); ctx.lineTo(122, 54); ctx.stroke();
        }

        // Hidung
        ctx.fillStyle = "rgba(120, 68, 38, 0.35)";
        ctx.fillRect(59, 64, 10, 12);

        // Kumis tebal (Pak Hendra)
        if (opts.mustache) {
            ctx.fillStyle = opts.browColor || "#241914";
            ctx.beginPath();
            ctx.ellipse(64, 83, 24, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Mulut
        ctx.strokeStyle = "#5c2e22";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (opts.smile === "big") {
            ctx.fillStyle = "#ffffff";
            ctx.arc(64, 88, 16, 0.1 * Math.PI, 0.9 * Math.PI);
            ctx.fill();
            ctx.stroke();
        } else if (opts.smile === "flat") {
            ctx.moveTo(49, 96); ctx.lineTo(79, 95); ctx.stroke();
        } else {
            ctx.arc(64, 86, 14, 0.18 * Math.PI, 0.82 * Math.PI);
            ctx.stroke();
        }
    });
}

function getOutfitTextures() {
    const sarungTex = getCharTex("sarung_plaid", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#6c3923"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#a3613c";
        for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 12, h);
        for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 12);
        ctx.fillStyle = "rgba(238, 216, 184, 0.55)";
        for (let x = 14; x < w; x += 32) ctx.fillRect(x, 0, 4, h);
        for (let y = 14; y < h; y += 32) ctx.fillRect(0, y, w, 4);
        ctx.fillStyle = "rgba(56, 24, 12, 0.55)";
        for (let x = 24; x < w; x += 32) ctx.fillRect(x, 0, 5, h);
        for (let y = 24; y < h; y += 32) ctx.fillRect(0, y, w, 5);
    });

    const ojolTex = getCharTex("ojol_jacket", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#22c55e"; ctx.fillRect(0, 0, w, h);
        // Bahu hitam jaket ojol
        ctx.fillStyle = "#1f2937";
        ctx.fillRect(0, 0, w, 28);
        ctx.fillRect(0, h - 18, w, 18);
        // Resleting tengah
        ctx.fillStyle = "#111827";
        ctx.fillRect(w / 2 - 4, 0, 8, h);
        // Garis reflektif putih
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(0, 28, w, 4);
        // Bendera Merah Putih di dada kanan
        ctx.fillStyle = "#ef4444"; ctx.fillRect(18, 42, 24, 8);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(18, 50, 24, 8);
        ctx.strokeStyle = "#111827"; ctx.lineWidth = 1.5; ctx.strokeRect(18, 42, 24, 16);
        // Logo bulat ojol di dada kiri
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(94, 50, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#16a34a";
        ctx.beginPath(); ctx.arc(94, 50, 6, 0, Math.PI * 2); ctx.fill();
    });

    const dasterTex = getCharTex("daster_floral", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#d9755d"; ctx.fillRect(0, 0, w, h);
        const flowers = [
            [20, 24, "#fde047"], [62, 18, "#fef3c7"], [104, 30, "#fb923c"],
            [36, 62, "#fef3c7"], [86, 58, "#fde047"], [18, 98, "#fb923c"],
            [66, 94, "#fde047"], [108, 102, "#fef3c7"]
        ];
        flowers.forEach(([fx, fy, col]) => {
            // Daun hijau
            ctx.fillStyle = "#65a30d";
            ctx.beginPath(); ctx.ellipse(fx + 10, fy + 6, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(fx - 9, fy + 5, 6, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
            // Kelopak bunga
            ctx.fillStyle = col;
            for (let a = 0; a < 5; a++) {
                const ang = (a / 5) * Math.PI * 2;
                ctx.beginPath();
                ctx.arc(fx + Math.cos(ang) * 6, fy + Math.sin(ang) * 6, 5, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = "#b45309";
            ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
        });
    });

    const smaTex = getCharTex("sma_shirt", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
        // Garis kancing tengah
        ctx.fillStyle = "#cbd5e1"; ctx.fillRect(w / 2 - 2, 0, 4, h);
        for (let y = 26; y < h; y += 22) {
            ctx.fillStyle = "#94a3b8";
            ctx.beginPath(); ctx.arc(w / 2, y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        // Kerah
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(64, 18); ctx.lineTo(88, 0); ctx.fill();
        // Saku kiri & lambang OSIS SMA
        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2;
        ctx.strokeRect(80, 36, 26, 28);
        ctx.fillStyle = "#d97706"; ctx.fillRect(86, 42, 14, 15);
        ctx.fillStyle = "#fef08a"; ctx.fillRect(89, 45, 8, 8);
    });

    const batikTex = getCharTex("batik_brown", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#966638"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#d6a55c"; ctx.lineWidth = 2.5;
        for (let y = 0; y < h; y += 24) {
            for (let x = 0; x < w; x += 24) {
                ctx.beginPath();
                ctx.moveTo(x + 12, y + 2); ctx.lineTo(x + 22, y + 12);
                ctx.lineTo(x + 12, y + 22); ctx.lineTo(x + 2, y + 12);
                ctx.closePath(); ctx.stroke();
                ctx.fillStyle = "#5c3415";
                ctx.beginPath(); ctx.arc(x + 12, y + 12, 3.2, 0, Math.PI * 2); ctx.fill();
            }
        }
        // Kancing tengah
        ctx.fillStyle = "#4a2c12"; ctx.fillRect(w / 2 - 2, 0, 4, h);
    });

    const proyekTex = getCharTex("proyek_shirt", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#b8b0a0"; ctx.fillRect(0, 0, w, h);
        // Noda debu proyek natural
        ctx.fillStyle = "rgba(110, 95, 75, 0.25)";
        ctx.fillRect(14, 88, 42, 26);
        ctx.fillRect(76, 68, 34, 22);
        ctx.fillStyle = "rgba(90, 78, 62, 0.22)";
        ctx.fillRect(0, h - 14, w, 14);
        // Kerah kaos
        ctx.strokeStyle = "#8c8372"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(w / 2, 4, 20, 0, Math.PI); ctx.stroke();
    });

    const koranTex = getCharTex("koran_news", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#e5e7eb"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#374151"; ctx.fillRect(10, 10, w - 20, 14);
        ctx.fillStyle = "#6b7280";
        for (let y = 32; y < h - 10; y += 10) {
            ctx.fillRect(10, y, 48, 5);
            ctx.fillRect(68, y, 48, 5);
        }
    });

    return { sarungTex, ojolTex, dasterTex, smaTex, batikTex, proyekTex, koranTex };
}

const CHARACTER_PRESETS = {
    pak_hendra: {
        id: "pak_hendra",
        name: "Pak Hendra",
        role: "Bapak-Bapak Santai",
        sabarStars: 3,
        maxPatience: 42,
        skin: "#d2966d",
        faceOpts: { skin: "#d2966d", mustache: true, smile: "gentle", browColor: "#261b16" },
        hairStyle: "short_receding",
        hairColor: 0x261b16,
        torsoStyle: "tshirt_cream",
        sleeveColor: 0xe6d7be,
        shortSleeve: true,
        bottomStyle: "sarung",
        shoeStyle: "flipflop_blue",
        prop: "money_pink",
        heightScale: 1.0
    },
    mas_aris: {
        id: "mas_aris",
        name: "Mas Aris",
        role: "Driver Ojek Online",
        sabarStars: 4,
        maxPatience: 50,
        skin: "#d1956c",
        faceOpts: { skin: "#d1956c", smile: "big", browColor: "#241914" },
        hairStyle: "ojol_helmet",
        hairColor: 0x22c55e,
        torsoStyle: "ojol",
        sleeveColor: 0x22c55e,
        shortSleeve: false,
        gloves: true,
        bottomStyle: "jeans",
        pantsColor: 0x2b4c7e,
        shoeStyle: "sneakers",
        accessory: "waist_pouch",
        prop: "phone",
        heightScale: 1.01
    },
    ibu_ratna: {
        id: "ibu_ratna",
        name: "Ibu Ratna",
        role: "Ibu Rumah Tangga",
        sabarStars: 3,
        maxPatience: 42,
        skin: "#d9a078",
        faceOpts: { skin: "#d9a078", smile: "gentle", elder: true, blush: true, browColor: "#3f3b3c" },
        hairStyle: "sanggul",
        hairColor: 0x3b383b,
        torsoStyle: "daster",
        sleeveColor: 0xd9755d,
        shortSleeve: true,
        bottomStyle: "daster_skirt",
        shoeStyle: "sandal_brown",
        prop: "basket",
        heightScale: 0.94
    },
    rian: {
        id: "rian",
        name: "Rian",
        role: "Pelajar SMA",
        sabarStars: 4,
        maxPatience: 48,
        skin: "#e3b18a",
        faceOpts: { skin: "#e3b18a", smile: "big", blush: true, browColor: "#2d1f18" },
        hairStyle: "spiky_teen",
        hairColor: 0x2d1f18,
        torsoStyle: "sma",
        sleeveColor: 0xf8fafc,
        shortSleeve: true,
        bottomStyle: "pants",
        pantsColor: 0x64748b,
        beltColor: 0x1e293b,
        shoeStyle: "sneakers",
        accessory: "backpack_blue",
        prop: "esteh_cup",
        heightScale: 0.97
    },
    pak_supri: {
        id: "pak_supri",
        name: "Pak Supri",
        role: "Pensiunan / Pak RT",
        sabarStars: 5,
        maxPatience: 58,
        skin: "#d6a07a",
        faceOpts: { skin: "#d6a07a", smile: "gentle", elder: true, glasses: true, browColor: "#9ca3af" },
        hairStyle: "peci_black",
        hairColor: 0xd1d5db,
        torsoStyle: "batik",
        sleeveColor: 0x966638,
        shortSleeve: false,
        bottomStyle: "pants",
        pantsColor: 0x4a3b32,
        shoeStyle: "sandal_brown",
        accessory: "sling_bag",
        prop: "newspaper",
        heightScale: 0.98
    },
    mas_joko: {
        id: "mas_joko",
        name: "Mas Joko",
        role: "Pekerja Proyek",
        sabarStars: 2,
        maxPatience: 34,
        skin: "#bc7e54",
        faceOpts: { skin: "#bc7e54", smile: "flat", stubble: true, browColor: "#241914" },
        hairStyle: "cap_khaki",
        hairColor: 0x241914,
        torsoStyle: "proyek",
        sleeveColor: 0xb8b0a0,
        shortSleeve: true,
        bottomStyle: "cargo",
        pantsColor: 0x525852,
        shoeStyle: "boots",
        accessory: "neck_towel",
        prop: "money_green",
        heightScale: 1.02
    },
    pak_haji: {
        id: "pak_haji",
        name: "Pak Haji",
        role: "Agen Grosir",
        sabarStars: 5,
        maxPatience: 60,
        skin: "#cf936b",
        faceOpts: { skin: "#cf936b", smile: "gentle", elder: true, browColor: "#d1d5db" },
        hairStyle: "peci_white",
        hairColor: 0xd1d5db,
        torsoStyle: "koko_white",
        sleeveColor: 0xf8fafc,
        shortSleeve: false,
        bottomStyle: "pants",
        pantsColor: 0x334155,
        shoeStyle: "sandal_brown",
        heightScale: 1.0
    },
    mas_udin: {
        id: "mas_udin",
        name: "Mas Udin",
        role: "Karyawan Kebersihan",
        sabarStars: 5,
        maxPatience: 60,
        skin: "#d89f76",
        faceOpts: { skin: "#d89f76", smile: "big", browColor: "#241914" },
        hairStyle: "cap_khaki",
        hairColor: 0x241914,
        torsoStyle: "tshirt_cream",
        sleeveColor: 0xf8fafc,
        shortSleeve: true,
        bottomStyle: "pants",
        pantsColor: 0x1e293b,
        shoeStyle: "sneakers",
        heightScale: 0.99
    }
};

function buildCharacterMesh(presetId) {
    const p = CHARACTER_PRESETS[presetId] || CHARACTER_PRESETS.pak_hendra;
    const tex = getOutfitTextures();
    const g = new THREE.Group();

    const skinHex = parseInt(p.skin.replace("#", ""), 16);
    const skinMat = new THREE.MeshLambertMaterial({ color: skinHex });
    const faceTex = makeFaceTexture(p.id, p.faceOpts);
    const faceMat = new THREE.MeshLambertMaterial({ map: faceTex });

    // Leher & Kepala dengan wajah ekspresif di sisi +Z
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 8), skinMat);
    neck.position.y = 1.46;
    g.add(neck);

    const headMats = [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat];
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.28), headMats);
    head.position.y = 1.63;
    head.castShadow = true;
    g.add(head);

    // Telinga kiri & kanan
    const earGeo = new THREE.BoxGeometry(0.04, 0.08, 0.06);
    const earL = new THREE.Mesh(earGeo, skinMat); earL.position.set(-0.15, 1.62, 0);
    const earR = new THREE.Mesh(earGeo, skinMat); earR.position.set(0.15, 1.62, 0);
    g.add(earL, earR);

    // Rambut / Topi / Helm / Peci / Sanggul
    const hairMat = new THREE.MeshLambertMaterial({ color: p.hairColor });
    if (p.hairStyle === "short_receding") {
        const topH = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.29), hairMat);
        topH.position.set(0, 1.77, -0.02);
        const backH = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.20, 0.08), hairMat);
        backH.position.set(0, 1.68, -0.13);
        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.18), hairMat);
        sideL.position.set(-0.14, 1.70, -0.05);
        const sideR = sideL.clone(); sideR.position.x = 0.14;
        g.add(topH, backH, sideL, sideR);
    } else if (p.hairStyle === "ojol_helmet") {
        const helmMat = new THREE.MeshPhongMaterial({ color: 0x22c55e, shininess: 14, flatShading: true });
        const helmDome = new THREE.Mesh(new THREE.SphereGeometry(0.215, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), helmMat);
        helmDome.position.set(0, 1.66, -0.01);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.36), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
        stripe.position.set(0, 1.77, -0.02);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.10, 0.08), new THREE.MeshPhongMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 }));
        visor.position.set(0, 1.70, 0.15);
        visor.rotation.x = -0.22;
        g.add(helmDome, stripe, visor);
    } else if (p.hairStyle === "sanggul") {
        const topH = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.10, 0.30), hairMat);
        topH.position.set(0, 1.76, -0.01);
        const backH = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.09), hairMat);
        backH.position.set(0, 1.65, -0.13);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hairMat);
        bun.position.set(0, 1.60, -0.21);
        g.add(topH, backH, bun);
    } else if (p.hairStyle === "spiky_teen") {
        const topH = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.11, 0.31), hairMat);
        topH.position.set(0, 1.77, -0.01);
        const backH = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.08), hairMat);
        backH.position.set(0, 1.66, -0.13);
        // Poni berlayer
        for (let sx = -0.09; sx <= 0.09; sx += 0.06) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 5), hairMat);
            spike.position.set(sx, 1.80, 0.09);
            spike.rotation.x = 0.55;
            g.add(spike);
        }
        g.add(topH, backH);
    } else if (p.hairStyle === "peci_black" || p.hairStyle === "peci_white") {
        const peciCol = p.hairStyle === "peci_white" ? 0xf8fafc : 0x18181b;
        const peci = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.29), new THREE.MeshLambertMaterial({ color: peciCol }));
        peci.position.set(0, 1.82, -0.01);
        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.20), hairMat);
        sideL.position.set(-0.14, 1.70, -0.04);
        const sideR = sideL.clone(); sideR.position.x = 0.14;
        const backH = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.16, 0.07), hairMat);
        backH.position.set(0, 1.67, -0.13);
        g.add(peci, sideL, sideR, backH);
    } else if (p.hairStyle === "cap_khaki") {
        const capMat = new THREE.MeshLambertMaterial({ color: 0xa89878 });
        const dome = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.30), capMat);
        dome.position.set(0, 1.78, -0.01);
        const brim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.16), new THREE.MeshLambertMaterial({ color: 0x8f8063 }));
        brim.position.set(0, 1.73, 0.18);
        brim.rotation.x = 0.08;
        const backH = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.14, 0.07), hairMat);
        backH.position.set(0, 1.66, -0.13);
        g.add(dome, brim, backH);
    }

    // Torso (material tunggal MeshLambertMaterial agar setMeshHighlight tetap menyala mulus!)
    let torsoMat;
    if (p.torsoStyle === "ojol") torsoMat = new THREE.MeshLambertMaterial({ map: tex.ojolTex });
    else if (p.torsoStyle === "daster") torsoMat = new THREE.MeshLambertMaterial({ map: tex.dasterTex });
    else if (p.torsoStyle === "sma") torsoMat = new THREE.MeshLambertMaterial({ map: tex.smaTex });
    else if (p.torsoStyle === "batik") torsoMat = new THREE.MeshLambertMaterial({ map: tex.batikTex });
    else if (p.torsoStyle === "proyek") torsoMat = new THREE.MeshLambertMaterial({ map: tex.proyekTex });
    else if (p.torsoStyle === "koko_white") torsoMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    else torsoMat = new THREE.MeshLambertMaterial({ color: 0xe6d7be });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.24), torsoMat);
    torso.position.y = 1.13;
    torso.castShadow = true;
    g.add(torso);

    // Sabuk SMA
    if (p.beltColor) {
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.255), new THREE.MeshLambertMaterial({ color: p.beltColor }));
        belt.position.y = 0.85;
        g.add(belt);
    }

    // Aksesori Badan (Tas Pinggang Ojol / Ransel SMA / Tas Selempang Pak RT / Handuk Pekerja)
    if (p.accessory === "waist_pouch") {
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.12), new THREE.MeshLambertMaterial({ color: 0x374151 }));
        pouch.position.set(0.05, 0.84, 0.16);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.26), new THREE.MeshLambertMaterial({ color: 0x1f2937 }));
        strap.position.y = 0.85;
        g.add(pouch, strap);
    } else if (p.accessory === "backpack_blue") {
        const bpMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), bpMat);
        bag.position.set(0, 1.14, -0.19);
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.05), new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
        pocket.position.set(0, 1.03, -0.28);
        const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.27), bpMat);
        strapL.position.set(-0.15, 1.18, 0);
        const strapR = strapL.clone(); strapR.position.x = 0.15;
        g.add(bag, pocket, strapL, strapR);
    } else if (p.accessory === "sling_bag") {
        const bagMat = new THREE.MeshLambertMaterial({ color: 0x785233 });
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.66, 0.265), bagMat);
        strap.position.set(0, 1.12, 0);
        strap.rotation.z = 0.56;
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.18), bagMat);
        pouch.position.set(0.24, 0.82, -0.02);
        g.add(strap, pouch);
    } else if (p.accessory === "neck_towel") {
        const twMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.28), twMat);
        collar.position.set(0, 1.41, 0);
        const hangL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.05), twMat);
        hangL.position.set(-0.12, 1.24, 0.13);
        const hangR = hangL.clone(); hangR.position.x = 0.12;
        g.add(collar, hangL, hangR);
    }

    // Lengan Kiri & Kanan (dipivot dari bahu agar bisa berayun saat berjalan)
    const sleeveMat = new THREE.MeshLambertMaterial({ color: p.sleeveColor });
    const gloveMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 });
    function makeArm(isLeft) {
        const armGrp = new THREE.Group();
        armGrp.position.set(isLeft ? -0.29 : 0.29, 1.38, 0);
        if (p.shortSleeve) {
            const upper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.13), sleeveMat);
            upper.position.y = -0.10;
            const lower = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.29, 0.105), skinMat);
            lower.position.y = -0.34;
            armGrp.add(upper, lower);
        } else {
            const full = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.44, 0.125), sleeveMat);
            full.position.y = -0.21;
            const hand = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.10, 0.105), p.gloves ? gloveMat : skinMat);
            hand.position.y = -0.46;
            armGrp.add(full, hand);
        }
        return armGrp;
    }
    const armL = makeArm(true);
    const armR = makeArm(false);
    g.add(armL, armR);

    // Properti Khas di Tangan (Sesuai Gambar!)
    if (p.prop === "money_pink") {
        const bill1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.015), new THREE.MeshLambertMaterial({ color: 0xf472b6 }));
        bill1.position.set(0.02, -0.46, 0.10); bill1.rotation.z = 0.22;
        const bill2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.015), new THREE.MeshLambertMaterial({ color: 0x60a5fa }));
        bill2.position.set(-0.02, -0.48, 0.12); bill2.rotation.z = -0.18;
        armR.add(bill1, bill2);
        armR.rotation.x = -0.55;
    } else if (p.prop === "phone") {
        const phone = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.018), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
        phone.position.set(0, -0.46, 0.09); phone.rotation.x = -0.3;
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.105), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        scr.position.set(0, -0.46, 0.102); scr.rotation.x = -0.3;
        armR.add(phone, scr);
        armR.rotation.x = -0.65;
    } else if (p.prop === "basket") {
        const bGrp = new THREE.Group();
        bGrp.position.set(0.03, -0.54, 0.06);
        const bBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.18), new THREE.MeshLambertMaterial({ color: 0xc49a6c }));
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.18), new THREE.MeshLambertMaterial({ color: 0x9a7043 }));
        handle.position.y = 0.13;
        const veg1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), new THREE.MeshPhongMaterial({ color: 0x4ade80, shininess: 6, flatShading: true }));
        veg1.position.set(-0.05, 0.12, 0.02);
        const veg2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 7, 7), new THREE.MeshLambertMaterial({ color: 0xfb923c }));
        veg2.position.set(0.05, 0.11, -0.02);
        bGrp.add(bBody, handle, veg1, veg2);
        armR.add(bGrp);
        armR.rotation.x = -0.25;
    } else if (p.prop === "esteh_cup") {
        const cupGrp = new THREE.Group();
        cupGrp.position.set(0, -0.44, 0.10);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.14, 10), new THREE.MeshLambertMaterial({ color: 0xd97706 }));
        const lid = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshPhongMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.75 }));
        lid.position.y = 0.07;
        const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 6), new THREE.MeshLambertMaterial({ color: 0xfef08a }));
        straw.position.set(0.015, 0.13, 0); straw.rotation.z = -0.2;
        cupGrp.add(cup, lid, straw);
        armL.add(cupGrp);
        armL.rotation.x = -0.7;
    } else if (p.prop === "newspaper") {
        const news = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.025), new THREE.MeshLambertMaterial({ map: tex.koranTex }));
        news.position.set(0.06, -0.42, 0.12);
        news.rotation.y = 0.35; news.rotation.x = -0.2;
        armL.add(news);
        armL.rotation.x = -0.6;
    } else if (p.prop === "money_green") {
        const bill = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.015), new THREE.MeshLambertMaterial({ color: 0x4ade80 }));
        bill.position.set(0, -0.46, 0.10); bill.rotation.z = -0.15;
        armL.add(bill);
        armL.rotation.x = -0.58;
    }

    // Bagian Bawah (Sarung Pak Hendra / Daster Ibu Ratna / Celana)
    if (p.bottomStyle === "sarung") {
        const sarung = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.68, 0.27), new THREE.MeshLambertMaterial({ map: tex.sarungTex }));
        sarung.position.y = 0.54;
        sarung.castShadow = true;
        g.add(sarung);
    } else if (p.bottomStyle === "daster_skirt") {
        const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.68, 8), new THREE.MeshLambertMaterial({ map: tex.dasterTex }));
        skirt.position.y = 0.54;
        skirt.castShadow = true;
        g.add(skirt);
    }

    // Kaki Kiri & Kanan (dipivot dari pinggul y = 0.80 agar ayunan kaki mulus!)
    const pantsMat = new THREE.MeshLambertMaterial({ color: p.pantsColor || 0x1e293b });
    function makeLeg(isLeft) {
        const legGrp = new THREE.Group();
        legGrp.position.set(isLeft ? -0.11 : 0.11, 0.80, 0);
        if (p.bottomStyle === "sarung" || p.bottomStyle === "daster_skirt") {
            // Betis & pergelangan kaki di bawah sarung/daster
            const calf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.12), skinMat);
            calf.position.y = -0.57;
            legGrp.add(calf);
        } else {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), pantsMat);
            leg.position.y = -0.35;
            leg.castShadow = true;
            legGrp.add(leg);
            if (p.bottomStyle === "cargo") {
                const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.12), new THREE.MeshLambertMaterial({ color: 0x3f453f }));
                pocket.position.set(isLeft ? -0.09 : 0.09, -0.32, 0);
                legGrp.add(pocket);
            }
        }
        // Alas kaki (Sandal Jepit Biru / Sneakers / Sandal Cokelat / Sepatu Boots Proyek)
        if (p.shoeStyle === "flipflop_blue") {
            const sole = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.22), new THREE.MeshLambertMaterial({ color: 0x3b82f6 }));
            sole.position.set(0, -0.76, 0.03);
            const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.18), skinMat);
            foot.position.set(0, -0.72, 0.02);
            legGrp.add(sole, foot);
        } else if (p.shoeStyle === "sandal_brown") {
            const sole = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.22), new THREE.MeshLambertMaterial({ color: 0x6b3e26 }));
            sole.position.set(0, -0.76, 0.03);
            const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.18), skinMat);
            foot.position.set(0, -0.72, 0.02);
            legGrp.add(sole, foot);
        } else if (p.shoeStyle === "boots") {
            const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.24), new THREE.MeshLambertMaterial({ color: 0x6b4423 }));
            boot.position.set(0, -0.71, 0.03);
            legGrp.add(boot);
        } else {
            // Sneakers hitam-putih
            const upper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.23), new THREE.MeshLambertMaterial({ color: 0x1f2937 }));
            upper.position.set(0, -0.71, 0.03);
            const sole = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.04, 0.24), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
            sole.position.set(0, -0.77, 0.03);
            legGrp.add(upper, sole);
        }
        return legGrp;
    }
    const legL = makeLeg(true);
    const legR = makeLeg(false);
    g.add(legL, legR);

    if (p.heightScale && p.heightScale !== 1) {
        g.scale.set(p.heightScale, p.heightScale, p.heightScale);
    }

    g.userData.legs = [legL, legR];
    g.userData.arms = [armL, armR];
    g.userData.armBaseRot = [armL.rotation.x, armR.rotation.x];
    g.userData.torso = torso;
    g.userData.presetId = p.id;
    return g;
}

function buildPersonMesh(shirtColor, pantsColor, skinColor = 0xc68642, hasHelmet = false) {
    if (hasHelmet) return buildCharacterMesh("mas_aris");
    return buildCharacterMesh("pak_haji");
}

// TOKO AGEN GROSIR PAK HAJI DI SEBERANG JALAN (BUKA PAGI-SIANG, TUTUP MALAM!)
const grosirGrp = new THREE.Group();
grosirGrp.position.set(-6.5, 0, -14.2);
scene.add(grosirGrp);

// Lantai, Dinding Kiri/Kanan/Belakang & Atap (Ruang Toko Terbuka Nyata!)
const gWallMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
const gFloor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 4.6), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
gFloor.position.set(0, 0.07, 0.1);
const gBackWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.24), gWallMat);
gBackWall.position.set(0, 1.6, -2.0);
const gLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.2, 4.2), gWallMat);
gLeftWall.position.set(-2.67, 1.6, 0);
const gRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.2, 4.2), gWallMat);
gRightWall.position.set(2.67, 1.6, 0);
const gRoof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.22, 4.6), new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
gRoof.position.set(0, 3.26, 0);
const gHeaderBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 0.26), new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
gHeaderBeam.position.set(0, 2.88, 2.02);
grosirGrp.add(gFloor, gBackWall, gLeftWall, gRightWall, gRoof, gHeaderBeam);

// Kanopi Bergaris Biru-Putih + Papan Nama Toko
const gAwningTex = makeTex(256, 128, (ctx, w, h) => {
    for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? "#1d4ed8" : "#f8fafc";
        ctx.fillRect(x, 0, 32, h);
    }
});
const grosirAwning = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.12, 1.75), new THREE.MeshLambertMaterial({ map: gAwningTex }));
grosirAwning.position.set(0, 2.68, 2.65); grosirAwning.rotation.x = 0.16;
const grosirSign = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.12), new THREE.MeshLambertMaterial({ map: signGrosirTex }));
grosirSign.position.set(0, 3.68, 2.12);
grosirGrp.add(grosirAwning, grosirSign);

// Rak Sembako, Dus Mie, Jerigen Minyak & Karung Beras di Dalam Toko Pak Haji!
const gShelfMat = new THREE.MeshLambertMaterial({ color: 0x78472a });
for (let s = 0; s < 3; s++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.06, 0.65), gShelfMat);
    sh.position.set(0, 0.72 + s * 0.65, -1.55);
    grosirGrp.add(sh);
    const boxCols = [0xdc2626, 0xfacc15, 0x16a34a, 0x2563eb, 0xf97316];
    for (let b = 0; b < 5; b++) {
        const bx = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.48), new THREE.MeshLambertMaterial({ color: boxCols[(b + s) % boxCols.length] }));
        bx.position.set(-1.75 + b * 0.88, 0.96 + s * 0.65, -1.55);
        grosirGrp.add(bx);
    }
}
// Karung beras putih di kiri & jerigen minyak goreng kuning di kanan
const sackMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
[[-2.05, 0.42, 0.4], [-2.05, 0.42, 1.1], [-2.05, 0.92, 0.75]].forEach(([sx, sy, sz]) => {
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.52), sackMat);
    sack.position.set(sx, sy, sz); grosirGrp.add(sack);
});
const jugMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
[[2.08, 0.36, 0.5], [2.08, 0.36, 1.15]].forEach(([jx, jy, jz]) => {
    const jug = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.32), jugMat);
    jug.position.set(jx, jy, jz); grosirGrp.add(jug);
});

// Meja Kasir Toko Pak Haji + Lampu Toko
const grosirCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 0.75), counterMat);
grosirCounter.position.set(0, 0.58, 1.35);
const grosirLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
grosirLamp.position.set(0, 2.75, 0.6);
const grosirLight = new THREE.PointLight(0xffedd5, 0.9, 8);
grosirLight.position.set(0, 2.55, 1.1);
const pakHaji = buildCharacterMesh("pak_haji");
pakHaji.position.set(0, 0.14, 0.55);
grosirGrp.add(grosirCounter, grosirLamp, grosirLight, pakHaji);

// Rolling Door Besi Toko Pak Haji (Terbuka Pagi-Siang, Tertutup Rapat saat Malam!)
const gShutterTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#475569"; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 18) {
        ctx.fillStyle = y % 36 === 0 ? "#64748b" : "#334155";
        ctx.fillRect(0, y, w, 15);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0, y + 15, w, 3);
    }
});
const grosirShutter = new THREE.Mesh(
    new THREE.BoxGeometry(5.12, 2.55, 0.12),
    new THREE.MeshLambertMaterial({ map: gShutterTex })
);
grosirShutter.position.set(0, 3.85, 2.02);
grosirGrp.add(grosirShutter);

// Papan Status Toko Sembako & Pasar Terdekat (BUKA 06:00-21:00)
const gOpenSignTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#166534"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#86efac"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 38px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("TOKO SEMBAKO", w / 2, 60);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 21px Segoe UI";
    ctx.fillText("BUKA 06:00 - 21:00", w / 2, 100);
});
const gClosedSignTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#991b1b"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 40px Segoe UI"; ctx.textAlign = "center";
    ctx.fillText("TUTUP", w / 2, 62);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 20px Segoe UI";
    ctx.fillText("BUKA 06:00 PAGI", w / 2, 100);
});
const grosirStatusMat = new THREE.MeshLambertMaterial({ map: gOpenSignTex });
const grosirStatusSign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.46, 0.06), grosirStatusMat);
grosirStatusSign.position.set(1.95, 2.15, 2.15);
grosirGrp.add(grosirStatusSign);

let grosirShutterAnim = 1;
let lastGrosirOpenState = true;
function isGrosirOpen() {
    return state.minute >= 360 && state.minute <= 1265;
}

addCollider(-9.4, -3.6, -16.4, -11.6);

const grosirHit = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 2.2), new THREE.MeshBasicMaterial({ visible: false }));
grosirHit.position.set(0, 1.2, 2.5);
grosirHit.userData.highlightMesh = grosirStatusSign;
registerInteractable(grosirHit, {
    type: "grosir_shop", keyCap: "[E]",
    worldLabel: () => "Toko Sembako & Pasar Terdekat ([E] Belanja)",
    title: "Toko Sembako & Pasar Terdekat (Pak Haji)",
    sub: () => isGrosirOpen()
        ? "🟢 TOKO BUKA (06:00–21:00) • Tekan [E] Belanja Beras, Galon Air, Lauk, Mie, Kopi, Teh, Gula & Es"
        : "🔴 TOKO TUTUP (Malam) • Buka kembali besok pukul 06:00 pagi!"
});
grosirGrp.add(grosirHit);

// 4 MEJA MAKAN TERAS WARUNG DENGAN KURSI & PIRING KOTOR MASING-MASING!
const DINING_TABLES = [];
const TABLE_SPECS = [
    { name: "Meja 1 (Teras Kanan)", x: 3.1, z: -2.6, seatX: 2.54, seatZ: -2.6, seatRot: Math.PI / 2 },
    { name: "Meja 2 (Teras Samping)", x: 4.8, z: -1.3, seatX: 4.24, seatZ: -1.3, seatRot: Math.PI / 2 },
    { name: "Meja 3 (Teras Kiri)", x: -3.2, z: -2.6, seatX: -2.64, seatZ: -2.6, seatRot: -Math.PI / 2 },
    { name: "Meja 4 (Teras Depan)", x: 0.35, z: -2.95, seatX: -0.21, seatZ: -2.95, seatRot: Math.PI / 2 }
];
const stoolMatA = new THREE.MeshLambertMaterial({ color: 0x0d9488 });
const stoolMatB = new THREE.MeshLambertMaterial({ color: 0xdc2626 });

TABLE_SPECS.forEach((spec, idx) => {
    const grp = new THREE.Group();
    grp.position.set(spec.x, 0, spec.z);
    scene.add(grp);

    const top = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.72), counterMat);
    top.position.y = 0.74; top.castShadow = true; top.receiveShadow = true;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.74, 0.12), counterMat);
    leg.position.y = 0.37;
    // Dua bangku warung berkaki 4 di kiri-kanan meja
    function makeWarungStool(mat) {
        const sg = new THREE.Group();
        const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.34), mat);
        sTop.position.y = 0.42; sTop.castShadow = true; sTop.receiveShadow = true;
        const sRim = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.30), mat);
        sRim.position.y = 0.38;
        sg.add(sTop, sRim);
        [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(([lx, lz]) => {
            const sLeg = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.40, 0.042), mat);
            sLeg.position.set(lx, 0.20, lz); sLeg.castShadow = true;
            sg.add(sLeg);
        });
        const brace1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.025), mat);
        brace1.position.set(0, 0.15, 0.11);
        const brace2 = brace1.clone(); brace2.position.z = -0.11;
        sg.add(brace1, brace2);
        return sg;
    }
    const s1 = makeWarungStool(idx % 2 === 0 ? stoolMatA : stoolMatB);
    s1.position.set(-0.58, 0, 0);
    const s2 = makeWarungStool(idx % 2 === 0 ? stoolMatB : stoolMatA);
    s2.position.set(0.58, 0, 0);
    grp.add(top, leg, s1, s2);

    const messGrp = new THREE.Group();
    messGrp.position.y = 0.79;
    const dPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.03, 14), new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
    const dCup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 10), new THREE.MeshLambertMaterial({ color: 0x9a3412 }));
    dCup.position.set(0.2, 0.05, 0.08);
    const dNapkin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.10), new THREE.MeshLambertMaterial({ color: 0xfef3c7 }));
    dNapkin.position.set(-0.2, 0.01, -0.06);
    messGrp.add(dPlate, dCup, dNapkin);
    messGrp.visible = false;
    grp.add(messGrp);

    // Hidangan 3D yang sedang dimakan pelanggan (muncul saat duduk makan!)
    const eatingMealGrp = new THREE.Group();
    eatingMealGrp.position.y = 0.78;
    const eatPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.025, 14), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    eatPlate.position.set(-0.14 * (spec.seatRot > 0 ? 1 : -1), 0.012, 0);
    const eatFood = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
    eatFood.scale.set(1.05, 0.55, 1.05);
    eatFood.position.set(eatPlate.position.x, 0.045, 0);
    const eatDrinkGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.040, 0.13, 12), new THREE.MeshPhongMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 }));
    eatDrinkGlass.position.set(eatPlate.position.x + (spec.seatRot > 0 ? 0.16 : -0.16), 0.065, 0.14);
    const eatDrinkLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.034, 0.10, 10), new THREE.MeshLambertMaterial({ color: 0xb45309 }));
    eatDrinkLiquid.position.set(eatDrinkGlass.position.x, 0.055, eatDrinkGlass.position.z);
    eatingMealGrp.add(eatPlate, eatFood, eatDrinkGlass, eatDrinkLiquid);
    eatingMealGrp.visible = false;
    grp.add(eatingMealGrp);

    const tblObj = {
        idx, name: spec.name, x: spec.x, z: spec.z,
        seatX: spec.seatX, seatZ: spec.seatZ, seatRot: spec.seatRot,
        dirty: false, occupant: null, grp, messGrp, eatingMealGrp, eatFood, eatDrinkLiquid
    };
    DINING_TABLES.push(tblObj);

    const tHit = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 0.95), new THREE.MeshBasicMaterial({ visible: false }));
    tHit.position.y = 0.55; tHit.userData.highlightMesh = top;
    registerInteractable(tHit, {
        type: "clean_table", tableIdx: idx, keyCap: "[E]",
        title: spec.name,
        sub: () => tblObj.occupant
            ? `🍽️ Sedang dipakai makan oleh ${tblObj.occupant.name}`
            : tblObj.dirty
                ? "🍽️ Piring Kotor! Tekan [E] Bereskan lalu Cuci di Bak Cuci Dapur"
                : "Meja bersih & siap dipakai makan pelanggan"
    });
    grp.add(tHit);
});
const dirtyMessGroup = DINING_TABLES[0].messGrp;

function countDirtyTables() {
    return DINING_TABLES.filter(t => t.dirty).length;
}

// KURIR OJOL ONLINE + MOTOR OJOL 3D (DENGAN BOX PENGANTARAN — MUNCUL SAAT TABLET LEVEL 25 ONLINE)
const ojolVehicle = new THREE.Group();
ojolVehicle.position.set(4.25, 0, -3.35);
ojolVehicle.rotation.y = -0.78;
ojolVehicle.visible = false;
scene.add(ojolVehicle);

const ojolBikeGrp = new THREE.Group();
const ojolWheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
const ojolRimMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
const ojolGreenMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
const ojolDarkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
const ojolChromeMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
const ojolWheels = [];
[-0.48, 0.48].forEach(wz => {
    const wGrp = new THREE.Group();
    wGrp.position.set(0, 0.26, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.11, 14), ojolWheelMat);
    tire.rotation.z = Math.PI / 2; tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), ojolRimMat);
    rim.rotation.z = Math.PI / 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.03), ojolDarkMat);
    wGrp.add(tire, rim, spoke);
    ojolBikeGrp.add(wGrp);
    ojolWheels.push(wGrp);
});
const obBody = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.32, 1.12), ojolGreenMat);
obBody.position.set(0, 0.48, -0.02); obBody.castShadow = true;
const obDeck = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.44), ojolDarkMat);
obDeck.position.set(0, 0.34, 0.14);
const obSeat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.56), ojolDarkMat);
obSeat.position.set(0, 0.68, -0.14); obSeat.castShadow = true;
const obShield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.18), ojolGreenMat);
obShield.position.set(0, 0.72, 0.38); obShield.rotation.x = -0.14; obShield.castShadow = true;
const obFender = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.34), ojolGreenMat);
obFender.position.set(0, 0.50, 0.48);
const obHeadlight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.06), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
obHeadlight.position.set(0, 0.86, 0.46);
const obTaillight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.05), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
obTaillight.position.set(0, 0.60, -0.59);
const obStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 8), ojolChromeMat);
obStem.position.set(0, 0.96, 0.34);
const obHandle = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.04, 0.04), ojolDarkMat);
obHandle.position.set(0, 1.04, 0.32);
const obMirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.03), ojolChromeMat);
obMirrorL.position.set(-0.26, 1.12, 0.32);
const obMirrorR = obMirrorL.clone(); obMirrorR.position.x = 0.26;
const obExhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.56, 8), ojolChromeMat);
obExhaust.rotation.x = Math.PI / 2; obExhaust.position.set(0.19, 0.30, -0.26);
// Box pengantaran Ojol hijau di rak belakang
const obRack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.36), ojolDarkMat);
obRack.position.set(0, 0.67, -0.54);
const obBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.40), new THREE.MeshLambertMaterial({ color: 0x15803d }));
obBox.position.set(0, 0.88, -0.55); obBox.castShadow = true;
const obBoxStripe = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.06, 0.41), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
obBoxStripe.position.set(0, 0.94, -0.55);
const obBoxLid = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.42), ojolDarkMat);
obBoxLid.position.set(0, 1.08, -0.55);
ojolBikeGrp.add(obBody, obDeck, obSeat, obShield, obFender, obHeadlight, obTaillight, obStem, obHandle, obMirrorL, obMirrorR, obExhaust, obRack, obBox, obBoxStripe, obBoxLid);
ojolVehicle.add(ojolBikeGrp);

const ojolNpc = buildPersonMesh(0x16a34a, 0x1e293b, 0xc68642, true);
ojolNpc.position.set(-0.62, 0, 0.08);
ojolNpc.rotation.y = 0.15;
ojolVehicle.add(ojolNpc);
const ojolHit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.9, 0.85), new THREE.MeshBasicMaterial({ visible: false }));
ojolHit.position.set(0, 0.95, 0); ojolHit.userData.highlightMesh = ojolNpc.userData.torso;
registerInteractable(ojolHit, {
    type: "ojol_order", keyCap: "[E]",
    worldLabel: () => runtime.ojol.state === "waiting"
        ? `🛵 ${runtime.ojol.driverName} (${runtime.ojol.orderId} • [E] Serahkan Kantong)`
        : "",
    title: "Driver Ojol Online",
    sub: () => {
        const oj = runtime.ojol;
        if (oj.state !== "waiting") return `🛵 ${oj.driverName} sedang dalam perjalanan naik motor...`;
        if (runtime.holdingOnlineBag) {
            return `✅ Tekan [E] Serahkan Kantong ${runtime.holdingOnlineBag.orderId} ke ${oj.driverName} (${rp(oj.reward)})!`;
        }
        return `📦 ${oj.orderId} (${Math.ceil(oj.timer)} dtk) • Kemas ${formatOrderText(oj.order)} di Area Bungkus Online meja kasir dulu!`;
    }
});
ojolNpc.add(ojolHit);

// 3D KARYAWAN KEBERSIHAN WARUNG (MAS UDIN — AMBIL PIRING KOTOR -> CUCI DI WASTAFEL -> TARUH KE RAK PIRING!)
const cleanerNpc = buildCharacterMesh("mas_udin");
cleanerNpc.position.set(2.92, 0, -1.22);
cleanerNpc.rotation.y = -0.35;
// Celemek Hijau Khas Karyawan Warung
const cleanerApron = new THREE.Mesh(
    new THREE.BoxGeometry(0.33, 0.48, 0.025),
    new THREE.MeshLambertMaterial({ color: 0x15803d })
);
cleanerApron.position.set(0, 0.96, 0.125);
const cleanerApronPocket = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.14, 0.015),
    new THREE.MeshLambertMaterial({ color: 0x166534 })
);
cleanerApronPocket.position.set(0, 0.88, 0.14);
// Kain Lap Biru tersampir di saku celemek Mas Udin
const cleanerTowel = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.18, 0.02),
    new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
);
cleanerTowel.position.set(0.11, 0.84, 0.145);
cleanerNpc.add(cleanerApron, cleanerApronPocket, cleanerTowel);

// 3D Piring Kotor & Piring Bersih yang Dipegang Mas Udin Saat Bekerja
const cleanerHeldDirtyGrp = new THREE.Group();
cleanerHeldDirtyGrp.position.set(0, 1.02, 0.32);
const cdPl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.024, 14), new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
const cdPl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.024, 14), new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
cdPl2.position.y = 0.028;
const cdStain = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 10), new THREE.MeshLambertMaterial({ color: 0x92400e }));
cdStain.position.y = 0.043;
const cdCup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.10, 10), new THREE.MeshLambertMaterial({ color: 0x9a3412 }));
cdCup.position.set(0.07, 0.08, 0.02);
cleanerHeldDirtyGrp.add(cdPl1, cdPl2, cdStain, cdCup);
cleanerHeldDirtyGrp.visible = false;

const cleanerHeldCleanGrp = new THREE.Group();
cleanerHeldCleanGrp.position.set(0, 1.02, 0.32);
const ccPl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.024, 14), new THREE.MeshLambertMaterial({ color: 0xffffff }));
const ccPl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.024, 14), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
ccPl2.position.y = 0.028;
const ccCup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.10, 10), new THREE.MeshPhongMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82 }));
ccCup.position.set(0.07, 0.08, 0.02);
cleanerHeldCleanGrp.add(ccPl1, ccPl2, ccCup);
cleanerHeldCleanGrp.visible = false;

cleanerNpc.add(cleanerHeldDirtyGrp, cleanerHeldCleanGrp);
cleanerNpc.visible = false;
scene.add(cleanerNpc);

const cleanerHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.9, 0.75), new THREE.MeshBasicMaterial({ visible: false }));
cleanerHit.position.set(0, 0.95, 0); cleanerHit.userData.highlightMesh = cleanerNpc.userData.torso;
registerInteractable(cleanerHit, {
    type: "cleaner_info", keyCap: "[E]",
    title: "Mas Udin (Karyawan Kebersihan)",
    sub: () => {
        const st = runtime.cleaner.state;
        if (st === "to_table" || st === "picking") return `🍽️ Mengambil piring kotor di ${runtime.cleaner.targetTable ? runtime.cleaner.targetTable.name : "Meja Teras"}...`;
        if (st === "to_sink") return "🚶 Membawa piring kotor ke Bak Cuci Piring dapur...";
        if (st === "washing") return "🫧 Sedang mencuci piring & gelas di Bak Cuci Piring...";
        if (st === "to_rack" || st === "placing") return "✨ Menyusun piring & gelas bersih ke Rak Piring...";
        if (st === "to_standby") return "🚶 Kembali ke pos jaga teras warung...";
        return "🧹 Siaga menjaga kebersihan meja, mencuci piring, & menaruh ke rak!";
    }
});
cleanerNpc.add(cleanerHit);

// 3D ASISTEN MASAK & ETALASE (MBAK SARI — BERCELEMEK & MEMEGANG SPATULA DI DAPUR DEKAT KOMPOR!)
const cookAssistantNpc = buildCharacterMesh("ibu_ratna");
cookAssistantNpc.position.set(-2.02, 0, 2.15);
cookAssistantNpc.rotation.y = 0.35;
const sariApron = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.48, 0.025),
    new THREE.MeshLambertMaterial({ color: 0xf472b6 })
);
sariApron.position.set(0, 0.96, 0.125);
const sariSpatula = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.32, 0.018),
    new THREE.MeshLambertMaterial({ color: 0xd97706 })
);
sariSpatula.position.set(0.24, 1.04, 0.24);
sariSpatula.rotation.x = 0.72;
cookAssistantNpc.add(sariApron, sariSpatula);
cookAssistantNpc.visible = false;
scene.add(cookAssistantNpc);
const sariHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.85, 0.7), new THREE.MeshBasicMaterial({ visible: false }));
sariHit.position.set(0, 0.92, 0); sariHit.userData.highlightMesh = cookAssistantNpc.userData.torso;
registerInteractable(sariHit, {
    type: "staff_npc", keyCap: "[E]",
    worldLabel: () => "Mbak Sari (Asisten Masak & Etalase)",
    title: "Mbak Sari (Asisten Masak)",
    sub: () => "👩‍🍳 Aktif membantu goreng lauk menipis & mempercepat masak +30% (Gaji Rp 8.000/hari)"
});
cookAssistantNpc.add(sariHit);

// 3D KASIR OTOMATIS (PAK BUDI — BERDIRI DI BELAKANG MEJA MESIN KASIR MELAYANI PEMBAYARAN!)
const autoCashierNpc = buildCharacterMesh("pak_supri");
autoCashierNpc.position.set(1.38, 0, 1.10);
autoCashierNpc.rotation.y = Math.PI;
const budiVest = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.44, 0.24),
    new THREE.MeshLambertMaterial({ color: 0x1e3a8a })
);
budiVest.position.set(0, 1.02, 0);
autoCashierNpc.add(budiVest);
autoCashierNpc.visible = false;
scene.add(autoCashierNpc);
const budiHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.85, 0.7), new THREE.MeshBasicMaterial({ visible: false }));
budiHit.position.set(0, 0.92, 0); budiHit.userData.highlightMesh = autoCashierNpc.userData.torso;
registerInteractable(budiHit, {
    type: "staff_npc", keyCap: "[E]",
    worldLabel: () => "Pak Budi (Kasir Otomatis)",
    title: "Pak Budi (Kasir Otomatis)",
    sub: () => "🧑‍💼 Otomatis memproses pembayaran & pesanan pelanggan di meja kasir (Gaji Rp 7.000/hari)"
});
autoCashierNpc.add(budiHit);

// TONG SAMPAH HIJAU & BANGKU TAMAN
const binMesh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.44), new THREE.MeshLambertMaterial({ color: 0x22c55e }));
binMesh.position.set(-3.45, 0.36, -1.35); binMesh.castShadow = true;
scene.add(binMesh);
binMesh.userData.highlightMesh = binMesh;
registerInteractable(binMesh, {
    type: "trash_bin", keyCap: "[E]/[R]",
    worldLabel: () => "Tempat Sampah ([R] Buang Item Salah / Nasi Basi)",
    title: "Tempat Sampah",
    sub: () => (runtime.prepTool === "stale_rice" || runtime.rightPlate.length > 0 || runtime.leftHand)
        ? "🗑️ Tekan [R] atau [E] untuk Membuang Nasi Basi / Pesanan Salah di Tangan!"
        : runtime.trashFull ? "Penuh! Tekan [E] Sapu & Bersihkan Halaman" : "Tempat Sampah bersih ([R] untuk buang pesanan salah / nasi basi)"
});

// BANGKU SANTAI KAMPUNG (MENEMPEL RAPI DI BAWAH POHON [7.8, -2.5], MENGHADAP JALAN)
const benchGrp = new THREE.Group();
benchGrp.position.set(7.55, 0, -3.15);
benchGrp.rotation.y = Math.PI;
const benchIronMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 });
const benchWoodMat = new THREE.MeshLambertMaterial({ color: 0x9a5b2c });
const benchWoodDarkMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
const benchCushionMat = new THREE.MeshLambertMaterial({ color: 0x15803d });

// 3 bilah kayu dudukan dengan celah rapi
[-0.17, 0, 0.17].forEach(sz => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.055, 0.14), benchWoodMat);
    slat.position.set(0, 0.46, sz);
    slat.castShadow = true; slat.receiveShadow = true;
    benchGrp.add(slat);
});
// Bantalan duduk empuk di tengah bangku
const benchCushion = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.045, 0.42), benchCushionMat);
benchCushion.position.set(0, 0.505, 0.01);
benchCushion.castShadow = true; benchCushion.receiveShadow = true;
benchGrp.add(benchCushion);
const benchSeat = benchCushion;

// 2 bilah kayu sandaran punggung sedikit miring ke belakang
[0.72, 0.90].forEach(by => {
    const backSlat = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.13, 0.045), benchWoodMat);
    backSlat.position.set(0, by, -0.25 - (by - 0.72) * 0.16);
    backSlat.rotation.x = -0.14;
    backSlat.castShadow = true; backSlat.receiveShadow = true;
    benchGrp.add(backSlat);
});

// Rangka kaki besi kiri & kanan + sandaran tangan kayu
[-0.72, 0.72].forEach(bx => {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.46, 0.065), benchIronMat);
    legF.position.set(bx, 0.23, 0.20); legF.castShadow = true;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.46, 0.065), benchIronMat);
    legB.position.set(bx, 0.23, -0.20); legB.castShadow = true;
    const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.48), benchIronMat);
    sideBar.position.set(bx, 0.42, 0);
    const lowBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.42), benchIronMat);
    lowBar.position.set(bx, 0.14, 0);
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.52, 0.055), benchIronMat);
    backPost.position.set(bx, 0.70, -0.24); backPost.rotation.x = -0.14; backPost.castShadow = true;
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), benchIronMat);
    armPost.position.set(bx, 0.57, 0.20);
    const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.48), benchWoodDarkMat);
    armRest.position.set(bx, 0.68, -0.01); armRest.castShadow = true;
    benchGrp.add(legF, legB, sideBar, lowBar, backPost, armPost, armRest);
});
// Palang penguat bawah memanjang
const crossSupport = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.045, 0.05), benchIronMat);
crossSupport.position.set(0, 0.22, -0.12);
benchGrp.add(crossSupport);

const benchHit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
benchHit.position.y = 0.52; benchHit.userData.highlightMesh = benchSeat;
registerInteractable(benchHit, {
    type: "rest_bench", keyCap: "[E]",
    title: "Bangku Santai Kampung",
    sub: () => (runtime.benchNpc && runtime.benchNpc.phase === "sitting" && runtime.benchNpc.name)
        ? `Duduk santai bareng ${runtime.benchNpc.name} (+100% Stamina)`
        : "Duduk sejenak di bawah pohon (+100% Stamina)"
});
benchGrp.add(benchHit); scene.add(benchGrp);

// MOTOR PARKIR & MOTOR LEWAT
function makeMotorbike(bodyCol) {
    const m = new THREE.Group();
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
    const bodyM = new THREE.MeshLambertMaterial({ color: bodyCol });
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 12), wheelMat);
    w1.rotation.z = Math.PI / 2; w1.position.set(0, 0.26, -0.45);
    const w2 = w1.clone(); w2.position.set(0, 0.26, 0.45);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 1.05), bodyM); frame.position.set(0, 0.52, 0);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.18), bodyM); shield.position.set(0, 0.78, 0.35);
    m.add(w1, w2, frame, shield);
    return m;
}
// AREA PARKIRAN MOTOR PELANGGAN (DI SAMPING KIRI WARUNG — MOTOR LAMA DI DEPAN TERAS DIHAPUS!)
const parkingGrp = new THREE.Group();
const parkPad = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 2.55), new THREE.MeshLambertMaterial({ color: 0x334155 }));
parkPad.position.set(-6.5, 0.02, -3.55); parkPad.receiveShadow = true;
parkingGrp.add(parkPad);
const parkLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
// Garis pembatas depan/belakang & 3 slot parkir motor
const pLineBack = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.015, 0.07), parkLineMat);
pLineBack.position.set(-6.5, 0.045, -2.38);
parkingGrp.add(pLineBack);
[-8.6, -7.2, -5.8, -4.4].forEach(lx => {
    const divLine = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 2.25), parkLineMat);
    divLine.position.set(lx, 0.045, -3.50);
    parkingGrp.add(divLine);
});
// Papan tanda "P PARKIR MOTOR"
const parkSignTex = makeTex(256, 160, (c, w, h) => {
    c.fillStyle = "#1d4ed8"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ffffff"; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = "#ffffff"; c.font = "900 72px sans-serif"; c.textAlign = "center";
    c.fillText("P", w / 2, 78);
    c.font = "bold 28px sans-serif";
    c.fillText("PARKIR MOTOR", w / 2, 128);
});
const parkPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.95, 8), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
parkPole.position.set(-8.85, 0.975, -2.40);
const parkBoard = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.56, 0.06), new THREE.MeshLambertMaterial({ map: parkSignTex }));
parkBoard.position.set(-8.85, 1.92, -2.40);
parkingGrp.add(parkPole, parkBoard);
scene.add(parkingGrp);

// 3 motor pelanggan yang otomatis terparkir saat ada pembeli di warung
const customerParkedBikes = [
    { x: -5.1, z: -3.45, col: 0x1e293b, rot: Math.PI - 0.06 },
    { x: -6.5, z: -3.45, col: 0x991b1b, rot: Math.PI + 0.04 },
    { x: -7.9, z: -3.45, col: 0x0f766e, rot: Math.PI - 0.05 }
].map(cfg => {
    const bm = makeMotorbike(cfg.col);
    bm.position.set(cfg.x, 0, cfg.z);
    bm.rotation.y = cfg.rot;
    bm.visible = false;
    scene.add(bm);
    return bm;
});

const passingMotor = makeMotorbike(0xdc2626);
const rider = buildPersonMesh(0x2563eb, 0x0f172a, 0xc68642, true);
rider.scale.set(0.85, 0.85, 0.85); rider.position.y = 0.25;
passingMotor.add(rider); passingMotor.position.set(-18, 0, -7.4); passingMotor.rotation.y = Math.PI / 2;
scene.add(passingMotor);

// RUMAH KAMPUNG + PAGAR KAYU + POHON LOW-POLY FACETED (PERSIS GAMBAR!)
function makeVillageHouse(x, z, wallColor) {
    const h = new THREE.Group(); h.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 4.0), new THREE.MeshLambertMaterial({ color: wallColor }));
    body.position.y = 1.4; body.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.65, 1.6, 4), new THREE.MeshPhongMaterial({ color: 0xb45309, shininess: 6, flatShading: true }));
    roof.position.y = 3.6; roof.rotation.y = Math.PI / 4;
    const faceZ = z < -7 ? 2.02 : -2.02;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.08), counterMat); door.position.set(0, 0.93, faceZ);
    const winMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.08), winMat); winL.position.set(-1.3, 1.5, faceZ);
    const winR = winL.clone(); winR.position.set(1.3, 1.5, faceZ);
    h.add(body, roof, door, winL, winR); scene.add(h);
    addCollider(x - 2.4, x + 2.4, z - 2.1, z + 2.1);
}
makeVillageHouse(2.5, -14.5, 0xc7f9cc);
makeVillageHouse(10.0, -14.2, 0xfef3c7);
makeVillageHouse(-14.5, -14.2, 0xfde68a);
makeVillageHouse(10.5, 1.0, 0xf3e8d2);
makeVillageHouse(-10.5, 1.2, 0xe7e5e4);

// Pagar Kayu di Samping Warung
for (let fx = -7.6; fx <= -4.4; fx += 0.45) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.08), counterMat);
    plank.position.set(fx, 0.68, 0.5);
    scene.add(plank);
}

// Pohon Low-Poly Icosahedron (Faceted Hijau Segar Persis Gambar!)
function makeLowPolyTree(x, z, scale = 1) {
    const t = new THREE.Group(); t.position.set(x, 0, z);
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 2.7 * scale, 7),
        new THREE.MeshPhongMaterial({ color: 0x6b4423, shininess: 4, flatShading: true })
    );
    trunk.position.y = 1.35 * scale; trunk.castShadow = true;
    const crownMat = new THREE.MeshPhongMaterial({ color: 0x5c9438, shininess: 5, flatShading: true });
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.38 * scale, 1), crownMat);
    c1.position.y = 3.1 * scale; c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 * scale, 1), crownMat);
    c2.position.set(0.65 * scale, 2.65 * scale, 0.3 * scale);
    t.add(trunk, c1, c2);
    scene.add(t);
}
[[-1.8, -12.6, 1.05], [6.4, -12.8, 1.1], [-11.2, -3.5, 1.15], [7.8, -2.5, 1.2], [-6.5, -1.2, 0.95], [14.5, -3.0, 1.25]].forEach(([tx, tz, ts]) => makeLowPolyTree(tx, tz, ts));

// =========================================================
// 5. SISTEM PELANGGAN HIDUP & ORANG LEWAT (6 KARAKTER BERBEDA-BEDA!)
// =========================================================
const customerRoot = new THREE.Group();
scene.add(customerRoot);
const passersbyRoot = new THREE.Group();
scene.add(passersbyRoot);

// ARCHETYPE NPC & POLA PESANAN SESUAI SPESIFIKASI TEKNIS BAGIAN 6!
const CUSTOMER_POOL = [
    {
        id: "pak_hendra", name: "Pak Hendra", role: "Warga Sekitar", archetype: "warga",
        sabarStars: 3, maxPatience: 75, kasbonChance: 0.0,
        favFoods: ["nasi_putih", "gorengan"], favDrinks: ["teh_manis", "esteh", null],
        quotes: ["Nasi putih hangat & gorengannya mantap betul!", "Pas banget buat makan warga kampung!"]
    },
    {
        id: "mas_aris", name: "Mas Aris", role: "Driver Ojek Online", archetype: "pekerja",
        sabarStars: 4, maxPatience: 75, kasbonChance: 0.0,
        favFoods: ["nasi_putih"], favDrinks: ["esteh", "kopi"],
        quotes: ["Alhamdulillah kenyang, siap narik penumpang lagi!", "Nasi putih hangat sama minumnya bikin segar!"]
    },
    {
        id: "ibu_ratna", name: "Ibu Ratna", role: "Warga Sekitar", archetype: "warga",
        sabarStars: 3, maxPatience: 75, kasbonChance: 0.0,
        favFoods: ["nasi_putih", "gorengan"], favDrinks: ["teh_manis", "esteh", null],
        quotes: ["Nasinya pulen dan hangat sekali!", "Makasih ya Juragan, keluarga di rumah suka!"]
    },
    {
        id: "rian", name: "Rian", role: "Pelajar SMA", archetype: "pelajar",
        sabarStars: 4, maxPatience: 75, kasbonChance: 0.0,
        favFoods: ["indomie"], favDrinks: ["esteh"],
        quotes: ["Mie hangat sama Es Teh paling juara sepulang sekolah!", "Mantap Bang, besok ngajak teman sekelas!"]
    },
    {
        id: "pak_supri", name: "Pak Supri", role: "Pak RT / Pekerja Senior", archetype: "pekerja",
        sabarStars: 5, maxPatience: 75, kasbonChance: 0.0,
        favFoods: ["nasi_putih"], favDrinks: ["kopi", "esteh"],
        quotes: ["Nasi Putih hangat dan Kopi Panasnya nikmat sekali!", "Warung tertata rapi, Pak RT bangga!"]
    },
    {
        id: "mas_joko", name: "Mas Joko", role: "Pekerja Proyek", archetype: "pekerja",
        sabarStars: 3, maxPatience: 75, kasbonChance: 0.0,
        favFoods: ["nasi_putih"], favDrinks: ["esteh", "kopi"],
        quotes: ["Nasi Putih pulen kenyang buat lanjut proyek!", "Tenaga langsung balik lagi, mantap Juragan!"]
    }
];

const LAUK_ORDER_POOL = ["lauk_ayam", "lauk_telur", "lauk_orek", "gorengan"];
function pickRandomLauk() {
    return LAUK_ORDER_POOL[Math.floor(Math.random() * LAUK_ORDER_POOL.length)];
}
function pickFirstReadyLauk() {
    return LAUK_ORDER_POOL.find(k => (state.stock && state.stock[k] || 0) > 0) || "lauk_ayam";
}

function buildOrderForArchetype(prof) {
    const isRain = state && state.weather === "hujan";
    const maybeAddKerupuk = (ord) => {
        if (!runtime.tutorialActive && state && state.raw && (state.raw.kerupuk_kaleng || 0) > 0 && Math.random() < 0.35) {
            if (!ord.includes("kerupuk_kaleng")) ord.push("kerupuk_kaleng");
        }
        return ord;
    };
    if (isRain) {
        // Cuaca Hujan Deras: pelanggan lebih banyak pesan Mie hangat, Kopi Panas & Teh Manis!
        const warmDrink = Math.random() < 0.55 ? "kopi" : "teh_manis";
        if (Math.random() < 0.52) return maybeAddKerupuk(["indomie", warmDrink]);
        return maybeAddKerupuk(["nasi_putih", pickRandomLauk(), warmDrink]);
    }
    if (prof.archetype === "pekerja") {
        const dr = Math.random() < 0.5 ? "esteh" : "kopi";
        return maybeAddKerupuk(["nasi_putih", pickRandomLauk(), dr]);
    }
    if (prof.archetype === "pelajar") {
        return maybeAddKerupuk(["indomie", "esteh"]);
    }
    // Warga Sekitar: Nasi Putih + 1 Lauk spesifik (65%) atau Lauk/Gorengan saja (35%) + opsional minuman
    const lauk = pickRandomLauk();
    const order = Math.random() < 0.65 ? ["nasi_putih", lauk] : [lauk];
    const drRoll = Math.random();
    if (drRoll < 0.35) order.push("teh_manis");
    else if (drRoll < 0.70) order.push("esteh");
    return maybeAddKerupuk(order);
}

function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function nextCustomerProfile(forcedId = null) {
    if (forcedId) {
        const found = CUSTOMER_POOL.find(c => c.id === forcedId);
        if (found) {
            runtime.lastCustomerId = found.id;
            return found;
        }
    }
    if (runtime.customerDeck.length === 0) {
        let deck = shuffleArray(CUSTOMER_POOL);
        if (deck[0].id === runtime.lastCustomerId && deck.length > 1) {
            [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
        }
        runtime.customerDeck = deck;
    }
    const next = runtime.customerDeck.shift();
    runtime.lastCustomerId = next.id;
    return next;
}

function spawnCustomer(forcedId = null) {
    if (runtime.activeCustomer) return;
    const prof = nextCustomerProfile(forcedId);
    const order = buildOrderForArchetype(prof);

    const mesh = buildCharacterMesh(prof.id);
    mesh.position.set(-0.4, 0, -4.2);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.9, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.95; hit.userData.highlightMesh = mesh.userData.torso;
    registerInteractable(hit, {
        type: "customer", keyCap: "[E]",
        worldLabel: () => `${prof.name} (${formatOrderText(runtime.activeCustomer ? runtime.activeCustomer.order : order)})`,
        title: `Sajikan ke ${prof.name}`,
        sub: () => formatOrderText(runtime.activeCustomer ? runtime.activeCustomer.order : [])
    });
    mesh.add(hit);
    customerRoot.add(mesh);

    const maxPat = prof.maxPatience || 75;
    const isTakeaway = !runtime.tutorialActive && (state.level || 1) >= 10 && (!state.takeawayTutorialDone ? true : (Math.random() < 0.35));
    runtime.activeCustomer = {
        id: prof.id, name: prof.name, role: prof.role,
        sabarStars: prof.sabarStars || 3, quotes: prof.quotes,
        order, patience: maxPat, maxPatience: maxPat,
        isKasbon: false,
        isTakeaway,
        mesh, hit, targetX: -0.35, targetZ: -0.86, walkCycle: 0
    };
    if (isTakeaway && !state.takeawayTutorialDone) {
        runtime.activeMiniGuide = "takeaway";
        toast("🛍️ Pelanggan ini minta DIBUNGKUS (Takeaway)! Ikuti panduan singkat di kanan layar.");
    }
}

function spawnQueuedCustomer() {
    if (!runtime.warungOpen || runtime.tutorialActive) return;
    const maxQ = runtime.crowdPhase === "ramai" ? 3 : runtime.crowdPhase === "normal" ? 2 : 1;
    if (runtime.customerQueue.length >= maxQ) return;

    const freeSit = WAITING_SPOTS.filter(s => s.type === "sit" && !s.occupant);
    const freeStand = WAITING_SPOTS.filter(s => s.type === "stand" && !s.occupant);
    let spot = null;
    if (freeSit.length > 0 && (freeStand.length === 0 || Math.random() < 0.68)) {
        spot = freeSit[Math.floor(Math.random() * freeSit.length)];
    } else if (freeStand.length > 0) {
        spot = freeStand[Math.floor(Math.random() * freeStand.length)];
    }
    if (!spot) return;

    const prof = nextCustomerProfile();
    const mesh = buildCharacterMesh(prof.id);
    mesh.position.set(spot.x + (Math.random() < 0.5 ? -1.4 : 1.4), 0, -4.4);
    customerRoot.add(mesh);

    const waitSec = 120 + Math.random() * 60; // Durasi tunggu antrean: 2–3 menit (120–180 detik)
    const qItem = {
        prof,
        mesh,
        spot,
        arrived: false,
        waitTimer: waitSec,
        maxWaitTimer: waitSec,
        walkCycle: 0
    };
    spot.occupant = qItem;
    runtime.customerQueue.push(qItem);
}

function promoteNextQueuedCustomer() {
    if (runtime.activeCustomer || runtime.customerQueue.length === 0) return false;
    const q = runtime.customerQueue.shift();
    if (q.spot) q.spot.occupant = null;
    setCharacterSeated(q.mesh, false);

    const prof = q.prof;
    const order = buildOrderForArchetype(prof);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.0;
    hit.userData.highlightMesh = q.mesh.userData.torso || q.mesh;
    registerInteractable(hit, {
        type: "customer", keyCap: "[E]",
        worldLabel: () => `${prof.name} (${formatOrderText(order)})`,
        title: `Layani ${prof.name}`,
        sub: () => `Pesanan: ${formatOrderText(order)}`
    });
    q.mesh.add(hit);

    const maxPat = prof.maxPatience || 75;
    runtime.activeCustomer = {
        id: prof.id, name: prof.name, role: prof.role,
        sabarStars: prof.sabarStars || 3, quotes: prof.quotes,
        order, patience: maxPat, maxPatience: maxPat,
        isKasbon: false,
        mesh: q.mesh, hit, targetX: -0.35, targetZ: -0.86, walkCycle: 0
    };
    return true;
}

// FREKUENSI KEDATANGAN PELANGGAN SESUAI SPESIFIKASI BAGIAN 6!
// Jam Ramai / Rush Hour (11.30–13.30 & 18.00–20.00): 10–15 detik
// Jam Sepi (07.00–11.00 & 14.00–17.00): 25–40 detik
function getNextSpawnDelay() {
    const m = state.minute;
    const isRush = (m >= 690 && m <= 810) || (m >= 1080 && m <= 1200);
    const isQuiet = (m >= 420 && m < 660) || (m >= 840 && m <= 1020);
    if (isRush) {
        runtime.crowdPhase = "ramai";
        return 10 + Math.random() * 5;
    }
    if (isQuiet) {
        runtime.crowdPhase = "sepi";
        return 25 + Math.random() * 15;
    }
    runtime.crowdPhase = "normal";
    return 16 + Math.random() * 8;
}

function updateCrowdPhase(dt) {
    const m = state.minute;
    if ((m >= 690 && m <= 810) || (m >= 1080 && m <= 1200)) runtime.crowdPhase = "ramai";
    else if ((m >= 420 && m < 660) || (m >= 840 && m <= 1020)) runtime.crowdPhase = "sepi";
    else runtime.crowdPhase = "normal";
}

function sendCustomerToDineOutside() {
    if (!runtime.activeCustomer) return false;
    const freeTable = DINING_TABLES.find(t => !t.occupant && !t.dirty);
    if (!freeTable) return false;
    const c = runtime.activeCustomer;
    const idx = interactables.indexOf(c.hit);
    if (idx !== -1) interactables.splice(idx, 1);

    const totalEat = 10.0 + Math.random() * 4.5;
    const diner = {
        name: c.name,
        order: [...(c.order || [])],
        mesh: c.mesh,
        table: freeTable,
        phase: "to_table",
        eatTimer: totalEat,
        maxEatTimer: totalEat,
        walkCycle: 0
    };
    freeTable.occupant = diner;
    runtime.diningCustomers.push(diner);
    runtime.activeCustomer = null;
    document.getElementById("customerTag").classList.add("hidden");
    return true;
}

const OJOL_DRIVERS = ["Bang Dedi", "Mas Aris", "Bang Hendra", "Mas Rizky", "Bang Agus"];
function calcOnlineOrderReward(orderArr) {
    const base = (orderArr || []).reduce((sum, id) => sum + (ITEMS[id] ? ITEMS[id].price : 0), 0);
    // Harga menu online +15% dari dine-in, dipotong komisi aplikasi 10%
    return Math.round(base * 1.15 * 0.90);
}
function isOnlineBagExactMatch(bagItems, orderArr) {
    const a = [...(bagItems || [])].sort();
    const b = [...(orderArr || [])].sort();
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
}
function generateOjolOrder() {
    const presets = [
        ["nasi_putih", "lauk_ayam", "esteh"],
        ["nasi_putih", "lauk_telur", "kopi"],
        ["nasi_putih", "lauk_orek", "esteh"],
        ["nasi_putih", "gorengan", "teh_manis"],
        ["indomie", "esteh"],
        ["indomie", "kopi"]
    ];
    const pick = presets[Math.floor(Math.random() * presets.length)];
    state.onlineOrderSeq = (state.onlineOrderSeq || 100) + 1;
    const oj = runtime.ojol;
    oj.orderId = `#OJ-${state.onlineOrderSeq}`;
    oj.driverName = OJOL_DRIVERS[Math.floor(Math.random() * OJOL_DRIVERS.length)];
    oj.order = [...pick];
    oj.packedItems = [];
    oj.bagSealed = false;
    oj.reward = calcOnlineOrderReward(pick);
    oj.maxTimer = 80;
    oj.timer = 80;
    runtime.holdingOnlineBag = null;
    if (typeof opBagGrp !== "undefined") opBagGrp.visible = false;
    if (typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
    playSfx("tingnong");
    toast(`🔔 Ting-nong! Orderan Online Masuk (${oj.orderId}) • Driver: ${oj.driverName} (${formatOrderText(oj.order)})!`);
}

function sendCustomerWalkingAway(happy = true) {
    if (!runtime.activeCustomer) return;
    const c = runtime.activeCustomer;
    const idx = interactables.indexOf(c.hit);
    if (idx !== -1) interactables.splice(idx, 1);

    const exitDir = Math.random() < 0.5 ? -1 : 1;
    runtime.departingCustomers.push({
        mesh: c.mesh,
        dir: exitDir,
        phase: "to_road",
        walkCycle: 0
    });
    runtime.activeCustomer = null;
    document.getElementById("customerTag").classList.add("hidden");
}

// ORANG LEWAT DI TROTOAR DEPAN & SEBERANG WARUNG (TIAP ORANG BERBEDA-BEDA!)
const PASSERBY_IDS = ["pak_hendra", "mas_aris", "ibu_ratna", "rian", "pak_supri", "mas_joko"];
function pickDistinctPasserbyId() {
    const activeIds = new Set(runtime.passersby.map(p => p.presetId));
    let candidates = PASSERBY_IDS.filter(id => !activeIds.has(id) && id !== runtime.lastPasserbyId);
    if (candidates.length === 0) candidates = PASSERBY_IDS.filter(id => !activeIds.has(id));
    if (candidates.length === 0) candidates = PASSERBY_IDS;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    runtime.lastPasserbyId = chosen;
    return chosen;
}

function spawnPasserby(initialX = null, laneIndex = null) {
    const presetId = pickDistinctPasserbyId();
    const mesh = buildCharacterMesh(presetId);
    const lane = laneIndex !== null ? laneIndex : (Math.random() < 0.6 ? 0 : 1);
    // Jalur 0: trotoar depan warung (z = -4.95), Jalur 1: trotoar seberang jalan (z = -9.85)
    const zPos = lane === 0 ? -4.95 : -9.85;
    const dir = lane === 0 ? (Math.random() < 0.5 ? 1 : -1) : (Math.random() < 0.5 ? -1 : 1);
    const startX = initialX !== null ? initialX : (dir > 0 ? -22 - Math.random() * 6 : 22 + Math.random() * 6);
    const speed = 1.45 + Math.random() * 0.75;

    mesh.position.set(startX, 0, zPos);
    mesh.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    passersbyRoot.add(mesh);

    runtime.passersby.push({
        presetId, mesh, dir, speed, lane,
        walkCycle: Math.random() * Math.PI * 2
    });
}

function initPassersby() {
    // Munculkan 4 karakter berbeda langsung di sepanjang jalan depan & seberang warung
    const startLayout = [
        { x: -11.5, lane: 0 },
        { x: 9.5, lane: 0 },
        { x: -4.0, lane: 1 },
        { x: 14.0, lane: 1 }
    ];
    startLayout.forEach(s => spawnPasserby(s.x, s.lane));
}

function setCharacterSeated(mesh, isSeated) {
    if (!mesh || !mesh.userData) return;
    const legs = mesh.userData.legs;
    const arms = mesh.userData.arms;
    const baseArm = mesh.userData.armBaseRot || [0, 0];
    if (isSeated) {
        if (legs) {
            legs[0].rotation.x = -1.42;
            legs[1].rotation.x = -1.42;
        }
        if (arms) {
            arms[0].rotation.x = -0.78;
            arms[1].rotation.x = -0.95;
        }
    } else {
        mesh.position.y = 0;
        if (legs) {
            legs[0].rotation.x = 0;
            legs[1].rotation.x = 0;
        }
        if (arms) {
            arms[0].rotation.x = baseArm[0];
            arms[1].rotation.x = baseArm[1];
        }
    }
}

function animateCharacterWalk(mesh, walkCycle, isWalking) {
    if (!mesh || !mesh.userData) return;
    const legs = mesh.userData.legs;
    const arms = mesh.userData.arms;
    const baseArm = mesh.userData.armBaseRot || [0, 0];
    if (isWalking) {
        const swing = Math.sin(walkCycle) * 0.48;
        if (legs) {
            legs[0].rotation.x = swing;
            legs[1].rotation.x = -swing;
        }
        if (arms) {
            arms[0].rotation.x = baseArm[0] - swing * 0.55;
            arms[1].rotation.x = baseArm[1] + swing * 0.55;
        }
    } else {
        if (legs) {
            legs[0].rotation.x = 0;
            legs[1].rotation.x = 0;
        }
        if (arms) {
            arms[0].rotation.x = baseArm[0];
            arms[1].rotation.x = baseArm[1];
        }
    }
}

function formatOrderText(arr) { return (arr || []).map(id => (ITEMS[id] ? ITEMS[id].name : id)).join(" & "); }
function getComposedPlateMenu() {
    const rpList = runtime.rightPlate || [];
    if (rpList.length === 0) return null;
    if (rpList.includes("indomie")) return "indomie";
    if (rpList.includes("nasi_putih")) return "nasi_putih";
    if (rpList.includes("gorengan") && rpList.length === 1) return "gorengan";
    return rpList[0];
}
function getHeldItemsList() {
    const arr = [];
    const plateMenu = getComposedPlateMenu();
    if (plateMenu) arr.push(plateMenu);
    if (runtime.leftHand) arr.push(runtime.leftHand);
    return arr;
}
function evaluateOrderSubmission(orderArr) {
    const rp = runtime.rightPlate || [];
    const drinkMenu = runtime.leftHand; // null | "teh_manis" | "esteh" | "kopi" | "teh_tawar"
    const ord = orderArr || [];
    const needRice = ord.includes("nasi_putih");
    const needMie = ord.includes("indomie");
    const reqLauks = ord.filter(id => ITEMS[id] && ITEMS[id].isLauk);
    const needAnyFood = needRice || needMie || reqLauks.length > 0;
    const reqDrink = ord.find(id => id === "teh_manis" || id === "esteh" || id === "kopi") || null;

    const hasRice = rp.includes("nasi_putih");
    const hasMie = rp.includes("indomie");
    const heldLauks = rp.filter(id => ITEMS[id] && ITEMS[id].isLauk);
    const hasAnyFood = rp.length > 0;

    if (!hasAnyFood && !drinkMenu) {
        return { status: "empty" };
    }

    // 1. Cek Minuman belum lengkap (tanpa penalti!)
    if ((reqDrink === "teh_manis" || reqDrink === "esteh") && drinkMenu === "teh_tawar") {
        return { status: "incomplete", msg: "⚠️ Pesanan belum lengkap! Teh belum diberi Gula Pasir — tambahkan Gula di Toples Gula!" };
    }
    if (reqDrink === "esteh" && drinkMenu === "teh_manis") {
        return { status: "incomplete", msg: "⚠️ Pesanan belum lengkap! Pelanggan memesan Es Teh — tambahkan Es Batu dari Kulkas Es!" };
    }

    // 2. Cek apakah ada item berlebih / SALAH di piring atau minuman
    const wrongItems = [];
    rp.forEach(id => {
        if (!ord.includes(id)) wrongItems.push(id);
    });
    const hasWrongDrink = (Boolean(drinkMenu) && drinkMenu !== reqDrink);
    if (hasWrongDrink) wrongItems.push(drinkMenu);

    let hasWrongFood = false;
    if (!needAnyFood && hasAnyFood) hasWrongFood = true;
    else if (needMie && hasAnyFood && (!hasMie || rp.length > 1)) hasWrongFood = true;
    else if (!needMie && hasMie) hasWrongFood = true;
    else if (!needRice && hasRice) hasWrongFood = true;
    else if (heldLauks.some(l => !reqLauks.includes(l))) hasWrongFood = true;

    const allRequestedPresent =
        (!needRice || hasRice) &&
        (!needMie || hasMie) &&
        reqLauks.every(l => heldLauks.includes(l)) &&
        (!reqDrink || drinkMenu === reqDrink);

    const wrongNames = wrongItems.map(id => ITEMS[id] ? ITEMS[id].name : id).join(", ");

    if (hasWrongFood || hasWrongDrink) {
        if (allRequestedPresent && wrongItems.length > 0) {
            return {
                status: "extra",
                wrongItems,
                msg: `⚠️ Ada item berlebih yang tidak dipesan (${wrongNames})! Taruh di Meja Saji atau buang [R], lalu sajikan hanya ${formatOrderText(ord)}.`
            };
        }
        return { status: "wrong", wrongItems, wrongNames };
    }

    // 3. Cek item yang masih KURANG (belum lengkap, tanpa penalti!)
    if (needRice && !hasRice) {
        return { status: "incomplete", msg: "⚠️ Pesanan belum lengkap! Ambil Nasi Putih dari Magic Com ke piring!" };
    }
    if (needMie && !hasMie) {
        return { status: "incomplete", msg: "⚠️ Pesanan belum lengkap! Siapkan Mie Goreng / Rebus untuk pelanggan ini!" };
    }
    const missingLauk = reqLauks.find(l => !heldLauks.includes(l));
    if (missingLauk) {
        return { status: "incomplete", msg: `⚠️ Pesanan belum lengkap! Tambahkan ${ITEMS[missingLauk].name} dari Etalase Lauk ke piring!` };
    }
    if (reqDrink && !drinkMenu) {
        return { status: "incomplete", msg: `⚠️ Pesanan belum lengkap! Siapkan juga ${ITEMS[reqDrink].name} untuk pelanggan ini!` };
    }
    return { status: "matched" };
}
function checkOrderMatched(orderArr) {
    return evaluateOrderSubmission(orderArr).status === "matched";
}

// =========================================================
// 6. TANGAN FIRST-PERSON DETAIL (ES TEH SEDOTAN & PIRING GORENGAN)
// =========================================================
const handsCanvas = document.getElementById("handsCanvas");
const hctx = handsCanvas.getContext("2d");
const HELD_FOOD_IMGS = {};
[
    ["gorengan", ["assets/gorengan.jpg", "gorengan.jpg"]],
    ["tahu", ["assets/tahu_tempe.jpg", "tahu_tempe.jpg"]],
    ["nasi", ["assets/nasi.jpg", "nasi.jpg"]],
    ["nasi_half", ["assets/nasi.jpg", "nasi.jpg"]],
    ["kerupuk", ["assets/kerupuk.jpg", "kerupuk.jpg"]]
].forEach(([key, candidates]) => {
    const img = new Image();
    let idx = 0;
    img._ready = false;
    img.onload = () => { if (img.naturalWidth > 0) img._ready = true; };
    img.onerror = () => {
        idx++;
        if (idx < candidates.length) img.src = candidates[idx];
    };
    img.src = candidates[0];
    HELD_FOOD_IMGS[key] = img;
});

function drawFoodPhotoOnPlate(ctx, img, cx, cy, rx, ry, cropRect = null) {
    if (!img || !img._ready || !img.complete || img.naturalWidth === 0) return false;
    try {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        const dw = rx * 2.12, dh = ry * 2.12;
        let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        if (cropRect) {
            sx = img.naturalWidth * cropRect.x;
            sy = img.naturalHeight * cropRect.y;
            sw = img.naturalWidth * cropRect.w;
            sh = img.naturalHeight * cropRect.h;
        } else {
            const imgAspect = img.naturalWidth / img.naturalHeight;
            const boxAspect = dw / dh;
            if (imgAspect > boxAspect) {
                sw = img.naturalHeight * boxAspect;
                sx = (img.naturalWidth - sw) * 0.5;
            } else {
                sh = img.naturalWidth / boxAspect;
                sy = (img.naturalHeight - sh) * 0.5;
            }
        }
        ctx.drawImage(img, sx, sy, sw, sh, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
        ctx.restore();
    } catch (e) {
        try { ctx.restore(); } catch (_) { }
        return false;
    }

    // Rim lembut agar foto menyatu mulus dengan piring keramik
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return true;
}
let handsLogicalW = window.innerWidth;
let handsLogicalH = Math.floor(window.innerHeight * 0.58);
let handsDpr = 1;
let handsScale = 1;
let handsWasEmpty = false;
function resizeHands() {
    const vw = window.innerWidth, vh = window.innerHeight;
    handsScale = (vw < 780 || vh < 520) ? 1.38 : 1;
    handsDpr = 1;
    handsWasEmpty = false;
    handsLogicalW = Math.floor(vw * handsScale);
    handsLogicalH = Math.floor(vh * 0.58 * handsScale);
    handsCanvas.width = vw;
    handsCanvas.height = Math.floor(vh * 0.58);
    if (handsCanvas.style) {
        handsCanvas.style.width = vw + "px";
        handsCanvas.style.height = Math.floor(vh * 0.58) + "px";
    }
}
resizeHands();

function drawHeldKettle(ctx, sx, sy, tiltRad = 0, pouring = false) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(tiltRad);

    // Pegangan melengkung hitam di ATAS teko (persis teko 3D di kompor!)
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, -34, 30, Math.PI, 0);
    ctx.stroke();

    // Corong miring meruncing di kiri teko (persis kettleSpout 3D!)
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.lineTo(-64, -22);
    ctx.lineTo(-56, -30);
    ctx.lineTo(-30, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Badan teko aluminium mengerucut (bawah lebar, atas lebih ramping — persis kettleBody 3D!)
    const kg = ctx.createLinearGradient(-44, 0, 44, 0);
    kg.addColorStop(0, "#cbd5e1");
    kg.addColorStop(0.35, "#f8fafc");
    kg.addColorStop(0.75, "#94a3b8");
    kg.addColorStop(1, "#64748b");
    ctx.fillStyle = kg;
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-34, -30);
    ctx.lineTo(34, -30);
    ctx.lineTo(44, 30);
    ctx.quadraticCurveTo(44, 36, 36, 36);
    ctx.lineTo(-36, 36);
    ctx.quadraticCurveTo(-44, 36, -44, 30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Tutup atas teko bertingkat + kenop tutup (persis kettleLid 3D!)
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(-26, -30);
    ctx.lineTo(-22, -40);
    ctx.lineTo(22, -40);
    ctx.lineTo(26, -30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.roundRect(-7, -46, 14, 7, 3); ctx.fill();

    // Jari tangan memegang pegangan atas teko
    ctx.fillStyle = "#dead87";
    ctx.beginPath(); ctx.roundRect(-14, -71, 28, 15, 7); ctx.fill();

    ctx.restore();

    // Uap & kucuran air panas
    const t = performance.now() * 0.008;
    if (pouring) {
        ctx.strokeStyle = "rgba(224, 242, 254, 0.90)";
        ctx.lineWidth = 8; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx - 64, sy + 18);
        ctx.quadraticCurveTo(sx - 82 + Math.sin(t) * 4, sy + 68, sx - 78, sy + 132);
        ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 2.4;
    const steamX = pouring ? sx - 74 : sx - 62;
    const steamY = pouring ? sy + 44 : sy - 34;
    for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        ctx.arc(steamX + Math.sin(t + s) * 5, steamY - s * 14, 5, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function drawFirstPersonHands() {
    const hasHandContent = !runtime.inMenu && Boolean(
        runtime.handActionAnim ||
        runtime.leftHand ||
        runtime.rightPlate.length > 0 ||
        runtime.holdingEmptyPlate ||
        runtime.dirtyDishesCount > 0 ||
        runtime.cleanDishesCount > 0 ||
        runtime.prepTool ||
        runtime.holdingStyrofoam ||
        runtime.holdingPlasticCup ||
        runtime.holdingTakeawayWrap ||
        runtime.holdingOnlineBag ||
        runtime.heldPrepDrink
    );
    if (!hasHandContent) {
        if (!handsWasEmpty) {
            if (hctx.setTransform) hctx.setTransform(1, 0, 0, 1, 0, 0);
            hctx.clearRect(0, 0, handsCanvas.width, handsCanvas.height);
            handsWasEmpty = true;
        }
        return;
    }
    handsWasEmpty = false;
    const w = handsLogicalW, h = handsLogicalH;
    if (hctx.setTransform) hctx.setTransform(1 / handsScale, 0, 0, 1 / handsScale, 0, 0);
    hctx.clearRect(0, 0, w, h);

    const bobX = Math.cos(runtime.bobPhase) * 4.5;
    const bobY = Math.abs(Math.sin(runtime.bobPhase)) * 5.5;
    const pushY = -runtime.handAnimPush * 38 + runtime.handPickupBounce * 26;

    // Animasi Tangan First-Person Memotong Lauk dengan Pisau di Talenan!
    if (runtime.handActionAnim === "chop_lauk") {
        const nowMs = performance.now() * 0.001;
        const chopWave = Math.abs(Math.sin(nowMs * 13));
        const rx = Math.min(w - 140, w * 0.68);
        const ry = h - 42 - chopWave * 56;
        hctx.save();
        hctx.translate(rx, ry);
        hctx.rotate(-0.22 + chopWave * 0.34);
        // Bilah pisau dapur mengilap
        hctx.fillStyle = "#e2e8f0";
        hctx.beginPath();
        hctx.moveTo(-135, -18);
        hctx.lineTo(-10, -24);
        hctx.lineTo(-10, 14);
        hctx.lineTo(-125, 10);
        hctx.closePath();
        hctx.fill();
        hctx.fillStyle = "#f8fafc";
        hctx.fillRect(-125, 6, 115, 5);
        // Gagang pisau hitam
        hctx.fillStyle = "#1e293b";
        hctx.fillRect(-12, -16, 62, 24);
        // Tangan kanan menggenggam gagang
        hctx.fillStyle = "#d59b74";
        hctx.beginPath();
        hctx.roundRect(14, -22, 54, 42, 14);
        hctx.fill();
        hctx.fillRect(46, -12, 85, 36);
        hctx.restore();
        return;
    }

    // Animasi Tangan First-Person Membawa Bahan Lauk Mentah dari Bawah Meja ke Talenan!
    if (runtime.prepTool === "raw_lauk" && runtime.heldRawLaukDish) {
        const dId = runtime.heldRawLaukDish;
        const rx = Math.min(w - 150, w * 0.68) + bobX;
        const ry = h - 38 + bobY + pushY;
        hctx.save();
        hctx.translate(rx, ry);
        // Lengan kanan
        hctx.fillStyle = "#d59b74";
        hctx.beginPath();
        hctx.moveTo(85, 70);
        hctx.lineTo(24, -46);
        hctx.lineTo(-24, -18);
        hctx.lineTo(18, 70);
        hctx.closePath();
        hctx.fill();
        // Wadah bahan mentah yang dipegang
        hctx.fillStyle = dId === "lauk_ayam" ? "#0284c7" : dId === "lauk_telur" ? "#d97706" : dId === "gorengan" ? "#16a34a" : "#9333ea";
        hctx.beginPath();
        hctx.roundRect(-72, -88, 126, 48, 10);
        hctx.fill();
        // Isi bahan mentah di atas wadah
        if (dId === "lauk_ayam") {
            hctx.fillStyle = "#fca5a5";
            [-36, -6, 24].forEach(ox => { hctx.beginPath(); hctx.ellipse(ox, -90, 22, 14, -0.15, 0, Math.PI * 2); hctx.fill(); });
        } else if (dId === "lauk_telur") {
            hctx.fillStyle = "#fef3c7";
            [-34, -8, 18].forEach(ox => { hctx.beginPath(); hctx.ellipse(ox, -92, 13, 17, 0, 0, Math.PI * 2); hctx.fill(); });
        } else if (dId === "gorengan") {
            hctx.fillStyle = "#fef9c3";
            hctx.fillRect(-52, -104, 42, 22);
            hctx.fillStyle = "#f97316";
            hctx.beginPath(); hctx.arc(16, -92, 16, 0, Math.PI * 2); hctx.fill();
        } else {
            hctx.fillStyle = "#fde68a";
            hctx.fillRect(-54, -104, 44, 22);
            hctx.fillStyle = "#22c55e";
            hctx.beginPath(); hctx.ellipse(14, -92, 24, 15, 0, 0, Math.PI * 2); hctx.fill();
        }
        hctx.restore();
    }

    // 1. TANGAN KIRI: MINUMAN SESUAI YANG DIAMBIL (ES TEH ATAU KOPI HITAM!)
    if (runtime.leftHand) {
        hctx.save();
        const lx = Math.max(140, w * 0.28) + bobX;
        const ly = h - 22 + bobY + pushY;

        // Lengan bawah kiri
        hctx.fillStyle = "#d59b74";
        hctx.beginPath();
        hctx.moveTo(lx - 105, h + 35);
        hctx.lineTo(lx - 26, ly - 68);
        hctx.lineTo(lx + 18, ly - 32);
        hctx.lineTo(lx - 35, h + 35);
        hctx.closePath();
        hctx.fill();

        if (runtime.leftHand === "esteh" || runtime.leftHand === "teh_manis" || runtime.leftHand === "teh_tawar") {
            const isIced = runtime.leftHand === "esteh";
            const isTawar = runtime.leftHand === "teh_tawar";
            const gx = lx - 28, gy = ly - 188, gw = 76, gh = 148;
            if (isIced) {
                // Sedotan Putih Miring keluar dari gelas Es Teh
                hctx.strokeStyle = "#f1f5f9";
                hctx.lineWidth = 5.5;
                hctx.lineCap = "round";
                hctx.beginPath();
                hctx.moveTo(gx + 14, gy - 32);
                hctx.lineTo(gx + 34, gy + 55);
                hctx.stroke();
            }

            // Dinding Gelas Bening
            hctx.fillStyle = "rgba(240, 249, 255, 0.28)";
            hctx.beginPath();
            hctx.moveTo(gx, gy); hctx.lineTo(gx + gw, gy);
            hctx.lineTo(gx + gw - 10, gy + gh); hctx.lineTo(gx + 10, gy + gh);
            hctx.closePath();
            hctx.fill();

            // Cairan Teh Amber
            const grad = hctx.createLinearGradient(gx, gy + 18, gx, gy + gh);
            grad.addColorStop(0, isTawar ? "rgba(234, 179, 8, 0.72)" : "rgba(217, 119, 36, 0.92)");
            grad.addColorStop(1, isTawar ? "rgba(180, 83, 9, 0.80)" : "rgba(124, 45, 18, 0.95)");
            hctx.fillStyle = grad;
            hctx.beginPath();
            hctx.moveTo(gx + 3, gy + 18); hctx.lineTo(gx + gw - 3, gy + 18);
            hctx.lineTo(gx + gw - 11, gy + gh - 5); hctx.lineTo(gx + 11, gy + gh - 5);
            hctx.closePath();
            hctx.fill();

            if (isIced) {
                // Es Batu Mengkilap
                [[13, 21, 18, 16], [36, 20, 19, 17], [24, 38, 18, 15]].forEach(([ix, iy, iw, ih]) => {
                    hctx.fillStyle = "rgba(255, 255, 255, 0.72)";
                    hctx.beginPath(); hctx.roundRect(gx + ix, gy + iy, iw, ih, 4); hctx.fill();
                });
            } else {
                // Uap Teh Hangat
                const t = performance.now() * 0.004;
                hctx.strokeStyle = "rgba(255, 255, 255, 0.45)"; hctx.lineWidth = 2.2;
                for (let s = -1; s <= 1; s++) {
                    const sx = gx + gw / 2 + s * 14, wave = Math.sin(t + s) * 4;
                    hctx.beginPath();
                    hctx.moveTo(sx, gy - 6);
                    hctx.quadraticCurveTo(sx + wave, gy - 24, sx - wave, gy - 42);
                    hctx.stroke();
                }
            }

            // Rim & Kilau Kaca Gelas
            hctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
            hctx.lineWidth = 2.5;
            hctx.beginPath();
            hctx.moveTo(gx, gy); hctx.lineTo(gx + gw, gy);
            hctx.lineTo(gx + gw - 10, gy + gh); hctx.lineTo(gx + 10, gy + gh);
            hctx.closePath();
            hctx.stroke();

            // Jari-jari tangan kiri memegang gelas
            hctx.fillStyle = "#dead87";
            for (let f = 0; f < 4; f++) {
                hctx.beginPath();
                hctx.roundRect(gx - 9, gy + 50 + f * 19, 26, 14, 7);
                hctx.fill();
            }
        } else {
            // KOPI HITAM: Cangkir Keramik Warung + Tatakan + Uap Panas!
            const cx = lx + 12, cy = ly - 108;
            // Tatakan / Lepek
            hctx.fillStyle = "#e2e8f0"; hctx.strokeStyle = "#94a3b8"; hctx.lineWidth = 2;
            hctx.beginPath(); hctx.ellipse(cx, cy + 44, 54, 16, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
            // Gagang Cangkir
            hctx.strokeStyle = "#f8fafc"; hctx.lineWidth = 8;
            hctx.beginPath(); hctx.arc(cx + 38, cy + 8, 16, -Math.PI * 0.45, Math.PI * 0.45); hctx.stroke();
            // Badan Cangkir Keramik Putih
            hctx.fillStyle = "#f8fafc"; hctx.strokeStyle = "#cbd5e1"; hctx.lineWidth = 2.5;
            hctx.beginPath();
            hctx.roundRect(cx - 38, cy - 32, 76, 74, [6, 6, 22, 22]);
            hctx.fill(); hctx.stroke();
            // Garis motif klasik warung
            hctx.fillStyle = "#78350f";
            hctx.fillRect(cx - 36, cy - 8, 72, 6);
            // Permukaan Kopi Hitam Pekat + Crema
            hctx.fillStyle = "#29140a";
            hctx.beginPath(); hctx.ellipse(cx, cy - 28, 33, 10, 0, 0, Math.PI * 2); hctx.fill();
            hctx.strokeStyle = "#92400e"; hctx.lineWidth = 2;
            hctx.beginPath(); hctx.ellipse(cx, cy - 28, 28, 7, 0, 0, Math.PI * 2); hctx.stroke();
            // Uap kopi hangat
            const t = performance.now() * 0.004;
            hctx.strokeStyle = "rgba(255, 255, 255, 0.48)"; hctx.lineWidth = 2.5;
            for (let s = -1; s <= 1; s++) {
                const sx = cx + s * 14, wave = Math.sin(t + s) * 5;
                hctx.beginPath();
                hctx.moveTo(sx, cy - 42);
                hctx.quadraticCurveTo(sx + wave, cy - 64, sx - wave, cy - 84);
                hctx.stroke();
            }
            // Jari memegang cangkir
            hctx.fillStyle = "#dead87";
            for (let f = 0; f < 3; f++) {
                hctx.beginPath();
                hctx.roundRect(cx - 46, cy - 8 + f * 17, 22, 13, 6);
                hctx.fill();
            }
        }
        hctx.restore();
    }

    // 2. TANGAN KANAN: PIRING MAKANAN / PIRING KOSONG / PIRING KOTOR-BERSIH / ALAT MASAK 3D / ANIMASI LAP & CUCI!
    const hasPlate = runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate;
    const hasDishes = runtime.dirtyDishesCount > 0 || runtime.cleanDishesCount > 0;
    const prepTool = runtime.prepTool;
    const actionAnim = runtime.handActionAnim;
    const wipeSwing = runtime.busyAction ? Math.sin(performance.now() * 0.026) * 44 : 0;
    const wipeLift = runtime.busyAction ? Math.cos(performance.now() * 0.026) * 14 : 0;

    if (hasPlate || hasDishes || prepTool || actionAnim) {
        hctx.save();
        const rx = Math.min(w - 150, w * 0.66) - bobX + wipeSwing;
        const ry = h - 20 + bobY + pushY + wipeLift;

        hctx.fillStyle = "#d59b74";
        hctx.beginPath();
        hctx.moveTo(rx + 120, h + 35);
        hctx.lineTo(rx - 14, ry - 78);
        hctx.lineTo(rx - 56, ry - 52);
        hctx.lineTo(rx + 40, h + 35);
        hctx.closePath();
        hctx.fill();

        if (hasPlate) {
            const px = rx - 58, py = ry - 98;
            // Piring Keramik Putih + Ring Dalam Abu Kebiruan
            hctx.fillStyle = "#f8fafc";
            hctx.strokeStyle = "#94a3b8";
            hctx.lineWidth = 3;
            hctx.beginPath(); hctx.ellipse(px, py, 98, 49, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
            hctx.strokeStyle = "#cbd5e1"; hctx.lineWidth = 2;
            hctx.beginPath(); hctx.ellipse(px, py + 2, 76, 36, 0, 0, Math.PI * 2); hctx.stroke();

            runtime.rightPlate.forEach((itemId, idx) => {
                const countOnPlate = runtime.rightPlate.length;
                const offX = countOnPlate > 1 ? (idx - (countOnPlate - 1) / 2) * (countOnPlate === 2 ? 40 : 32) : 0;
                const cx = px + offX, cy = py;

                const photoKey = itemId === "nasi_putih" ? "nasi" : itemId;
                const photoImg = HELD_FOOD_IMGS[photoKey];
                if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
                    const baseRx = itemId === "nasi_half" ? 54 : itemId === "kerupuk" ? 52 : 74;
                    const baseRy = itemId === "nasi_half" ? 27 : itemId === "kerupuk" ? 36 : 36;
                    const scale = countOnPlate === 1 ? 1.0 : countOnPlate === 2 ? 0.68 : 0.56;
                    const crop = itemId === "kerupuk" ? { x: 0.25, y: 0.14, w: 0.56, h: 0.50 } : null;
                    if (drawFoodPhotoOnPlate(hctx, photoImg, cx, cy, baseRx * scale, baseRy * scale, crop)) {
                        return;
                    }
                }

                if (itemId === "nasi" || itemId === "nasi_putih" || itemId === "nasi_half") {
                    // NASI PUTIH CETAK MANGKOK PULEN
                    const rxN = itemId === "nasi_half" ? 31 : 44;
                    const ryN = itemId === "nasi_half" ? 25 : 36;
                    // Bayangan lembut nasi di atas piring putih
                    hctx.fillStyle = "rgba(148, 163, 184, 0.34)";
                    hctx.beginPath(); hctx.ellipse(cx + 3, cy + 10, rxN + 4, ryN * 0.44, 0, 0, Math.PI * 2); hctx.fill();

                    // Bentuk kubah nasi cetak mangkok dengan gradasi putih-mutiara
                    const ng = hctx.createRadialGradient(cx - rxN * 0.28, cy - ryN * 0.45, 4, cx, cy, rxN * 1.15);
                    ng.addColorStop(0, "#ffffff");
                    ng.addColorStop(0.65, "#f8fafc");
                    ng.addColorStop(1, "#cbd5e1");
                    hctx.fillStyle = ng;
                    hctx.beginPath();
                    hctx.ellipse(cx, cy + 7, rxN, ryN * 0.38, 0, 0, Math.PI);
                    hctx.ellipse(cx, cy + 7, rxN, ryN, 0, Math.PI, 0);
                    hctx.closePath();
                    hctx.fill();

                    // Butiran-butiran nasi putih pulen menutupi seluruh kubah
                    const grainRows = itemId === "nasi" ? 6 : 4;
                    for (let row = 0; row < grainRows; row++) {
                        const t = row / grainRows;
                        const gy = cy + 6 - t * (ryN * 0.85);
                        const rowW = rxN * Math.sqrt(Math.max(0.08, 1 - t * t * 0.92)) * 0.92;
                        const count = Math.max(4, Math.round(rowW / 4.2));
                        for (let g = 0; g < count; g++) {
                            const gx = cx - rowW + (g / Math.max(1, count - 1)) * (rowW * 2);
                            const ang = ((row * 7 + g * 11) % 7 - 3) * 0.32;
                            hctx.fillStyle = gx > cx + rxN * 0.25 ? "#e2e8f0" : "#ffffff";
                            hctx.strokeStyle = "rgba(148, 163, 184, 0.42)";
                            hctx.lineWidth = 0.85;
                            hctx.beginPath();
                            hctx.ellipse(gx, gy + ((g % 3) - 1) * 1.8, 4.4, 2.0, ang, 0, Math.PI * 2);
                            hctx.fill(); hctx.stroke();
                        }
                    }
                } else if (itemId === "gorengan") {
                    // GORENGAN ANEKA KRISPI (PERSIS FOTO!): Tumpukan tahu isi/bakwan krispi + tempe tepung + kremesan!
                    // Sisi kiri: 3 potong tahu isi / bakwan tepung keriting renyah
                    [[-28, -8, -0.15], [-10, -16, 0.2], [-18, 8, -0.08]].forEach(([dx, dy, rot], k) => {
                        hctx.save(); hctx.translate(cx + dx, cy + dy); hctx.rotate(rot);
                        const gg = hctx.createRadialGradient(-4, -5, 2, 0, 0, 22);
                        gg.addColorStop(0, "#f5d796");
                        gg.addColorStop(0.55, "#d99438");
                        gg.addColorStop(1, "#9a5514");
                        hctx.fillStyle = gg; hctx.strokeStyle = "#85450e"; hctx.lineWidth = 1.6;
                        hctx.beginPath();
                        for (let a = 0; a < 14; a++) {
                            const ang = (a / 14) * Math.PI * 2;
                            const rr = (a % 2 === 0 ? 19 : 14) + ((a + k) % 3);
                            const px2 = Math.cos(ang) * rr, py2 = Math.sin(ang) * rr * 0.72;
                            if (a === 0) hctx.moveTo(px2, py2); else hctx.lineTo(px2, py2);
                        }
                        hctx.closePath(); hctx.fill(); hctx.stroke();
                        // Serpihan daun bawang & wortel
                        hctx.fillStyle = "#3f6212"; hctx.fillRect(-5, -3, 5, 3); hctx.fillRect(4, 2, 4, 3);
                        hctx.fillStyle = "#ea580c"; hctx.fillRect(-1, 3, 4, 2.5);
                        hctx.restore();
                    });
                    // Sisi kanan: 2 lembar tempe tepung / mendoan krispi tipis bergelombang
                    [[16, -8, -0.22], [22, 8, 0.16]].forEach(([dx, dy, rot]) => {
                        hctx.save(); hctx.translate(cx + dx, cy + dy); hctx.rotate(rot);
                        const mg = hctx.createLinearGradient(-20, -12, 20, 12);
                        mg.addColorStop(0, "#f3d189");
                        mg.addColorStop(0.6, "#d49136");
                        mg.addColorStop(1, "#a15c16");
                        hctx.fillStyle = mg; hctx.strokeStyle = "#85450e"; hctx.lineWidth = 1.6;
                        hctx.beginPath(); hctx.roundRect(-20, -12, 40, 24, 6); hctx.fill(); hctx.stroke();
                        hctx.fillStyle = "#3f6212"; hctx.fillRect(-10, -4, 6, 3); hctx.fillRect(5, 2, 6, 3);
                        hctx.restore();
                    });
                    // Kremesan tepung renyah & cabe rawit hijau
                    hctx.fillStyle = "#eab308";
                    [[-4, 18], [6, 16], [14, 19], [-24, 19]].forEach(([kx, ky]) => {
                        hctx.beginPath(); hctx.arc(cx + kx, cy + ky, 2.5, 0, Math.PI * 2); hctx.fill();
                    });
                    hctx.fillStyle = "#22c55e";
                    hctx.beginPath(); hctx.ellipse(cx + 32, cy + 16, 10, 3.8, -0.35, 0, Math.PI * 2); hctx.fill();
                } else if (itemId === "tahu" || itemId === "lauk_orek") {
                    // OREK TEMPE & SAYUR TUMIS HIJAU SEGAR
                    [[-18, -6, -0.2], [4, -10, 0.15], [-8, 8, 0.1], [14, 6, -0.15]].forEach(([dx, dy, rot]) => {
                        hctx.save(); hctx.translate(cx + dx, cy + dy); hctx.rotate(rot);
                        hctx.fillStyle = "#b45309"; hctx.strokeStyle = "#78350f"; hctx.lineWidth = 1.4;
                        hctx.beginPath(); hctx.roundRect(-10, -6, 20, 12, 3); hctx.fill(); hctx.stroke();
                        hctx.fillStyle = "#f59e0b";
                        hctx.beginPath(); hctx.arc(-4, 0, 2.2, 0, Math.PI * 2); hctx.arc(4, -1, 2.2, 0, Math.PI * 2); hctx.fill();
                        hctx.restore();
                    });
                    // Sayur tumis hijau & irisan cabai merah
                    hctx.strokeStyle = "#16a34a"; hctx.lineWidth = 3.5; hctx.lineCap = "round";
                    [[-20, 4, -6, -8], [-2, 12, 16, -4], [6, -12, 22, 4]].forEach(([x1, y1, x2, y2]) => {
                        hctx.beginPath(); hctx.moveTo(cx + x1, cy + y1); hctx.lineTo(cx + x2, cy + y2); hctx.stroke();
                    });
                    hctx.fillStyle = "#dc2626";
                    [[-6, -2], [10, 2]].forEach(([rx2, ry2]) => {
                        hctx.beginPath(); hctx.ellipse(cx + rx2, cy + ry2, 4.5, 2.2, 0.4, 0, Math.PI * 2); hctx.fill();
                    });
                } else if (itemId === "lauk_telur") {
                    // TELUR DADAR / TELUR BALADO
                    hctx.fillStyle = "#facc15"; hctx.strokeStyle = "#ca8a04"; hctx.lineWidth = 2;
                    hctx.beginPath(); hctx.ellipse(cx, cy + 2, 28, 19, -0.1, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                    hctx.fillStyle = "#fef9c3";
                    hctx.beginPath(); hctx.ellipse(cx - 2, cy, 17, 11, 0, 0, Math.PI * 2); hctx.fill();
                    hctx.fillStyle = "#dc2626";
                    hctx.beginPath(); hctx.ellipse(cx + 2, cy - 2, 15, 8, 0.2, 0, Math.PI * 2); hctx.fill();
                    hctx.fillStyle = "#ef4444";
                    hctx.beginPath(); hctx.ellipse(cx - 5, cy + 3, 9, 5, -0.2, 0, Math.PI * 2); hctx.fill();
                } else if (itemId === "indomie") {
                    // INDOMIE GORENG: Mie keriting keemasan + telur mata sapi + taburan daun bawang!
                    hctx.fillStyle = "#eab308"; hctx.strokeStyle = "#a16207"; hctx.lineWidth = 2;
                    hctx.beginPath(); hctx.ellipse(cx, cy + 2, 42, 22, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                    // Garis mie keriting
                    hctx.strokeStyle = "#ca8a04"; hctx.lineWidth = 2.2;
                    for (let m = -14; m <= 14; m += 7) {
                        hctx.beginPath();
                        hctx.moveTo(cx - 32, cy + m);
                        hctx.quadraticCurveTo(cx - 12, cy + m - 8, cx + 6, cy + m + 4);
                        hctx.quadraticCurveTo(cx + 22, cy + m - 6, cx + 34, cy + m);
                        hctx.stroke();
                    }
                    // Telur mata sapi di atas mie
                    hctx.fillStyle = "#ffffff"; hctx.strokeStyle = "#e2e8f0"; hctx.lineWidth = 1.5;
                    hctx.beginPath(); hctx.ellipse(cx + 6, cy - 8, 19, 13, 0.1, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                    hctx.fillStyle = "#f97316";
                    hctx.beginPath(); hctx.arc(cx + 8, cy - 9, 7.5, 0, Math.PI * 2); hctx.fill();
                    // Daun bawang hijau
                    hctx.fillStyle = "#16a34a";
                    [[-18, -4], [-8, 10], [22, 6], [-22, 8]].forEach(([dx, dy]) => hctx.fillRect(cx + dx, cy + dy, 5, 3));
                } else if (itemId === "kerupuk" || itemId === "kerupuk_kaleng") {
                    // KERUPUK KALENG PUTIH BERGELOMBANG
                    hctx.fillStyle = "#fef9c3"; hctx.strokeStyle = "#d97706"; hctx.lineWidth = 2;
                    hctx.beginPath();
                    for (let a = 0; a < 12; a++) {
                        const ang = (a / 12) * Math.PI * 2;
                        const rr = a % 2 === 0 ? 28 : 21;
                        const kx = cx + Math.cos(ang) * rr, ky = cy - 4 + Math.sin(ang) * rr * 0.72;
                        if (a === 0) hctx.moveTo(kx, ky); else hctx.lineTo(kx, ky);
                    }
                    hctx.closePath(); hctx.fill(); hctx.stroke();
                    hctx.strokeStyle = "#f59e0b"; hctx.lineWidth = 1.5;
                    hctx.beginPath(); hctx.arc(cx - 5, cy - 5, 8, 0, Math.PI * 2); hctx.stroke();
                    hctx.beginPath(); hctx.arc(cx + 8, cy - 2, 6, 0, Math.PI * 2); hctx.stroke();
                } else if (itemId === "ayam" || itemId === "lauk_ayam") {
                    // AYAM GORENG: Paha ayam krispi cokelat keemasan + ujung tulang putih + sambal!
                    hctx.save(); hctx.translate(cx, cy - 2); hctx.rotate(-0.22);
                    // Tulang paha putih
                    hctx.fillStyle = "#f8fafc"; hctx.strokeStyle = "#cbd5e1"; hctx.lineWidth = 1.5;
                    hctx.beginPath(); hctx.roundRect(14, -6, 26, 12, 5); hctx.fill(); hctx.stroke();
                    hctx.beginPath(); hctx.arc(38, -4, 5, 0, Math.PI * 2); hctx.arc(38, 4, 5, 0, Math.PI * 2); hctx.fill();
                    // Daging paha ayam goreng renyah
                    hctx.fillStyle = "#b45309"; hctx.strokeStyle = "#78350f"; hctx.lineWidth = 2;
                    hctx.beginPath(); hctx.ellipse(-6, 0, 29, 17, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                    hctx.fillStyle = "#d97706";
                    hctx.beginPath(); hctx.ellipse(-10, -4, 18, 9, 0, 0, Math.PI * 2); hctx.fill();
                    hctx.restore();
                    // Sambal merah
                    hctx.fillStyle = "#dc2626";
                    hctx.beginPath(); hctx.ellipse(cx + 28, cy + 12, 11, 6, 0, 0, Math.PI * 2); hctx.fill();
                }
            });

            // Uap Panas Mengepul Halus (hanya saat ada makanan hangat di piring)
            if (runtime.rightPlate.length > 0) {
                const t = performance.now() * 0.003;
                hctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
                hctx.lineWidth = 2.5;
                for (let s = -1; s <= 1; s++) {
                    const sx = px + s * 24;
                    const wave = Math.sin(t + s) * 6;
                    hctx.beginPath();
                    hctx.moveTo(sx, py - 30);
                    hctx.quadraticCurveTo(sx + wave, py - 54, sx - wave, py - 78);
                    hctx.stroke();
                }
            }

            // Ibu jari tangan kanan memegang bibir piring
            hctx.fillStyle = "#dead87";
            hctx.beginPath(); hctx.ellipse(px + 76, py + 2, 22, 11, -0.35, 0, Math.PI * 2); hctx.fill();
        } else if (actionAnim === "pour_hot") {
            // Animasi Teko Air Panas (persis bentuk 3D di kompor) Miring Menuangkan Air Panas Beruap!
            drawHeldKettle(hctx, rx - 58, ry - 118, -0.68, true);
        } else if (actionAnim === "pour_cold") {
            // Animasi Gelas Kaca Air Putih Miring Menuangkan Air Biasa!
            const sx = rx - 58, sy = ry - 118;
            hctx.save();
            hctx.translate(sx, sy);
            hctx.rotate(-0.72);
            hctx.fillStyle = "rgba(224, 242, 254, 0.35)"; hctx.strokeStyle = "rgba(255,255,255,0.88)"; hctx.lineWidth = 2.5;
            hctx.beginPath();
            hctx.moveTo(-30, -44); hctx.lineTo(30, -44); hctx.lineTo(24, 44); hctx.lineTo(-24, 44); hctx.closePath();
            hctx.fill(); hctx.stroke();
            hctx.fillStyle = "rgba(125, 211, 252, 0.65)";
            hctx.beginPath();
            hctx.moveTo(-28, -20); hctx.lineTo(28, -20); hctx.lineTo(23, 38); hctx.lineTo(-23, 38); hctx.closePath();
            hctx.fill();
            hctx.restore();
            // Aliran air putih jernih mengucur
            const t = performance.now() * 0.012;
            hctx.strokeStyle = "rgba(186, 230, 253, 0.92)"; hctx.lineWidth = 7; hctx.lineCap = "round";
            hctx.beginPath();
            hctx.moveTo(sx - 44, sy - 22);
            hctx.quadraticCurveTo(sx - 76 + Math.sin(t) * 4, sy + 35, sx - 72, sy + 125);
            hctx.stroke();
        } else if (actionAnim === "wash") {
            // Animasi Spons Sabun & Busa Gelembung saat Mencuci Piring!
            const sx = rx - 52, sy = ry - 110;
            hctx.fillStyle = "#facc15"; hctx.strokeStyle = "#ca8a04"; hctx.lineWidth = 2.5;
            hctx.beginPath(); hctx.roundRect(sx - 38, sy - 24, 76, 48, 12); hctx.fill(); hctx.stroke();
            hctx.fillStyle = "#16a34a"; hctx.fillRect(sx - 36, sy + 10, 72, 12);
            const t = performance.now() * 0.008;
            for (let b = 0; b < 7; b++) {
                const bx = sx - 45 + b * 16 + Math.sin(t + b) * 6;
                const by = sy - 34 - ((t * 18 + b * 14) % 45);
                hctx.fillStyle = "rgba(186, 230, 253, 0.78)"; hctx.strokeStyle = "#ffffff"; hctx.lineWidth = 1.5;
                hctx.beginPath(); hctx.arc(bx, by, 5 + (b % 3) * 3, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
            }
        } else if (actionAnim === "wipe") {
            // Animasi Kain Lap Biru saat Membereskan Meja!
            const sx = rx - 50, sy = ry - 108;
            hctx.fillStyle = "#38bdf8"; hctx.strokeStyle = "#0284c7"; hctx.lineWidth = 2.5;
            hctx.beginPath(); hctx.roundRect(sx - 44, sy - 26, 88, 52, 14); hctx.fill(); hctx.stroke();
            hctx.fillStyle = "rgba(255,255,255,0.4)";
            hctx.fillRect(sx - 30, sy - 14, 60, 8);
        } else if (hasDishes) {
            // Tumpukan Piring Kotor / Bersih di Tangan Kanan!
            const px = rx - 56, py = ry - 94;
            const count = Math.max(1, runtime.dirtyDishesCount || runtime.cleanDishesCount);
            const isClean = runtime.cleanDishesCount > 0 && runtime.dirtyDishesCount === 0;
            for (let d = 0; d < count; d++) {
                const dy = py - d * 14;
                hctx.fillStyle = isClean ? "#ffffff" : "#e2e8f0";
                hctx.strokeStyle = isClean ? "#38bdf8" : "#94a3b8"; hctx.lineWidth = 2.5;
                hctx.beginPath(); hctx.ellipse(px, dy, 84, 36, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                if (!isClean) {
                    hctx.fillStyle = "rgba(146, 64, 14, 0.55)";
                    hctx.beginPath(); hctx.ellipse(px - 12, dy - 2, 22, 10, 0.3, 0, Math.PI * 2); hctx.fill();
                }
            }
            if (isClean) {
                hctx.fillStyle = "#fde047"; hctx.font = "bold 20px sans-serif";
                hctx.fillText("✨", px - 42, py - 38); hctx.fillText("✨", px + 34, py - 30);
            }
        } else if (prepTool) {
            // Tampilkan alat/bahan nyata yang sedang dibawa pemain di tangan kanan!
            const sx = rx - 52, sy = ry - 108;
            if (prepTool === "empty_glass") {
                // Gelas Kaca Kosong Bersih dari Tempat Gelas!
                const gx = sx - 28, gy = sy - 50, gw = 56, gh = 98;
                hctx.fillStyle = "rgba(224, 242, 254, 0.25)";
                hctx.strokeStyle = "rgba(255, 255, 255, 0.88)"; hctx.lineWidth = 2.2;
                hctx.beginPath();
                hctx.moveTo(gx, gy); hctx.lineTo(gx + gw, gy);
                hctx.lineTo(gx + gw - 7, gy + gh); hctx.lineTo(gx + 7, gy + gh);
                hctx.closePath(); hctx.fill(); hctx.stroke();
                hctx.beginPath(); hctx.ellipse(gx + gw / 2, gy, gw / 2, 4.5, 0, 0, Math.PI * 2); hctx.stroke();
                hctx.fillStyle = "rgba(255,255,255,0.32)";
                hctx.fillRect(gx + 9, gy + 12, 5, gh - 24);
            } else if (prepTool === "sugar") {
                // Sendok & Toples Gula Pasir Putih
                hctx.fillStyle = "#f8fafc"; hctx.strokeStyle = "#94a3b8"; hctx.lineWidth = 2.2;
                hctx.beginPath(); hctx.roundRect(sx - 28, sy - 34, 56, 66, 10); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#ef4444"; hctx.fillRect(sx - 26, sy - 42, 52, 12);
                hctx.fillStyle = "#334155"; hctx.font = "900 12px Segoe UI"; hctx.textAlign = "center";
                hctx.fillText("GULA", sx, sy + 4);
            } else if (prepTool === "tea") {
                // Kantong Teh Celup + Benang & Tag Hijau-Biru (TehWangi)
                hctx.strokeStyle = "#f8fafc"; hctx.lineWidth = 2;
                hctx.beginPath(); hctx.moveTo(sx, sy - 38); hctx.lineTo(sx, sy - 14); hctx.stroke();
                hctx.fillStyle = "#1e3a8a"; hctx.strokeStyle = "#facc15"; hctx.lineWidth = 1.5;
                hctx.fillRect(sx - 12, sy - 50, 24, 15); hctx.strokeRect(sx - 12, sy - 50, 24, 15);
                hctx.fillStyle = "#d97706"; hctx.strokeStyle = "#92400e"; hctx.lineWidth = 2.2;
                hctx.beginPath(); hctx.roundRect(sx - 24, sy - 14, 48, 52, 7); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#fef3c7"; hctx.font = "900 10px Segoe UI"; hctx.textAlign = "center";
                hctx.fillText("TehWangi", sx, sy + 16);
            } else if (prepTool === "hot_water") {
                // Teko Air Panas Aluminium (persis bentuk 3D di kompor!) dibawa di tangan + uap
                drawHeldKettle(hctx, sx, sy, 0, false);
            } else if (prepTool === "cold_water" || prepTool === "gallon_water") {
                // Gelas Kaca Bening Air Putih Biasa (Persis Gambar Kedua!)
                const gx = sx - 32, gy = sy - 58, gw = 64, gh = 112;
                // Badan gelas kaca meruncing lembut + dasar kaca tebal
                const wg = hctx.createLinearGradient(gx, gy, gx + gw, gy);
                wg.addColorStop(0, "rgba(224, 242, 254, 0.58)");
                wg.addColorStop(0.28, "rgba(125, 211, 252, 0.42)");
                wg.addColorStop(0.65, "rgba(186, 230, 253, 0.52)");
                wg.addColorStop(1, "rgba(240, 249, 255, 0.72)");
                hctx.fillStyle = wg;
                hctx.beginPath();
                hctx.moveTo(gx, gy); hctx.lineTo(gx + gw, gy);
                hctx.lineTo(gx + gw - 7, gy + gh); hctx.lineTo(gx + 7, gy + gh);
                hctx.closePath(); hctx.fill();
                // Air putih jernih di dalam gelas (80% penuh)
                const waterGrad = hctx.createLinearGradient(gx, gy + 18, gx + gw, gy + gh - 14);
                waterGrad.addColorStop(0, "rgba(186, 230, 253, 0.65)");
                waterGrad.addColorStop(0.5, "rgba(125, 211, 252, 0.48)");
                waterGrad.addColorStop(1, "rgba(224, 242, 254, 0.70)");
                hctx.fillStyle = waterGrad;
                hctx.beginPath();
                hctx.moveTo(gx + 3, gy + 18); hctx.lineTo(gx + gw - 3, gy + 18);
                hctx.lineTo(gx + gw - 8, gy + gh - 14); hctx.lineTo(gx + 8, gy + gh - 14);
                hctx.closePath(); hctx.fill();
                // Meniskus permukaan air & garis kilau vertikal kaca bening
                hctx.fillStyle = "rgba(255, 255, 255, 0.78)";
                hctx.beginPath(); hctx.ellipse(gx + gw / 2, gy + 18, gw / 2 - 4, 5, 0, 0, Math.PI * 2); hctx.fill();
                hctx.fillStyle = "rgba(255, 255, 255, 0.35)";
                hctx.fillRect(gx + 10, gy + 12, 6, gh - 28);
                hctx.fillRect(gx + gw - 16, gy + 12, 4, gh - 28);
                // Dasar kaca tebal bening
                hctx.fillStyle = "rgba(203, 213, 225, 0.55)";
                hctx.beginPath();
                hctx.moveTo(gx + 7, gy + gh - 13); hctx.lineTo(gx + gw - 7, gy + gh - 13);
                hctx.lineTo(gx + gw - 7, gy + gh); hctx.lineTo(gx + 7, gy + gh);
                hctx.closePath(); hctx.fill();
                // Bingkai & bibir kaca atas
                hctx.strokeStyle = "rgba(255, 255, 255, 0.88)"; hctx.lineWidth = 2.2;
                hctx.beginPath();
                hctx.moveTo(gx, gy); hctx.lineTo(gx + gw, gy);
                hctx.lineTo(gx + gw - 7, gy + gh); hctx.lineTo(gx + 7, gy + gh);
                hctx.closePath(); hctx.stroke();
                hctx.beginPath(); hctx.ellipse(gx + gw / 2, gy, gw / 2, 4.5, 0, 0, Math.PI * 2); hctx.stroke();
                // Jari-jari memegang gelas air putih
                hctx.fillStyle = "#dead87";
                for (let f = 0; f < 3; f++) {
                    hctx.beginPath(); hctx.roundRect(gx + gw - 12, gy + 36 + f * 18, 22, 13, 6); hctx.fill();
                }
            } else if (prepTool === "ice") {
                // Gayung / Sendok Penuh Es Batu
                hctx.fillStyle = "#0284c7"; hctx.strokeStyle = "#bae6fd"; hctx.lineWidth = 2;
                hctx.beginPath(); hctx.arc(sx, sy + 6, 36, 0, Math.PI); hctx.closePath(); hctx.fill(); hctx.stroke();
                [[-18, -10], [0, -14], [14, -8], [-8, 0], [10, 0]].forEach(([ix, iy]) => {
                    hctx.fillStyle = "rgba(224,242,254,0.92)";
                    hctx.beginPath(); hctx.roundRect(sx + ix - 8, sy + iy - 8, 16, 14, 3); hctx.fill();
                });
            } else if (prepTool === "raw_mie") {
                // Bungkus Mie Mentah
                hctx.fillStyle = "#fef08a"; hctx.strokeStyle = "#ca8a04"; hctx.lineWidth = 2.5;
                hctx.beginPath(); hctx.roundRect(sx - 36, sy - 26, 72, 52, 8); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#eab308";
                for (let m = -12; m <= 12; m += 8) {
                    hctx.beginPath(); hctx.moveTo(sx - 26, sy + m); hctx.quadraticCurveTo(sx, sy + m - 7, sx + 26, sy + m); hctx.stroke();
                }
            } else if (prepTool === "mie_bumbu") {
                // Sachet Mie Kuah Kuning-Merah-Hijau (WarungMie)
                hctx.fillStyle = "#fde047"; hctx.strokeStyle = "#ca8a04"; hctx.lineWidth = 2.5;
                hctx.beginPath(); hctx.roundRect(sx - 40, sy - 30, 80, 58, 8); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#dc2626"; hctx.fillRect(sx - 36, sy - 26, 40, 50);
                hctx.fillStyle = "#16a34a"; hctx.fillRect(sx - 36, sy - 4, 40, 11);
                hctx.fillStyle = "#1e293b"; hctx.beginPath(); hctx.arc(sx + 20, sy + 2, 16, 0, Math.PI * 2); hctx.fill();
                hctx.fillStyle = "#facc15"; hctx.beginPath(); hctx.arc(sx + 20, sy + 2, 12, 0, Math.PI * 2); hctx.fill();
                hctx.fillStyle = "#ffffff"; hctx.font = "900 10px Segoe UI"; hctx.textAlign = "center";
                hctx.fillText("WarungMie", sx - 12, sy - 12);
            } else if (prepTool === "cooked_mie") {
                // Saringan / Tirisan Mie Matang Beruap!
                hctx.fillStyle = "#94a3b8"; hctx.strokeStyle = "#e2e8f0"; hctx.lineWidth = 2;
                hctx.beginPath(); hctx.arc(sx, sy + 4, 38, 0, Math.PI); hctx.closePath(); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#facc15";
                hctx.beginPath(); hctx.ellipse(sx, sy - 2, 32, 16, 0, 0, Math.PI * 2); hctx.fill();
            } else if (prepTool === "dirty_mie_pot") {
                // Panci Rebus Mie Kotor (aluminium dengan sisa air keruh kecokelatan)
                hctx.fillStyle = "#94a3b8"; hctx.strokeStyle = "#475569"; hctx.lineWidth = 2.5;
                hctx.beginPath(); hctx.roundRect(sx - 38, sy - 22, 76, 52, 10); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#92400e";
                hctx.beginPath(); hctx.ellipse(sx, sy - 16, 32, 11, 0, 0, Math.PI * 2); hctx.fill();
                hctx.fillStyle = "#1e293b";
                hctx.fillRect(sx + 36, sy - 10, 26, 9);
            } else if (prepTool === "kopi_powder") {
                // Sachet Kopi Cokelat-Hijau-Putih-Merah (KOPWAR Mantapino)
                hctx.fillStyle = "#2b1408"; hctx.strokeStyle = "#78350f"; hctx.lineWidth = 2.2;
                hctx.beginPath(); hctx.roundRect(sx - 32, sy - 36, 64, 72, 8); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#16a34a"; hctx.fillRect(sx - 28, sy - 24, 20, 48);
                hctx.fillStyle = "#f8fafc"; hctx.fillRect(sx - 8, sy - 24, 18, 48);
                hctx.fillStyle = "#b91c1c"; hctx.fillRect(sx + 10, sy - 24, 18, 48);
                hctx.fillStyle = "#facc15"; hctx.fillRect(sx - 30, sy - 32, 26, 12);
                hctx.fillStyle = "#1c1917"; hctx.font = "900 11px Segoe UI"; hctx.textAlign = "center";
                hctx.fillText("KOPWAR", sx, sy + 4);
            } else if (prepTool === "rice_cup") {
                // Gayung / Gelas Takar Biru Penuh Beras Putih Mentah!
                hctx.fillStyle = "#0284c7"; hctx.strokeStyle = "#0369a1"; hctx.lineWidth = 2.5;
                hctx.fillRect(sx + 28, sy - 6, 36, 12);
                hctx.beginPath(); hctx.roundRect(sx - 34, sy - 24, 68, 58, [6, 6, 16, 16]); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#f8fafc"; hctx.strokeStyle = "#cbd5e1"; hctx.lineWidth = 1.8;
                hctx.beginPath(); hctx.ellipse(sx, sy - 24, 31, 13, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#e2e8f0";
                [[-14, -26], [-4, -22], [8, -27], [16, -23], [0, -29], [-10, -20]].forEach(([gx, gy]) => {
                    hctx.beginPath(); hctx.ellipse(sx + gx, sy + gy, 4.5, 2.2, 0.4, 0, Math.PI * 2); hctx.fill();
                });
            } else if (prepTool === "rice_pot_unwashed" || prepTool === "rice_pot_washed") {
                // Panci Dalam Penanak Nasi (Aluminium + Beras Mentah / Air Takaran Masak!)
                hctx.fillStyle = "#cbd5e1"; hctx.strokeStyle = "#64748b"; hctx.lineWidth = 2.8;
                hctx.beginPath(); hctx.roundRect(sx - 48, sy - 24, 96, 64, [8, 8, 20, 20]); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#475569";
                hctx.beginPath(); hctx.ellipse(sx, sy - 22, 46, 14, 0, 0, Math.PI * 2); hctx.fill();
                // Lapisan beras putih di dasar panci
                hctx.fillStyle = "#f8fafc";
                hctx.beginPath(); hctx.ellipse(sx, sy - 18, 40, 11, 0, 0, Math.PI * 2); hctx.fill();
                if (prepTool === "rice_pot_washed") {
                    // Lapisan air takaran jernih di atas beras yang sudah dicuci
                    hctx.fillStyle = "rgba(56, 189, 248, 0.55)";
                    hctx.beginPath(); hctx.ellipse(sx, sy - 20, 42, 12, 0, 0, Math.PI * 2); hctx.fill();
                }
            } else if (prepTool === "empty_kettle" || prepTool === "filled_kettle") {
                // Ceret Aluminium (Tutup Terbuka saat kosong / Terisi Air Jernih saat penuh!)
                drawHeldKettle(hctx, sx, sy, 0, false);
                if (prepTool === "empty_kettle") {
                    hctx.fillStyle = "#1e293b"; hctx.font = "bold 10px Segoe UI"; hctx.textAlign = "center";
                    hctx.fillText("KOSONG", sx, sy + 14);
                } else {
                    hctx.fillStyle = "rgba(56, 189, 248, 0.85)";
                    hctx.beginPath(); hctx.ellipse(sx, sy - 18, 24, 8, 0, 0, Math.PI * 2); hctx.fill();
                }
            } else if (prepTool === "tap_water") {
                // Wadah Air Keran Mentah
                hctx.fillStyle = "rgba(186, 230, 253, 0.78)"; hctx.strokeStyle = "#ffffff"; hctx.lineWidth = 2.4;
                hctx.beginPath(); hctx.roundRect(sx - 28, sy - 38, 56, 76, 10); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "rgba(56, 189, 248, 0.65)";
                hctx.fillRect(sx - 24, sy - 20, 48, 54);
            } else if (prepTool === "stale_rice") {
                // Gumpalan Sisa Nasi Basi/Kering Kekuningan yang Wajib Dibuang ke Tempat Sampah [R]
                hctx.fillStyle = "#cbd5e1"; hctx.strokeStyle = "#64748b"; hctx.lineWidth = 2.5;
                hctx.beginPath(); hctx.roundRect(sx - 46, sy - 16, 92, 54, [6, 6, 18, 18]); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#d6b87c"; hctx.strokeStyle = "#a16207"; hctx.lineWidth = 2;
                hctx.beginPath(); hctx.ellipse(sx, sy - 16, 40, 16, 0, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
                hctx.fillStyle = "#dc2626";
                hctx.beginPath(); hctx.roundRect(sx - 34, sy + 2, 68, 20, 6); hctx.fill();
                hctx.fillStyle = "#ffffff"; hctx.font = "900 11px Segoe UI"; hctx.textAlign = "center";
                hctx.fillText("NASI BASI", sx, sy + 16);
            }
        }
        hctx.restore();
    }
}

// =========================================================
// 7. MINIMAP RADAR BIRU MODERN (DENGAN GRID & IKON WARUNG/GROSIR)
// =========================================================
const mmCanvas = document.getElementById("minimapCanvas");
const mctx = mmCanvas.getContext("2d");
mmCanvas.width = 150;
mmCanvas.height = 150;

function drawMinimap() {
    const w = 150, h = 150;
    mctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, scale = 3.2;
    function toMap(wx, wz) { return [cx + (wx - runtime.camPos.x) * scale, cy + (wz - runtime.camPos.z) * scale]; }

    // Latar Biru Gelap Blueprint
    mctx.fillStyle = "#223044"; mctx.fillRect(0, 0, w, h);
    mctx.strokeStyle = "rgba(148, 163, 184, 0.14)"; mctx.lineWidth = 1;
    for (let g = 0; g < w; g += 22) {
        mctx.beginPath(); mctx.moveTo(g, 0); mctx.lineTo(g, h); mctx.stroke();
        mctx.beginPath(); mctx.moveTo(0, g); mctx.lineTo(w, g); mctx.stroke();
    }

    // Jalan Raya
    const [, rz] = toMap(0, -7.4);
    mctx.fillStyle = "#475569"; mctx.fillRect(0, rz - 10, w, 20);

    // Rumah Sekitar
    mctx.fillStyle = "rgba(148, 163, 184, 0.35)";
    [[2.5, -14.5], [10.0, -14.2], [-14.5, -14.2], [10.5, 1.0]].forEach(([hx, hz]) => {
        const [mx, mz] = toMap(hx, hz);
        mctx.fillRect(mx - 7, mz - 6, 14, 12);
    });

    // Warung Kita (Ikon Biru)
    const [wx, wz] = toMap(0, 1.2);
    mctx.fillStyle = "#2563eb";
    mctx.beginPath(); mctx.arc(wx, wz, 9, 0, Math.PI * 2); mctx.fill();
    mctx.fillStyle = "#fff"; mctx.font = "bold 9px sans-serif"; mctx.textAlign = "center";
    mctx.fillText("W", wx, wz + 3);

    // Agen Grosir Pak Haji (Kotak Kuning Emas)
    const [gx, gz] = toMap(-6.5, -14.2);
    mctx.fillStyle = "#facc15";
    mctx.fillRect(gx - 8, gz - 8, 16, 16);
    mctx.fillStyle = "#0f172a"; mctx.fillText("G", gx, gz + 3);

    // Titik Pelanggan & Mas Udin (Karyawan Kebersihan)
    if (runtime.activeCustomer) {
        const [px, pz] = toMap(runtime.activeCustomer.mesh.position.x, runtime.activeCustomer.mesh.position.z);
        mctx.fillStyle = "#4ade80"; mctx.beginPath(); mctx.arc(px, pz, 4, 0, Math.PI * 2); mctx.fill();
    }
    if (state.upgrades && state.upgrades.cleaner && typeof cleanerNpc !== "undefined") {
        const [ux, uz] = toMap(cleanerNpc.position.x, cleanerNpc.position.z);
        mctx.fillStyle = "#a855f7"; mctx.beginPath(); mctx.arc(ux, uz, 4, 0, Math.PI * 2); mctx.fill();
    }

    // Panah Posisi Pemain
    mctx.save();
    mctx.translate(cx, cy);
    mctx.rotate(-runtime.yaw);
    mctx.fillStyle = "#38bdf8"; mctx.strokeStyle = "#fff"; mctx.lineWidth = 1.5;
    mctx.beginPath(); mctx.moveTo(0, -8); mctx.lineTo(6, 7); mctx.lineTo(0, 4); mctx.lineTo(-6, 7); mctx.closePath();
    mctx.fill(); mctx.stroke();
    mctx.restore();
}

// =========================================================
// 8. SISTEM INTERAKSI YANG DIPERBAGUS (ANIMASI, WAJAN, OJOL, DIALOG)
// =========================================================
function startTimedAction(label, durationSec, onDone) {
    if (runtime.busyAction) return;
    runtime.busyAction = { label, timer: 0, duration: durationSec, onDone };
    document.getElementById("actionProgressBox").classList.remove("hidden");
    document.getElementById("actionProgressLbl").textContent = label;
}

function setPrepTool(newTool) {
    if ((runtime.prepTool === "stale_rice" || runtime.prepTool === "stale_lauk") && newTool !== null) {
        playSfx("error");
        toast("🗑️ Buang Nasi Basi di tangan ke Tempat Sampah dengan tombol [R] terlebih dahulu!", "bad");
        return false;
    }
    if ((runtime.prepTool === "raw_mie" || runtime.prepTool === "mie_bumbu" || runtime.prepTool === "cooked_mie") && newTool !== null && newTool !== runtime.prepTool) {
        playSfx("error");
        toast("🍜 Kamu masih memegang Mie! Taruh dulu Mie Mentah di Piring Mie [E] (atau tekan [E] langsung di Panci Mie untuk masak air) agar mie tidak hilang!", "warn");
        return false;
    }
    if (runtime.rightPlate.length > 0 || runtime.dirtyDishesCount > 0 || runtime.cleanDishesCount > 0) {
        playSfx("error");
        toast("🍽️ Taruh piring makanan dulu di Meja Saji (tengah meja kasir) dengan [E] sebelum mengambil gelas/bahan!", "warn");
        return false;
    }
    if (runtime.holdingStyrofoam && runtime.holdingStyrofoam.items.length === 0) {
        runtime.holdingStyrofoam = null;
        state.raw.styrofoam = (state.raw.styrofoam || 0) + 1;
        playSfx("pickup");
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        return toast("🥡 Kotak Styrofoam kosong dikembalikan ke Rak Kemasan Takeaway.");
    }
    if (runtime.holdingEmptyPlate) {
        runtime.holdingEmptyPlate = false;
        runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
    }
    if (runtime.prepTool === "empty_glass" && newTool !== "empty_glass") {
        runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
    }
    if (runtime.prepTool === "hot_water" && newTool !== "hot_water") {
        runtime.kettleQuota = Math.min(KETTLE_MAX_QUOTA, (runtime.kettleQuota || 0) + 1);
        runtime.kettleReady = runtime.kettleQuota > 0;
    }
    runtime.prepTool = newTool;
    syncDishRackVisuals();
    syncWarungPrepVisuals();
    return true;
}

function addItemToTakeawayWrap(itemId) {
    if (!runtime.holdingTakeawayWrap) return false;
    const wrap = runtime.holdingTakeawayWrap;
    wrap.items.push(itemId);
    const cust = runtime.activeCustomer;
    const isComplete = Boolean(cust && cust.isTakeaway && isOnlineBagExactMatch(wrap.items, cust.order));
    wrap.tied = isComplete;
    if (isComplete) {
        playSfx("cash");
        toast(`🎀 Bungkusan lengkap & terikat rapi (karet gelang + kantong kresek)! Serahkan ke ${cust.name} [E]!`);
    }
    return isComplete;
}

function discardHeldToTrash() {
    if (runtime.holdingTakeawayWrap || runtime.holdingStyrofoam || runtime.holdingPlasticCup) {
        runtime.holdingTakeawayWrap = null;
        runtime.holdingStyrofoam = null;
        runtime.holdingPlasticCup = null;
        playSfx("clean");
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        toast("🗑️ Kemasan Takeaway dibuang ke Tempat Sampah! Ambil kemasan baru di Rak Kemasan Takeaway.");
        return true;
    }
    if (runtime.holdingOnlineBag) {
        const bid = runtime.holdingOnlineBag.orderId;
        runtime.holdingOnlineBag = null;
        if (runtime.ojol && runtime.ojol.state === "waiting") {
            runtime.ojol.packedItems = [];
            runtime.ojol.bagSealed = false;
        }
        if (typeof opBagGrp !== "undefined") opBagGrp.visible = false;
        playSfx("clean");
        saveGame(); updateHud();
        toast(`🗑️ Kantong Pesanan Online ${bid} dibuang ke Tempat Sampah! Kamu bisa kemas ulang di Area Bungkus Online.`);
        return true;
    }
    if (runtime.heldPrepDrink) {
        runtime.heldPrepDrink = null;
        runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
        playSfx("clean");
        syncDishRackVisuals();
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        toast("🗑️ Isi gelas racikan dibuang ke Tempat Sampah! Gelas bersih dikembalikan ke rak.");
        return true;
    }
    if (runtime.prepTool === "stale_rice" || runtime.prepTool === "stale_lauk") {
        const isLauk = runtime.prepTool === "stale_lauk";
        const lbl = isLauk ? (runtime.staleLaukName || "Lauk") : "Nasi";
        runtime.prepTool = null;
        runtime.staleLaukName = null;
        playSfx("clean");
        syncWarungPrepVisuals();
        updateHud();
        toast(isLauk
            ? `🗑️ ${lbl} Basi berhasil dibuang ke Tempat Sampah! Nampan etalase kini bersih & siap diisi lauk baru.`
            : "🗑️ Nasi Basi berhasil dibuang ke Tempat Sampah! Magic Com siap menanak beras baru.");
        return true;
    }
    if (runtime.rightPlate.length > 0 || runtime.leftHand) {
        const dropped = [];
        if (runtime.rightPlate.length > 0) {
            dropped.push("Makanan di Piring");
            runtime.rightPlate = [];
            runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
        }
        if (runtime.leftHand) {
            dropped.push(ITEMS[runtime.leftHand] ? ITEMS[runtime.leftHand].name : "Minuman");
            runtime.leftHand = null;
            runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
        }
        playSfx("clean");
        syncDishRackVisuals();
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        toast(`🗑️ ${dropped.join(" & ")} dibuang ke Tempat Sampah! Piring/gelas bersih dikembalikan ke rak.`);
        return true;
    }
    return false;
}

function isNearAnyTrashBin() {
    const dKitchen = Math.hypot(runtime.camPos.x - 3.48, runtime.camPos.z - 2.68);
    const dOutdoor = Math.hypot(runtime.camPos.x - (-3.45), runtime.camPos.z - (-1.35));
    const aimedTrash = runtime.aimedTarget && (runtime.aimedTarget.type === "discard_bin" || runtime.aimedTarget.type === "trash_bin");
    return aimedTrash || dKitchen < 2.6 || dOutdoor < 2.6;
}

function executeInteraction(info) {
    if (!info || runtime.inMenu || runtime.busyAction) return;

    if (info.type === "discard_bin") {
        if (discardHeldToTrash()) return;
        return toast("🗑️ Tempat Sampah siap — arahkan ke sini & tekan [R] saat ingin membuang Nasi Basi atau pesanan salah menu.");
    }

    if (info.type === "rack_unpack") {
        if (!hasBagItems()) {
            return toast("📦 Tidak ada kantong belanjaan baru. Pergi ke Toko Sembako Terdekat di luar untuk belanja bahan!");
        }
        playSfx("pickup");
        startTimedAction("📦 Menata Belanjaan ke Rak, Karung Beras, Galon & Kulkas Es...", 1.4, () => {
            Object.keys(SHOP_CATALOG).forEach(k => {
                const add = state.bag[k] || 0;
                if (add > 0) {
                    if (k === "galon") state.raw.galon = Math.min(GALLON_MAX_UNITS * 3, (state.raw.galon || 0) + add);
                    else state.raw[k] = (state.raw[k] || 0) + add;
                    state.bag[k] = 0;
                }
            });
            state.unpackedOnce = true;
            playSfx("clean");
            syncWarungPrepVisuals();
            spawnFloatPop("📦 Bahan Tertata!", "#4ade80");
            toast("✅ Semua belanjaan sudah tertata rapi di Rak, Galon Air, Karung Beras & Kulkas Es!");
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
        });
        return;
    }

    if (info.type === "toggle_back_door") {
        runtime.backDoorOpen = !runtime.backDoorOpen;
        backDoorCollider.disabled = runtime.backDoorOpen;
        backDoorOpenLeafCollider.disabled = !runtime.backDoorOpen;
        if (!runtime.backDoorOpen && runtime.camPos.x > 3.35 && runtime.camPos.x < 4.45 && runtime.camPos.z > 1.02 && runtime.camPos.z < 2.68) {
            runtime.camPos.x = runtime.camPos.x >= 3.9 ? 4.48 : 3.32;
        }
        playSfx("pickup");
        toast(runtime.backDoorOpen
            ? "🚪 Pintu Belakang dibuka! Kamu bisa keluar lewat sini untuk belanja bahan pagi di Toko Sembako."
            : "🚪 Pintu Belakang ditutup rapat.");
        return;
    }

    if (info.type === "toggle_warung_open") {
        if (!runtime.warungOpen) {
            if (state.minute >= 1260) {
                playSfx("error");
                return toast("🌙 Sudah pukul 21:00 malam! Jam operasional berakhir — klik [E] lagi atau lihat Laporan Keuangan Harian.", "bad");
            }
            // Gerbang Buka Warung (Modul 4): Wajib sudah belanja, menata bahan, serta menyiapkan nasi, air panas & lauk!
            if (hasBagItems()) {
                playSfx("error");
                return toast("📦 Tata dulu kantong belanjaanmu di Rak Penyimpanan Bahan [E] sebelum membuka warung!", "warn");
            }
            const missingPrep = [];
            if (!state.unpackedOnce && (state.day === 1)) missingPrep.push("Belanja & Tata Bahan");
            if (state.riceStale) missingPrep.push("Buang Nasi Basi di Magic Com");
            else if ((state.stock.nasi || 0) <= 0) missingPrep.push("Masak Nasi di Magic Com (15/15)");
            if ((runtime.kettleQuota || 0) <= 0) missingPrep.push("Rebus Air Panas di Ceret (5/5)");
            if (!hasAnyLaukReady()) missingPrep.push("Masak Lauk di Wajan ke Etalase");
            if (missingPrep.length > 0) {
                playSfx("error");
                return toast(`⚠️ Persiapan belum selesai! Wajib siapkan dulu: ${missingPrep.join(" • ")}!`, "bad");
            }
            if (state.minute < 420) state.minute = 420; // Mulai jam buka layanan pukul 07:00 pagi
            runtime.warungOpen = true;
    frontShutterCollider.disabled = true;
            runtime.spawnTimer = runtime.tutorialActive ? 0.8 : 3.5;
            playSfx("clean");
            syncWarungPrepVisuals();
            toast("🟢 Papan diubah ke BUKA! Pelanggan mulai berdatangan.");
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
        } else {
            if (runtime.tutorialActive) {
                playSfx("error");
                return toast("Selesaikan pelayanan pelanggan pertama dulu (atau klik Lewati Tutorial).", "warn");
            }
            if (state.minute >= 1260 && runtime.activeCustomer) {
                playSfx("error");
                return toast(`⚠️ Selesaikan pesanan terakhir (${runtime.activeCustomer.name}) dulu sebelum menutup warung!`, "warn");
            }
            runtime.warungOpen = false;
            frontShutterCollider.disabled = false;
            if (runtime.camPos.x > -3.78 && runtime.camPos.x < 3.78 && runtime.camPos.z > -1.78 && runtime.camPos.z < -0.92) {
                runtime.camPos.z = -0.88;
            }
            playSfx("pickup");
            syncWarungPrepVisuals();
            while (runtime.customerQueue.length > 0) {
                const q = runtime.customerQueue.shift();
                if (q.spot) q.spot.occupant = null;
                setCharacterSeated(q.mesh, false);
                runtime.departingCustomers.push({
                    mesh: q.mesh,
                    dir: Math.random() < 0.5 ? -1 : 1,
                    phase: "to_road",
                    walkCycle: 0
                });
            }
            if (runtime.activeCustomer) {
                toast(`🔴 Warung TUTUP • ${runtime.activeCustomer.name}: "Oh tutup dulu ya Juragan!"`, "warn");
                sendCustomerWalkingAway(true);
            }
            saveGame(); updateHud();
            if (state.minute >= 1260) {
                if (document.pointerLockElement) document.exitPointerLock();
                openModal("daily_report");
            } else {
                toast("🔴 Papan diubah ke TUTUP — pelanggan baru berhenti datang sementara.");
            }
        }
        return;
    }

    if (info.type === "take_kopi_sachet") {
        if ((state.raw?.kopi || 0) <= 0) {
            playSfx("error");
            return toast("⚪ Sachet Kopi habis (0)! Beli Kopi Sachet (Rp 15.000) di Toko Sembako Terdekat.", "bad");
        }
        if (!setPrepTool("kopi_powder")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        toast("☕ Mengambil 1 Sachet Kopi! Masukkan ke Gelas di Tatakan Racik Minuman [E] lalu seduh Air Panas.");
        updateHud();
        return;
    }

    if (info.type === "take_mie_raw") {
        if ((state.raw?.mie || 0) <= 0) {
            playSfx("error");
            return toast("⚪ Mie Instan Mentah habis (0)! Beli Mie Instan 1 Dus (Rp 30.000) di Toko Sembako Terdekat.", "bad");
        }
        if (!runtime.miePlateHasPlate) {
            playSfx("error");
            return toast("🍽️ Ambil Piring Bersih dulu di Rak Piring lalu taruh di Tatakan Racik Mie sebelum membuka bungkus mie!", "warn");
        }
        if (runtime.miePlateHasBumbu) {
            return toast("🍽️ Bumbu mie sudah ada di piring! Rebus mie mentah di Panci Mie.");
        }
        if (!setPrepTool("mie_bumbu")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        toast("📦 Mengambil 1 Bungkus Mie! Bawa ke Piring Mie di meja kasir [E] untuk membuka bungkus & menuang bumbunya.");
        updateHud();
        return;
    }

    if (info.type === "mie_pot") {
        if (runtime.miePotBoiling) {
            return toast(`🔥 Sedang memasak air di Panci Mie... tunggu ${Math.ceil(runtime.miePotTimer)} detik lagi!`, "warn");
        }
        if (runtime.miePotCooking) {
            return toast(`🔥 Sedang merebus Mie di Panci Mie... tunggu ${Math.ceil(runtime.miePotTimer)} detik lagi!`, "warn");
        }
        if (runtime.miePotReady) {
            if (!setPrepTool("cooked_mie")) return;
            runtime.miePotReady = false;
            runtime.miePotWaterHot = false;
            runtime.handPickupBounce = 1.0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🥢 Mie matang ditiriskan! Bawa ke Piring Bumbu Mie di meja kasir [E] untuk diaduk & disajikan!");
            saveGame(); updateHud();
            return;
        }
        // 1. Jika air di panci belum mendidih -> Masak air dulu (bisa langsung nyalakan kompor walau tangan masih pegang Mie Mentah!)
        if (!runtime.miePotWaterHot) {
            if (runtime.prepTool === "gallon_water" || runtime.prepTool === "cold_water") {
                runtime.prepTool = null;
            }
            runtime.miePotBoiling = true;
            runtime.miePotTimer = state.upgrades.kompor_turbo ? 2.0 : 4.0;
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`🔥 Kompor dinyalakan! Memasak air di Panci Mie (${runtime.miePotTimer} detik) hingga mendidih...`);
            updateHud();
            return;
        }
        // 2. Air sudah mendidih -> Wajib bawa Mie Mentah (raw_mie, yang bumbunya sudah dituang ke piring!)
        if (runtime.prepTool === "mie_bumbu") {
            playSfx("error");
            return toast("🍽️ Buka bungkus & tuang bumbu ke Piring Mie dulu di meja kasir [E], baru masukkan mienya ke panci!", "warn");
        }
        if (runtime.prepTool === "raw_mie") {
            if ((state.raw?.mie || 0) <= 0) {
                runtime.prepTool = null;
                playSfx("error");
                return toast("⚪ Stok Mie Mentah habis! Beli di Toko Sembako Terdekat.", "bad");
            }
            state.raw.mie -= 1;
            state.missions.restocked += 1;
            runtime.prepTool = null;
            runtime.miePotCooking = true;
            runtime.miePotTimer = state.upgrades.kompor_turbo ? 3.0 : 5.0;
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`🍜 Mie mentah masuk ke air mendidih! Merebus Mie (${runtime.miePotTimer} detik)...`);
            checkMissionRewards(); saveGame(); updateHud();
            return;
        }
        return toast("♨️ Air Panci Mie sudah mendidih! Taruh Piring di Tatakan Mie → buka bungkus & tuang bumbu → masukkan mie mentah ke sini!");
    }

    if (info.type === "mie_plate") {
        triggerMiniGuide("mie");
        // 1. Jika sudah ada Indomie matang siap di piring -> Ambil ke tangan kanan ATAU masukkan ke Styrofoam Takeaway!
        if ((state.stock.indomie || 0) > 0 && !runtime.miePlateHasBumbu) {
            if (runtime.holdingStyrofoam) {
                if (runtime.holdingStyrofoam.items.includes("indomie")) {
                    return toast("🍜 Mie sudah ada di dalam Styrofoam ini!", "warn");
                }
                state.stock.indomie = Math.max(0, (state.stock.indomie || 0) - 1);
                if (state.stock.indomie <= 0) {
                    runtime.miePlateHasPlate = false;
                    runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
                    syncDishRackVisuals();
                }
                runtime.holdingStyrofoam.items.push("indomie");
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast("🥡 Mie Goreng/Rebus masuk ke Kotak Styrofoam! Satukan ke Kantong Plastik di Rak Kemasan Takeaway [E].");
                saveGame(); updateHud();
                return;
            }
            if (runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate || runtime.prepTool) {
                playSfx("error");
                return toast("Kosongkan tangan kanan dulu sebelum mengambil piring Mie!", "warn");
            }
            state.stock.indomie = Math.max(0, (state.stock.indomie || 0) - 1);
            if (state.stock.indomie <= 0) runtime.miePlateHasPlate = false;
            runtime.holdingEmptyPlate = false;
            runtime.rightPlate = ["indomie"];
            runtime.handPickupBounce = 1.0;
            selectSlot(3, true);
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🍜 Mengambil 1 Piring Mie Goreng/Rebus! Sajikan ke pelanggan [E].");
            updateHud();
            return;
        }
        // 2. Belum ada piring -> Harus taruh Piring Bersih dulu!
        if (!runtime.miePlateHasPlate) {
            if (!runtime.holdingEmptyPlate) {
                playSfx("error");
                return toast("🍽️ Ambil Piring Bersih dulu di Rak Piring lalu tekan [E] untuk menaruh piring di sini!", "warn");
            }
            runtime.holdingEmptyPlate = false;
            runtime.miePlateHasPlate = true;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🍽️ Piring bersih ditaruh di Tatakan Mie! Sekarang ambil Bungkus Mie untuk dituang bumbunya, & masak air di Panci Mie.");
            updateHud();
            return;
        }
        // 3. Membuka bungkus mie & menuang bumbu ke piring -> menyisakan Mie Mentah (raw_mie) di tangan!
        if (runtime.prepTool === "mie_bumbu") {
            if (runtime.miePlateHasBumbu) {
                return toast("Bumbu sudah ada di piring! Bawa mie mentah ke Panci Mie.");
            }
            runtime.miePlateHasBumbu = true;
            runtime.prepTool = "raw_mie";
            playSfx("pickup");
        }
        // 3B. Taruh sementara Mie Mentah di samping Piring Mie (jika lupa masak air panci dulu!)
        if (runtime.prepTool === "raw_mie" && !runtime.miePlateHasRawMie) {
            runtime.miePlateHasRawMie = true;
            runtime.prepTool = null;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🍜 Mie Mentah ditaruh sementara di Piring Mie! Masak air di Panci Mie dulu, lalu tekan [E] di sini lagi untuk mengambilnya.");
            updateHud();
            return;
        }
        // 3C. Ambil kembali Mie Mentah yang ditaruh sementara di Piring Mie!
        if (runtime.miePlateHasRawMie && !runtime.prepTool && runtime.rightPlate.length === 0 && !runtime.holdingEmptyPlate) {
            runtime.miePlateHasRawMie = false;
            runtime.prepTool = "raw_mie";
            runtime.handPickupBounce = 1.0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🍜 Mie Mentah diambil kembali! Masukkan ke Panci Mie yang airnya mendidih [E].");
            updateHud();
            return;
        }
        // 4. Mencampur Mie Matang (cooked_mie) dengan bumbu di piring!
        if (runtime.prepTool === "cooked_mie") {
            runtime.prepTool = null;
            runtime.miePlateHasBumbu = false;
            state.stock.indomie = (state.stock.indomie || 0) + 1;
            playSfx("clean");
            syncWarungPrepVisuals();
            toast("🍜 Mie matang diaduk rata dengan bumbu di piring! Tekan [E] di piring ini untuk mengambil & sajikan!");
            saveGame(); updateHud();
            return;
        }
        if (runtime.miePlateHasBumbu) {
            return toast("🍽️ Bumbu mie sudah siap di piring! Masak air di Panci Mie lalu rebus mie mentah [E].");
        }
        return toast("🍽️ Piring sudah siap! Ambil Bungkus Mie di gantungan lalu tekan [E] di sini untuk membuka bungkus & menuang bumbu.");
    }

    if (info.type === "take_clean_plate") {
        if (runtime.cleanDishesCount > 0 || runtime.dirtyDishesCount > 0) {
            executeInteraction({ type: "place_clean_dishes" });
            return;
        }
        if (runtime.holdingEmptyPlate || runtime.rightPlate.length > 0) {
            return toast("🍽️ Kamu sudah memegang piring! Ambil Nasi di Magic Com atau pindahkan Mie dari Wajan Mie.");
        }
        if (runtime.cleanPlatesOnRack <= 0) {
            if (countDirtyTables() > 0 || runtime.dirtyDishesCount > 0) {
                playSfx("error");
                return toast("🍽️ Piring bersih di rak habis! Bereskan & cuci piring kotor dari meja teras dulu!", "bad");
            }
            runtime.cleanPlatesOnRack = 1;
        }
        if (!setPrepTool(null)) return;
        runtime.cleanPlatesOnRack = Math.max(0, runtime.cleanPlatesOnRack - 1);
        runtime.holdingEmptyPlate = true;
        runtime.handPickupBounce = 1.0;
        selectSlot(3, true);
        playSfx("pickup");
        syncDishRackVisuals();
        toast("🍽️ Mengambil 1 Piring Bersih! Ambil Nasi di Magic Com → Tambah 1–2 Lauk di Etalase.");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "takeaway_wrap_stack") {
        if ((state.level || 1) < 10) {
            playSfx("error");
            return toast(`🔒 Layanan Pesanan Dibungkus (Takeaway) baru terbuka di Warung Level 10 (Saat ini Lv. ${state.level || 1})!`, "warn");
        }
        if (runtime.holdingTakeawayWrap) {
            return toast(`🛍️ Paket Kantong Plastik (${runtime.holdingTakeawayWrap.items.map(x => ITEMS[x]?.name || x).join(" + ")}) sudah siap — serahkan ke pelanggan Takeaway [E]!`);
        }
        const hasFilledStyro = Boolean(runtime.holdingStyrofoam && runtime.holdingStyrofoam.items.length > 0);
        const hasCupOrGlass = Boolean(runtime.holdingPlasticCup || runtime.leftHand);

        // Langkah 3: Satukan Styrofoam berisi makanan &/atau Gelas Plastik minuman ke dalam KANTONG PLASTIK!
        if (hasFilledStyro || hasCupOrGlass) {
            if (runtime.leftHand && !runtime.holdingPlasticCup) {
                if ((state.raw?.gelas_plastik || 0) < 1) {
                    playSfx("error");
                    return toast("⚠️ Stok Gelas Plastik habis! Beli dulu di Toko Sembako.", "bad");
                }
                state.raw.gelas_plastik = Math.max(0, (state.raw.gelas_plastik || 0) - 1);
                runtime.holdingPlasticCup = runtime.leftHand;
                runtime.leftHand = null;
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
                syncDishRackVisuals();
            }
            if ((state.raw?.kantong_plastik || 0) < 1) {
                playSfx("error");
                return toast("⚠️ Stok Kantong Plastik habis! Beli dulu di Toko Sembako.", "bad");
            }
            state.raw.kantong_plastik = Math.max(0, (state.raw.kantong_plastik || 0) - 1);
            const allItems = [
                ...(runtime.holdingStyrofoam ? runtime.holdingStyrofoam.items : []),
                ...(runtime.holdingPlasticCup ? [runtime.holdingPlasticCup] : [])
            ];
            runtime.holdingStyrofoam = null;
            runtime.holdingPlasticCup = null;
            runtime.holdingTakeawayWrap = { items: allItems, tied: true };
            playSfx("cash");
            syncWarungPrepVisuals();
            saveGame(); updateHud();
            toast(`🛍️ Berhasil disatukan ke dalam Kantong Plastik (${allItems.map(x => ITEMS[x]?.name || x).join(" + ")})! Serahkan ke pelanggan Takeaway [E]!`);
            return;
        }

        // Kembalikan Styrofoam kosong jika ditekan [E] lagi
        if (runtime.holdingStyrofoam && runtime.holdingStyrofoam.items.length === 0) {
            runtime.holdingStyrofoam = null;
            state.raw.styrofoam = (state.raw.styrofoam || 0) + 1;
            playSfx("pickup");
            syncWarungPrepVisuals();
            saveGame(); updateHud();
            return toast(`🥡 Kotak Styrofoam kosong dikembalikan ke Rak Kemasan (Stok: ${state.raw.styrofoam}).`);
        }

        // Langkah 1: Ambil 1 Kotak Styrofoam Putih untuk membungkus makanan!
        if (runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate || runtime.prepTool || runtime.holdingOnlineBag) {
            playSfx("error");
            return toast("Kosongkan tangan kanan dulu (taruh piring/alat) sebelum mengambil Styrofoam!", "warn");
        }
        if ((state.raw?.styrofoam || 0) < 1) {
            playSfx("error");
            return toast("⚠️ Stok Styrofoam habis! Beli dulu di Toko Sembako.", "bad");
        }
        state.raw.styrofoam = Math.max(0, (state.raw.styrofoam || 0) - 1);
        runtime.holdingStyrofoam = { items: [] };
        playSfx("pickup");
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        toast(`🥡 Mengambil 1 Kotak Styrofoam (Sisa: ${state.raw.styrofoam})! Isi Nasi/Lauk/Mie, lalu satukan ke Kantong Plastik di sini [E].`);
        return;
    }

    if (info.type === "serving_tray") {
        const canPlacePlate = !runtime.placedPlate && (runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate);
        const canPlaceDrink = !runtime.placedDrink && !runtime.placedPrepDrink && Boolean(runtime.leftHand);
        const canPlacePrepDrink = !runtime.placedDrink && !runtime.placedPrepDrink && Boolean(runtime.heldPrepDrink);
        const rightFree = runtime.rightPlate.length === 0 && !runtime.holdingEmptyPlate && !runtime.prepTool && runtime.dirtyDishesCount === 0 && runtime.cleanDishesCount === 0;
        const leftFree = !runtime.leftHand && !runtime.heldPrepDrink;

        // 1. Jika memegang piring & slot piring di Meja Saji kosong -> Taruh Piring!
        if (canPlacePlate) {
            runtime.placedPlate = {
                items: [...runtime.rightPlate],
                empty: runtime.holdingEmptyPlate && runtime.rightPlate.length === 0
            };
            runtime.rightPlate = [];
            runtime.holdingEmptyPlate = false;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🍽️ Piring ditaruh di Meja Saji! Tekan [E] lagi untuk mengambilnya kembali.");
            updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        // 2. Jika memegang gelas minuman jadi & slot gelas di Meja Saji kosong -> Taruh Gelas Minuman!
        if (canPlaceDrink) {
            const dName = ITEMS[runtime.leftHand]?.name || "Minuman";
            runtime.placedDrink = runtime.leftHand;
            runtime.leftHand = null;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast(`🧋 Gelas ${dName} ditaruh di Meja Saji! Tekan [E] lagi untuk mengambilnya kembali.`);
            updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        // 2b. Jika memegang gelas racikan setengah jadi (dipinggirkan dulu) -> Taruh di Meja Saji!
        if (canPlacePrepDrink) {
            runtime.placedPrepDrink = { ...runtime.heldPrepDrink };
            runtime.heldPrepDrink = null;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🥛 Gelas racikan dipinggirkan di Meja Saji! Sekarang kamu bisa meracik minuman lain di Tatakan, atau tekan [E] lagi untuk mengambilnya.");
            updateHud();
            return;
        }
        // 3. Jika ada piring dan/atau gelas di Meja Saji -> Ambil kembali ke tangan yang kosong!
        if (runtime.placedPlate || runtime.placedDrink || runtime.placedPrepDrink) {
            const picked = [];
            if (runtime.placedPlate && rightFree) {
                runtime.rightPlate = [...(runtime.placedPlate.items || [])];
                runtime.holdingEmptyPlate = Boolean(runtime.placedPlate.empty && runtime.rightPlate.length === 0);
                runtime.placedPlate = null;
                selectSlot(3, true);
                picked.push("Piring");
            }
            if (runtime.placedDrink && leftFree) {
                const di = ITEMS[runtime.placedDrink];
                runtime.leftHand = runtime.placedDrink;
                runtime.placedDrink = null;
                picked.push(di ? di.name : "Minuman");
            } else if (runtime.placedPrepDrink && leftFree) {
                runtime.heldPrepDrink = { ...runtime.placedPrepDrink };
                runtime.placedPrepDrink = null;
                picked.push("Gelas Racikan");
            }
            if (picked.length > 0) {
                runtime.handPickupBounce = 1.0;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`✨ Mengambil ${picked.join(" & ")} dari Meja Saji!`);
                updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
                return;
            }
            playSfx("error");
            return toast("Tanganmu sedang penuh! Kosongkan tangan dulu sebelum mengambil dari Meja Saji.", "warn");
        }
        return toast("🍽️ Meja Saji kosong — Bawa Piring atau Gelas Es Teh/Kopi lalu tekan [E] untuk menaruhnya di meja!");
    }

    if (info.type === "take_empty_glass") {
        if (runtime.cleanDishesCount > 0 || runtime.dirtyDishesCount > 0) {
            executeInteraction({ type: "place_clean_dishes" });
            return;
        }
        if (runtime.prepTool === "empty_glass") {
            return toast("🥛 Kamu sudah memegang Gelas Bersih! Taruh di Tatakan Racik Minuman [E].");
        }
        if (runtime.rightPlate.length > 0) {
            playSfx("error");
            return toast("🍽️ Taruh piring makanan dulu di Meja Saji (tengah meja kasir) dengan [E] sebelum mengambil gelas!", "warn");
        }
        if (runtime.cleanGlassesOnRack <= 0) {
            if (countDirtyTables() > 0 || runtime.dirtyDishesCount > 0) {
                playSfx("error");
                return toast("🥛 Gelas bersih di rak habis! Bereskan & cuci gelas kotor dari meja teras dulu!", "bad");
            }
            runtime.cleanGlassesOnRack = 1;
        }
        runtime.cleanGlassesOnRack = Math.max(0, runtime.cleanGlassesOnRack - 1);
        if (!setPrepTool("empty_glass")) {
            runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
            return;
        }
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        syncDishRackVisuals();
        toast("🥛 Mengambil 1 Gelas Bersih! Taruh di Tatakan Racik Minuman [E].");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "kettle_water") {
        if (runtime.kettleBoiling) {
            return toast(`🔥 Ceret sedang merebus air (${Math.ceil(runtime.kettleTimer)} dtk) — tidak bisa dilewati, tunggu sampai mendidih!`, "warn");
        }
        if (runtime.kettleQuota > 0) {
            if (runtime.kettleHotTimer <= 0) {
                runtime.kettleBoiling = true;
                runtime.kettleReheating = true;
                runtime.kettleTimer = state.upgrades.kompor_turbo ? 3.5 : 6.0;
                runtime.kettleBoilSfxTimer = 1.2;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🔥 Air di Ceret sudah dingin! Memanaskan ulang ${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} gelas air (${runtime.kettleTimer} detik)...`);
                updateHud();
                return;
            }
            if (runtime.prepTool === "hot_water") {
                return toast(`♨️ Kamu sudah membawa 150 ml Air Panas! (Sisa Ceret: ${runtime.kettleQuota}/${KETTLE_MAX_QUOTA})`);
            }
            if (!setPrepTool("hot_water")) return;
            runtime.kettleQuota = Math.max(0, runtime.kettleQuota - 1);
            runtime.kettleReady = runtime.kettleQuota > 0 && runtime.kettleHotTimer > 0;
            runtime.handPickupBounce = 1.0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast(`♨️ Mengambil 150 ml Air Panas! (Sisa Ceret: ${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} gelas • Panas ${Math.ceil(runtime.kettleHotTimer)} dtk)`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        // Stok Ceret 0/5 -> Urutan: Ambil air dari Galon -> Tuang ke Ceret -> Nyalakan Kompor (6 detik)!
        if (runtime.kettleStage === 0 && (runtime.prepTool === "gallon_water" || runtime.prepTool === "cold_water" || runtime.prepTool === "filled_kettle")) {
            if (runtime.prepTool !== "filled_kettle") {
                if ((state.raw?.galon || 0) < 5) {
                    runtime.prepTool = null;
                    playSfx("error");
                    return toast("⚠️ Air Galon habis (0%)! Beli Galon Air Isi Ulang (Rp 6.000) di Toko Sembako Terdekat!", "bad");
                }
                state.raw.galon = Math.max(0, state.raw.galon - 5); // 5 gelas per rebus ceret!
            }
            runtime.prepTool = null;
            runtime.kettleStage = 1;
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`💧 Air Galon dituang ke Ceret (Sisa Galon: ${getGallonPct()}%)! Sekarang tekan [E] pada Ceret untuk Menyalakan Kompor (6 detik)!`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        if (runtime.kettleStage === 1) {
            runtime.kettleStage = 0;
            runtime.kettleBoiling = true;
            runtime.kettleReheating = false;
            runtime.kettleTimer = state.upgrades.kompor_turbo ? 3.5 : 6.0;
            runtime.kettleBoilSfxTimer = 1.2;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast(`🔥 Kompor dinyalakan! Merebus air di Ceret (${runtime.kettleTimer} detik) untuk ${KETTLE_MAX_QUOTA}/${KETTLE_MAX_QUOTA} gelas air panas...`);
            updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        playSfx("error");
        return toast((state.raw?.galon || 0) >= 5
            ? `⚪ Ceret Kosong (0/${KETTLE_MAX_QUOTA})! Ambil air dulu di Galon Air (${getGallonPct()}%) lalu tuang ke Ceret!`
            : `⚠️ Ceret 0/${KETTLE_MAX_QUOTA} & Galon Air 0%! Beli Galon Air Isi Ulang (Rp 6.000) di Toko Sembako Terdekat!`, "warn");
    }

    if (info.type === "take_sugar") {
        if ((state.raw?.gula || 0) <= 0) {
            playSfx("error");
            return toast("⚪ Gula Pasir habis (0)! Beli Gula Pasir 1 kg (Rp 17.000) di Toko Sembako Terdekat.", "bad");
        }
        // Jika sedang memegang Teh Tanpa Gula di tangan kiri, langsung lengkapi dengan Gula menjadi Teh Manis!
        if (runtime.leftHand === "teh_tawar") {
            state.raw.gula -= 1;
            runtime.leftHand = "teh_manis";
            playSfx("clean");
            syncWarungPrepVisuals();
            toast("🍬 +1 takaran Gula ditambahkan! Teh di tanganmu kini lengkap menjadi Teh Manis!");
            saveGame(); updateHud();
            return;
        }
        if (!setPrepTool("sugar")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        toast("🍬 Mengambil 1 takaran Gula Pasir (20 gr)! Masukkan ke Gelas di Tatakan Racik Minuman [E].");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "take_tea") {
        if ((state.raw?.teh || 0) <= 0 && !state.teaHalfUsed) {
            playSfx("error");
            return toast("⚪ Kantong Teh Celup habis (0)! Beli Teh Celup 1 Kotak (Rp 7.000) di Toko Sembako Terdekat.", "bad");
        }
        if (!setPrepTool("tea")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        toast("🏷️ Mengambil Kantong Teh Celup! Masukkan ke Gelas di Tatakan Racik Minuman [E].");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "take_cold_water") {
        if ((state.raw?.galon || 0) < 10) {
            playSfx("error");
            return toast("⚠️ Galon Air 0% (HABIS)! Sisa nasi & air panas matang tetap bisa dipakai, tapi beli Galon baru (Rp 6.000) di Toko Sembako dulu untuk mengisi ulang!", "bad");
        }
        if (!setPrepTool("gallon_water")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pour");
        toast(`💧 Mengambil Air Galon (Isi Galon: ${getGallonPct()}%)! Tuangkan ke Magic Com atau Ceret Air [E].`);
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "take_ice") {
        if ((state.raw?.es || 0) <= 0) {
            playSfx("error");
            return toast("⚪ Es Batu di Kulkas Es habis (0)! Beli Es Batu 1 Kantong (Rp 5.000) di Toko Sembako Terdekat.", "bad");
        }
        // Jika sedang memegang Teh Manis di tangan kiri, langsung tambahkan 1 sekop Es Batu menjadi Es Teh!
        if (runtime.leftHand === "teh_manis") {
            state.raw.es -= 1;
            runtime.leftHand = "esteh";
            playSfx("clean");
            syncWarungPrepVisuals();
            toast("🧊 +1 sekop Es Batu ditambahkan! Teh Manis di tanganmu kini menjadi Es Teh segar!");
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        if (!setPrepTool("ice")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        toast("🧊 Mengambil 1 Sekop Es Batu dari Kulkas Es! Masukkan ke Gelas Teh Manis di Tatakan Racik [E].");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "drink_station") {
        // 1. Belum ada gelas di tatakan -> Bisa taruh kembali gelas minuman/racikan yang dipegang ATAU taruh Gelas Bersih!
        if (!runtime.drinkHasGlass) {
            if (runtime.heldPrepDrink && !runtime.prepTool) {
                const hp = runtime.heldPrepDrink;
                runtime.drinkHasGlass = true;
                runtime.drinkBrewedType = null;
                runtime.drinkHasSugar = Boolean(hp.hasSugar);
                runtime.drinkHasTea = Boolean(hp.hasTea);
                runtime.drinkHasKopi = Boolean(hp.hasKopi);
                runtime.drinkType = hp.hasKopi ? "kopi" : hp.hasTea ? "teh" : null;
                runtime.heldPrepDrink = null;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast("🥛 Gelas racikan ditaruh kembali di Tatakan Minuman! Lanjutkan meracik atau tuang Air Panas.");
                updateHud();
                return;
            }
            if (runtime.leftHand && !runtime.prepTool) {
                const dId = runtime.leftHand;
                runtime.drinkHasGlass = true;
                runtime.drinkBrewedType = dId;
                runtime.drinkType = dId === "kopi" ? "kopi" : "esteh";
                runtime.leftHand = null;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🧋 Gelas ${ITEMS[dId]?.name || "Minuman"} ditaruh kembali di Tatakan Meja! Tekan [E] lagi untuk mengambilnya.`);
                updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
                return;
            }
            if (runtime.prepTool !== "empty_glass") {
                playSfx("error");
                return toast("🥛 Ambil Gelas Bersih dulu di Rak Gelas (atau bawa gelas minuman untuk ditaruh di sini)!", "warn");
            }
            runtime.prepTool = null;
            runtime.drinkHasGlass = true;
            runtime.drinkType = null;
            runtime.drinkBrewedType = null;
            runtime.drinkHasSugar = false;
            runtime.drinkHasTea = false;
            runtime.drinkHasKopi = false;
            runtime.drinkStage = 0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("🥛 Gelas ditaruh! Masukkan Kantong Teh + Gula (Teh/Es Teh) ATAU Sachet Kopi (Kopi Panas).");
            updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }

        // 2. Jika minuman di tatakan sudah diseduh (teh_manis / teh_tawar / esteh / kopi)
        if (runtime.drinkBrewedType) {
            if (runtime.drinkBrewedType === "teh_manis" && runtime.prepTool === "ice") {
                if ((state.raw?.es || 0) <= 0) {
                    runtime.prepTool = null;
                    playSfx("error");
                    return toast("⚪ Es Batu habis! Beli di Toko Sembako Terdekat.", "bad");
                }
                state.raw.es -= 1;
                runtime.prepTool = null;
                runtime.drinkBrewedType = "esteh";
                runtime.prepBrewed = true;
                playSfx("clean");
                syncWarungPrepVisuals();
                toast("🧊 Es Batu dimasukkan! Gelas kini menjadi Es Teh — tekan [E] untuk mengambil & sajikan!");
                saveGame(); updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
                return;
            }
            if (runtime.drinkBrewedType === "teh_tawar" && runtime.prepTool === "sugar") {
                if ((state.raw?.gula || 0) <= 0) {
                    runtime.prepTool = null;
                    playSfx("error");
                    return toast("⚪ Gula Pasir habis! Beli di Toko Sembako Terdekat.", "bad");
                }
                state.raw.gula -= 1;
                runtime.prepTool = null;
                runtime.drinkBrewedType = "teh_manis";
                playSfx("clean");
                syncWarungPrepVisuals();
                toast("🍬 Gula Pasir ditambahkan & diaduk! Teh kini menjadi Teh Manis!");
                saveGame(); updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
                return;
            }
            if (runtime.prepTool) {
                playSfx("error");
                return toast("Kosongkan tangan kanan [X] dulu sebelum mengambil gelas minuman yang sudah jadi!", "warn");
            }
            // Jika sedang memegang Styrofoam Takeaway (atau pelanggan aktif Takeaway & stok Gelas Plastik ada) -> Kemas ke Gelas Plastik Bertutup (-1 Gelas Plastik)!
            if (runtime.holdingStyrofoam || (runtime.activeCustomer && runtime.activeCustomer.isTakeaway)) {
                if (runtime.holdingPlasticCup) {
                    playSfx("error");
                    return toast("🥤 Tangan kiri sudah memegang Gelas Plastik minuman! Satukan ke Kantong Plastik di Rak Kemasan [E].", "warn");
                }
                if ((state.raw?.gelas_plastik || 0) < 1) {
                    playSfx("error");
                    return toast("⚠️ Stok Gelas Plastik habis! Beli dulu di Toko Sembako.", "bad");
                }
                state.raw.gelas_plastik = Math.max(0, (state.raw.gelas_plastik || 0) - 1);
                runtime.drinkHasGlass = false;
                runtime.drinkBrewedType = null;
                runtime.drinkType = null;
                runtime.drinkHasSugar = false;
                runtime.drinkHasTea = false;
                runtime.drinkHasKopi = false;
                runtime.drinkStage = 0;
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
                syncDishRackVisuals();
                runtime.holdingPlasticCup = finishedDrink;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🥤 ${ITEMS[finishedDrink].name} dikemas ke Gelas Plastik + Tutup & Sedotan (Sisa: ${state.raw.gelas_plastik})! Satukan ke Kantong Plastik di Rak Kemasan [E].`);
                saveGame(); updateHud();
                return;
            }
            if (runtime.leftHand) {
                playSfx("error");
                return toast("Tangan kiri sudah memegang gelas minuman! Sajikan atau buang di Tempat Sampah [R] dulu.", "warn");
            }
            const finishedDrink = runtime.drinkBrewedType;
            runtime.leftHand = finishedDrink;
            runtime.drinkHasGlass = false;
            runtime.drinkBrewedType = null;
            runtime.drinkType = null;
            runtime.drinkHasSugar = false;
            runtime.drinkHasTea = false;
            runtime.drinkHasKopi = false;
            runtime.drinkStage = 0;
            runtime.handPickupBounce = 1.0;
            selectSlot(4, true);
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast(`${ITEMS[finishedDrink].icon} Mengambil 1 Gelas ${ITEMS[finishedDrink].name}! Siap disajikan ke pelanggan.`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }

        // 3. Memasukkan Bahan Kering & Menyeduh Air Panas (Aduk Otomatis 2 Detik sesuai Modul 5!)
        if (runtime.prepTool === "sugar") {
            if (runtime.drinkHasKopi) {
                playSfx("error");
                return toast("☕ Kopi Sachet sudah manis (tidak perlu gula tambahan)! Langsung tuang Air Panas dari Ceret.", "warn");
            }
            if (runtime.drinkHasSugar) return toast("🍬 Gula Pasir sudah ada di dalam gelas!", "warn");
            if ((state.raw?.gula || 0) <= 0) {
                runtime.prepTool = null;
                playSfx("error");
                return toast("⚪ Gula Pasir habis!", "bad");
            }
            state.raw.gula -= 1;
            runtime.prepTool = null;
            runtime.drinkHasSugar = true;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast(runtime.drinkHasTea
                ? "🍬 Gula masuk! Teh + Gula siap — sekarang tuang Air Panas dari Ceret!"
                : "🍬 Gula masuk ke gelas! Sekarang masukkan Kantong Teh Celup.");
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        if (runtime.prepTool === "tea") {
            triggerMiniGuide("teh");
            if (runtime.drinkHasKopi) {
                playSfx("error");
                return toast("☕ Gelas sudah berisi Sachet Kopi! Tuang Air Panas dari Ceret untuk menyeduh Kopi.", "warn");
            }
            if (runtime.drinkHasTea) return toast("🏷️ Kantong Teh sudah ada di dalam gelas!", "warn");
            if ((state.raw?.teh || 0) <= 0 && !state.teaHalfUsed) {
                runtime.prepTool = null;
                playSfx("error");
                return toast("⚪ Kantong Teh habis!", "bad");
            }
            // Bagian 1: 1 Kantong Teh Celup bisa dipakai maksimal 2 gelas!
            if (state.teaHalfUsed) {
                state.teaHalfUsed = false;
            } else {
                state.raw.teh -= 1;
                state.teaHalfUsed = true;
            }
            runtime.prepTool = null;
            runtime.drinkHasTea = true;
            runtime.drinkType = "teh";
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast(runtime.drinkHasSugar
                ? "🏷️ Kantong Teh masuk! Teh + Gula lengkap — tuang Air Panas dari Ceret!"
                : "🏷️ Kantong Teh masuk! Tambahkan Gula Pasir dari Toples Gula lalu tuang Air Panas.");
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        if (runtime.prepTool === "kopi_powder") {
            triggerMiniGuide("kopi");
            if (runtime.drinkHasTea) {
                playSfx("error");
                return toast("🏷️ Gelas ini sudah berisi Kantong Teh! Tekan [E] dengan tangan kosong untuk mengambil & meminggirkan gelas ini dulu.", "warn");
            }
            if (runtime.drinkHasKopi) return toast("☕ Sachet Kopi sudah ada di dalam gelas!", "warn");
            if ((state.raw?.kopi || 0) <= 0) {
                runtime.prepTool = null;
                playSfx("error");
                return toast("⚪ Sachet Kopi habis!", "bad");
            }
            state.raw.kopi -= 1;
            runtime.prepTool = null;
            runtime.drinkHasKopi = true;
            runtime.drinkType = "kopi";
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("☕ Sachet Kopi masuk ke gelas! Sekarang ambil & tuang Air Panas dari Ceret [E].");
            saveGame(); updateHud();
            return;
        }
        if (runtime.prepTool === "hot_water") {
            if (!runtime.drinkHasTea && !runtime.drinkHasKopi) {
                playSfx("error");
                return toast("⚠️ Urutan salah: Masukkan Kantong Teh + Gula atau Sachet Kopi ke gelas dulu sebelum menuang Air Panas!", "warn");
            }
            runtime.prepTool = null;
            runtime.handActionAnim = "pour_hot";
            playSfx("pour");
            if (runtime.drinkHasKopi) {
                startTimedAction("☕ Menuang Air Panas & Mengaduk Kopi Otomatis (2 dtk)...", 2.0, () => {
                    runtime.handActionAnim = null;
                    runtime.drinkBrewedType = "kopi";
                    state.missions.restocked += 1;
                    playSfx("clean");
                    syncWarungPrepVisuals();
                    toast("☕ Kopi Panas selesai diaduk! Tekan [E] pada gelas untuk mengambil & menyajikan.");
                    checkMissionRewards(); saveGame(); updateHud();
                });
                return;
            }
            // Seduh Teh (2 detik aduk otomatis): jika sudah ada Gula -> Teh Manis; jika lupa Gula -> Teh Tanpa Gula!
            startTimedAction("🍵 Menuang Air Panas & Mengaduk Teh Otomatis (2 dtk)...", 2.0, () => {
                runtime.handActionAnim = null;
                runtime.drinkBrewedType = runtime.drinkHasSugar ? "teh_manis" : "teh_tawar";
                if (runtime.drinkHasSugar) runtime.prepBrewed = true;
                state.missions.restocked += 1;
                playSfx("clean");
                syncWarungPrepVisuals();
                toast(runtime.drinkHasSugar
                    ? "🍵 Teh Manis selesai diaduk! Tekan [E] untuk ambil Teh Manis, ATAU tambahkan Es Batu dari Kulkas Es untuk Es Teh!"
                    : "⚠️ Teh terseduh tanpa gula! Tambahkan Gula Pasir dulu agar tidak ditolak sebagai pesanan kurang bahan.");
                checkMissionRewards(); saveGame(); updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
            });
            return;
        }
        if (runtime.prepTool === "ice") {
            playSfx("error");
            return toast("⚠️ Urutan salah: Seduh Teh + Gula dengan Air Panas dulu sampai menjadi Teh Manis, baru tambahkan Es Batu!", "warn");
        }
        // Tangan kosong (tidak membawa bahan prep) -> Bisa langsung AMBIL gelas racikan dari tatakan untuk dipinggirkan ke Meja Saji atau dibuang [R]!
        if (!runtime.prepTool && !runtime.leftHand && !runtime.heldPrepDrink) {
            const hasAnyIng = runtime.drinkHasSugar || runtime.drinkHasTea || runtime.drinkHasKopi;
            if (!hasAnyIng) {
                runtime.drinkHasGlass = false;
                runtime.prepTool = "empty_glass";
                playSfx("pickup");
                syncWarungPrepVisuals();
                updateHud();
                return toast("🥛 Gelas kosong diambil dari tatakan! Bisa dikembalikan dengan [X] atau ditaruh lagi dengan [E].");
            }
            runtime.heldPrepDrink = {
                hasSugar: runtime.drinkHasSugar,
                hasTea: runtime.drinkHasTea,
                hasKopi: runtime.drinkHasKopi
            };
            runtime.drinkHasGlass = false;
            runtime.drinkHasSugar = false;
            runtime.drinkHasTea = false;
            runtime.drinkHasKopi = false;
            runtime.drinkType = null;
            playSfx("pickup");
            syncWarungPrepVisuals();
            updateHud();
            return toast("🥛 Gelas racikan diambil! Taruh & pinggirkan di Meja Saji [E] (sebelah kanan) atau buang isinya di Tempat Sampah [R].");
        }
        playSfx("error");
        if (runtime.drinkHasKopi) return toast("♨️ Ambil Air Panas dari Ceret lalu tuang ke gelas Kopi ini!", "warn");
        if (runtime.drinkHasTea && runtime.drinkHasSugar) return toast("♨️ Ambil Air Panas dari Ceret lalu tuang ke gelas Teh ini!", "warn");
        if (runtime.drinkHasTea) return toast("🍬 Ambil Gula Pasir di Toples Gula lalu masukkan ke gelas!", "warn");
        return toast("👉 Masukkan Kantong Teh + Gula (Teh/Es Teh) atau Sachet Kopi (Kopi Panas)!", "warn");
    }

    if (info.type === "pickup") {
        const item = ITEMS[info.itemId];
        if (!item) return;
        const stockKey = item.baseId || item.id;
        if (item.isLauk && state.laukStale && state.laukStale[stockKey] && (state.stock[stockKey] || 0) > 0) {
            if (!setPrepTool("stale_lauk")) return;
            runtime.staleLaukName = item.name;
            state.stock[stockKey] = 0;
            state.laukStale[stockKey] = false;
            if (state.laukWarmth) state.laukWarmth[stockKey] = 100;
            if (state.laukAge) state.laukAge[stockKey] = 0;
            runtime.handPickupBounce = 1.0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            saveGame(); updateHud();
            toast(`⚠️ Sisa ${item.name} BASI diangkat dari Etalase! Arahkan ke Tempat Sampah & tekan [R] untuk membuangnya!`);
            return;
        }
        // Fitur Hangatkan Ulang (Reheat 3 dtk) khusus Gorengan / Ayam Goreng yang sudah dingin (< 30%) jika tangan kosong!
        const curWarm = (state.laukWarmth && state.laukWarmth[stockKey] !== undefined) ? state.laukWarmth[stockKey] : 100;
        if (item.isLauk && (stockKey === "gorengan" || stockKey === "lauk_ayam") && curWarm < 30 && (state.stock[stockKey] || 0) > 0
            && !runtime.holdingEmptyPlate && runtime.rightPlate.length === 0 && !runtime.holdingStyrofoam && !runtime.prepTool) {
            if (!setPrepTool("reheat_lauk")) return;
            runtime.reheatDish = stockKey;
            runtime.reheatQty = state.stock[stockKey];
            state.stock[stockKey] = 0;
            runtime.handPickupBounce = 1.0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            saveGame(); updateHud();
            toast(`🔥 Mengangkat ${runtime.reheatQty} porsi ${item.name} dingin! Bawa ke Wajan Kompor [E] untuk menghangatkan ulang (3 dtk)!`);
            return;
        }
        if ((state.stock[stockKey] || 0) < 1) {
            playSfx("error");
            if (item.isLauk) {
                return toast((state.raw?.lauk || 0) > 0
                    ? `⚪ ${item.name} di Etalase habis (0)! Masak dulu di Wajan Lauk dapur (bahan: ${state.raw.lauk} porsi).`
                    : `⚪ ${item.name} & bahan lauk habis! Beli Paket Lauk & Gorengan (Rp 35.000) di Toko Sembako Terdekat!`, "bad");
            }
            return toast(`Stok ${item.name} habis!`, "warn");
        }

        runtime.handPickupBounce = 1.0;
        if (item.hand === "left") {
            // Jika sedang memegang Styrofoam Takeaway (atau pelanggan aktif Takeaway & stok Gelas Plastik ada) -> Kemas ke Gelas Plastik Bertutup (-1 Gelas Plastik)!
            if (runtime.holdingStyrofoam || (runtime.activeCustomer && runtime.activeCustomer.isTakeaway)) {
                if (runtime.holdingPlasticCup) {
                    playSfx("error");
                    return toast("🥤 Tangan kiri sudah memegang Gelas Plastik minuman! Satukan ke Kantong Plastik di Rak Kemasan [E].", "warn");
                }
                if ((state.raw?.gelas_plastik || 0) < 1) {
                    playSfx("error");
                    return toast("⚠️ Stok Gelas Plastik habis! Beli dulu di Toko Sembako.", "bad");
                }
                state.raw.gelas_plastik = Math.max(0, (state.raw.gelas_plastik || 0) - 1);
                runtime.drinkHasGlass = false;
                runtime.drinkBrewedType = null;
                runtime.drinkType = null;
                runtime.drinkHasSugar = false;
                runtime.drinkHasTea = false;
                runtime.drinkHasKopi = false;
                runtime.drinkStage = 0;
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
                syncDishRackVisuals();
                runtime.holdingPlasticCup = finishedDrink;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🥤 ${ITEMS[finishedDrink].name} dikemas ke Gelas Plastik + Tutup & Sedotan (Sisa: ${state.raw.gelas_plastik})! Satukan ke Kantong Plastik di Rak Kemasan [E].`);
                saveGame(); updateHud();
                return;
            }
            if (runtime.leftHand) {
                playSfx("error");
                return toast("Tangan kiri sudah memegang minuman! Sajikan atau buang di Tempat Sampah [R] dulu.", "warn");
            }
            state.stock[stockKey] -= 1;
            runtime.leftHand = item.id;
            selectSlot(4, true);
            playSfx("pour");
            toast(`${item.icon} Mengambil 1 Gelas ${item.name}`);
        } else {
            if (runtime.holdingStyrofoam) {
                if (runtime.holdingStyrofoam.items.includes("indomie")) {
                    playSfx("error");
                    return toast("Styrofoam ini sudah berisi Mie!", "warn");
                }
                const styLaukCnt = runtime.holdingStyrofoam.items.filter(x => ITEMS[x] && ITEMS[x].isLauk).length;
                if (item.isLauk && styLaukCnt >= 2) {
                    playSfx("error");
                    return toast("🥡 Styrofoam sudah penuh (maksimal 2 lauk)!", "warn");
                }
                if (runtime.holdingStyrofoam.items.includes(item.id)) {
                    playSfx("error");
                    return toast(`${item.name} sudah ada di dalam Styrofoam ini!`, "warn");
                }
                state.stock[stockKey] = Math.max(0, (state.stock[stockKey] || 0) - 1);
                runtime.holdingStyrofoam.items.push(item.id);
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🥡 +${item.name} masuk ke Kotak Styrofoam! Satukan ke Kantong Plastik di Rak Kemasan [E].`);
                saveGame(); updateHud();
                return;
            }
            if (runtime.rightPlate.length === 0 && !runtime.holdingEmptyPlate) {
                playSfx("error");
                return toast(`🍽️ Urutan salah: Ambil Piring Bersih dulu di Rak Piring (atau Kertas Bungkus untuk Takeaway) sebelum mengambil ${item.name}!`, "warn");
            }
            if (runtime.rightPlate.includes("indomie")) {
                playSfx("error");
                return toast("Piring ini sudah berisi Mie Goreng/Rebus!", "warn");
            }
            const currentLaukCnt = runtime.rightPlate.filter(x => ITEMS[x] && ITEMS[x].isLauk).length;
            if (item.isLauk && currentLaukCnt >= 2) {
                playSfx("error");
                return toast("🍽️ Piring sudah penuh (maksimal 2 lauk tambahan)!", "warn");
            }
            if (runtime.rightPlate.includes(item.id)) {
                playSfx("error");
                return toast(`${item.name} sudah ada di piring ini!`, "warn");
            }
            state.stock[stockKey] = Math.max(0, (state.stock[stockKey] || 0) - 1);
            runtime.holdingEmptyPlate = false;
            runtime.rightPlate.push(item.id);
            selectSlot(3, true);
            playSfx("pickup");
            const hasRiceOnPlate = runtime.rightPlate.includes("nasi_putih");
            toast(hasRiceOnPlate
                ? `🍽️ +${item.name} ditambahkan ke piring!`
                : `🍽️ Menaruh ${item.name} ke piring — siap disajikan ke pelanggan!`);
        }
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "customer") {
        const cust = runtime.activeCustomer;
        if (!cust) return;
        if (runtime.prepTool === "stale_rice" || runtime.prepTool === "stale_lauk") {
            playSfx("error");
            return toast(`🗑️ ${runtime.prepTool === "stale_lauk" ? (runtime.staleLaukName || "Lauk") : "Nasi"} Basi tidak boleh disajikan ke pelanggan! Buang ke Tempat Sampah dengan tombol [R]!`, "bad");
        }
        // Validasi Khusus Pelanggan Minta TAKEAWAY (BUNGKUS) vs Makan di Tempat (Dine-in)!
        if (cust.isTakeaway) {
            if (!runtime.holdingTakeawayWrap) {
                if (runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate) {
                    playSfx("error");
                    return toast("❌ Pelanggan minta dibungkus (Takeaway), gunakan Styrofoam & Kantong Plastik!", "bad");
                }
                if (runtime.holdingStyrofoam || runtime.holdingPlasticCup) {
                    playSfx("error");
                    return toast("🛍️ Satukan dulu Styrofoam & Gelas Plastik ke dalam Kantong Plastik di Rak Kemasan Takeaway [E]!", "warn");
                }
                playSfx("error");
                return toast(`🛍️ ${cust.name} minta TAKEAWAY (${formatOrderText(cust.order)})! Ambil Styrofoam di Rak Kemasan Takeaway dulu.`, "warn");
            }
            const wrap = runtime.holdingTakeawayWrap;
            const wrapItems = [...(wrap.items || [])];
            if (runtime.leftHand) {
                // Jika pemain bawa minuman di tangan kiri bersamaan dengan bungkus, ikut hitung otomatis!
                wrapItems.push(runtime.leftHand);
            }
            const wrongInWrap = wrapItems.filter(id => !cust.order.includes(id));
            if (wrongInWrap.length > 0) {
                playSfx("error");
                runtime.combo = 0;
                state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.20) * 100) / 100);
                loseXp(20, "Salah Isi Bungkus");
                spawnFloatPop("😠 Salah Isi Bungkus! -0.2 ★", "#ef4444");
                toast(`😠 ${cust.name} menolak bungkusan! Ada item tidak dipesan (${wrongInWrap.map(x => ITEMS[x]?.name || x).join(", ")}) • -0.2 ★, -20 EXP. Buang dengan [R]!`, "bad");
                saveGame(); updateHud();
                return;
            }
            const missingInWrap = cust.order.filter(id => !wrapItems.includes(id));
            if (missingInWrap.length > 0) {
                playSfx("error");
                return toast(`⚠️ Bungkusan belum lengkap! Masih kurang: ${missingInWrap.map(x => ITEMS[x]?.name || x).join(" & ")}.`, "warn");
            }
            // Takeaway Tepat & Lengkap!
            runtime.handAnimPush = 1.0;
            playSfx("cash");
            let total = 0;
            cust.order.forEach(id => { total += (ITEMS[id] ? ITEMS[id].price : 0); });
            let eventBonus = 0;
            if (state.dailyEvent === "hujan_berkah") {
                cust.order.forEach(id => { if (id === "indomie" || id === "kopi" || id === "teh_manis") eventBonus += 2000; });
            } else if (state.dailyEvent === "jam_istirahat" && cust.order.includes("nasi_putih")) {
                eventBonus += 2000;
            }
            total += eventBonus;
            let tipAmt = 0;
            if (state.upgrades && state.upgrades.tv_tabung && Math.random() < 0.35) {
                tipAmt = (2 + Math.floor(Math.random() * 4)) * 1000;
                total += tipAmt;
            }
            runtime.combo = (runtime.combo || 0) + 1;
            state.saldo += total;
            runtime.revenueToday += total;
            state.revenueToday = runtime.revenueToday;
            state.monthlyRevenue = (state.monthlyRevenue || 0) + total;
            if (runtime.leftHand) {
                runtime.leftHand = null;
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
                syncDishRackVisuals();
            }
            runtime.holdingTakeawayWrap = null;
            runtime.servedToday++; state.missions.served++;
            const repGain = state.dailyEvent === "warga_ramai" ? 0.10 : 0.05;
            state.reputasi = Math.min(5.0, Math.round((state.reputasi + repGain) * 100) / 100);
            const moodRatio = cust.maxPatience > 0 ? (cust.patience / cust.maxPatience) : 1;
            const xpEarned = moodRatio > 0.45 ? 25 : 15;
            gainXp(xpEarned);
            if (!state.takeawayTutorialDone) {
                state.takeawayTutorialDone = true;
                if (runtime.activeMiniGuide === "takeaway") runtime.activeMiniGuide = null;
            }
            spawnFloatPop(`🛍️ +${rp(total)} • +${xpEarned} EXP`, "#38bdf8");
            toast(`🛍️ Pesanan Bungkus untuk ${cust.name} selesai! +${rp(total)} (+${xpEarned} EXP) • Pelanggan pulang membawa bungkusan!`);
            sendCustomerWalkingAway(true);
            runtime.spawnTimer = getNextSpawnDelay();
            checkMissionRewards(); saveGame(); updateHud();
            return;
        } else if (runtime.holdingTakeawayWrap) {
            playSfx("error");
            return toast("🍽️ Pelanggan ini makan di tempat (pakai piring), bukan dibungkus!", "warn");
        }
        const evalRes = evaluateOrderSubmission(cust.order);
        if (evalRes.status === "empty") {
            playSfx("error");
            return toast(`📋 ${cust.name} memesan: ${formatOrderText(cust.order)}`, "warn");
        }
        // Bagian 8A: Pesanan Kurang Bahan (misal Nasi tanpa lauk atau Teh tanpa gula / kurang es / pasangan belum dibawa)
        if (evalRes.status === "incomplete") {
            playSfx("error");
            return toast(evalRes.msg || "⚠️ Pesanan belum lengkap!", "warn");
        }
        // Pesanan sudah mencakup semua item yang diminta, namun ada item tambahan berlebih (misal Nasi Putih pada pesanan lauk saja) — peringatkan jelas tanpa penalti!
        if (evalRes.status === "extra") {
            playSfx("error");
            return toast(evalRes.msg || "⚠️ Ada item tambahan yang tidak dipesan di tanganmu!", "warn");
        }
        // Bagian 8B: Pesanan Salah Menu -> Pelanggan menolak kecewa, tidak bayar, Reputasi -0.2 bintang, Penalti -20 EXP!
        if (evalRes.status === "wrong") {
            playSfx("error");
            runtime.combo = 0;
            state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.20) * 100) / 100);
            loseXp(20, "Salah Menu");
            spawnFloatPop("😠 Salah Menu! -0.2 ★", "#ef4444");
            const detailSalah = evalRes.wrongNames ? ` (Tidak dipesan: ${evalRes.wrongNames})` : "";
            toast(`😠 ${cust.name} kecewa & menolak! Dia pesan ${formatOrderText(cust.order)}${detailSalah} (Reputasi -0.2 ★, -20 EXP). Buang item salah ke Tempat Sampah [R] atau berikan ke pelanggan lain!`, "bad");
            saveGame(); updateHud();
            return;
        }

        // Pesanan Tepat & Lengkap!
        runtime.handAnimPush = 1.0;
        playSfx("cash");

        let total = 0;
        cust.order.forEach(id => { total += (ITEMS[id] ? ITEMS[id].price : 0); });
        let eventBonus = 0;
        if (state.dailyEvent === "hujan_berkah") {
            cust.order.forEach(id => {
                if (id === "indomie" || id === "kopi" || id === "teh_manis") eventBonus += 2000;
            });
        } else if (state.dailyEvent === "jam_istirahat" && cust.order.includes("nasi_putih")) {
            eventBonus += 2000;
        }
        total += eventBonus;
        let tipAmt = 0;
        if (state.upgrades && state.upgrades.tv_tabung && Math.random() < 0.35) {
            tipAmt = (2 + Math.floor(Math.random() * 4)) * 1000; // Rp 2.000 - Rp 5.000 tip dari TV Tabung!
            total += tipAmt;
        }
        runtime.combo = (runtime.combo || 0) + 1;
        const quote = cust.quotes[Math.floor(Math.random() * cust.quotes.length)];

        state.saldo += total;
        runtime.revenueToday += total;
        state.revenueToday = runtime.revenueToday;
        state.monthlyRevenue = (state.monthlyRevenue || 0) + total;
        spawnFloatPop(`+${rp(total)} 💵${eventBonus > 0 ? ` (✨+${rp(eventBonus)})` : ""}${tipAmt > 0 ? ` (📺 Tip)` : ""}${runtime.combo >= 2 ? ` • 🔥x${runtime.combo}` : ""}`, "#4ade80");
        toast(`💵 +${rp(total)}${eventBonus > 0 ? ` (bonus event +${rp(eventBonus)}!)` : ""}${tipAmt > 0 ? ` (tip TV ${rp(tipAmt)}!)` : ""} • ${cust.name}: "${quote}"`);

        const usedPlate = runtime.rightPlate.length > 0;
        const usedGlass = Boolean(runtime.leftHand);
        runtime.leftHand = null; runtime.rightPlate = [];
        runtime.servedToday++; state.missions.served++;
        const repGain = state.dailyEvent === "warga_ramai" ? 0.10 : 0.05;
        state.reputasi = Math.min(5.0, Math.round((state.reputasi + repGain) * 100) / 100);
        const moodRatio = cust.maxPatience > 0 ? (cust.patience / cust.maxPatience) : 1;
        const xpEarned = moodRatio > 0.45 ? 25 : 15;
        gainXp(xpEarned);

        const wentToDine = !runtime.tutorialActive && sendCustomerToDineOutside();
        if (!wentToDine) {
            if (usedPlate) runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
            if (usedGlass) runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
            syncDishRackVisuals();
            if (!runtime.tutorialActive && countDirtyTables() > 0) {
                toast(`⚠️ Semua meja penuh/kotor! ${cust.name} bungkus pulang. Bereskan meja teras!`, "warn");
            }
            sendCustomerWalkingAway(true);
        } else {
            toast(`🍽️ ${cust.name} duduk makan di meja teras!`);
        }
        runtime.spawnTimer = getNextSpawnDelay();
        checkMissionRewards(); saveGame(); updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(true);
        return;
    }

    if (info.type === "take_raw_rice") {
        if ((state.raw?.beras || 0) <= 0) {
            playSfx("error");
            return toast("⚪ Karung Beras kosong (0 kg)! Beli Beras 1 Karung Mini 3 kg (Rp 30.000) di Toko Sembako Terdekat!", "bad");
        }
        if (state.riceStale && (state.stock.nasi || 0) > 0) {
            playSfx("error");
            return toast("⚠️ Ada sisa Nasi Basi di Magic Com! Angkat dari Magic Com [E] lalu buang ke Tempat Sampah [R] dulu!", "bad");
        }
        if ((state.stock.nasi || 0) >= 1) {
            return toast(`🟢 Magic Com masih terisi nasi segar (${state.stock.nasi}/${getMaxRiceCapacity()} porsi)! Habiskan dulu sebelum menanak baru.`);
        }
        if (runtime.riceCooking) {
            return toast("🔴 Magic Com sedang menanak nasi (8 detik)! Tunggu sampai selesai.", "warn");
        }
        if (runtime.riceStage >= 1) {
            return toast("🌾 Beras sudah ada di Magic Com! Sekarang isi air dari Galon Air.", "warn");
        }
        if (runtime.prepTool === "rice_cup") {
            return toast("🌾 Kamu sudah memegang 1,5 kg Beras! Masukkan ke dalam Magic Com [E].");
        }
        if (!setPrepTool("rice_cup")) return;
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        syncWarungPrepVisuals();
        toast("🌾 Mengambil 1,5 kg Beras dari Karung! Masukkan ke dalam Magic Com [E].");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "cook_rice") {
        const maxCap = getMaxRiceCapacity();
        if (runtime.riceCooking) {
            return toast(`🔴 MODE COOK • Menanak nasi (${Math.ceil(runtime.riceTimer)} dtk) — tidak bisa dilewati, tunggu sampai lampu berubah ke Warm!`, "warn");
        }
        // Bagian 3: Jika sisa nasi menginap melewati pergantian hari -> Nasi Basi/Kering wajib dibuang ke Tempat Sampah!
        if (state.riceStale && (state.stock.nasi || 0) > 0) {
            if (!setPrepTool("stale_rice")) return;
            state.stock.nasi = 0;
            state.riceStale = false;
            runtime.riceStage = 0;
            runtime.handPickupBounce = 1.0;
            playSfx("pickup");
            syncWarungPrepVisuals();
            toast("⚠️ Sisa Nasi Basi diangkat dari Magic Com! Buang ke Tempat Sampah dengan tombol [R]!");
            saveGame(); updateHud();
            return;
        }
        // Selama stok nasi segar tersedia (> 0), pengambilan berjalan instan & mengurangi stok -1!
        if ((state.stock.nasi || 0) >= 1) {
            if (runtime.holdingStyrofoam) {
                if (runtime.holdingStyrofoam.items.includes("nasi_putih")) {
                    return toast("🍚 Nasi Putih sudah ada di dalam Styrofoam ini!", "warn");
                }
                if (runtime.holdingStyrofoam.items.includes("indomie")) {
                    playSfx("error");
                    return toast("Styrofoam ini sudah berisi Mie!", "warn");
                }
                state.stock.nasi = Math.max(0, (state.stock.nasi || 0) - 1);
                runtime.holdingStyrofoam.items.unshift("nasi_putih");
                runtime.handPickupBounce = 1.0;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🥡 +1 Porsi Nasi Putih masuk ke Kotak Styrofoam (Sisa Magic Com: ${state.stock.nasi}/${maxCap})! Tambah lauk lalu satukan ke Kantong Plastik [E].`);
                saveGame(); updateHud();
                return;
            }
            if (!runtime.holdingEmptyPlate && runtime.rightPlate.length === 0) {
                playSfx("error");
                return toast("🍽️ Urutan salah: Ambil Piring Bersih dulu di Rak Piring (atau Kertas Bungkus untuk Takeaway) sebelum mengambil Nasi!", "warn");
            }
            if (runtime.rightPlate.includes("nasi_putih")) {
                return toast("🍚 Nasi putih sudah ada di piring! Tambahkan 1–2 lauk dari Etalase Lauk.");
            }
            if (runtime.rightPlate.includes("indomie")) {
                playSfx("error");
                return toast("Piring ini sudah berisi Mie!", "warn");
            }
            state.stock.nasi = Math.max(0, (state.stock.nasi || 0) - 1);
            runtime.holdingEmptyPlate = false;
            runtime.rightPlate.unshift("nasi_putih");
            runtime.handPickupBounce = 1.0;
            selectSlot(3, true);
            playSfx("pickup");
            syncWarungPrepVisuals();
            const hasLauk = runtime.rightPlate.some(x => ITEMS[x] && ITEMS[x].isLauk);
            toast(`🍚 +1 Porsi Nasi Putih diambil (Sisa Magic Com: ${state.stock.nasi}/${maxCap})! Siap disajikan ke pelanggan!`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        // Modul 3: Magic Com 0/15 -> Ambil beras dari Karung -> Masukkan ke Magic Com -> Isi air dari Galon -> Tekan [E] Masak Nasi (8 dtk)!
        if (runtime.riceStage === 0) {
            if (runtime.prepTool !== "rice_cup") {
                playSfx("error");
                return toast((state.raw?.beras || 0) > 0
                    ? `⚪ Magic Com Kosong (0/${maxCap})! Ambil 1,5 kg Beras dari Karung Beras dulu lalu masukkan ke sini!`
                    : `⚪ Magic Com 0/${maxCap} & Beras Habis! Beli Beras 3 kg (Rp 30.000) di Toko Sembako Terdekat!`, "warn");
            }
            if ((state.raw?.beras || 0) <= 0) {
                runtime.prepTool = null;
                playSfx("error");
                return toast("⚪ Beras habis! Beli di Toko Sembako Terdekat.", "bad");
            }
            state.raw.beras -= 1; // 1,5 kg beras per 1x masak Magic Com (15 porsi)
            runtime.prepTool = null;
            runtime.riceStage = 1;
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`🌾 1,5 kg Beras masuk ke Magic Com! Langkah berikutnya: Ambil Air dari Galon Air (${getGallonPct()}%) lalu tuang ke sini!`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        if (runtime.riceStage === 1) {
            if (runtime.prepTool !== "gallon_water" && runtime.prepTool !== "cold_water") {
                playSfx("error");
                return toast((state.raw?.galon || 0) >= 10
                    ? `💧 Beras sudah di Magic Com! Ambil Air dari Galon Air (${getGallonPct()}%) lalu tuang ke sini!`
                    : "⚠️ Galon Air 0%! Beli Galon Air Isi Ulang (Rp 6.000) di Toko Sembako Terdekat untuk menanak nasi!", "warn");
            }
            if ((state.raw?.galon || 0) < 10) {
                runtime.prepTool = null;
                playSfx("error");
                return toast("⚠️ Galon Air 0%! Beli Galon Air baru (Rp 6.000) di Toko Sembako Terdekat!", "bad");
            }
            state.raw.galon = Math.max(0, state.raw.galon - 10); // 2 Liter Air Galon
            runtime.prepTool = null;
            runtime.riceStage = 2;
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`💧 2 Liter Air Galon diisi ke Magic Com (Sisa Galon: ${getGallonPct()}%)! Sekarang tekan [E] untuk Masak Nasi (8 detik)!`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        // Stage 2 -> Tekan [E] Masak Nasi (8 detik)!
        runtime.riceStage = 3;
        runtime.riceCooking = true;
        runtime.riceTimer = state.upgrades.magic_com_pro ? 5.0 : 8.0; // Modul 3: Progress bar 8 detik!
        playSfx("pickup");
        syncWarungPrepVisuals();
        toast(`🔴 Magic Com dinyalakan! Menanak nasi (${runtime.riceTimer} detik) → otomatis Warm (${maxCap}/${maxCap} porsi)!`);
        saveGame(); updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "take_raw_lauk") {
        const dishId = info.dishId || "lauk_ayam";
        const rec = RAW_RECIPES[dishId];
        const it = ITEMS[dishId];
        if (!rec || !it) return;
        if (runtime.wokCooking || runtime.wokReady) {
            playSfx("error");
            return toast("🍳 Wajan masih dipakai! Angkat masakan di Wajan dulu.", "warn");
        }
        if (runtime.laukPrepStage >= 1 || runtime.laukPrepReady) {
            playSfx("error");
            return toast("🔪 Selesaikan racikan lauk yang sedang berjalan di Talenan / Mangkuk dulu!", "warn");
        }
        const avail = (state.raw && state.raw.lauk) || 0;
        if (avail <= 0) {
            playSfx("error");
            return toast("⚪ Bahan Lauk Mentah habis (0)! Beli di Toko Sembako Terdekat.", "bad");
        }
        if (runtime.prepTool === "raw_lauk") {
            return toast(`🔪 Kamu sudah membawa bahan mentah ${ITEMS[runtime.heldRawLaukDish]?.name}! Taruh di Talenan [E].`);
        }
        if (!setPrepTool("raw_lauk")) return;
        const takePortions = Math.min(rec.batchYield || 4, avail);
        state.raw.lauk = Math.max(0, avail - takePortions);
        runtime.heldRawLaukDish = dishId;
        runtime.laukPrepYield = takePortions;
        runtime.handPickupBounce = 1.0;
        if (!state.guideDone) state.guideDone = {};
        if (!state.guideDone[dishId]) runtime.activeMiniGuide = dishId;
        playSfx("pickup");
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        toast(`🤲 Mengambil ${rec.rawName}! Bawa ke Talenan Meja Dapur [E] untuk dipotong.`);
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return;
    }

    if (info.type === "talenan_lauk") {
        if (runtime.wokCooking || runtime.wokReady) {
            playSfx("error");
            return toast("🍳 Wajan masih dipakai/ada masakan matang! Angkat masakan di Wajan ke Etalase dulu.", "warn");
        }
        if (runtime.laukPrepStage === 1) {
            return toast(`✅ ${ITEMS[runtime.laukPrepDish]?.name} sudah dipotong di Talenan! Sekarang tekan [E] di Mangkuk Racik (sebelah kanan) untuk membumbui!`);
        }
        if (runtime.laukPrepReady) {
            return toast(`🥣 ${RAW_RECIPES[runtime.laukPrepReady]?.mixLabel} sudah siap! Langsung bawa ke Wajan Kompor lalu tekan [E]!`);
        }
        // Jika pemain sudah membawa bahan mentah dari wadah bawah meja -> langsung potong dengan animasi pisau!
        if (runtime.prepTool === "raw_lauk" && runtime.heldRawLaukDish) {
            const dishId = runtime.heldRawLaukDish;
            const it = ITEMS[dishId];
            runtime.prepTool = null;
            runtime.heldRawLaukDish = null;
            runtime.laukPrepDish = dishId;
            runtime.handActionAnim = "chop_lauk";
            runtime.chopSfxTimer = 0;
            if (!state.guideDone) state.guideDone = {};
            if (!state.guideDone[dishId]) runtime.activeMiniGuide = dishId;
            if (typeof talenanFoodMesh !== "undefined") {
                talenanFoodMesh.visible = true;
                talenanFoodMat.color.setHex(
                    dishId === "lauk_ayam" ? 0xfca5a5
                        : dishId === "lauk_telur" ? 0x4ade80
                            : dishId === "lauk_orek" ? 0x16a34a
                                : 0xfde68a
                );
            }
            playSfx("chop");
            startTimedAction(`🔪 Memotong & Mengerat ${it.name} di Talenan...`, 1.5, () => {
                runtime.handActionAnim = null;
                runtime.laukPrepStage = 1;
                playSfx("clean");
                syncWarungPrepVisuals();
                toast(`🔪 ${it.name} selesai dipotong! Sekarang tekan [E] di Mangkuk Racik (sebelah kanan) untuk membumbui!`);
                saveGame(); updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
            });
            return;
        }
        playSfx("error");
        return toast((state.raw?.lauk || 0) > 0
            ? "👇 Ambil bahan lauk mentah dulu di Wadah Bawah Meja Counter (Ayam / Telur / Bakwan / Orek)!"
            : "⚪ Bahan Lauk Mentah habis (0)! Beli Paket Lauk & Gorengan di Toko Sembako Terdekat!", "warn");
    }

    if (info.type === "mangkuk_racik") {
        if (runtime.laukPrepStage === 1 && runtime.laukPrepDish) {
            const dId = runtime.laukPrepDish;
            const rec = RAW_RECIPES[dId];
            runtime.handActionAnim = "mix_lauk";
            playSfx("pour");
            startTimedAction(`🥣 Meracik & Membumbui ${ITEMS[dId]?.name}...`, 1.4, () => {
                runtime.handActionAnim = null;
                runtime.laukPrepStage = 2;
                runtime.laukPrepReady = dId;
                playSfx("clean");
                syncWarungPrepVisuals();
                toast(`🥣 ${rec.mixLabel} siap digoreng! Bawa ke Wajan Kompor [E] (${rec.cookTime} dtk)!`);
                updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
            });
            return;
        }
        if (runtime.laukPrepReady) {
            return toast(`🥣 Kamu sudah membawa ${RAW_RECIPES[runtime.laukPrepReady]?.mixLabel}! Masukkan ke Wajan Kompor [E]!`);
        }
        playSfx("error");
        runtime.talenanFlashTimer = 3.5;
        return toast("🔪 Potong bahan lauk terlebih dahulu di Talenan sebelah kiri!", "warn");
    }

    if (info.type === "cook_wok") {
        if (runtime.wokReady) {
            const dishId = runtime.wokItem || "lauk_ayam";
            const yieldCnt = (runtime.wokBatchYield || 4) + (state.upgrades && state.upgrades.wajan_pro ? 2 : 0);
            state.stock[dishId] = (state.stock[dishId] || 0) + yieldCnt;
            if (!state.laukWarmth) state.laukWarmth = {};
            state.laukWarmth[dishId] = 100;
            if (!state.laukStale) state.laukStale = {};
            state.laukStale[dishId] = false;
            if (!state.laukAge) state.laukAge = {};
            state.laukAge[dishId] = 0;
            const wasReheat = runtime.wokReheating;
            runtime.wokReheating = false;
            if (state.guideDone) state.guideDone[dishId] = true;
            if (runtime.activeMiniGuide === dishId) runtime.activeMiniGuide = null;
            runtime.wokReady = false;
            if (!wasReheat) state.missions.restocked += yieldCnt;
            playSfx("clean");
            syncWarungPrepVisuals();
            spawnFloatPop(wasReheat ? `🔥 ${ITEMS[dishId]?.name} Hangat 100%!` : `+${yieldCnt} ${ITEMS[dishId]?.name || dishId}!`, "#4ade80");
            toast(wasReheat
                ? `🔥 ${yieldCnt} porsi ${ITEMS[dishId]?.name} selesai dihangatkan kembali (🔥 Hangat 100%) & ditata ke Etalase!`
                : `🍳 ${yieldCnt} porsi ${ITEMS[dishId]?.name || dishId} diangkat & ditata ke Etalase Lauk (🔥 Warm 100%)!`);
            checkMissionRewards(); saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        if (runtime.wokCooking) {
            const wi = ITEMS[runtime.wokItem] || { name: "Lauk" };
            return toast(`🔥 ${wi.name} sedang dimasak (${Math.ceil(runtime.wokTimer)} dtk)...`, "warn");
        }
        // Hangatkan Ulang (Reheat 3 detik) di Wajan!
        if (runtime.prepTool === "reheat_lauk" && runtime.reheatDish) {
            const dishId = runtime.reheatDish;
            runtime.wokItem = dishId;
            runtime.wokBatchYield = runtime.reheatQty || 1;
            runtime.wokReheating = true;
            runtime.prepTool = null;
            runtime.reheatDish = null;
            runtime.reheatQty = 0;
            runtime.wokCooking = true;
            runtime.wokTimer = 3.0;
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`🔥 Menghangatkan ulang ${runtime.wokBatchYield} porsi ${ITEMS[dishId]?.name} di wajan (3 detik)...`);
            saveGame(); updateHud();
            return;
        }
        if (runtime.laukPrepReady) {
            const dishId = runtime.laukPrepReady;
            const rec = RAW_RECIPES[dishId];
            const it = ITEMS[dishId];
            runtime.wokItem = dishId;
            runtime.wokBatchYield = runtime.laukPrepYield || rec.batchYield || 4;
            runtime.laukPrepReady = null;
            runtime.laukPrepDish = null;
            runtime.laukPrepStage = 0;
            runtime.wokCooking = true;
            runtime.wokTimer = rec.cookTime * getCookTimeMultiplier();
            playSfx("pour");
            syncWarungPrepVisuals();
            toast(`🔥 ${rec.verb} ${rec.mixLabel} di minyak panas (${runtime.wokTimer.toFixed(1)} dtk) → +${runtime.wokBatchYield + (state.upgrades.wajan_pro ? 2 : 0)} porsi!`);
            saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
            return;
        }
        // VALIDASI AKTIF: Larang masak langsung di Wajan tanpa memotong & meracik di Talenan dulu!
        playSfx("error");
        runtime.talenanFlashTimer = 4.5;
        return toast("⚠️ Potong & racik bahan terlebih dahulu di Talenan Meja Racik!", "bad");
    }
    if (info.type === "kerupuk_tin") {
        const stok = (state.raw && state.raw.kerupuk_kaleng) || 0;
        if (stok <= 0) {
            playSfx("error");
            return toast("🍥 Kaleng Kerupuk kosong (0 pcs)! Beli Kerupuk Putih (1 Bal) di Toko Sembako lalu tata di Rak Bahan [E].", "warn");
        }
        if (runtime.holdingStyrofoam) {
            if (!runtime.holdingStyrofoam.items) runtime.holdingStyrofoam.items = [];
            if (runtime.holdingStyrofoam.items.includes("kerupuk_kaleng")) {
                return toast("🍥 Kerupuk Putih sudah ada di dalam Styrofoam!", "warn");
            }
            state.raw.kerupuk_kaleng = stok - 1;
            runtime.holdingStyrofoam.items.push("kerupuk_kaleng");
            playSfx("pickup");
            toast(`🍥 Menambahkan 1 Kerupuk Putih ke Styrofoam! (Sisa kaleng: ${state.raw.kerupuk_kaleng} pcs)`);
            saveGame(); updateHud();
            return;
        }
        if (!runtime.holdingEmptyPlate && runtime.rightPlate.length === 0) {
            if (!setPrepTool(null)) return;
        }
        if (runtime.rightPlate.includes("kerupuk_kaleng")) {
            return toast("🍥 Kamu sudah membawa Kerupuk Putih!", "warn");
        }
        state.raw.kerupuk_kaleng = stok - 1;
        runtime.holdingEmptyPlate = false;
        runtime.rightPlate.push("kerupuk_kaleng");
        runtime.handPickupBounce = 1.0;
        playSfx("pickup");
        toast(`🍥 Mengambil 1 Kerupuk Putih (Rp 2.000)! (Sisa kaleng: ${state.raw.kerupuk_kaleng} pcs)`);
        saveGame(); updateHud();
        return;
    }
    if (info.type === "staff_npc") {
        playSfx("pickup");
        return toast(info.title.includes("Sari")
            ? "👩‍🍳 Mbak Sari: \"Tenang Juragan, lauk di etalase & masakan saya bantu pantau!\""
            : "🧑‍💼 Pak Budi: \"Siap Juragan! Pembayaran di meja kasir saya proses otomatis!\"");
    }

    if (info.type === "toggle_online_tablet") {
        if (!state.upgrades || !state.upgrades.tablet_online) return;
        state.tabletOnlineActive = !state.tabletOnlineActive;
        playSfx(state.tabletOnlineActive ? "tingnong" : "pickup");
        if (typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
        if (state.tabletOnlineActive && runtime.ojol.state === "idle") {
            runtime.ojol.timer = Math.min(runtime.ojol.timer || 10, 6);
        }
        saveGame(); updateHud();
        toast(state.tabletOnlineActive
            ? "🟢 Tablet Order Online: ONLINE! Warung kini siap menerima pesanan GoFood / GrabFood."
            : "🔴 Tablet Order Online: OFFLINE (Tutup Sementara). Orderan online baru dijeda.");
        return;
    }

    if (info.type === "online_pack_station") {
        if (!state.upgrades || !state.upgrades.tablet_online) return;
        const oj = runtime.ojol;
        if (oj.state !== "waiting" && oj.state !== "returning") {
            playSfx("error");
            return toast("📦 Belum ada orderan online aktif! Aktifkan Tablet Ojol (🟢 ONLINE) & tunggu notifikasi masuk.", "warn");
        }
        if (runtime.holdingOnlineBag) {
            return toast(`🛍️ Kamu sudah membawa Kantong ${runtime.holdingOnlineBag.orderId} — serahkan ke Driver ${oj.driverName} di depan warung!`);
        }
        const hasHeldFoodOrDrink = runtime.rightPlate.length > 0 || Boolean(runtime.leftHand);
        if (hasHeldFoodOrDrink) {
            const added = [];
            if (runtime.rightPlate.length > 0) {
                runtime.rightPlate.forEach(id => {
                    oj.packedItems.push(id);
                    added.push(ITEMS[id] ? ITEMS[id].name : id);
                });
                runtime.rightPlate = [];
                runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
            }
            // Jika sedang memegang Styrofoam Takeaway (atau pelanggan aktif Takeaway & stok Gelas Plastik ada) -> Kemas ke Gelas Plastik Bertutup (-1 Gelas Plastik)!
            if (runtime.holdingStyrofoam || (runtime.activeCustomer && runtime.activeCustomer.isTakeaway)) {
                if (runtime.holdingPlasticCup) {
                    playSfx("error");
                    return toast("🥤 Tangan kiri sudah memegang Gelas Plastik minuman! Satukan ke Kantong Plastik di Rak Kemasan [E].", "warn");
                }
                if ((state.raw?.gelas_plastik || 0) < 1) {
                    playSfx("error");
                    return toast("⚠️ Stok Gelas Plastik habis! Beli dulu di Toko Sembako.", "bad");
                }
                state.raw.gelas_plastik = Math.max(0, (state.raw.gelas_plastik || 0) - 1);
                runtime.drinkHasGlass = false;
                runtime.drinkBrewedType = null;
                runtime.drinkType = null;
                runtime.drinkHasSugar = false;
                runtime.drinkHasTea = false;
                runtime.drinkHasKopi = false;
                runtime.drinkStage = 0;
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
                syncDishRackVisuals();
                runtime.holdingPlasticCup = finishedDrink;
                playSfx("pickup");
                syncWarungPrepVisuals();
                toast(`🥤 ${ITEMS[finishedDrink].name} dikemas ke Gelas Plastik + Tutup & Sedotan (Sisa: ${state.raw.gelas_plastik})! Satukan ke Kantong Plastik di Rak Kemasan [E].`);
                saveGame(); updateHud();
                return;
            }
            if (runtime.leftHand) {
                oj.packedItems.push(runtime.leftHand);
                added.push(ITEMS[runtime.leftHand] ? ITEMS[runtime.leftHand].name : runtime.leftHand);
                runtime.leftHand = null;
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
            }
            syncDishRackVisuals();
            oj.bagSealed = isOnlineBagExactMatch(oj.packedItems, oj.order);
            if (typeof opBagGrp !== "undefined") {
                opBagGrp.visible = oj.packedItems.length > 0;
                if (typeof opSeal !== "undefined") opSeal.visible = oj.bagSealed;
            }
            playSfx(oj.bagSealed ? "cash" : "pickup");
            saveGame(); updateHud();
            if (oj.bagSealed) {
                toast(`✅ Kantong ${oj.orderId} TERSEGEL LENGKAP! Tekan [E] Ambil Kantong lalu serahkan ke Driver ${oj.driverName}!`);
            } else {
                const wrongInBag = oj.packedItems.filter(id => !oj.order.includes(id));
                if (wrongInBag.length > 0) {
                    toast(`⚠️ ${added.join(" + ")} masuk ke Kantong ${oj.orderId}, tapi ada item yang tidak dipesan! Ambil & buang [R] jika salah isi.`, "warn");
                } else {
                    toast(`📦 ${added.join(" + ")} dikemas ke Kantong ${oj.orderId} (${oj.packedItems.length}/${oj.order.length})!`);
                }
            }
            return;
        }
        if (oj.packedItems.length > 0) {
            runtime.holdingOnlineBag = {
                orderId: oj.orderId,
                items: [...oj.packedItems],
                sealed: oj.bagSealed
            };
            if (typeof opBagGrp !== "undefined") opBagGrp.visible = false;
            playSfx("pickup");
            updateHud();
            toast(oj.bagSealed
                ? `🛍️ Membawa Kantong ${oj.orderId} (Tersegel)! Serahkan ke Driver ${oj.driverName} di depan warung [E]!`
                : `🛍️ Membawa Kantong ${oj.orderId} (Belum lengkap/salah isi) — buang dengan [R] di Tempat Sampah jika ingin kemas ulang.`, "warn");
            return;
        }
        return toast(`📦 Bawa item pesanan ${oj.orderId} (${formatOrderText(oj.order)}) lalu tekan [E] di sini untuk mengemas ke Kantong Online!`);
    }

    if (info.type === "ojol_order") {
        const oj = runtime.ojol;
        if (oj.state !== "waiting") return toast(`🛵 ${oj.driverName} sedang dalam perjalanan naik motor, tunggu sebentar!`, "warn");
        if (!runtime.holdingOnlineBag) {
            playSfx("pickup");
            return toast(`🛵 ${oj.driverName}: "Tolong kemas ${formatOrderText(oj.order)} ke Kantong Pesanan Online (${oj.orderId}) di meja kasir dulu ya Juragan!"`, "warn");
        }
        const bag = runtime.holdingOnlineBag;
        runtime.holdingOnlineBag = null;
        oj.packedItems = [];
        oj.bagSealed = false;
        if (typeof opBagGrp !== "undefined") opBagGrp.visible = false;
        runtime.handAnimPush = 1.0;

        if (isOnlineBagExactMatch(bag.items, oj.order)) {
            const rew = oj.reward;
            state.saldo += rew;
            runtime.revenueToday += rew;
            state.revenueToday = runtime.revenueToday;
            state.monthlyRevenue = (state.monthlyRevenue || 0) + rew;
            state.missions.served++;
            runtime.servedToday++;
            runtime.combo = (runtime.combo || 0) + 1;
            state.reputasi = Math.min(5.0, Math.round((state.reputasi + 0.08) * 100) / 100);
            playSfx("cash");
            gainXp(35);
            spawnFloatPop(`🛵 ${oj.orderId} +${rp(rew)} • +35 EXP`, "#4ade80");
            toast(`🛵 Orderan Online ${oj.orderId} selesai! ${oj.driverName} berangkat mengantar (+${rp(rew)} bersih, +35 EXP, +0.08 ★)!`);
        } else {
            playSfx("error");
            runtime.combo = 0;
            state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.20) * 100) / 100);
            loseXp(30, "Order Online Salah");
            spawnFloatPop(`😠 ${oj.orderId} Dibatalkan! -30 EXP`, "#ef4444");
            toast(`😠 Isi Kantong ${oj.orderId} salah! Orderan online dibatalkan oleh ${oj.driverName} (Rating -0.2 ★, -30 EXP).`, "bad");
        }
        oj.state = "delivering";
        oj.timer = 16 + Math.random() * 14;
        if (typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
        checkMissionRewards(); saveGame(); updateHud();
        return;
    }

    if (info.type === "clean_table") {
        const tbl = DINING_TABLES[info.tableIdx ?? 0];
        if (!tbl) return;
        if (tbl.occupant) return toast(`${tbl.occupant.name} masih makan di ${tbl.name}!`, "warn");
        if (!tbl.dirty) return toast(`${tbl.name} sudah bersih!`);
        if (runtime.rightPlate.length > 0 || runtime.holdingEmptyPlate || runtime.prepTool || runtime.cleanDishesCount > 0) {
            playSfx("error");
            return toast("Kosongkan tangan dulu sebelum mengangkat piring kotor!", "warn");
        }
        if (runtime.dirtyDishesCount >= 3) return toast("Tangan penuh (3 tumpuk piring kotor)! Cuci dulu di Bak Cuci Piring dapur.", "warn");
        playSfx("pickup");
        runtime.handActionAnim = "wipe";
        startTimedAction(`🧽 Membereskan ${tbl.name}...`, 0.75, () => {
            runtime.handActionAnim = null;
            tbl.dirty = false;
            tbl.messGrp.visible = false;
            runtime.dirtyDishesCount++;
            runtime.holdingDirtyDishes = true;
            runtime.tableDirty = countDirtyTables() > 0;
            playSfx("clean");
            toast(`🍽️ Piring kotor diangkat (${runtime.dirtyDishesCount} tumpuk)! Cuci di Bak Cuci Piring dapur.`);
            updateHud();
        });
        return;
    }

    if (info.type === "wash_dishes") {
        if (runtime.dirtyDishesCount <= 0 && runtime.cleanDishesCount > 0) {
            return toast("Piring sudah bersih! Taruh di Rak Piring di sebelah kiri bak cuci.", "warn");
        }
        if (runtime.dirtyDishesCount <= 0) {
            return toast("Wastafel bersih — Untuk memasak Nasi & merebus Ceret, gunakan Air dari Galon Air Isi Ulang!");
        }
        const batch = runtime.dirtyDishesCount;
        playSfx("pour");
        runtime.handActionAnim = "wash";
        const washDur = (1.1 + batch * 0.35) * (state.upgrades.wastafel_pro ? 0.5 : 1.0);
        startTimedAction(`🫧 Mencuci ${batch} Tumpuk Piring Kotor...`, washDur, () => {
            runtime.handActionAnim = null;
            runtime.dirtyDishesCount = 0;
            runtime.holdingDirtyDishes = false;
            runtime.cleanDishesCount += batch;
            runtime.holdingCleanDishes = true;
            playSfx("clean");
            toast(`🫧 ${batch} tumpuk piring sudah bersih! Taruh di Rak Piring sebelah kiri.`);
            updateHud();
        });
        return;
    }

    if (info.type === "place_clean_dishes") {
        if (runtime.dirtyDishesCount > 0 && runtime.cleanDishesCount <= 0) {
            playSfx("error");
            return toast("Piring masih kotor! Cuci dulu di Bak Cuci Piring di sebelah kanan.", "warn");
        }
        if (runtime.cleanDishesCount <= 0) {
            return toast(`Rak piring rapi (${runtime.cleanPlatesOnRack}/6 piring bersih tersusun).`);
        }
        const batch = runtime.cleanDishesCount;
        playSfx("pickup");
        startTimedAction(`🍽️ Menyusun ${batch} Set Piring ke Rak...`, 0.7, () => {
            runtime.cleanDishesCount = 0;
            runtime.holdingCleanDishes = false;
            runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + batch);
            runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + batch);
            syncDishRackVisuals();
            state.missions.cleaned += batch;
            playSfx("clean");
            toast(`✨ ${batch} set piring & gelas tersusun rapi di Rak!`);
            checkMissionRewards(); saveGame(); updateHud();
        });
        return;
    }

    if (info.type === "trash_bin") {
        if (discardHeldToTrash()) return;
        if (!runtime.trashFull) return toast("Tempat Sampah bersih — tekan [R] di dekat Tempat Sampah untuk membuang Nasi Basi atau item salah menu.");
        selectSlot(1, true);
        playSfx("clean");
        startTimedAction("🧹 Menyapu & Membuang Sampah...", 0.8, () => {
            runtime.trashFull = false;
            state.reputasi = Math.min(5.0, Math.round((state.reputasi + 0.05) * 100) / 100);
            toast("🌿 Halaman warung bersih!");
            saveGame(); updateHud();
        });
        return;
    }

    if (info.type === "rest_bench") {
        state.energy = 100;
        playSfx("clean");
        updateHud();
        toast("⚡ Duduk santai menghirup udara kampung — Stamina 100/100!");
        return;
    }

    if (info.type === "grosir_shop") {
        if (!isGrosirOpen()) {
            playSfx("error");
            return toast("🔒 Toko Sembako Terdekat sudah TUTUP! Buka lagi pukul 06:00 pagi.", "bad");
        }
        if (document.pointerLockElement) document.exitPointerLock();
        state.missions.exploredGrosir = 1;
        openModal("grosir");
        saveGame(); updateHud();
        return;
    }

    if (info.type === "cleaner_info") {
        playSfx("clean");
        const st = runtime.cleaner.state;
        const msg = st === "idle"
            ? "👷 Mas Udin: \"Siap Bos! Begitu pelanggan selesai makan, piring kotor langsung saya ambil, cuci, & susun ke rak!\""
            : "👷 Mas Udin: \"Lagi beresin cucian piring dulu Bos, warung dijamin kinclong!\"";
        toast(msg);
        return;
    }

    if (info.type === "modal") {
        if (document.pointerLockElement) document.exitPointerLock();
        openModal(info.mode);
    }
}

function clearHandsToStock() {
    if (!runtime.leftHand && runtime.rightPlate.length === 0 && !runtime.holdingEmptyPlate && !runtime.prepTool) return;
    if (runtime.heldPrepDrink) {
        runtime.heldPrepDrink = null;
        runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
        playSfx("clean");
        syncDishRackVisuals();
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        toast("🗑️ Isi gelas racikan dibuang ke Tempat Sampah! Gelas bersih dikembalikan ke rak.");
        return true;
    }
    if (runtime.prepTool === "stale_rice" || runtime.prepTool === "stale_lauk") {
        if (isNearAnyTrashBin()) { discardHeldToTrash(); return; }
        playSfx("error");
        return toast("🗑️ Makanan Basi wajib dibuang ke Tempat Sampah dengan tombol [R]!", "bad");
    }
    if (runtime.prepTool) {
        if (runtime.prepTool === "empty_glass") {
            runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
            syncDishRackVisuals();
        } else if (runtime.prepTool === "hot_water") {
            runtime.kettleQuota = Math.min(KETTLE_MAX_QUOTA, (runtime.kettleQuota || 0) + 1);
            runtime.kettleReady = runtime.kettleQuota > 0;
        } else if (runtime.prepTool === "raw_lauk") {
            state.raw.lauk = (state.raw.lauk || 0) + (runtime.laukPrepYield || 4);
            runtime.heldRawLaukDish = null;
        } else if (runtime.prepTool === "reheat_lauk" && runtime.reheatDish) {
            state.stock[runtime.reheatDish] = (state.stock[runtime.reheatDish] || 0) + (runtime.reheatQty || 0);
            runtime.reheatDish = null;
            runtime.reheatQty = 0;
        }
        runtime.prepTool = null;
        syncWarungPrepVisuals();
        playSfx("pickup");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return toast("Alat/bahan diletakkan kembali");
    }
    if (runtime.holdingStyrofoam && runtime.holdingStyrofoam.items.length === 0) {
        runtime.holdingStyrofoam = null;
        state.raw.styrofoam = (state.raw.styrofoam || 0) + 1;
        playSfx("pickup");
        syncWarungPrepVisuals();
        saveGame(); updateHud();
        return toast("🥡 Kotak Styrofoam kosong dikembalikan ke Rak Kemasan Takeaway.");
    }
    if (runtime.holdingEmptyPlate) {
        runtime.holdingEmptyPlate = false;
        runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
        syncDishRackVisuals();
        playSfx("pickup");
        updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
        return toast("Piring kosong dikembalikan ke Rak Piring");
    }
    // Bagian 8: Makanan/minuman yang sudah jadi tidak bisa dikembalikan ajaib — wajib disajikan atau dibuang ke Tempat Sampah [R]!
    if (isNearAnyTrashBin()) {
        discardHeldToTrash();
        return;
    }
    playSfx("error");
    toast("🗑️ Makanan/minuman di tangan harus disajikan ke pelanggan atau dibuang ke Tempat Sampah dengan tombol [R]!", "warn");
}

function getXpNeededForLevel(level) {
    const lv = Math.max(1, Number(level) || 1);
    return 150 + ((lv - 1) * 75) + Math.floor(Math.pow(lv - 1, 1.5) * 15);
}

function gainXp(amount) {
    const add = Math.max(0, Math.round(amount || 0));
    if (!add) return;
    state.xp = Math.max(0, (state.xp || 0) + add);
    let leveledUp = false;
    while (state.xp >= getXpNeededForLevel(state.level)) {
        state.xp -= getXpNeededForLevel(state.level);
        state.level = (state.level || 1) + 1;
        leveledUp = true;
    }
    if (leveledUp) {
        playSfx("cash");
        const milestone = state.level === 2
            ? " Resep Ayam Goreng Terbuka!"
            : state.level === 10
                ? " Pelanggan kini mulai memesan Takeaway (Bungkus). Jangan lupa beli stok Styrofoam, Gelas Plastik, & Kantong Plastik di Toko Sembako!"
                : state.level === 25
                    ? " 📱 Tablet Order Online (GoFood/GrabFood) kini TERBUKA di Mesin Kasir!"
                    : "";
        if (typeof syncWarungPrepVisuals === "function") syncWarungPrepVisuals();
        if (state.level === 25 && !(state.upgrades && state.upgrades.tablet_online)) {
            triggerMiniGuide("online_lv25");
        }
        spawnFloatPop(`🎉 LEVEL ${state.level}!`, "#fde047");
        toast(state.level === 10
            ? "🎉 Warung Mencapai Level 10! Pelanggan kini mulai memesan Takeaway (Bungkus). Jangan lupa beli stok Styrofoam, Gelas Plastik, & Kantong Plastik di Toko Sembako!"
            : `🎉 LEVEL UP! Warung naik ke Level ${state.level}!${milestone}`);
    }
}

function loseXp(amount, reason = "") {
    const sub = Math.max(0, Math.round(amount || 0));
    if (!sub) return;
    state.xp = Math.max(0, (state.xp || 0) - sub);
    spawnFloatPop(`-${sub} EXP${reason ? " • " + reason : ""}`, "#f87171");
}

function checkMissionRewards() {
    const m = state.missions;
    if (m.served >= m.servedTarget && m.restocked >= m.restockTarget && m.cleaned >= m.cleanTarget) {
        playSfx("clean");
        toast("🏆 SEMUA MISI WARUNG SELESAI! Target misi baru dibuka!");
        m.served = 0; m.servedTarget += 2;
        m.restocked = 0; m.restockTarget = 10;
        m.cleaned = 0; m.cleanTarget += 1;
    }
}

// =========================================================
// 9. UPDATE HUD & MODAL
// =========================================================
function getPlayerZoneLabel() {
    const x = runtime.camPos.x, z = runtime.camPos.z;
    if (x > -3.9 && x < 3.9 && z > -1.3 && z < 3.6) return "📍 Dalam Warung";
    if (z < -10.2 && x < -2.5) return "📍 Agen Grosir";
    if (z < -4.2 && z > -10.5) return "📍 Jalan Raya Kampung";
    return "📍 Teras Warung";
}

function updateHud() {
    document.getElementById("hudUserChip").textContent = currentUser || "Budi";
    document.getElementById("hudLocation").textContent = getPlayerZoneLabel();

    const hh = String(Math.floor(state.minute / 60)).padStart(2, "0");
    const mm = String(Math.floor(state.minute % 60)).padStart(2, "0");
    const timeMood = state.weather === "hujan"
        ? "🌧️ Hujan"
        : state.weather === "mendung"
            ? "⛅ Mendung"
            : runtime.forceNight || state.minute >= 1095
                ? "🌙 Malam"
                : state.minute >= 930
                    ? "🌆 Senja"
                    : state.minute < 480
                        ? "🌅 Pagi"
                        : "☀️ Cerah";
    const statusTag = !runtime.warungOpen ? "🔒 Tutup" : (runtime.crowdPhase === "ramai" ? "🔥 Buka" : "🟢 Buka");
    document.getElementById("hudDayTime").textContent = `HARI ${state.day} • ${hh}:${mm} ${timeMood} • ${statusTag}`;
    const evEl = document.getElementById("hudEventChip");
    if (evEl) {
        const evObj = DAILY_EVENTS[state.dailyEvent || "hari_normal"];
        const showEv = Boolean(evObj && evObj.id !== "hari_normal");
        evEl.classList.toggle("hidden", !showEv);
        if (showEv) {
            evEl.textContent = evObj.badge;
            evEl.title = evObj.desc;
        }
    }
    const crowdEl = document.getElementById("hudCrowdChip");
    if (crowdEl) {
        crowdEl.textContent = !runtime.warungOpen
            ? "🔒 Tutup"
            : runtime.crowdPhase === "ramai"
                ? "🔥 Ramai"
                : runtime.crowdPhase === "sepi"
                    ? "🍃 Sepi"
                    : "🌤️ Normal";
    }
    const hudSaldoEl = document.getElementById("hudSaldo");
    if (hudSaldoEl) {
        hudSaldoEl.textContent = state.saldo < 0 ? `${rp(state.saldo)} (MINUS)` : rp(state.saldo);
        hudSaldoEl.style.color = state.saldo < 0 ? "#f87171" : "";
    }

    const stars = Math.round(state.reputasi);
    document.getElementById("hudStars").textContent = "★".repeat(stars) + "☆".repeat(5 - stars);

    const maxXp = getXpNeededForLevel(state.level);
    const curXp = Math.max(0, Math.round(state.xp || 0));
    document.getElementById("hudLevel").textContent = `Lv. ${state.level}`;
    document.getElementById("hudXpFill").style.width = Math.min(100, (curXp / maxXp) * 100) + "%";
    document.getElementById("hudXpText").textContent = `${curXp.toLocaleString("id-ID")} / ${maxXp.toLocaleString("id-ID")} EXP`;

    document.getElementById("kasbonHudInfo").textContent = state.kasbon > 0 ? `Piutang: ${rp(state.kasbon)}` : "";
    const stVal = Math.round(state.energy);
    document.getElementById("energyFill").style.width = stVal + "%";
    document.getElementById("energyText").textContent = `⚡ STAMINA: ${stVal}/100`;
    const shoesEl = document.getElementById("hudShoesBadge");
    if (shoesEl) shoesEl.classList.toggle("hidden", !(state.upgrades && state.upgrades.sepatu));

    const m = state.missions;
    const rows = [
        { label: `Layani Pelanggan (${Math.min(m.served, m.servedTarget)}/${m.servedTarget})`, rew: "[+55 XP]", done: m.served >= m.servedTarget },
        { label: `Restock Bahan (${Math.min(m.restocked, m.restockTarget)}/${m.restockTarget})`, rew: "[+50 XP]", done: m.restocked >= m.restockTarget },
        { label: `Lap Meja Teras Luar (${Math.min(m.cleaned, m.cleanTarget)}/${m.cleanTarget})`, rew: "[+45 XP]", done: m.cleaned >= m.cleanTarget }
    ];
    const doneCount = rows.filter(r => r.done).length;
    const pctDone = Math.round((doneCount / rows.length) * 100);
    document.getElementById("misiContainer").innerHTML = rows.map(r => `
<div class="misi-row ${r.done ? "done" : ""}">
  <span class="misi-check"><span class="chk-box">${r.done ? "✓" : ""}</span> ${r.label}</span>
  <span class="misi-reward">${r.rew}</span>
</div>
`).join("");
    document.getElementById("misiFooterNote").textContent =
        `${pctDone}% Selesai • XP & Uang diperoleh setiap melayani pelanggan hingga pukul 21:00!`;

    const heldWrap = document.getElementById("heldBarWrap");
    const plateMenu = getComposedPlateMenu();
    const showHeld = runtime.rightPlate.length > 0 || Boolean(runtime.leftHand) || Boolean(runtime.heldPrepDrink) || Boolean(runtime.laukPrepReady) || Boolean(runtime.holdingStyrofoam) || Boolean(runtime.holdingPlasticCup) || Boolean(runtime.holdingTakeawayWrap) || runtime.holdingEmptyPlate || runtime.dirtyDishesCount > 0 || runtime.cleanDishesCount > 0 || Boolean(runtime.prepTool) || Boolean(runtime.holdingOnlineBag);
    if (heldWrap) heldWrap.classList.toggle("hidden", !showHeld);
    if (showHeld) {
        const parts = [];
        if (runtime.laukPrepReady) {
            const recP = RAW_RECIPES[runtime.laukPrepReady];
            parts.push(`🥣 ${recP ? recP.mixLabel : "Bahan Lauk Racik"} — Masukkan ke Wajan Kompor [E]!`);
        }
        if (runtime.holdingStyrofoam) {
            const st = runtime.holdingStyrofoam;
            parts.push(`🥡 Styrofoam (${st.items.length ? st.items.map(x => ITEMS[x]?.name || x).join(" + ") + " • Satukan di Rak Kemasan [E]" : "Kosong • Isi Nasi/Lauk/Mie"})`);
        }
        if (runtime.holdingPlasticCup) {
            parts.push(`🥤 Gelas Plastik (${ITEMS[runtime.holdingPlasticCup]?.name || runtime.holdingPlasticCup} • Satukan ke Kantong Plastik [E])`);
        }
        if (runtime.holdingTakeawayWrap) {
            const tw = runtime.holdingTakeawayWrap;
            const twTxt = tw.items.map(x => ITEMS[x]?.name || x).join(" + ") + " • Siap Serahkan [E]!";
            parts.push(`🛍️ Kantong Plastik Takeaway (${twTxt})`);
        }
        if (runtime.holdingOnlineBag) {
            const bg = runtime.holdingOnlineBag;
            parts.push(`🛍️ Kantong Online ${bg.orderId} ${bg.sealed ? "(✅ Tersegel • Serahkan ke Driver [E])" : "(⚠️ Belum Lengkap • [R] Buang)"}`);
        }
        if (runtime.heldPrepDrink) {
            const hp = runtime.heldPrepDrink;
            const ingList = [hp.hasKopi ? "Kopi" : "", hp.hasTea ? "Teh" : "", hp.hasSugar ? "Gula" : ""].filter(Boolean).join("+") || "Kosong";
            parts.push(`🥛 Gelas Racikan (${ingList}) — Taruh di Meja Saji [E] atau Buang [R]`);
        }
        if (runtime.rightPlate.length > 0) {
            parts.push(runtime.rightPlate.map(id => ITEMS[id] ? `${ITEMS[id].name} ${ITEMS[id].icon}` : id).join(" + "));
        }
        if (runtime.leftHand && ITEMS[runtime.leftHand]) {
            parts.push(`${ITEMS[runtime.leftHand].name} ${ITEMS[runtime.leftHand].icon}`);
        }
        if (runtime.holdingEmptyPlate) parts.push("Piring Bersih 🍽️ (Ambil Nasi di Magic Com / Pindah Mie / Gorengan)");
        if (runtime.prepTool === "empty_glass") parts.push("Gelas Bersih 🥛 (Taruh di Tatakan Racik Minuman)");
        if (runtime.prepTool === "sugar") parts.push("Gula Pasir 20 gr 🍬 (Masukkan ke Gelas)");
        if (runtime.prepTool === "tea") parts.push("Kantong Teh Celup 🏷️ (Masukkan ke Gelas)");
        if (runtime.prepTool === "hot_water") parts.push(`Air Panas 150 ml ♨️ (Sisa Ceret: ${runtime.kettleQuota}/${KETTLE_MAX_QUOTA})`);
        if (runtime.prepTool === "rice_cup") parts.push("Beras 1,5 kg 🌾 (Masukkan ke Magic Com)");
        if (runtime.prepTool === "gallon_water" || runtime.prepTool === "cold_water") parts.push(`Air Galon 💧 (Tuang ke Magic Com / Ceret • Galon ${getGallonPct()}%)`);
        if (runtime.prepTool === "stale_rice") parts.push("⚠️ NASI BASI (Arahkan ke Tempat Sampah & tekan [R]!)");
        if (runtime.prepTool === "stale_lauk") parts.push(`⚠️ ${(runtime.staleLaukName || "LAUK").toUpperCase()} BASI (Arahkan ke Tempat Sampah & tekan [R]!)`);
        if (runtime.prepTool === "ice") parts.push("1 Sekop Es Batu 🧊 (Masukkan ke Gelas Teh Manis)");
        if (runtime.prepTool === "kopi_powder") parts.push("1 Sachet Kopi ☕ (Masukkan ke Gelas)");
        if (runtime.prepTool === "raw_lauk" && runtime.heldRawLaukDish) parts.push(`🤲 Bahan Mentah ${ITEMS[runtime.heldRawLaukDish]?.name || "Lauk"} (Taruh & Potong di Talenan [E])`);
        if (runtime.prepTool === "reheat_lauk" && runtime.reheatDish) parts.push(`🔥 Hangatkan Ulang ${runtime.reheatQty}x ${ITEMS[runtime.reheatDish]?.name} di Wajan [E] (3 dtk)`);
        if (runtime.prepTool === "mie_bumbu") parts.push("1 Bungkus Mie & Bumbu 📦 (Buka & Tuang Bumbu di Piring Mie)");
        if (runtime.prepTool === "raw_mie") parts.push("Mie Mentah 🍜 (Masukkan ke Panci Mie yang Airnya Mendidih)");
        if (runtime.prepTool === "cooked_mie") parts.push("Mie Matang 🥢 (Campur dengan Bumbu di Piring Mie)");
        if (runtime.dirtyDishesCount > 0) parts.push(`${runtime.dirtyDishesCount}x Piring Kotor 🍽️ (Cuci di Wastafel)`);
        if (runtime.cleanDishesCount > 0) parts.push(`${runtime.cleanDishesCount}x Piring Bersih ✨ (Susun ke Rak Piring)`);
        document.getElementById("heldSummary").textContent = "Memegang: " + parts.join(" + ");
        const clrBtn = document.getElementById("clearHandBtn");
        if (clrBtn) {
            clrBtn.textContent = (runtime.prepTool === "stale_rice" || runtime.prepTool === "stale_lauk" || runtime.rightPlate.length > 0 || runtime.leftHand || runtime.holdingTakeawayWrap || runtime.holdingOnlineBag || runtime.heldPrepDrink)
                ? "🗑️ [R] Buang di Sampah"
                : "[X] Kembalikan";
        }
    }

    // Update Mini Status Chips (Tagihan, Combo, Meja Kotor, Ojol)
    const b = state.bills || { dueDay: 31, listrik: 25000, air: 15000, sewa: 35000, lateFee: 0 };
    const daysLeft = b.dueDay - state.day;
    const billEl = document.getElementById("hudBillChip");
    if (billEl) {
        const cleanerWage = state.upgrades && state.upgrades.cleaner ? 20000 : 0;
        const totalBill = b.listrik + b.air + b.sewa + cleanerWage + (b.lateFee || 0);
        billEl.textContent = daysLeft <= 0
            ? `🧾 TAGIHAN AKHIR BULAN! (${rp(totalBill)})`
            : `🧾 Tagihan Tgl 31 (${daysLeft} hari lagi)`;
        billEl.classList.toggle("urgent", daysLeft <= 1);
    }
    const comboEl = document.getElementById("hudComboChip");
    if (comboEl) {
        comboEl.classList.toggle("hidden", (runtime.combo || 0) < 2);
        comboEl.textContent = `🔥 COMBO x${runtime.combo}`;
    }
    const dirtyCnt = countDirtyTables();
    const dirtyEl = document.getElementById("hudDirtyChip");
    if (dirtyEl) {
        dirtyEl.classList.toggle("hidden", dirtyCnt === 0);
        dirtyEl.textContent = `🍽️ ${dirtyCnt} Meja Kotor`;
    }
    const ojolEl = document.getElementById("hudOjolChip");
    if (ojolEl) {
        const hasTab = Boolean(state.upgrades && state.upgrades.tablet_online);
        ojolEl.classList.toggle("hidden", !hasTab || runtime.tutorialActive);
        if (hasTab) {
            ojolEl.textContent = !state.tabletOnlineActive
                ? "🔴 Ojol: OFFLINE"
                : runtime.ojol.state === "waiting"
                    ? `🛵 ${runtime.ojol.orderId} (${runtime.ojol.driverName})`
                    : "🟢 Ojol: ONLINE";
        }
    }
    syncWarungPrepVisuals();
}

function selectSlot(num, silent = false) {
    runtime.slot = num;
    document.querySelectorAll(".hotbar-slot").forEach(el => el.classList.toggle("active", Number(el.dataset.slot) === num));
    if (silent) return;
    const insideWarung = runtime.camPos.x > -3.9 && runtime.camPos.x < 3.9 && runtime.camPos.z > -1.3 && runtime.camPos.z < 3.6;
    if (num === 4 && !runtime.leftHand && insideWarung) {
        if ((state.stock.esteh || 0) > 0) executeInteraction({ type: "pickup", itemId: "esteh" });
        else if ((state.stock.kopi || 0) > 0) executeInteraction({ type: "pickup", itemId: "kopi" });
        else executeInteraction({ type: "drink_station", itemId: "esteh" });
    }
    else if (num === 6) { if (document.pointerLockElement) document.exitPointerLock(); openModal("kasir"); }
}

function openModal(mode) {
    const ov = document.getElementById("modalOverlay");
    const head = document.getElementById("modalHeading");
    const body = document.getElementById("modalBody");
    const saldoBadge = document.getElementById("modalSaldoBadge");
    runtime.keys = {};
    runtime.turnLeft = false;
    runtime.turnRight = false;
    ov.classList.remove("hidden");
    if (saldoBadge) {
        const showSaldoHead = mode === "kasir" || mode === "grosir" || mode === "tagihan";
        saldoBadge.classList.toggle("hidden", !showSaldoHead);
        saldoBadge.textContent = state.saldo < 0 ? `⚠️ Saldo Minus: ${rp(state.saldo)}` : `💰 Saldo: ${rp(state.saldo)}`;
        saldoBadge.style.color = state.saldo < 0 ? "#fecaca" : "";
        saldoBadge.style.borderColor = state.saldo < 0 ? "rgba(248,113,113,0.75)" : "";
        saldoBadge.style.background = state.saldo < 0 ? "rgba(185,28,28,0.35)" : "";
    }

    if (mode === "stok") {
        head.textContent = "📦 Inventaris Bahan Baku & Kapasitas Alat Warung";
        const bagNotice = hasBagItems()
            ? `<div class="shop-card" style="border-color:#4ade80;background:rgba(34,197,94,0.12)"><div><strong>🛍️ Kamu Membawa Kantong Belanjaan!</strong><small>Arahkan ke <b>Rak Penyimpanan Bahan (Dinding Kiri)</b> lalu tekan <b>[E]</b> untuk menata belanjaan ke rak, galon, karung beras &amp; kulkas es!</small></div></div>`
            : `<div class="shop-card" style="border-color:#fde047"><div><strong>🏪 Belanja Bahan di Toko Sembako Terdekat (06:00–21:00)</strong><small>Buka &amp; keluar lewat <b>Pintu Belakang</b> (dinding kanan dapur) lalu seberangi jalan ke <b>Toko Sembako Pak Haji</b> untuk membeli beras, galon air, lauk, mie, kopi, teh, gula &amp; es batu.</small></div></div>`;
        const capHtml = `
            <div class="shop-card">
                <div>
                    <strong>🍚 Magic Com &amp; 🫖 Ceret Air Panas</strong>
                    <small>Magic Com: <b style="color:${state.riceStale && state.stock.nasi > 0 ? '#f87171' : '#4ade80'}">${state.stock.nasi || 0}/${getMaxRiceCapacity()} porsi ${state.riceStale && state.stock.nasi > 0 ? '(BASI!)' : ''}</b> • Ceret Air: <b style="color:#38bdf8">${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} gelas</b></small>
                </div>
            </div>
            <div class="shop-card">
                <div>
                    <strong>🍛 Etalase Lauk (4 Wadah Lauk Matang)</strong>
                    <small>🍗 Ayam: <b>${state.stock.lauk_ayam || 0}</b> • 🥚 Telur: <b>${state.stock.lauk_telur || 0}</b> • 🥗 Orek &amp; Sayur: <b>${state.stock.lauk_orek || 0}</b> • 🍘 Gorengan: <b>${state.stock.gorengan || 0}</b></small>
                </div>
            </div>`;
        const rawHtml = Object.keys(SHOP_CATALOG).map(k => {
            const sc = SHOP_CATALOG[k];
            const inRack = (state.raw && state.raw[k]) || 0;
            const inBag = (state.bag && state.bag[k]) || 0;
            const dispRack = k === "galon" ? `${getGallonPct()}% (${inRack} gls)` : `${inRack} ${sc.unitLbl}`;
            return `
            <div class="shop-card">
                <div>
                    <strong>${sc.icon} ${sc.name}</strong>
                    <small>Di Warung: <b style="color:${inRack > 0 ? '#4ade80' : '#f87171'}">${dispRack}</b>${inBag > 0 ? ` • Di Kantong Belanja: <b style="color:#fde047">+${inBag}</b>` : ""}</small>
                </div>
                <span style="font-size:11.5px;font-weight:700;color:${inRack > 0 ? '#4ade80' : '#fca5a5'}">${inRack > 0 ? "Tersedia" : "Kosong (0)"}</span>
            </div>`;
        }).join("");
        body.innerHTML = bagNotice + capHtml + rawHtml;
    } else if (mode === "grosir") {
        head.textContent = "🏪 Toko Sembako & Pasar Terdekat (Pak Haji)";
        const isPromo = state.dailyEvent === "promo_sembako";
        const bundleCost = getShopPrice(145000);
        const usedSlots = getUsedBagSlots();
        const maxSlots = getMaxBagSlots();
        const bagFull = usedSlots >= maxSlots;
        const bundleFits = (usedSlots + 8) <= maxSlots;
        const promoBanner = isPromo
            ? `<div class="shop-card" style="border-color:#fde047;background:rgba(234,179,8,0.16)"><div><strong>🏷️ EVENT HARI INI: PROMO GROSIR PAK HAJI DISKON 20%!</strong><small>Semua bahan baku dan paket lengkap hari ini 20% lebih murah!</small></div></div>`
            : "";
        const bundleHtml = `
        <div class="shop-card" style="border-color:#4ade80;background:rgba(34,197,94,0.12)">
            <div>
                <strong>🛒 Paket Lengkap Persiapan Buka Warung (8 Bahan)</strong>
                <small>Beli langsung 1x Beras 3kg, Galon 19L, Gula 1kg, Teh, Kopi, Mie 1 Dus, Paket Lauk 20 Porsi &amp; Es Batu (${isPromo ? "Diskon 20%! " : ""}Total ${rp(bundleCost)} • Butuh 8 slot tas).</small>
            </div>
            <button class="act-btn" ${state.saldo < bundleCost || !bundleFits ? "disabled" : ""} onclick="buyStarterBundle()">
                ${!bundleFits ? "Tas Penuh" : `Beli Semua (${rp(bundleCost)})`}
            </button>
        </div>`;
        const itemsHtml = Object.keys(SHOP_CATALOG).map(k => {
            const sc = SHOP_CATALOG[k];
            const effCost = getShopPrice(sc.cost);
            const inRack = (state.raw && state.raw[k]) || 0;
            const inBag = (state.bag && state.bag[k]) || 0;
            const rackTxt = k === "galon" ? `${getGallonPct()}%` : `${inRack} ${sc.unitLbl}`;
            const isBungkusLocked = (k === "styrofoam" || k === "gelas_plastik" || k === "kantong_plastik") && (state.level || 1) < 10;
            const btnHtml = isBungkusLocked
                ? `<button class="act-btn" disabled>🔒 Terbuka di Level 10 (Lv. ${state.level || 1})</button>`
                : `<button class="act-btn" ${state.saldo < effCost || bagFull ? "disabled" : ""} onclick="buyShopItem('${k}')">${bagFull ? "Tas Penuh" : `Beli (${rp(effCost)})`}</button>`;
            return `
            <div class="shop-card ${isBungkusLocked ? "locked-lv" : ""}">
                <div>
                    <strong>${sc.icon} ${sc.name}</strong>
                    <small>${sc.desc}${isBungkusLocked ? " • <b>Syarat: Warung Level 10</b>" : ""}<br/>Stok Warung: <b style="color:#4ade80">${rackTxt}</b>${inBag > 0 ? ` • Kantong Belanja: <b style="color:#fde047">+${inBag} (Tata di Rak!)</b>` : ""}</small>
                </div>
                ${btnHtml}
            </div>`;
        }).join("");
        body.innerHTML = promoBanner + `
        <div class="shop-card" style="border-color:#fde047">
            <div>
                <strong>🎒 Kapasitas Tas Belanja: <span style="color:${bagFull ? '#f87171' : '#38bdf8'}">${usedSlots} / ${maxSlots} slot</span> ${state.upgrades.motor_bebek ? '(🛵 Motor Bebek 2x!)' : '(Upgrade Motor Bebek → 20 slot)'}</strong>
                <small>Setelah belanja, kembali ke dalam warung lalu tekan <b>[E]</b> di <b>Rak Penyimpanan Bahan (dinding kiri)</b> untuk menata bahan!</small>
            </div>
        </div>` + bundleHtml + itemsHtml;
    } else if (mode === "dapur") {
        head.textContent = "🔪 Talenan & Meja Racik Lauk (Pilih Lauk)";
        const rawLauk = (state.raw && state.raw.lauk) || 0;
        const keys = ["lauk_ayam", "lauk_telur", "gorengan", "lauk_orek"];
        body.innerHTML = `
        <div class="shop-card" style="border-color:#f59e0b">
            <div>
                <strong>🔥 Bahan Lauk &amp; Gorengan Tersedia: <span style="color:${rawLauk > 0 ? '#4ade80' : '#f87171'}">${rawLauk} porsi mentah</span></strong>
                <small>Alur wajib dapur: <b>🔪 Potong di Talenan</b> ➔ <b>🥣 Racik di Mangkuk</b> ➔ <b>🍳 Goreng di Wajan</b> ➔ <b>♨️ Etalase</b>!</small>
            </div>
        </div>` + keys.map(k => {
            const it = ITEMS[k], rec = RAW_RECIPES[k];
            const takePortions = Math.min(rec.batchYield || 4, rawLauk);
            const outYield = takePortions + (takePortions > 0 && state.upgrades.wajan_pro ? 2 : 0);
            return `
            <div class="shop-card">
                <div>
                    <strong>${it.icon} ${it.name} <span style="color:#94a3b8;font-weight:600;font-size:11.5px">(Di Etalase: ${state.stock[k] || 0} porsi)</span></strong>
                    <small>${rec.rawName} • Goreng: <b>${(rec.cookTime * getCookTimeMultiplier()).toFixed(1)} dtk</b> • Hasil: <b>+${outYield} porsi</b></small>
                </div>
                ${takePortions > 0
                    ? `<button class="act-btn" onclick="startCookDish('${k}')">🔪 Potong &amp; Racik (+${outYield})</button>`
                    : `<button class="act-btn" style="background:#475569;color:#cbd5e1" onclick="document.getElementById('modalOverlay').classList.add('hidden'); toast('🏪 Beli Paket Lauk & Gorengan (Rp 35.000) di Toko Sembako Terdekat!', 'warn');">🏪 Beli Bahan Lauk</button>`
                }
            </div>`;
        }).join("");
    } else if (mode === "daily_report") {
        const rev = runtime.revenueToday || 0;
        const exp = runtime.expenseToday || 0;
        const staffPay = getDailyStaffPayroll();
        const loan = state.loan || { active: false, daysLeft: 0, dailyInstallment: 25000 };
        const loanPay = (loan.active && loan.daysLeft > 0) ? loan.dailyInstallment : 0;
        const net = rev - exp - staffPay - loanPay;
        const leftoverRice = state.stock.nasi || 0;
        head.textContent = `📊 Laporan Keuangan Harian • Akhir Hari ke-${state.day}`;
        body.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:4px;border-color:#4ade80;background:rgba(34,197,94,0.10)">
                <small style="color:#bbf7d0">💵 TOTAL PEMASUKAN</small>
                <strong style="font-size:18px;color:#4ade80">+${rp(rev)}</strong>
                <small>${runtime.servedToday || 0} pelanggan terlayani</small>
            </div>
            <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:4px;border-color:#f87171;background:rgba(239,68,68,0.10)">
                <small style="color:#fecaca">🛒 PENGELUARAN &amp; POTONGAN</small>
                <strong style="font-size:18px;color:#fca5a5">-${rp(exp + staffPay + loanPay)}</strong>
                <small>Belanja ${rp(exp)}${staffPay > 0 ? ` • Gaji Staf ${rp(staffPay)}` : ""}${loanPay > 0 ? ` • Koperasi ${rp(loanPay)}` : ""}</small>
            </div>
        </div>
        <div class="shop-card" style="border-color:${net >= 0 ? '#38bdf8' : '#f59e0b'};background:rgba(56,189,248,0.09)">
            <div>
                <strong>📈 LABA BERSIH HARI KE-${state.day}</strong>
                <small>Saldo Setelah Potongan: <b style="color:#fde047">${rp(Math.max(0, state.saldo - staffPay - loanPay))}</b> • Reputasi: <b style="color:#fde047">⭐ ${state.reputasi.toFixed(2)} / 5.00</b></small>
            </div>
            <strong style="font-size:17px;color:${net >= 0 ? '#4ade80' : '#fbbf24'}">${net >= 0 ? "+" : "-"}${rp(Math.abs(net))}</strong>
        </div>
        ${(staffPay > 0 || loanPay > 0) ? `
        <div class="shop-card" style="border-color:rgba(250,204,21,0.45);background:rgba(234,179,8,0.08)">
            <div>
                <strong>🧾 Potongan Otomatis Pergantian Hari</strong>
                <small>${staffPay > 0 ? `👷 Gaji Harian Staf: <b>-${rp(staffPay)}</b>` : ""}${staffPay > 0 && loanPay > 0 ? " &nbsp;•&nbsp; " : ""}${loanPay > 0 ? `🏦 Cicilan Koperasi: <b>-${rp(loanPay)}</b> (sisa ${loan.daysLeft - 1} hari lagi)` : ""}</small>
            </div>
        </div>` : ""}
        ${leftoverRice > 0 ? `
        <div class="shop-card" style="border-color:#f59e0b;background:rgba(245,158,11,0.12)">
            <div>
                <strong>⚠️ Sisa Nasi di Magic Com: ${leftoverRice} Porsi</strong>
                <small>Sisa nasi yang menginap semalaman akan berubah menjadi <b>Nasi Basi/Kering</b> besok pagi. Jangan lupa angkat dari Magic Com <b>[E]</b> &amp; buang ke Tempat Sampah <b>[R]</b> sebelum menanak nasi baru!</small>
            </div>
        </div>` : `
        <div class="shop-card" style="border-color:#4ade80">
            <div>
                <strong>✨ Magic Com Bersih (0 Sisa Nasi Menginap)</strong>
                <small>Tidak ada nasi yang terbuang basi malam ini. Kerja bagus, Juragan!</small>
            </div>
        </div>`}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px">
            <button class="act-btn" style="padding:11px;font-size:12.5px;background:#16a34a;color:#fff" onclick="watchRewardedAdSense(true)">
                💵 Iklan Google (+Rp 10.000)
            </button>
            ${(() => {
                const vi = getVastAdDailyInfo();
                const cd = vi.left <= 0 ? formatVastCooldown(vi.remainMs) : "";
                return `<button id="vastAdReportBtn" class="act-btn" style="padding:11px;font-size:12.5px;background:${vi.left > 0 ? '#f59e0b' : '#475569'};color:${vi.left > 0 ? '#0f172a' : '#cbd5e1'}" onclick="watchRewardedVastAd(true)" ${vi.left <= 0 ? 'disabled' : ''}>
                ${vi.left > 0 ? `🎬 Iklan Video (+Rp 4.000 • ${vi.left}/${vi.max})` : `⏳ Isi Ulang (${cd})`}
            </button>`;
            })()}
        </div>
        <button class="act-btn" style="padding:12px;font-size:13px;width:100%;margin-top:8px" onclick="nextDay()">
            🌅 Lanjut ke Hari ke-${state.day + 1} (06:00)
        </button>`;
    } else if (mode === "tagihan") {
        const b = state.bills || { dueDay: 31, listrik: 25000, air: 15000, sewa: 35000, lateFee: 0 };
        const cleanerWage = state.upgrades && state.upgrades.cleaner ? 20000 : 0;
        const totalBill = b.listrik + b.air + b.sewa + cleanerWage + (b.lateFee || 0);
        const daysLeft = b.dueDay - state.day;
        head.textContent = "📒 Buku Tunggakan Bulanan Warung";
        body.innerHTML = `
  <div class="shop-card" style="border-color:${daysLeft <= 0 ? '#ef4444' : '#38bdf8'}">
    <div>
      <strong>${daysLeft <= 0 ? "⚠️ Tunggakan Akhir Bulan (Tanggal 31) Jatuh Tempo!" : `📅 Jatuh Tempo Akhir Bulan: Hari ke-${b.dueDay} (${daysLeft} hari lagi)`}</strong>
      <small>Buku ini khusus mencatat tunggakan &amp; tagihan bulanan warung (dibayar 1 bulan sekali). Telat bayar kena denda +Rp 10.000.</small>
    </div>
  </div>
  <div class="shop-card"><div><strong>⚡ Tunggakan Listrik PLN</strong><small>Lampu warung, Magic Com &amp; kipas angin</small></div><strong>${rp(b.listrik)}</strong></div>
  <div class="shop-card"><div><strong>💧 Tunggakan Air PDAM</strong><small>Bak cuci piring, masak air &amp; kebersihan</small></div><strong>${rp(b.air)}</strong></div>
  <div class="shop-card"><div><strong>🏠 Sewa Lapak Warung</strong><small>Sewa bulanan tempat usaha kampung</small></div><strong>${rp(b.sewa)}</strong></div>
  ${cleanerWage > 0 ? `<div class="shop-card" style="border-color:#22c55e"><div><strong>👷 Gaji Bulanan Karyawan (Mas Udin)</strong><small>Petugas ambil piring kotor, cuci piring &amp; susun ke rak</small></div><strong>${rp(cleanerWage)}</strong></div>` : ""}
  ${b.lateFee > 0 ? `<div class="shop-card" style="border-color:#ef4444"><div><strong>⚠️ Denda Keterlambatan</strong><small>Akibat menunda pembayaran sebelumnya</small></div><strong style="color:#f87171">${rp(b.lateFee)}</strong></div>` : ""}
  <div class="shop-card" style="background:rgba(34,197,94,0.12);border-color:#4ade80">
    <div><strong>TOTAL TUNGGAKAN BULANAN</strong><small>Saldo kas kamu: ${rp(state.saldo)}</small></div>
    <button class="act-btn" ${state.saldo < totalBill ? "disabled" : ""} onclick="payMonthlyBills()">💳 Bayar (${rp(totalBill)})</button>
  </div>`;
    } else if (mode === "kasir") {
        const bulanKe = Math.floor((state.day - 1) / 31) + 1;
        const up = state.upgrades || {};
        const loan = state.loan || { active: false, daysLeft: 0, dailyInstallment: 25000, totalRemaining: 0 };
        const dailyPayroll = getDailyStaffPayroll();
        const tab = runtime.kasirTab || "staf";
        const hist = Array.isArray(state.dailyHistory) ? state.dailyHistory : [];
        const histHtml = hist.length > 0
            ? hist.slice(-5).reverse().map(h => `
                <div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
                    <span style="color:#cbd5e1">📅 Hari ke-${h.day}</span>
                    <strong style="color:#4ade80">${rp(h.amount)}</strong>
                </div>`).join("")
            : `<small style="color:#94a3b8">Belum ada riwayat hari sebelumnya (selesaikan Hari ke-${state.day} dulu).</small>`;

        const renderItemBtn = (key, cost, verb = "Beli") => up[key]
            ? `<span class="owned-badge">✓ Sudah Dimiliki</span>`
            : `<button class="act-btn" ${state.saldo < cost ? "disabled" : ""} onclick="buyUpgrade('${key}', ${cost})">${verb} (${rp(cost)})</button>`;

        let tabContent = "";
        if (tab === "staf") {
            tabContent = `
            <div class="shop-card" style="border-color:rgba(56,189,248,0.4);background:rgba(56,189,248,0.08)">
                <div>
                    <strong>📋 Total Gaji Harian Staf Aktif: <span style="color:#fde047">${rp(dailyPayroll)} / hari</span></strong>
                    <small>Gaji staf dipotong otomatis setiap pergantian hari (day rollover) di Laporan Keuangan Harian.</small>
                </div>
            </div>
            <div class="shop-card" style="border-color:rgba(74,222,128,0.45);background:rgba(22,163,74,0.08)">
                <div>
                    <strong>🧹 Sewa Karyawan Kebersihan (Mas Udin)</strong>
                    <small>Otomatis ambil piring kotor saat pelanggan selesai makan, mencuci di wastafel, &amp; menaruh kembali ke rak piring! • <b style="color:#fde047">Gaji Harian: Rp 5.000/hari</b></small>
                </div>
                ${renderItemBtn("cleaner", 75000, "Sewa")}
            </div>
            <div class="shop-card">
                <div>
                    <strong>👩‍🍳 Asisten Masak &amp; Etalase (Mbak Sari)</strong>
                    <small>AI otomatis menggoreng lauk (Ayam/Telur/Orek/Gorengan) saat stok nampan menipis (&le; 2 porsi) &amp; mempercepat durasi masak <b>+30%</b>! • <b style="color:#fde047">Gaji Harian: Rp 8.000/hari</b></small>
                </div>
                ${renderItemBtn("cook_assistant", 120000, "Rekrut")}
            </div>
            <div class="shop-card">
                <div>
                    <strong>🧑‍💼 Kasir Otomatis (Pak Budi)</strong>
                    <small>Otomatis melayani &amp; menerima pembayaran pelanggan di meja kasir tanpa interaksi manual saat stok makanan &amp; minuman tersedia! • <b style="color:#fde047">Gaji Harian: Rp 7.000/hari</b></small>
                </div>
                ${renderItemBtn("auto_cashier", 100000, "Rekrut")}
            </div>`;
        } else if (tab === "dapur") {
            tabContent = `
            <div class="shop-card">
                <div><strong>🍳 Wajan Jumbo Anti-Lengket</strong><small>Goreng <b>40% lebih cepat</b> &amp; <b>+2 porsi ekstra</b> tiap masak lauk di wajan</small></div>
                ${renderItemBtn("wajan_pro", 65000, "Upgrade")}
            </div>
            <div class="shop-card">
                <div><strong>🔥 Kompor Turbo 2 Tungku</strong><small>Didihkan air ceret &amp; rebus mie <b>2x lebih cepat</b></small></div>
                ${renderItemBtn("kompor_turbo", 55000, "Upgrade")}
            </div>
            <div class="shop-card">
                <div><strong>🍚 Magic Com Digital Jumbo</strong><small>Tanak nasi lebih cepat &amp; kapasitas naik jadi <b>20/20 porsi</b></small></div>
                ${renderItemBtn("magic_com_pro", 60000, "Upgrade")}
            </div>
            <div class="shop-card">
                <div><strong>🫧 Keran &amp; Spons Cuci Otomatis</strong><small>Cuci piring kotor &amp; panci mie di wastafel <b>2x lebih cepat</b></small></div>
                ${renderItemBtn("wastafel_pro", 45000, "Upgrade")}
            </div>
            <div class="shop-card" style="border-color:rgba(251,146,60,0.45);background:rgba(249,115,22,0.08)">
                <div><strong>🔥 Etalase Kaca Penghangat (Display Warmer)</strong><small>Memperlambat penurunan status <b>Warm (hangat)</b> pada Nampan Ayam Goreng, Telur, Orek &amp; Gorengan sebesar <b>50%</b> agar tidak cepat dingin!</small></div>
                ${renderItemBtn("display_warmer", 85000, "Pasang")}
            </div>`;
        } else if (tab === "suasana") {
            tabContent = `
            <div class="shop-card">
                <div><strong>🌀 Kipas Angin Plafon</strong><small>Kesabaran pelanggan <b>+30% lebih awet</b> saat menunggu di warung maupun saat ditinggal keluar</small></div>
                ${renderItemBtn("kipas", 50000, "Beli")}
            </div>
            <div class="shop-card">
                <div><strong>📺 TV Tabung Hiburan Warung</strong><small>Menambah kesabaran pelanggan <b>+25%</b> saat mengantre &amp; peluang acak pelanggan memberi <b>uang tip Rp 2.000 – Rp 5.000</b>!</small></div>
                ${renderItemBtn("tv_tabung", 70000, "Beli")}
            </div>
            <div class="shop-card" style="border-color:rgba(56,189,248,0.45);background:rgba(14,165,233,0.08)">
                <div><strong>📹 CCTV &amp; Papan Peringatan</strong><small>Mencegah kejadian <b>pelanggan kabur tanpa bayar (ngeloyor)</b> saat kondisi warung sedang ramai!</small></div>
                ${renderItemBtn("cctv_guard", 65000, "Pasang")}
            </div>`;
        } else {
            const loanBtn = loan.active && loan.daysLeft > 0
                ? `<span class="loan-badge">⏳ Sisa ${loan.daysLeft} hari (${rp(loan.daysLeft * loan.dailyInstallment)})</span>`
                : `<button class="act-btn" onclick="takeCoopLoan()">Ajukan (+Rp 100.000)</button>`;
            const lvNow = state.level || 1;
            const tabletLocked = !up.tablet_online && lvNow < 25;
            const tabletBtn = up.tablet_online
                ? `<span class="owned-badge">✓ Sudah Dimiliki</span>`
                : tabletLocked
                    ? `<button class="act-btn" disabled>🔒 Terbuka di Level 25 (Saat ini Lv. ${lvNow})</button>`
                    : `<button class="act-btn" ${state.saldo < 250000 ? "disabled" : ""} onclick="buyUpgrade('tablet_online', 250000)">Beli (Rp 250.000)</button>`;
            tabContent = `
            <div class="shop-card ${tabletLocked ? "locked-lv" : ""}" style="border-color:rgba(34,197,94,0.6);background:rgba(21,128,61,0.12)">
                <div>
                    <strong>📱 Tablet &amp; Aplikasi Order Online (Mitra Ojol)</strong>
                    <small>Buka layanan pesan-antar online (GoFood/GrabFood) untuk melipatgandakan pesanan harian! (Syarat: <b>Warung Level 25</b>)</small>
                </div>
                ${tabletBtn}
            </div>
            <div class="shop-card">
                <div><strong>👟 Sepatu Lari Juragan</strong><small>Kecepatan jalan &amp; eksplorasi kampung <b>+30% lebih gesit</b></small></div>
                ${renderItemBtn("sepatu", 40000, "Beli")}
            </div>
            <div class="shop-card" style="border-color:rgba(74,222,128,0.45);background:rgba(22,163,74,0.08)">
                <div><strong>🛵 Motor Bebek &amp; Keranjang Belanja</strong><small>Kapasitas tas belanja di Toko Sembako naik <b>2x lipat (20 slot)</b> &amp; kecepatan gerak di luar warung <b>+20%</b>!</small></div>
                ${renderItemBtn("motor_bebek", 150000, "Beli")}
            </div>
            <div class="shop-card" style="border-color:rgba(250,204,21,0.5);background:rgba(234,179,8,0.09)">
                <div>
                    <strong>🏦 Pinjaman Modal Koperasi (+Rp 100.000)</strong>
                    <small>Langsung tambah saldo tunai <b>+Rp 100.000</b> • Cicilan otomatis <b>Rp 25.000/hari selama 5 hari</b> saat pergantian hari (wajib lunas sebelum meminjam lagi).</small>
                </div>
                ${loanBtn}
            </div>
            <div class="shop-card" style="border-color:rgba(74,222,128,0.55);background:rgba(34,197,94,0.10)">
                <div>
                    <strong>💵 Bonus Iklan Google (+Rp 10.000)</strong>
                    <small>Tonton iklan sponsor Google AdSense untuk langsung mendapatkan tambahan kas warung <b>+Rp 10.000</b>!</small>
                </div>
                <button class="act-btn" style="background:#16a34a;color:#fff" onclick="watchRewardedAdSense(false)">▶ Tonton (+Rp 10.000)</button>
            </div>
            ${(() => {
                const vi = getVastAdDailyInfo();
                const cd = vi.left <= 0 ? formatVastCooldown(vi.remainMs) : "";
                return `<div class="shop-card" style="border-color:rgba(56,189,248,0.55);background:rgba(14,165,233,0.10)">
                <div>
                    <strong>🎬 Bonus Sponsor Video (+Rp 4.000)</strong>
                    <small>Tonton iklan video singkat untuk langsung mendapatkan tambahan modal kas <b>+Rp 4.000</b>! • <b id="vastAdQuotaText">${vi.left > 0 ? `Stok: ${vi.left}/${vi.max} (reset 5 mnt jika habis)` : `Habis (${vi.max}/${vi.max}) • Tersedia lagi dalam ${cd}`}</b></small>
                </div>
                <button id="vastAdKasirBtn" class="act-btn" style="background:${vi.left > 0 ? '#0284c7' : '#475569'};color:${vi.left > 0 ? '#fff' : '#cbd5e1'}" onclick="watchRewardedVastAd(false)" ${vi.left <= 0 ? 'disabled' : ''}>${vi.left > 0 ? `▶ Tonton (+Rp 4.000)` : `⏳ Tunggu ${cd}`}</button>
            </div>`;
            })()}
            <div class="shop-card" style="flex-direction:column;align-items:stretch;gap:4px">
                <strong style="margin-bottom:2px">📊 Catatan Uang Per Hari (Terbaru)</strong>
                ${histHtml}
            </div>`;
        }

        head.textContent = "💵 Mesin Kasir • Uang Harian & Bulanan";
        body.innerHTML = `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
    <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:#4ade80;background:rgba(34,197,94,0.10)">
      <small style="color:#bbf7d0">📅 PEMASUKAN HARI INI (Hari ${state.day})</small>
      <strong style="font-size:17px;color:#4ade80">${rp(runtime.revenueToday || 0)}</strong>
      <small>Belanja: ${rp(runtime.expenseToday || 0)} • Staf: ${rp(dailyPayroll)}/hr</small>
    </div>
    <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:#38bdf8;background:rgba(56,189,248,0.10)">
      <small style="color:#bae6fd">📆 PEMASUKAN BULAN KE-${bulanKe}</small>
      <strong style="font-size:17px;color:#38bdf8">${rp(state.monthlyRevenue || 0)}</strong>
      <small>${loan.active && loan.daysLeft > 0 ? `Cicilan Koperasi: ${rp(loan.dailyInstallment)}/hr (${loan.daysLeft}x)` : `Tas Belanja: ${getUsedBagSlots()}/${getMaxBagSlots()} slot`}</small>
    </div>
  </div>
  <div class="kasir-tabs">
    <button class="kasir-tab-btn ${tab === "staf" ? "active" : ""}" onclick="switchKasirTab('staf')">👷 Staf &amp; Karyawan</button>
    <button class="kasir-tab-btn ${tab === "dapur" ? "active" : ""}" onclick="switchKasirTab('dapur')">🍳 Peralatan Dapur</button>
    <button class="kasir-tab-btn ${tab === "suasana" ? "active" : ""}" onclick="switchKasirTab('suasana')">📺 Suasana &amp; Keamanan</button>
    <button class="kasir-tab-btn ${tab === "logistik" ? "active" : ""}" onclick="switchKasirTab('logistik')">🛵 Logistik &amp; Keuangan</button>
  </div>
  ${tabContent}`;
    } else if (mode === "new_game") {
        head.textContent = "▶ Mulai Permainan Baru";
        body.innerHTML = `
  <div class="form-group">
    <label>Nama Pemilik Warung (Username)</label>
    <input type="text" id="inpNewOwner" class="form-input" value="${currentUser || 'Budi'}" maxlength="18" />
  </div>
  <div class="form-group">
    <label>PIN / Kata Sandi Akun (Opsional)</label>
    <input type="password" id="inpNewPass" class="form-input" placeholder="Kosongkan jika tanpa sandi" maxlength="20" />
  </div>
  <button class="act-btn" style="padding:11px;font-size:13.5px" onclick="confirmNewGameModal()">▶ Buka Warung Hari ke-1 Sekarang!</button>`;
    } else if (mode === "load_game") {
        head.textContent = lang === "en" ? "📁 Load Game & Saved Accounts" : "📁 Load Game & Daftar Akun Juragan";
        const acc = getAccounts();
        const keys = Object.keys(acc);
        const rows = keys.map(u => {
            const sv = acc[u].save || defaultState();
            const isCurr = u === currentUser;
            const safeU = u.replace(/'/g, "\\'");
            return `
    <div class="shop-card" style="${isCurr ? 'border-color:#fde047;background:rgba(250,204,21,0.08)' : ''}">
      <div>
        <strong>👤 ${u} ${isCurr ? (lang === "en" ? '(Active)' : '(Aktif)') : ''}</strong>
        <small>${lang === "en" ? "Day" : "Hari"} ${sv.day || 1} • ${rp(sv.saldo || 0)} • Lv.${sv.level || 1} • ⭐ ${(sv.reputasi || 5).toFixed(1)}</small>
      </div>
      <div style="display:flex;gap:6px;align-items:center">
        <button class="act-btn" onclick="switchAccountAndPlay('${safeU}')">${lang === "en" ? "Load & Play" : "Load &amp; Main"}</button>
        ${!isCurr && keys.length > 1 ? `<button class="act-btn" style="background:#7f1d1d;color:#fecaca" onclick="deleteAccountSave('${safeU}')">🗑️</button>` : ""}
      </div>
    </div>`;
        }).join("");
        body.innerHTML = rows + `
  <div class="shop-card">
    <div style="width:100%">
      <strong style="margin-bottom:8px">${lang === "en" ? "➕ Login / Create Another Profile" : "➕ Login / Buat Profil Akun Lain"}</strong>
      <input type="text" id="inpSwitchUser" class="form-input" placeholder="${lang === "en" ? "Enter Username..." : "Masukkan Username..."}" style="margin-bottom:8px" />
      <input type="password" id="inpSwitchPass" class="form-input" placeholder="${lang === "en" ? "Password (optional)..." : "Kata Sandi (jika ada)..."}" style="margin-bottom:8px" />
      <button class="act-btn" onclick="loginFromLoadModal()">${lang === "en" ? "Sign In / Create" : "Masuk Akun"}</button>
    </div>
  </div>`;
    } else if (mode === "settings") {
        const sens = Number(runtime.camSensitivity || 1.0);
        const sensLbl = sens < 0.85 ? (lang === "en" ? "Low (0.7x)" : "Rendah (0.7x)") : sens > 1.2 ? (lang === "en" ? "High (1.4x)" : "Tinggi (1.4x)") : (lang === "en" ? "Normal (1.0x)" : "Normal (1.0x)");
        head.textContent = lang === "en" ? "⚙️ Game Settings" : "⚙️ Pengaturan Permainan";
        body.innerHTML = `
  <div class="shop-card">
    <div><strong>🔊 ${lang === "en" ? "Sound Effects" : "Efek Suara Interaksi"}</strong><small>${lang === "en" ? "Cooking, pouring drinks, & cash register SFX" : "Suara tuang es teh, gorengan, dan kasir"}</small></div>
    <button class="act-btn" onclick="soundEnabled=!soundEnabled; openModal('settings');">${soundEnabled ? (lang === "en" ? "ON (Mute)" : "Aktif (Klik Mute)") : (lang === "en" ? "OFF (Unmute)" : "Mati (Klik Nyalakan)")}</button>
  </div>
  <div class="shop-card">
    <div><strong>🌙 ${lang === "en" ? "Night / Evening Ambience" : "Suasana Mode Malam / Senja"}</strong><small>${lang === "en" ? "Warm hanging lamps & evening sky" : "Nyalakan lampu bohlam hangat &amp; langit senja"}</small></div>
    <button class="act-btn" onclick="toggleNightMode()">${runtime.forceNight ? (lang === "en" ? "ON (Turn Off)" : "Aktif (Klik Matikan)") : (lang === "en" ? "OFF (Turn On)" : "Mati (Klik Aktifkan)")}</button>
  </div>
  <div class="shop-card">
    <div><strong>🎯 ${lang === "en" ? "Camera Sensitivity" : "Sensitivitas Kamera"}</strong><small>${lang === "en" ? "Adjust mouse, touch swipe, & gamepad look speed" : "Atur kecepatan putar kamera Mouse, HP &amp; Gamepad"}</small></div>
    <button class="act-btn" onclick="cycleCameraSensitivity()">${sensLbl}</button>
  </div>
  <div class="shop-card">
    <div><strong>📱 ${lang === "en" ? "Android / Touch Controls" : "Kontrol Layar Sentuh (Android / HP)"}</strong><small>${lang === "en" ? "Show 360° analog joystick & touch action buttons" : "Tampilkan Joystick Analog 360° &amp; tombol aksi di layar"}</small></div>
    <button class="act-btn" onclick="toggleMobileTouchMode()">${isMobileTouchActive() ? (lang === "en" ? "ON (Turn Off)" : "Aktif (Klik Matikan)") : (lang === "en" ? "OFF (Turn On)" : "Mati (Klik Aktifkan)")}</button>
  </div>
  <div class="shop-card">
    <div><strong>🖥️ ${lang === "en" ? "Fullscreen & Landscape Mode" : "Mode Layar Penuh &amp; Landscape"}</strong><small>${lang === "en" ? "Play full screen (auto-landscape on phones)" : "Mainkan satu layar penuh (otomatis landscape di HP)"}</small></div>
    <button class="act-btn" onclick="enterAndroidFullscreen(false)">${document.fullscreenElement ? (lang === "en" ? "Exit Fullscreen" : "Keluar Layar Penuh") : (lang === "en" ? "Fullscreen" : "Layar Penuh")}</button>
  </div>
  <div class="shop-card">
    <div><strong>🎓 ${lang === "en" ? "Replay Day-1 Tutorial" : "Ulangi Tutorial Hari Pertama"}</strong><small>${lang === "en" ? "Practice shopping, cooking, & serving from step 1" : "Latihan belanja, memasak, &amp; melayani dari awal"}</small></div>
    <button class="act-btn" onclick="document.getElementById('modalOverlay').classList.add('hidden'); startGameplay(false, true);">${lang === "en" ? "Start Tutorial" : "Mulai Tutorial"}</button>
  </div>`;
    } else if (mode === "mobile_mode") {
        const mobOn = isMobileTouchActive();
        const isFs = Boolean(document.fullscreenElement);
        head.textContent = lang === "en" ? "📱 Android / Mobile & Fullscreen Mode" : "📱 Mode HP Android & Layar Penuh";
        body.innerHTML = `
  <div class="shop-card" style="border-color:${mobOn ? '#4ade80' : 'rgba(148,163,184,0.25)'};background:${mobOn ? 'rgba(34,197,94,0.10)' : 'rgba(255,255,255,0.03)'}">
    <div>
      <strong>🕹️ ${lang === "en" ? "Touch Controls (360° Joystick + Action Pad)" : "Kontrol Layar Sentuh (Joystick 360° + Tombol Aksi)"}</strong>
      <small>${mobOn ? (lang === "en" ? "ACTIVE — Virtual joystick & touch buttons will appear in-game." : "AKTIF — Joystick kiri & tombol aksi kanan tampil saat bermain.") : (lang === "en" ? "OFF — Enable if playing on a phone/tablet or touchscreen." : "NONAKTIF — Aktifkan jika bermain di HP / tablet layar sentuh.")}</small>
    </div>
    <button class="act-btn" onclick="toggleMobileTouchMode(true)">${mobOn ? (lang === "en" ? "Turn OFF" : "Matikan") : (lang === "en" ? "Turn ON" : "Aktifkan")}</button>
  </div>
  <div class="shop-card">
    <div>
      <strong>⛶ ${lang === "en" ? "Fullscreen & Auto-Landscape" : "Layar Penuh & Putar Landscape"}</strong>
      <small>${lang === "en" ? "Hide browser bars for a full mobile game experience." : "Sembunyikan bar browser agar layar HP luas & lega."}</small>
    </div>
    <button class="act-btn" onclick="enterAndroidFullscreen(false)">${isFs ? (lang === "en" ? "Exit Fullscreen" : "Keluar Fullscreen") : (lang === "en" ? "Enter Fullscreen" : "Masuk Layar Penuh")}</button>
  </div>
  <div class="shop-card">
    <div>
      <strong>📲 ${lang === "en" ? "Install as Android App (PWA)" : "Install ke Layar Utama HP (Seperti APK)"}</strong>
      <small>${deferredPwaPrompt ? (lang === "en" ? "Ready to install on your Android home screen!" : "Siap di-install langsung ke Layar Utama HP Android!") : (lang === "en" ? "Open in Chrome Android → Menu (⋮) → Add to Home Screen." : "Di Chrome Android: klik ikon (⋮) di pojok kanan atas → pilih 'Tambahkan ke Layar Utama'.")}</small>
    </div>
    <button class="act-btn" onclick="enterAndroidFullscreen(true)">${deferredPwaPrompt ? "📲 Install" : (lang === "en" ? "Fullscreen Now" : "Buka Layar Penuh")}</button>
  </div>
  <button class="act-btn" style="padding:10px" onclick="document.getElementById('modalOverlay').classList.add('hidden'); startGameplay(false);">▶ ${lang === "en" ? "Play Now!" : "Langsung Main Sekarang!"}</button>`;
    } else if (mode === "exit_confirm") {
        saveGame();
        head.textContent = lang === "en" ? "↪ Exit Warung Simulator" : "↪ Keluar dari Warung Simulator";
        body.innerHTML = `
  <div class="shop-card" style="border-color:#4ade80;background:rgba(34,197,94,0.10)">
    <div>
      <strong>💾 ${lang === "en" ? "Progress Saved Automatically!" : "Progres Tersimpan Otomatis!"}</strong>
      <small>👤 ${currentUser} • ${lang === "en" ? "Day" : "Hari"} ${state.day} • Lv.${state.level} • ${lang === "en" ? "Balance" : "Saldo"} ${rp(state.saldo)} • ⭐ ${state.reputasi.toFixed(2)}</small>
    </div>
    <span style="color:#4ade80;font-weight:900;font-size:12px">✓ AMAN</span>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    <button class="act-btn" style="padding:10px" onclick="document.getElementById('modalOverlay').classList.add('hidden');">▶ ${lang === "en" ? "Back to Menu" : "Kembali ke Menu"}</button>
    <button class="act-btn" style="padding:10px;background:#0284c7;color:#fff" onclick="openModal('load_game')">📁 ${lang === "en" ? "Switch Account" : "Ganti Akun"}</button>
  </div>
  <button class="act-btn" style="padding:10px;background:#b91c1c;color:#fff" onclick="confirmExitGame()">↪ ${lang === "en" ? "Save & Close Game" : "Simpan &amp; Keluar Game"}</button>`;
    } else if (mode === "prestasi") {
        const upCount = Object.values(state.upgrades || {}).filter(Boolean).length;
        const ach = [
            { t: "Juragan Pemula", d: "Membuka warung di Hari Pertama", ok: true },
            { t: "Raja Kulakan Grosir", d: "Belanja langsung ke Toko Sembako Pak Haji", ok: Boolean(state.missions?.exploredGrosir || state.unpackedOnce) },
            { t: "Koki Warung Handal", d: "Mencapai Warung Level 5", ok: (state.level || 1) >= 5 },
            { t: "Juragan Takeaway", d: "Mencapai Level 10 & membuka layanan Takeaway", ok: (state.level || 1) >= 10 },
            { t: "Mitra Ojol Online", d: "Mencapai Level 25 & membuka Tablet Order Online", ok: (state.level || 1) >= 25 },
            { t: "Juragan Kaya Kampung", d: "Mengumpulkan Saldo di atas Rp 250.000", ok: (state.saldo || 0) >= 250000 },
            { t: "Bos Besar Warung", d: "Memiliki minimal 3 Upgrade Peralatan / Staf", ok: upCount >= 3 },
            { t: "Warung Bintang Lima", d: "Menjaga Reputasi Warung ≥ 4.80 ★", ok: (state.reputasi || 0) >= 4.8 }
        ];
        const doneAch = ach.filter(a => a.ok).length;
        head.textContent = `🏆 ${lang === "en" ? "Achievements & Leaderboard" : "Prestasi & Papan Peringkat"} (${doneAch}/${ach.length})`;
        const acc = getAccounts();
        const lb = [
            { name: "Hj. Sulastri", saldo: 420000, level: 12 },
            { name: "Warteg Bahari", saldo: 275000, level: 8 },
            { name: "Kang Ujang", saldo: 185000, level: 5 }
        ];
        Object.keys(acc).forEach(u => {
            const sv = acc[u].save || defaultState();
            lb.push({ name: u + (u === currentUser ? (lang === "en" ? " (You)" : " (Kamu)") : ""), saldo: sv.saldo || 0, level: sv.level || 1 });
        });
        lb.sort((a, b) => b.saldo - a.saldo);
        body.innerHTML = ach.map(a => `
  <div class="shop-card" style="${a.ok ? 'border-color:rgba(74,222,128,0.45);background:rgba(34,197,94,0.08)' : ''}">
    <div><strong>${a.ok ? "🏅" : "🔒"} ${a.t}</strong><small>${a.d}</small></div>
    <span style="color:${a.ok ? '#4ade80' : '#94a3b8'};font-weight:700;font-size:12px">${a.ok ? "✓ Tercapai" : "Belum"}</span>
  </div>
`).join("") + `<h4 style="color:#fde047;margin-top:8px">🏆 ${lang === "en" ? "Village Balance Leaderboard" : "Peringkat Saldo Juragan Kampung"}</h4>` + lb.slice(0, 6).map((r, i) => `
  <div class="shop-card"><strong>#${i + 1} ${r.name} (Lv.${r.level})</strong><strong style="color:#4ade80">${rp(r.saldo)}</strong></div>
`).join("");
    } else if (mode === "update_notes") {
        head.textContent = "🌙 Update Terbaru v1.3.0 • Warung Nusantara HD";
        body.innerHTML = `
  <div class="shop-card" style="border-color:#f59e0b;background:rgba(245,158,11,0.08)"><div><strong>🌙 Mode Malam Dinamis, Hujan &amp; 4 Resep Lauk Baru</strong><small>Nikmati siklus Pagi → Siang → Senja → Malam + Cuaca Hujan! Potong &amp; racik 4 lauk di Talenan (Ayam Goreng, Telur Dadar/Balado, Bakwan &amp; Tempe, Orek &amp; Sayur Tumis) dengan suhu hangat realistis di Etalase.</small></div></div>
  <div class="shop-card" style="border-color:#38bdf8;background:rgba(56,189,248,0.08)"><div><strong>🛍️ Takeaway Level 10 &amp; 📱 Tablet Ojol Level 25</strong><small>Bungkus pesanan pakai Styrofoam, Gelas Plastik, &amp; Kantong Plastik mulai Lv.10, serta buka Tablet Order Online (GoFood/GrabFood) dengan Driver Ojol bermotor mulai Lv.25!</small></div></div>
  <div class="shop-card" style="border-color:#4ade80;background:rgba(34,197,94,0.08)"><div><strong>📱 Versi Android / HP &amp; 🎮 Dukungan Gamepad</strong><small>Main lancar di resolusi HP (Portrait &amp; Landscape) dengan Joystick Analog 360° Multi-Touch, tombol aksi sentuh, Pintu Belakang belanja pagi, serta dukungan Gamepad!</small></div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    <button class="act-btn" style="padding:10px;background:#312e81;color:#fde047" onclick="toggleNightMode(); openModal('update_notes');">🌙 ${runtime.forceNight ? "Matikan Mode Malam" : "Coba Mode Malam"}</button>
    <button class="act-btn" style="padding:10px" onclick="document.getElementById('modalOverlay').classList.add('hidden');">▶ Siap Main!</button>
  </div>`;
    } else {
        const gTab = runtime.guideTab || "dasar";
        head.textContent = "📖 Buku Panduan Juragan Warung [Tab]";
        const stepPill = s => `<span style="display:inline-block;background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.32);border-radius:7px;padding:3px 7px;font-size:11px;font-weight:700;color:#f8fafc;margin:2px 2px 2px 0">${s}</span>`;
        let gBody = "";
        if (gTab === "dasar") {
            gBody = `
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#38bdf8;background:rgba(2,132,199,0.10)">
    <strong>🎮 Kontrol Dasar Pemain</strong>
    <div>${stepPill("[W A S D] Jalan")} ${stepPill("Mouse / [← →] Kamera")} ${stepPill("[E] / Klik Interaksi")} ${stepPill("[R] Buang ke Sampah")} ${stepPill("[X] Kembalikan Alat")} ${stepPill("[Tab] Buku Panduan")} ${stepPill("[Esc] Menu Utama")}</div>
    <small style="color:#cbd5e1">Tekan <b>[~]</b> atau klik tombol Kunci Mouse (FPS) untuk mode kamera bebas seperti game 3D FPS.</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#4ade80;background:rgba(22,163,74,0.10)">
    <strong>🕒 Jam Operasional, Pintu Belakang, &amp; Keuangan</strong>
    <div>${stepPill("🌅 06:00 Persiapan Pagi (Warung Tutup)")} ➜ ${stepPill("🚪 Pintu Belakang: Belanja Pagi")} ➜ ${stepPill("🏪 Balik Papan TUTUP → BUKA")} ➜ ${stepPill("🕚 23:00 Tutup Otomatis &amp; Ganti Hari")}</div>
    <small style="color:#cbd5e1">• Modal awal <b>Rp 150.000</b> dengan stok 0. Belanja bahan di <b>Toko Sembako Pak Haji</b> seberang jalan, lalu tata di <b>Rak Bahan [E]</b>.<br/>• Jika potongan gaji staf, cicilan koperasi, atau tagihan bulanan melebihi kas, saldo bisa menjadi <b>MINUS</b> (merah) hingga tertutup pemasukan.<br/>• Naikkan Level Warung (Medium EXP): <b>+25 EXP</b> (mood hijau), <b>+15 EXP</b> (kuning), <b>+100 EXP</b> (bonus akhir hari rating ≥ 4.0 ★), <b>-20 EXP</b> (salah menu / pelanggan kabur).</small>
  </div>`;
        } else if (gTab === "lauk") {
            const flow = stepPill("🛒 Bahan Mentah") + " ➔ " + stepPill("🔪 Potong di Talenan") + " ➔ " + stepPill("🥣 Racik di Mangkuk") + " ➔ " + stepPill("🍳 Goreng di Wajan") + " ➔ " + stepPill("♨️ Nampan Etalase");
            gBody = `
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#fde047;background:rgba(250,204,21,0.10)">
    <strong>📋 Diagram Alur Wajib Persiapan &amp; Goreng Lauk</strong>
    <div>${flow}</div>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:4px;border-color:#fb923c">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🍗 A. Ayam Goreng</strong><strong style="color:#4ade80">12 dtk • +4 porsi</strong></div>
    <small style="color:#cbd5e1">1. Kerat Ayam Potong di Talenan ➜ 2. Campur Bumbu Kuning/Ungkep di Mangkuk ➜ 3. Goreng 12 dtk di Wajan ➜ 4. Susun ke Nampan Ayam Goreng (🔥 Warm).</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:4px;border-color:#facc15">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🥚 B. Telur Dadar &amp; Telur Balado</strong><strong style="color:#4ade80">6 dtk • +4 porsi</strong></div>
    <small style="color:#cbd5e1">1. Iris Daun Bawang / Cabai &amp; Bawang di Talenan ➜ 2. Pecahkan 2 Telur &amp; kocok di Mangkuk ➜ 3. Goreng 6 dtk (+Sambal Balado) ➜ 4. Taruh ke Nampan Telur (🔥 Warm).</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:4px;border-color:#f59e0b">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🍘 C. Bakwan &amp; Tempe Goreng</strong><strong style="color:#4ade80">8 dtk • +6 porsi</strong></div>
    <small style="color:#cbd5e1">1. Potong tipis Tempe / iris Kol &amp; Wortel di Talenan ➜ 2. Campur Tepung Terigu + Air di Mangkuk ➜ 3. Goreng 8 dtk keemasan ➜ 4. Taruh ke Nampan Gorengan (🔥 Warm).</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:4px;border-color:#22c55e">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🥗 D. Orek Tempe &amp; Sayur Tumis</strong><strong style="color:#4ade80">7 dtk • +5 porsi</strong></div>
    <small style="color:#cbd5e1">1. Potong Tempe (dadu/korek api) &amp; Sayuran di Talenan ➜ 2. Campur Bumbu Iris + Kecap di Mangkuk ➜ 3. Tumis 7 dtk di Wajan ➜ 4. Pindah ke Wadah Orek &amp; Sayur (🔥 Warm).</small>
  </div>`;
        } else if (gTab === "mie_minum") {
            gBody = `
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#fb923c;background:rgba(249,115,22,0.08)">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🍜 Resep Mie Goreng / Rebus</strong><strong style="color:#4ade80">Rp 8.000 / porsi</strong></div>
    <div>${stepPill("1️⃣ 🔥 Isi Air Galon &amp; Didihkan di Panci Mie")} ➜ ${stepPill("2️⃣ 🍽️ Taruh Piring di Tatakan Mie + Tuang Bumbu")} ➜ ${stepPill("3️⃣ 🍜 Rebus Mie Mentah di Panci Mendidih")} ➜ ${stepPill("4️⃣ 🥢 Tiriskan, Campur di Piring (atau Styrofoam) &amp; Sajikan")}</div>
    <small style="color:#fed7aa">Tips: Lupa rebus air dulu? Tekan [E] di Piring Mie untuk menaruh Mie Mentah sementara agar tidak hilang!</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#f59e0b;background:rgba(245,158,11,0.08)">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🍵 Teh Manis &amp; 🧋 Es Teh</strong><strong style="color:#4ade80">Rp 4.000 / gelas</strong></div>
    <div>${stepPill("1️⃣ ♨️ Rebus Air di Ceret (5/5 gelas • Panas 180 dtk)")} ➜ ${stepPill("2️⃣ 🥛 Taruh Gelas + 🏷️ Teh Celup + 🍬 Gula")} ➜ ${stepPill("3️⃣ ♨️ Tuang Air Panas &amp; Aduk (2 dtk)")} ➜ ${stepPill("4️⃣ 🧊 +Es Batu untuk Es Teh")}</div>
    <small style="color:#cbd5e1">Salah racik? Tekan <b>[E]</b> dengan tangan kosong pada gelas untuk mengambil &amp; meminggirkannya ke Meja Saji! Jika air Ceret dingin lewat 180 dtk, tekan <b>[E]</b> di Ceret untuk memanaskan ulang.</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#a855f7;background:rgba(168,85,247,0.08)">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>☕ Kopi Panas &amp; 🍚 Magic Com</strong><strong style="color:#4ade80">Rp 4.000 / gelas</strong></div>
    <div>${stepPill("1️⃣ ♨️ Pastikan Air Ceret Panas")} ➜ ${stepPill("2️⃣ 🥛 Taruh Gelas + ☕ Sachet Kopi (boleh + Gula)")} ➜ ${stepPill("3️⃣ ♨️ Tuang Air Panas &amp; Aduk (2 dtk)")} ➜ ${stepPill("4️⃣ 🤝 Sajikan Hangat")}</div>
    <small style="color:#e9d5ff">Magic Com kosong (0/15): Ambil Beras (Karung) ➜ Tuang Air (Galon) ➜ Tekan Cook <b>8 detik</b>. Nasi sisa kemarin basi — angkat [E] &amp; buang [R].</small>
  </div>`;
        } else {
            gBody = `
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#38bdf8;background:rgba(2,132,199,0.12)">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>🛍️ Takeaway / Bungkus (Terbuka di Level 10)</strong><strong style="color:#38bdf8">3 Kemasan</strong></div>
    <div>${stepPill("1️⃣ 🏪 Beli Styrofoam (Rp 8rb), Gelas Plastik (Rp 5rb), &amp; Kantong Plastik (Rp 4rb)")} ➜ ${stepPill("2️⃣ 🥡 Ambil Styrofoam di Rak Kemasan → Isi Makanan")} ➜ ${stepPill("3️⃣ 🥤 Racik Minuman → otomatis masuk Gelas Plastik")} ➜ ${stepPill("4️⃣ 🛍️ Satukan ke Kantong Plastik [E] → Serahkan")}</div>
    <small style="color:#bae6fd">Lihat badge <b>🛍️ TAKEAWAY (BUNGKUS)</b> di kartu pelanggan — jangan sajikan pakai piring makan di tempat!</small>
  </div>
  <div class="shop-card" style="flex-direction:column;align-items:flex-start;gap:5px;border-color:#22c55e;background:rgba(22,163,74,0.10)">
    <div style="display:flex;justify-content:space-between;width:100%"><strong>📱 Tablet Order Online / Ojol (Terbuka di Level 25)</strong><strong style="color:#4ade80">+15% Harga • -10% Komisi</strong></div>
    <div>${stepPill("1️⃣ 💵 Beli Tablet di Mesin Kasir (Rp 250.000 • Lv. 25)")} ➜ ${stepPill("2️⃣ 🟢 Klik Tablet 3D di Meja Kasir untuk ONLINE/OFFLINE")} ➜ ${stepPill("3️⃣ 📦 Kemas ke Area Bungkus Online")} ➜ ${stepPill("4️⃣ 🛵 Serahkan Kantong ke Driver Ojol (+35 EXP)")}</div>
    <small style="color:#bbf7d0">Ubah Tablet ke <b>🔴 OFFLINE</b> sementara saat bahan dapur menipis atau saat pergi belanja agar tidak kena penalti telat (-30 EXP).</small>
  </div>`;
        }
        body.innerHTML = `
  <div class="kasir-tabs">
    <button class="kasir-tab-btn ${gTab === "dasar" ? "active" : ""}" onclick="switchGuideTab('dasar')">🎮 Dasar &amp; Kontrol</button>
    <button class="kasir-tab-btn ${gTab === "lauk" ? "active" : ""}" onclick="switchGuideTab('lauk')">🍗 Resep Lauk</button>
    <button class="kasir-tab-btn ${gTab === "mie_minum" ? "active" : ""}" onclick="switchGuideTab('mie_minum')">🍜 Mie &amp; Minuman</button>
    <button class="kasir-tab-btn ${gTab === "takeaway_online" ? "active" : ""}" onclick="switchGuideTab('takeaway_online')">🛍️ Takeaway &amp; Ojol</button>
  </div>
  ${gBody}`;
    }
}

window.switchGuideTab = function (tab) {
    runtime.guideTab = tab;
    openModal("guide");
};

function triggerMiniGuide(type) {
    if (!state.guideDone) state.guideDone = { mie: false, teh: false, kopi: false };
    if (type === "takeaway") {
        if (!state.takeawayTutorialDone) runtime.activeMiniGuide = "takeaway";
        return;
    }
    if (!state.guideDone[type] && !runtime.tutorialActive) {
        runtime.activeMiniGuide = type;
    }
}

window.skipMiniGuide = function () {
    const g = runtime.activeMiniGuide;
    if (g === "takeaway") state.takeawayTutorialDone = true;
    else if (g && state.guideDone) state.guideDone[g] = true;
    runtime.activeMiniGuide = null;
    const el = document.getElementById("miniStepGuide");
    if (el) el.classList.add("hidden");
    if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
    saveGame();
    toast("📖 Panduan singkat dilewati — bisa dibuka kembali kapan saja lewat tombol [Tab]!");
};

let _lastMiniGuideKey = "";
function renderMiniStepGuide(tSec) {
    const el = document.getElementById("miniStepGuide");
    if (!el) return;
    const g = runtime.activeMiniGuide;
    // Jangan pernah tampilkan 2 kotak tutorial bersamaan!
    const tutHudEl = document.getElementById("tutorialHud");
    const tutHudVisible = Boolean(tutHudEl && !tutHudEl.classList.contains("hidden"));
    if (!g || tutHudVisible) {
        el.classList.add("hidden");
        if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
        _lastMiniGuideKey = "";
        return;
    }
    let title = "";
    let steps = [];
    if (g === "takeaway") {
        const hasPackStock = (state.raw?.styrofoam || 0) > 0 && (state.raw?.kantong_plastik || 0) > 0;
        const hasPackedPart = Boolean((runtime.holdingStyrofoam && runtime.holdingStyrofoam.items.length > 0) || runtime.holdingPlasticCup || runtime.holdingTakeawayWrap);
        const hasBagged = Boolean(runtime.holdingTakeawayWrap);
        title = "🛍️ Tutorial Takeaway (Level 10)";
        steps = [
            { text: "Pastikan stok Styrofoam, Gelas Plastik, & Kantong Plastik tersedia di Rak Kemasan (beli di Toko Sembako jika 0).", done: hasPackStock || hasPackedPart },
            { text: "Bungkus makanan ke dalam Styrofoam & racik minuman ke dalam Gelas Plastik.", done: hasPackedPart },
            { text: "Satukan ke dalam Kantong Plastik di Rak Kemasan [E], lalu serahkan ke pelanggan Takeaway.", done: Boolean(state.takeawayTutorialDone) || hasBagged }
        ];
        if (typeof twHighlightRing !== "undefined") {
            twHighlightRing.visible = !hasBagged;
            if (!hasBagged) twHighlightRing.scale.setScalar(1 + Math.sin(tSec * 6) * 0.10);
        }
    } else if (g === "mie") {
        if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
        const s1 = runtime.miePotBoiling || runtime.miePotHasWater || runtime.mieCooking || (state.stock.indomie || 0) > 0;
        const s2 = runtime.mieCooking || runtime.prepTool === "cooked_mie" || (state.stock.indomie || 0) > 0;
        const s3 = (state.stock.indomie || 0) > 0 || runtime.rightPlate.includes("indomie") || Boolean(runtime.holdingTakeawayWrap?.items.includes("indomie"));
        const s4 = runtime.rightPlate.includes("indomie") || Boolean(runtime.holdingTakeawayWrap?.items.includes("indomie"));
        if (s4 && state.guideDone) { state.guideDone.mie = true; }
        title = "🍜 Panduan Masak Mie (Goreng / Rebus)";
        steps = [
            { text: "Nyalakan kompor & pastikan Panci Mie terisi air dari Galon.", done: s1 },
            { text: "Masukkan Mie Instan ke air mendidih & tunggu matang.", done: s2 },
            { text: "Tiriskan mie & campurkan bumbu di Piring Mie (atau Kertas Bungkus).", done: s3 },
            { text: "Tambahkan topping jika diminta pesanan, lalu sajikan [E].", done: s4 }
        ];
    } else if (g === "teh") {
        if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
        const s1 = (runtime.kettleQuota || 0) > 0;
        const s2 = runtime.drinkHasGlass && (runtime.drinkHasTea || runtime.drinkHasSugar || Boolean(runtime.drinkBrewedType));
        const s3 = runtime.drinkBrewedType === "teh_manis" || runtime.drinkBrewedType === "esteh" || runtime.leftHand === "teh_manis" || runtime.leftHand === "esteh";
        const s4 = runtime.leftHand === "teh_manis" || runtime.leftHand === "esteh" || Boolean(runtime.holdingTakeawayWrap?.items.some(x => x === "teh_manis" || x === "esteh"));
        if (s4 && state.guideDone) { state.guideDone.teh = true; }
        title = "🍵 Panduan Buat Teh / Es Teh";
        steps = [
            { text: "Pastikan Ceret air terisi dari Galon & dididihkan di kompor.", done: s1 },
            { text: "Ambil Gelas (atau Plastik Es), lalu masukkan Gula & Teh Celup.", done: s2 },
            { text: "Tuangkan Air Panas dari Ceret ke gelas hingga teh larut.", done: s3 },
            { text: "Tambahkan Es Batu (jika Es Teh), lalu sajikan ke pelanggan.", done: s4 }
        ];
    } else if (g === "kopi") {
        if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
        const s1 = (runtime.kettleQuota || 0) > 0 && (runtime.kettleHotTimer || 0) > 0;
        const s2 = runtime.drinkHasGlass && (runtime.drinkHasKopi || runtime.drinkBrewedType === "kopi");
        const s3 = runtime.drinkBrewedType === "kopi" || runtime.leftHand === "kopi";
        const s4 = runtime.leftHand === "kopi" || Boolean(runtime.holdingPlasticCup === "kopi") || Boolean(runtime.holdingTakeawayWrap?.items.includes("kopi"));
        if (s4 && state.guideDone) { state.guideDone.kopi = true; }
        title = "☕ Panduan Buat Kopi Panas";
        steps = [
            { text: "Pastikan air di dalam Ceret sudah mendidih panas di kompor.", done: s1 },
            { text: "Ambil Gelas (atau Gelas Plastik), masukkan Bubuk Kopi (& Gula).", done: s2 },
            { text: "Tuangkan air mendidih dari Ceret & aduk hingga merata.", done: s3 },
            { text: "Sajikan hangat ke pelanggan sebelum kesabarannya habis.", done: s4 }
        ];
    } else if (g === "online_lv25") {
        if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
        const hasTab = Boolean(state.upgrades && state.upgrades.tablet_online);
        const isOn = hasTab && Boolean(state.tabletOnlineActive);
        if (isOn && state.guideDone) { state.guideDone.online_lv25 = true; }
        title = "📱 Panduan Order Online (Level 25)";
        steps = [
            { text: "Buka Mesin Kasir [E] → Tab Logistik & Keuangan.", done: hasTab },
            { text: "Beli Tablet & Aplikasi Order Online (Rp 250.000).", done: hasTab },
            { text: "Klik Tablet 3D di meja kasir untuk mode 🟢 ONLINE & kemas pesanan di Area Bungkus Online.", done: isOn }
        ];
    } else if (g === "lauk_ayam" || g === "lauk_telur" || g === "gorengan" || g === "lauk_orek") {
        if (typeof twHighlightRing !== "undefined") twHighlightRing.visible = false;
        const isThisPrep = runtime.laukPrepDish === g || runtime.laukPrepReady === g;
        const isThisWok = runtime.wokItem === g && (runtime.wokCooking || runtime.wokReady);
        const s1 = (isThisPrep && runtime.laukPrepStage >= 1) || isThisWok || (state.stock[g] || 0) > 0;
        const s2 = (isThisPrep && runtime.laukPrepStage >= 2) || isThisWok || (state.stock[g] || 0) > 0;
        const s3 = (runtime.wokItem === g && runtime.wokReady) || (state.stock[g] || 0) > 0;
        const s4 = (state.stock[g] || 0) > 0 && Boolean(state.guideDone && state.guideDone[g]);
        const cfgMap = {
            lauk_ayam: {
                t: "🍗 Tutorial: Ayam Goreng",
                s: [
                    "Talenan: Taruh Ayam Potong Mentah & kerat dengan Pisau agar bumbu meresap.",
                    "Mangkuk Racik: Pindahkan ayam & campur Bumbu Kuning/Ungkep → Ayam Ungkep Kuning.",
                    "Wajan: Masukkan Ayam Ungkep ke minyak panas & goreng selama 12 detik.",
                    "Etalase: Segera angkat sebelum gosong ke Nampan Ayam Goreng (+4 porsi, 🔥 Warm)!"
                ]
            },
            lauk_telur: {
                t: "🥚 Tutorial: Telur Dadar & Balado",
                s: [
                    "Talenan: Iris Daun Bawang (atau Cabai & Bawang Balado) dengan Pisau.",
                    "Mangkuk Racik: Pecahkan 2 Telur + irisan bumbu, kocok jadi Adonan Telur Siap Goreng.",
                    "Wajan: Tuang adonan telur ke minyak panas selama 6 detik (+Sambal Balado).",
                    "Etalase: Angkat sebelum gosong ke Nampan Telur Dadar / Balado (+4 porsi, 🔥 Warm)!"
                ]
            },
            gorengan: {
                t: "🍘 Tutorial: Bakwan & Tempe Goreng",
                s: [
                    "Talenan: Potong tipis Papan Tempe (atau iris Sayur Kol & Wortel) dengan Pisau.",
                    "Mangkuk Racik: Campur irisan bahan + Tepung Terigu & Air → Adonan Gorengan Mentah.",
                    "Wajan: Goreng adonan di minyak panas selama 8 detik hingga kuning keemasan.",
                    "Etalase: Angkat & taruh ke Nampan Gorengan / Bakwan & Tempe (+6 porsi, 🔥 Warm)!"
                ]
            },
            lauk_orek: {
                t: "🥗 Tutorial: Orek Tempe & Sayur Tumis",
                s: [
                    "Talenan: Potong Papan Tempe (dadu/korek api) & Ikat Sayuran dengan Pisau.",
                    "Mangkuk Racik: Gabung tempe, sayur, Bumbu Iris + Kecap → Bahan Tumis Siap Masak.",
                    "Wajan: Tumis di wajan panas selama 7 detik hingga matang merata.",
                    "Etalase: Angkat & pindahkan ke Wadah Orek Tempe & Sayur Tumis (+5 porsi, 🔥 Warm)!"
                ]
            }
        };
        const cfg = cfgMap[g];
        title = cfg.t;
        steps = [
            { text: cfg.s[0], done: s1 },
            { text: cfg.s[1], done: s2 },
            { text: cfg.s[2], done: s3 },
            { text: cfg.s[3], done: s4 }
        ];
    }
    const firstUndone = steps.findIndex(s => !s.done);
    if (firstUndone === -1 && g !== "takeaway") {
        runtime.activeMiniGuide = null;
        el.classList.add("hidden");
        saveGame();
        return;
    }
    const key = `${g}|${steps.map(s => s.done ? 1 : 0).join("")}`;
    el.classList.remove("hidden");
    if (_lastMiniGuideKey === key) return;
    _lastMiniGuideKey = key;
    el.innerHTML = `
        <div class="msg-head">
            <span>${title}</span>
            <button class="msg-skip-btn" onclick="skipMiniGuide()">Lewati</button>
        </div>
        <div class="msg-list">
            ${steps.map((s, idx) => `<div class="msg-step ${s.done ? "done" : idx === firstUndone ? "active" : ""}"><span>${s.done ? "✓" : (idx + 1) + "."}</span><span>${s.text}</span></div>`).join("")}
        </div>`;
}

window.buyShopItem = function (key) {
    if ((key === "styrofoam" || key === "gelas_plastik" || key === "kantong_plastik") && (state.level || 1) < 10) {
        playSfx("error");
        return toast(`🔒 Kemasan Takeaway (Styrofoam, Gelas Plastik, Kantong Plastik) baru terbuka di Warung Level 10 (Saat ini Lv. ${state.level || 1})!`, "warn");
    }
    const sc = SHOP_CATALOG[key];
    if (!sc) return;
    const effCost = getShopPrice(sc.cost);
    if (getUsedBagSlots() >= getMaxBagSlots()) {
        playSfx("error");
        return toast(`🎒 Tas belanja penuh (${getUsedBagSlots()}/${getMaxBagSlots()} slot)! Tata dulu di Rak Warung atau beli Motor Bebek (20 slot)!`, "warn");
    }
    if (state.saldo < effCost) {
        playSfx("error");
        return toast("Saldo kas tidak cukup untuk membeli bahan ini!", "bad");
    }
    if (!state.bag) state.bag = { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0 };
    state.saldo -= effCost;
    runtime.expenseToday = (runtime.expenseToday || 0) + effCost;
    state.expenseToday = runtime.expenseToday;
    state.bag[key] = (state.bag[key] || 0) + sc.addUnits;
    state.missions.exploredGrosir = 1;
    playSfx("cash");
    saveGame(); updateHud(); openModal("grosir");
    toast(`🛒 ${sc.icon} ${sc.name} dibeli! Kembali ke warung & tata di Rak Penyimpanan Bahan [E]!`);
    if (runtime.tutorialActive) syncTutorialProgress(false);
};

window.buyStarterBundle = function () {
    const totalCost = getShopPrice(145000);
    const bundleKeys = Object.keys(SHOP_CATALOG).filter(k => k !== "kerupuk_kaleng" && ((k !== "styrofoam" && k !== "gelas_plastik" && k !== "kantong_plastik") || (state.level || 1) >= 10));
    const itemCount = bundleKeys.length;
    if (getUsedBagSlots() + itemCount > getMaxBagSlots()) {
        playSfx("error");
        return toast(`🎒 Tas belanja tidak cukup untuk ${itemCount} paket (${getUsedBagSlots()}/${getMaxBagSlots()} slot)! Tata belanjaan dulu atau beli Motor Bebek!`, "warn");
    }
    if (state.saldo < totalCost) {
        playSfx("error");
        return toast("Saldo kas kurang dari Rp 145.000! Beli bahan satuan sesuai kebutuhan.", "warn");
    }
    if (!state.bag) state.bag = { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0, styrofoam: 0, gelas_plastik: 0, kantong_plastik: 0 };
    state.saldo -= totalCost;
    runtime.expenseToday = (runtime.expenseToday || 0) + totalCost;
    state.expenseToday = runtime.expenseToday;
    bundleKeys.forEach(k => {
        state.bag[k] = (state.bag[k] || 0) + SHOP_CATALOG[k].addUnits;
    });
    state.missions.exploredGrosir = 1;
    playSfx("cash");
    document.getElementById("modalOverlay").classList.add("hidden");
    saveGame(); updateHud();
    spawnFloatPop(`🛍️ ${itemCount} Bahan Dibeli!`, "#4ade80");
    toast(`🛒 Semua ${itemCount} bahan awal (termasuk Plastik Bungkus • ${rp(totalCost)}) masuk kantong belanja! Pulang ke warung & tekan [E] di Rak Penyimpanan Bahan!`);
    if (runtime.tutorialActive) syncTutorialProgress(false);
};

window.buyStockModal = function (key) {
    if (SHOP_CATALOG[key]) return window.buyShopItem(key);
};

const CRAFT_PROCESSES = {
    esteh: {
        title: "🧊 Peragakan Pembuatan Es Teh Manis",
        steps: [
            { target: "kettle", hint: "Klik Ceret di Kompor untuk memasak air panas", dur: 1.0, sfx: "pour" },
            { target: "sugar_tea", hint: "Klik Toples Gula & Teh Celup untuk memasukkannya ke teko", dur: 0.85, sfx: "pickup" },
            { target: "kettle", hint: "Klik Ceret Air Panas lagi untuk menyeduh sedikit air panas", dur: 0.95, sfx: "pour" },
            { target: "cold_water", hint: "Klik Teko Air Biasa untuk menambah air matang", dur: 0.85, sfx: "pour" },
            { target: "ice", hint: "Klik Mangkok Es Batu untuk memasukkan es batu ke teko!", dur: 0.85, sfx: "clean" }
        ]
    },
    kopi: {
        title: "☕ Peragakan Pembuatan Kopi Hitam",
        steps: [
            { target: "kettle", hint: "Klik Ceret di Kompor untuk memasak air panas", dur: 1.0, sfx: "pour" },
            { target: "coffee_jar", hint: "Klik Toples Kopi & Gula untuk memasukkannya ke gelas", dur: 0.8, sfx: "pickup" },
            { target: "kettle", hint: "Klik Ceret Air Panas untuk menyeduh & mengaduk kopi!", dur: 0.95, sfx: "clean" }
        ]
    },
    indomie: {
        title: "🍜 Peragakan Memasak Indomie Goreng",
        steps: [
            { target: "pot", hint: "Klik Panci di Kompor untuk memasak air mendidih", dur: 1.0, sfx: "pour" },
            { target: "plate_bumbu", hint: "Klik Piring & Bumbu untuk menuang bumbu mie ke piring", dur: 0.8, sfx: "pickup" },
            { target: "raw_mie", hint: "Klik Mie Mentah untuk memasukkannya ke panci rebusan", dur: 1.3, sfx: "pour" },
            { target: "plate_bumbu", hint: "Klik Piring untuk meniriskan mie & mencampurnya dengan bumbu!", dur: 0.95, sfx: "clean" }
        ]
    }
};

let craftAnimRaf = null;
function getCraftHitboxes(dishId) {
    if (dishId === "esteh") {
        return {
            kettle: { x: 24, y: 150, w: 122, h: 128, label: "Ceret Air Panas" },
            sugar_tea: { x: 30, y: 26, w: 126, h: 98, label: "Gula & Teh Celup" },
            cold_water: { x: 350, y: 26, w: 126, h: 105, label: "Air Biasa" },
            ice: { x: 352, y: 162, w: 124, h: 112, label: "Mangkok Es Batu" }
        };
    }
    if (dishId === "kopi") {
        return {
            kettle: { x: 28, y: 138, w: 130, h: 136, label: "Ceret Air Panas" },
            coffee_jar: { x: 344, y: 110, w: 128, h: 136, label: "Kopi & Gula" }
        };
    }
    return {
        pot: { x: 24, y: 135, w: 138, h: 140, label: "Panci Air" },
        raw_mie: { x: 34, y: 22, w: 122, h: 92, label: "Mie Mentah" },
        plate_bumbu: { x: 332, y: 118, w: 146, h: 142, label: "Piring & Bumbu" }
    };
}

function drawPropGlow(ctx, box, active, nowSec) {
    if (!active) return;
    const pulse = 0.55 + Math.sin(nowSec * 6.5) * 0.35;
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.fillStyle = `rgba(250, 204, 21, ${pulse * 0.14})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(box.x - 5, box.y - 5, box.w + 10, box.h + 10, 14);
    ctx.fill(); ctx.stroke();

    // Panah penunjuk melompat di atas objek yang harus diperagakan
    const bounce = Math.sin(nowSec * 7) * 4;
    const cx = box.x + box.w / 2, ty = Math.max(14, box.y - 10 + bounce);
    ctx.fillStyle = "#facc15";
    ctx.font = "900 12px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("▼ KLIK OBJEK INI", cx, ty);
    ctx.restore();
}

function drawCraftWorkbench() {
    const c = runtime.activeCraft;
    const canvas = document.getElementById("craftCanvas");
    if (!c || !canvas) { craftAnimRaf = null; return; }
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const nowSec = performance.now() / 1000;
    const proc = CRAFT_PROCESSES[c.dishId];
    const curTarget = c.stepIdx < proc.steps.length ? proc.steps[c.stepIdx].target : null;
    const boxes = getCraftHitboxes(c.dishId);
    const p = c.animProg || 0;

    // Latar meja dapur kayu hangat
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "#1e293b");
    bgGrad.addColorStop(0.62, "#293548");
    bgGrad.addColorStop(0.63, "#7c4a26");
    bgGrad.addColorStop(1, "#5c3418");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Garis tepi meja
    ctx.fillStyle = "#9a5d32";
    ctx.fillRect(0, h * 0.62, w, 6);

    // Highlight prop aktif (bila tidak sedang animasi)
    if (!c.busy && curTarget && boxes[curTarget]) {
        drawPropGlow(ctx, boxes[curTarget], true, nowSec);
    }

    if (c.dishId === "esteh") {
        const boiled = c.stepIdx >= 1 || (c.stepIdx === 0 && c.busy);
        const hasSugarTea = c.stepIdx >= 2 || (c.stepIdx === 1 && c.busy && p > 0.35);
        const hotFill = c.stepIdx >= 3 ? 0.36 : (c.stepIdx === 2 && c.busy ? 0.36 * p : 0);
        const coldFill = c.stepIdx >= 4 ? 0.48 : (c.stepIdx === 3 && c.busy ? 0.48 * p : 0);
        const totalFill = Math.min(0.86, hotFill + coldFill);
        const hasIce = c.stepIdx >= 5 || (c.stepIdx === 4 && c.busy && p > 0.25);

        // --- 1. KOMPOR & CERET AIR PANAS (KIRI BAWAH) ---
        const kb = boxes.kettle;
        // Kompor
        ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.roundRect(kb.x + 8, kb.y + 92, 106, 26, 6); ctx.fill();
        // Api biru saat memasak air (step 0) atau sudah panas
        if (boiled) {
            for (let f = 0; f < 5; f++) {
                const flH = 12 + Math.sin(nowSec * 18 + f) * 5;
                ctx.fillStyle = f % 2 === 0 ? "#38bdf8" : "#f59e0b";
                ctx.beginPath();
                ctx.ellipse(kb.x + 28 + f * 16, kb.y + 90 - flH * 0.3, 6, flH * 0.6, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        // Ceret (miring menuang ke teko saat step 2 busy!)
        ctx.save();
        if (c.stepIdx === 2 && c.busy) {
            ctx.translate(205, 84);
            ctx.rotate(0.55 * Math.sin(p * Math.PI));
        } else {
            ctx.translate(kb.x + 60, kb.y + 62);
        }
        ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-34, -24, 68, 52, 16); ctx.fill(); ctx.stroke();
        // Corong & gagang ceret
        ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 7; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(32, 4); ctx.lineTo(50, -14); ctx.stroke();
        ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(-28, -2, 18, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
        ctx.restore();

        // Uap air panas dari ceret saat mendidih
        if (boiled && !(c.stepIdx === 2 && c.busy)) {
            ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 2.5;
            for (let s = 0; s < 3; s++) {
                const sy = kb.y + 32 - ((nowSec * 28 + s * 14) % 34);
                ctx.beginPath(); ctx.arc(kb.x + 106 + Math.sin(nowSec * 5 + s) * 4, sy, 5, 0, Math.PI * 2); ctx.stroke();
            }
        }

        // Aliran air panas menuang ke teko (step 2 busy)
        if (c.stepIdx === 2 && c.busy) {
            ctx.strokeStyle = "rgba(224, 242, 254, 0.85)"; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(240, 86); ctx.lineTo(250, 232 - totalFill * 115); ctx.stroke();
        }

        // --- 2. TOPLES GULA & KANTONG TEH CELUP (KIRI ATAS) ---
        const sb = boxes.sugar_tea;
        ctx.fillStyle = "rgba(248,250,252,0.85)"; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(sb.x + 10, sb.y + 24, 52, 58, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ef4444"; ctx.fillRect(sb.x + 12, sb.y + 16, 48, 12);
        ctx.fillStyle = "#334155"; ctx.font = "bold 10px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText("GULA", sb.x + 36, sb.y + 58);
        // Kantong teh celup
        ctx.fillStyle = "#d97706"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(sb.x + 76, sb.y + 34, 34, 42, 5); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#f8fafc"; ctx.beginPath(); ctx.moveTo(sb.x + 93, sb.y + 34); ctx.lineTo(sb.x + 93, sb.y + 16); ctx.stroke();
        ctx.fillStyle = "#ef4444"; ctx.fillRect(sb.x + 87, sb.y + 10, 12, 10);

        // Animasi gula & teh jatuh ke teko (step 1 busy)
        if (c.stepIdx === 1 && c.busy) {
            ctx.fillStyle = "#ffffff";
            for (let g = 0; g < 10; g++) {
                const gy = 100 + ((p * 140 + g * 15) % 130);
                ctx.fillRect(236 + (g % 4) * 8, gy, 4, 4);
            }
        }

        // --- 3. TEKO KACA ES TEH DI TENGAH ---
        const tx = 205, ty = 108, tw = 90, th = 148;
        ctx.fillStyle = "rgba(240, 249, 255, 0.22)";
        ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, [6, 6, 16, 16]); ctx.fill();

        // Cairan teh di dalam teko
        if (totalFill > 0.01) {
            const lh = th * totalFill;
            const ly = ty + th - lh;
            const tGrad = ctx.createLinearGradient(tx, ly, tx, ty + th);
            tGrad.addColorStop(0, c.stepIdx >= 3 ? "rgba(217,119,36,0.92)" : "rgba(146,64,14,0.95)");
            tGrad.addColorStop(1, "rgba(120,53,15,0.96)");
            ctx.fillStyle = tGrad;
            ctx.beginPath(); ctx.roundRect(tx + 4, ly, tw - 8, lh - 4, [2, 2, 12, 12]); ctx.fill();
        }

        // Gula & kantong teh di dalam teko
        if (hasSugarTea) {
            ctx.fillStyle = "rgba(255,255,255,0.75)";
            ctx.fillRect(tx + 14, ty + th - 12, tw - 28, 6);
            ctx.fillStyle = "#b45309";
            ctx.beginPath(); ctx.roundRect(tx + 34, ty + th - 48, 22, 28, 4); ctx.fill();
            ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(tx + 45, ty + th - 48); ctx.lineTo(tx + 62, ty - 4); ctx.stroke();
        }

        // Es batu mengapung di dalam teko
        if (hasIce) {
            const iceTop = ty + th - th * Math.max(0.7, totalFill) + 4;
            [[12, 0], [36, 4], [56, -2], [24, 18], [48, 16]].forEach(([ix, iy], k) => {
                const bob = Math.sin(nowSec * 4 + k) * 2;
                ctx.fillStyle = "rgba(224, 242, 254, 0.85)"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.roundRect(tx + ix, iceTop + iy + bob, 18, 16, 4); ctx.fill(); ctx.stroke();
            });
        }

        // Bingkai & gagang teko kaca
        ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, [6, 6, 16, 16]); ctx.stroke();
        ctx.beginPath(); ctx.arc(tx + tw, ty + 62, 22, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();

        // --- 4. TEKO AIR BIASA (KANAN ATAS) ---
        const wb = boxes.cold_water;
        ctx.save();
        if (c.stepIdx === 3 && c.busy) {
            ctx.translate(310, 82);
            ctx.rotate(-0.55 * Math.sin(p * Math.PI));
        } else {
            ctx.translate(wb.x + 62, wb.y + 52);
        }
        ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-28, -32, 56, 64, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText("AIR BIASA", 0, 5);
        ctx.restore();
        if (c.stepIdx === 3 && c.busy) {
            ctx.strokeStyle = "rgba(125, 211, 252, 0.9)"; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(278, 86); ctx.lineTo(256, 232 - totalFill * 115); ctx.stroke();
        }

        // --- 5. MANGKOK ES BATU (KANAN BAWAH) ---
        const ib = boxes.ice;
        ctx.fillStyle = "#0ea5e9"; ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ib.x + 62, ib.y + 62, 42, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        [[36, 44], [54, 38], [72, 45], [46, 52], [64, 52]].forEach(([dx, dy]) => {
            ctx.fillStyle = "rgba(240, 249, 255, 0.9)";
            ctx.beginPath(); ctx.roundRect(ib.x + dx, ib.y + dy, 16, 14, 3); ctx.fill();
        });
        if (c.stepIdx === 4 && c.busy) {
            // Es batu melompat masuk ke teko!
            const ix = 390 - p * 140;
            const iy = 180 - Math.sin(p * Math.PI) * 110;
            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath(); ctx.roundRect(ix, iy, 18, 16, 4); ctx.fill();
        }
    } else if (c.dishId === "kopi") {
        const boiled = c.stepIdx >= 1 || (c.stepIdx === 0 && c.busy);
        const hasPow = c.stepIdx >= 2 || (c.stepIdx === 1 && c.busy && p > 0.35);
        const fill = c.stepIdx >= 3 ? 0.82 : (c.stepIdx === 2 && c.busy ? 0.82 * p : 0);

        // Ceret & Kompor kiri
        const kb = boxes.kettle;
        ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.roundRect(kb.x + 8, kb.y + 98, 112, 26, 6); ctx.fill();
        if (boiled) {
            for (let f = 0; f < 5; f++) {
                ctx.fillStyle = f % 2 === 0 ? "#38bdf8" : "#f59e0b";
                ctx.beginPath(); ctx.ellipse(kb.x + 30 + f * 17, kb.y + 92, 6, 8 + Math.sin(nowSec * 16 + f) * 3, 0, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.save();
        if (c.stepIdx === 2 && c.busy) { ctx.translate(205, 92); ctx.rotate(0.55 * Math.sin(p * Math.PI)); }
        else { ctx.translate(kb.x + 64, kb.y + 66); }
        ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-34, -24, 68, 52, 16); ctx.fill(); ctx.stroke();
        ctx.restore();
        if (c.stepIdx === 2 && c.busy) {
            ctx.strokeStyle = "rgba(224,242,254,0.85)"; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(238, 96); ctx.lineTo(250, 224); ctx.stroke();
        }

        // Gelas Kopi Tengah
        const tx = 208, ty = 136, tw = 84, th = 112;
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, [6, 6, 20, 20]); ctx.fill(); ctx.stroke();
        if (hasPow) { ctx.fillStyle = "#3b1f10"; ctx.fillRect(tx + 10, ty + th - 16, tw - 20, 10); }
        if (fill > 0.01) {
            const lh = th * fill;
            ctx.fillStyle = "#29140a";
            ctx.beginPath(); ctx.roundRect(tx + 5, ty + th - lh, tw - 10, lh - 5, [2, 2, 16, 16]); ctx.fill();
        }

        // Toples Kopi & Gula Kanan
        const jb = boxes.coffee_jar;
        ctx.fillStyle = "#451a03"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(jb.x + 24, jb.y + 26, 80, 88, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fde047"; ctx.font = "bold 12px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText("KOPI & GULA", jb.x + 64, jb.y + 74);
        if (c.stepIdx === 1 && c.busy) {
            ctx.fillStyle = "#451a03";
            for (let g = 0; g < 10; g++) ctx.fillRect(234 + (g % 4) * 8, 110 + ((p * 130 + g * 14) % 110), 5, 5);
        }
    } else {
        // INDOMIE GORENG VISUAL WORKBENCH
        const boiled = c.stepIdx >= 1 || (c.stepIdx === 0 && c.busy);
        const hasBumbu = c.stepIdx >= 2 || (c.stepIdx === 1 && c.busy && p > 0.35);
        const mieBoiling = c.stepIdx === 2 && c.busy;
        const mieDone = c.stepIdx >= 4 || (c.stepIdx === 3 && c.busy && p > 0.35);

        // Panci di Kompor Kiri
        const pb = boxes.pot;
        ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.roundRect(pb.x + 12, pb.y + 98, 114, 26, 6); ctx.fill();
        if (boiled) {
            for (let f = 0; f < 5; f++) {
                ctx.fillStyle = "#38bdf8";
                ctx.beginPath(); ctx.ellipse(pb.x + 32 + f * 18, pb.y + 92, 6, 8 + Math.sin(nowSec * 16 + f) * 3, 0, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.fillStyle = "#94a3b8"; ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(pb.x + 20, pb.y + 42, 98, 54, [4, 4, 14, 14]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = mieBoiling || c.stepIdx === 3 ? "#facc15" : "#38bdf8";
        ctx.fillRect(pb.x + 26, pb.y + 48, 86, 12);

        // Mie Mentah Kiri Atas
        const mb = boxes.raw_mie;
        ctx.fillStyle = "#fef08a"; ctx.strokeStyle = "#ca8a04"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(mb.x + 16, mb.y + 20, 88, 56, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#854d0e"; ctx.font = "bold 11px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText("MIE MENTAH", mb.x + 60, mb.y + 52);

        // Piring & Bumbu Kanan
        const pl = boxes.plate_bumbu;
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(pl.x + 73, pl.y + 84, 62, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (hasBumbu && !mieDone) {
            ctx.fillStyle = "#b45309";
            ctx.beginPath(); ctx.ellipse(pl.x + 62, pl.y + 82, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#dc2626";
            ctx.beginPath(); ctx.ellipse(pl.x + 86, pl.y + 86, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (mieDone) {
            ctx.fillStyle = "#eab308";
            ctx.beginPath(); ctx.ellipse(pl.x + 73, pl.y + 80, 44, 22, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.ellipse(pl.x + 78, pl.y + 72, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#f97316";
            ctx.beginPath(); ctx.arc(pl.x + 80, pl.y + 72, 6, 0, Math.PI * 2); ctx.fill();
        }
    }

    // Label kecil di bawah tiap objek
    ctx.font = "bold 11px Segoe UI";
    ctx.textAlign = "center";
    Object.values(boxes).forEach(b => {
        ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
        ctx.beginPath(); ctx.roundRect(b.x + 4, b.y + b.h - 20, b.w - 8, 18, 6); ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h - 7);
    });

    craftAnimRaf = requestAnimationFrame(drawCraftWorkbench);
}

function renderCraftModal() {
    const c = runtime.activeCraft;
    if (!c) return;
    const proc = CRAFT_PROCESSES[c.dishId];
    const rec = RAW_RECIPES[c.dishId];
    const it = ITEMS[c.dishId];
    const ov = document.getElementById("modalOverlay");
    const head = document.getElementById("modalHeading");
    const body = document.getElementById("modalBody");
    ov.classList.remove("hidden");
    head.textContent = proc.title;

    const curStep = proc.steps[c.stepIdx] || proc.steps[proc.steps.length - 1];
    body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#cbd5e1;margin-bottom:6px">
            <span>👉 <b style="color:#fde047">${curStep.hint}</b></span>
            <span style="color:#4ade80;font-weight:800">${Math.min(c.stepIdx + 1, proc.steps.length)}/${proc.steps.length}</span>
        </div>
        <canvas id="craftCanvas" width="500" height="295" style="width:100%;height:auto;border-radius:12px;border:2px solid rgba(250,204,21,0.45);cursor:pointer;display:block"></canvas>
        <div class="craft-prog-track"><div class="craft-prog-fill" id="craftProgFill" style="width:${c.busy ? "15%" : "0%"}"></div></div>
        <div style="font-size:11.5px;color:#94a3b8;text-align:center">Klik langsung alat &amp; bahan yang berkedip emas di atas untuk memperagakan (+${rec.batchYield} ${it.name})</div>
    `;

    const canvas = document.getElementById("craftCanvas");
    canvas.addEventListener("pointerdown", e => {
        if (!runtime.activeCraft || runtime.activeCraft.busy) return;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
        const my = (e.clientY - rect.top) * (canvas.height / rect.height);
        const boxes = getCraftHitboxes(runtime.activeCraft.dishId);
        const expected = proc.steps[runtime.activeCraft.stepIdx].target;
        const b = boxes[expected];
        if (b && mx >= b.x - 10 && mx <= b.x + b.w + 10 && my >= b.y - 10 && my <= b.y + b.h + 10) {
            runCraftStep();
        } else {
            playSfx("error");
            toast(`👉 ${proc.steps[runtime.activeCraft.stepIdx].hint}`, "warn");
        }
    });

    if (craftAnimRaf) cancelAnimationFrame(craftAnimRaf);
    craftAnimRaf = requestAnimationFrame(drawCraftWorkbench);
}

window.openCraftModal = function (dishId) {
    const proc = CRAFT_PROCESSES[dishId];
    const rec = RAW_RECIPES[dishId];
    if (!proc || !rec) return;
    if ((state.ingredients[dishId] || 0) <= 0) {
        playSfx("error");
        return toast(`Bahan ${rec.rawName} habis! Beli dulu di Toko Stok Bahan Pak Haji!`, "bad");
    }
    if (document.pointerLockElement) document.exitPointerLock();
    runtime.keys = {};
    runtime.activeCraft = { dishId, stepIdx: 0, busy: false, animProg: 0 };
    renderCraftModal();
};

window.runCraftStep = function () {
    const c = runtime.activeCraft;
    if (!c || c.busy) return;
    const proc = CRAFT_PROCESSES[c.dishId];
    const st = proc.steps[c.stepIdx];
    c.busy = true;
    c.animProg = 0;
    playSfx(st.sfx || "pickup");

    const startT = performance.now();
    const durMs = st.dur * 1000;
    function tick() {
        if (!runtime.activeCraft || runtime.activeCraft !== c) return;
        const pct = Math.min(1, (performance.now() - startT) / durMs);
        c.animProg = pct;
        const bar = document.getElementById("craftProgFill");
        if (bar) bar.style.width = Math.round(pct * 100) + "%";
        if (pct < 1) {
            requestAnimationFrame(tick);
        } else {
            c.busy = false;
            c.animProg = 0;
            c.stepIdx++;
            if (c.stepIdx >= proc.steps.length) {
                const dishId = c.dishId;
                const rec = RAW_RECIPES[dishId];
                const it = ITEMS[dishId];
                state.ingredients[dishId] = Math.max(0, (state.ingredients[dishId] || 0) - 1);
                state.stock[dishId] = (state.stock[dishId] || 0) + rec.batchYield;
                state.missions.restocked += rec.batchYield;
                if (dishId === "esteh") runtime.prepBrewed = true;
                runtime.activeCraft = null;
                if (craftAnimRaf) { cancelAnimationFrame(craftAnimRaf); craftAnimRaf = null; }
                document.getElementById("modalOverlay").classList.add("hidden");
                playSfx("cash");
                syncWarungPrepVisuals();
                toast(`${it.icon} +${rec.batchYield} ${it.name} selesai dibuat & siap disajikan!`);

                if (runtime.tutorialActive && runtime.warungOpen && runtime.prepCooked && runtime.prepTahu && runtime.prepRice && runtime.prepBrewed && !runtime.activeCustomer) {
                    spawnCustomer("pak_hendra");
                    if (runtime.activeCustomer) {
                        runtime.activeCustomer.order = ["gorengan", "esteh"];
                        runtime.activeCustomer.isKasbon = false;
                        runtime.activeCustomer.patience = runtime.activeCustomer.maxPatience;
                    }
                    toast("🚶 Pelanggan pertama (Pak Hendra) datang ke warungmu!");
                }
                checkMissionRewards(); saveGame(); updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
            } else {
                playSfx("pickup");
                renderCraftModal();
            }
        }
    }
    requestAnimationFrame(tick);
};

window.startCookDish = function (dishId) {
    const rec = RAW_RECIPES[dishId];
    const it = ITEMS[dishId];
    if (!rec || !it) return;
    const avail = (state.raw && state.raw.lauk) || 0;
    if (avail <= 0) {
        playSfx("error");
        return toast("⚪ Bahan Lauk & Gorengan habis (0)! Beli Paket Lauk & Gorengan (Rp 35.000) di Toko Sembako Terdekat!", "bad");
    }
    if (runtime.wokCooking || runtime.wokReady) {
        playSfx("error");
        return toast("Wajan masih dipakai! Angkat atau tunggu masakan selesai dulu.", "warn");
    }
    const takePortions = Math.min(rec.batchYield || 4, avail);
    state.raw.lauk = Math.max(0, avail - takePortions);
    document.getElementById("modalOverlay").classList.add("hidden");

    // Langkah 1: Potong / Kerat di Talenan Meja Racik dulu dengan animasi pisau!
    runtime.laukPrepDish = dishId;
    runtime.laukPrepYield = takePortions;
    runtime.handActionAnim = "chop_lauk";
    runtime.chopSfxTimer = 0;
    if (!state.guideDone) state.guideDone = {};
    if (!state.guideDone[dishId]) runtime.activeMiniGuide = dishId;
    if (typeof rawLaukCrateVisuals !== "undefined") {
        const hasRawLauk = (state.raw?.lauk || 0) > 0;
        Object.keys(rawLaukCrateVisuals).forEach(k => {
            if (rawLaukCrateVisuals[k]) rawLaukCrateVisuals[k].visible = hasRawLauk;
        });
    }
    if (typeof talenanFoodMesh !== "undefined") {
        talenanFoodMesh.visible = true;
        talenanFoodMat.color.setHex(
            dishId === "lauk_ayam" ? 0xfca5a5
                : dishId === "lauk_telur" ? 0x4ade80
                    : dishId === "lauk_orek" ? 0x16a34a
                        : 0xfde68a
        );
    }
    playSfx("chop");
    startTimedAction(`🔪 Memotong & Mengerat ${it.name} di Talenan...`, 1.5, () => {
        runtime.handActionAnim = null;
        runtime.laukPrepStage = 1;
        playSfx("clean");
        syncWarungPrepVisuals();
        toast(`🔪 ${it.name} selesai dipotong di Talenan! Sekarang tekan [E] di Mangkuk Racik (sebelah kanan) untuk membumbui!`);
        saveGame(); updateHud();
        if (runtime.tutorialActive) syncTutorialProgress(false);
    });
};

window.switchKasirTab = function (tab) {
    runtime.kasirTab = tab;
    openModal("kasir");
};

window.takeCoopLoan = function () {
    if (!state.loan) state.loan = { active: false, daysLeft: 0, dailyInstallment: 25000, totalRemaining: 0 };
    if (state.loan.active && state.loan.daysLeft > 0) {
        playSfx("error");
        return toast(`🏦 Pinjaman koperasi belum lunas (sisa ${state.loan.daysLeft} hari cicilan)!`, "warn");
    }
    state.saldo += 100000;
    state.loan = { active: true, daysLeft: 5, dailyInstallment: 25000, totalRemaining: 125000 };
    playSfx("cash");
    spawnFloatPop("+Rp 100.000 🏦", "#fde047");
    saveGame(); updateHud(); openModal("kasir");
    toast("🏦 Pinjaman Modal Koperasi +Rp 100.000 cair! Cicilan Rp 25.000/hari selama 5 hari otomatis dipotong tiap ganti hari.");
};

window.buyUpgrade = function (key, cost) {
    if (key === "tablet_online" && (state.level || 1) < 25) {
        playSfx("error");
        return toast(`🔒 Tablet Order Online baru terbuka di Warung Level 25 (Saat ini Lv. ${state.level || 1})!`, "warn");
    }
    if (state.saldo < cost || state.upgrades[key]) return;
    state.saldo -= cost; state.upgrades[key] = true;
    if (key === "tablet_online") {
        state.tabletOnlineActive = true;
        if (typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
    }
    if (key === "cleaner") {
        runtime.cleaner.state = "idle";
        runtime.cleaner.waypoints = [];
        runtime.cleaner.targetTable = null;
        runtime.cleaner.carrying = null;
        cleanerNpc.position.set(2.92, 0, -1.22);
        cleanerNpc.rotation.y = -0.35;
    }
    const msgMap = {
        cleaner: "👷 Mas Udin resmi direkrut! Otomatis ambil piring kotor, cuci, & susun ke rak (Rp 5.000/hari).",
        cook_assistant: "👩‍🍳 Mbak Sari resmi direkrut! Otomatis bantu goreng lauk menipis & masak +30% lebih cepat (Rp 8.000/hari).",
        auto_cashier: "🧑‍💼 Pak Budi (Kasir Otomatis) aktif! Siap melayani pembayaran pelanggan otomatis (Rp 7.000/hari).",
        display_warmer: "🔥 Etalase Kaca Penghangat terpasang! Lauk di etalase 50% lebih lambat dingin.",
        tv_tabung: "📺 TV Tabung Hiburan terpasang! Kesabaran antre +25% & pelanggan berpeluang beri tip Rp 2.000–Rp 5.000!",
        cctv_guard: "📹 CCTV & Papan Peringatan aktif! Mencegah pelanggan kabur tanpa bayar saat jam ramai.",
        motor_bebek: "🛵 Motor Bebek & Keranjang aktif! Kapasitas tas belanja naik jadi 20 slot & gerak luar warung +20%!",
        tablet_online: "📱 Tablet Order Online (GoFood/GrabFood) terpasang di meja kasir! Status 🟢 ONLINE — klik Tablet kapan saja untuk ON/OFF!"
    };
    playSfx("cash");
    syncWarungPrepVisuals();
    saveGame(); updateHud(); openModal("kasir");
    toast(msgMap[key] || "✅ Upgrade berhasil dipasang!");
};

window.payMonthlyBills = function () {
    const b = state.bills;
    const cleanerWage = state.upgrades && state.upgrades.cleaner ? 20000 : 0;
    const total = b.listrik + b.air + b.sewa + cleanerWage + (b.lateFee || 0);
    const wentMinus = state.saldo < total;
    state.saldo -= total;
    b.dueDay = Math.max(state.day, b.dueDay) + 31;
    b.lateFee = 0;
    playSfx(wentMinus ? "error" : "cash");
    spawnFloatPop(wentMinus ? `⚠️ Saldo Minus ${rp(state.saldo)}` : "🧾 Tagihan Lunas!", wentMinus ? "#f87171" : "#38bdf8");
    document.getElementById("modalOverlay").classList.add("hidden");
    saveGame(); updateHud();
    toast(wentMinus
        ? `⚠️ Tagihan (${rp(total)}) ditarik sebagai tunggakan! Saldo kini MINUS (${rp(state.saldo)}) — layani pelanggan untuk menutup minus!`
        : `✅ Tagihan bulanan (${rp(total)}) lunas! Jatuh tempo berikutnya Hari ke-${b.dueDay}.`, wentMinus ? "bad" : undefined);
};

window.nextDay = function () {
    const cair = state.kasbon || 0;
    const rev = runtime.revenueToday || 0;
    const exp = runtime.expenseToday || 0;
    const staffPay = getDailyStaffPayroll();
    let loanPay = 0;
    let loanJustPaidOff = false;
    if (state.loan && state.loan.active && state.loan.daysLeft > 0) {
        loanPay = state.loan.dailyInstallment || 25000;
        state.loan.daysLeft = Math.max(0, state.loan.daysLeft - 1);
        state.loan.totalRemaining = state.loan.daysLeft * loanPay;
        if (state.loan.daysLeft <= 0) {
            state.loan.active = false;
            loanJustPaidOff = true;
        }
    }
    // Jika tagihan bulanan melewati jatuh tempo tanpa dibayar -> otomatis dipotong (bisa bikin saldo MINUS!)
    let billAutoPay = 0;
    if (state.bills && state.day >= state.bills.dueDay) {
        const b = state.bills;
        const cleanerWage = state.upgrades && state.upgrades.cleaner ? 20000 : 0;
        billAutoPay = b.listrik + b.air + b.sewa + cleanerWage + (b.lateFee || 0);
        b.dueDay = state.day + 31;
        b.lateFee = 0;
    }
    const totalDeduction = staffPay + loanPay + billAutoPay;
    state.saldo = state.saldo + cair - totalDeduction;

    // Bonus EXP Harian (+100 EXP jika melayani pelanggan hari ini dengan rating >= 4.0 bintang)
    let dailyXpBonus = 0;
    if ((runtime.servedToday || 0) > 0 && (state.reputasi || 0) >= 4.0) {
        dailyXpBonus = 100;
        gainXp(dailyXpBonus);
    }

    if (!Array.isArray(state.dailyHistory)) state.dailyHistory = [];
    state.dailyHistory.push({ day: state.day, amount: rev + cair, expense: exp + totalDeduction, net: rev + cair - exp - totalDeduction });
    if (state.dailyHistory.length > 31) state.dailyHistory.shift();
    state.monthlyRevenue = (state.monthlyRevenue || 0) + cair;
    state.kasbon = 0;
    state.day += 1;
    state.minute = 360; // Mulai pukul 06:00 Pagi (Fase Persiapan Pagi)!
    state.energy = 100;
    rollDailyWeatherAndEvent(state.day);
    runtime.afternoonWeatherChecked = false;

    if ((state.stock.nasi || 0) > 0) {
        state.riceStale = true;
    }
    if ((runtime.kettleQuota || 0) > 0) {
        runtime.kettleHotTimer = 0;
        state.kettleHotTimer = 0;
        runtime.kettleReady = false;
    }
    let clearedLeftoverLauk = false;
    if (state.laukWarmth) {
        if (!state.laukStale) state.laukStale = { lauk_ayam: false, lauk_telur: false, lauk_orek: false, gorengan: false };
        if (!state.laukAge) state.laukAge = { lauk_ayam: 0, lauk_telur: 0, lauk_orek: 0, gorengan: 0 };
        ["lauk_ayam", "lauk_telur", "lauk_orek", "gorengan"].forEach(k => {
            if ((state.stock[k] || 0) > 0) clearedLeftoverLauk = true;
            state.stock[k] = 0; // Sisa lauk matang semalam tidak segar & di-reset ke 0 di pagi hari berikutnya
            state.laukStale[k] = false;
            state.laukWarmth[k] = 100;
            state.laukAge[k] = 0;
        });
    }

    runtime.revenueToday = 0; state.revenueToday = 0;
    runtime.expenseToday = 0; state.expenseToday = 0;
    runtime.servedToday = 0;
    runtime.placedPlate = null;
    runtime.placedDrink = null;
    runtime.holdingOnlineBag = null;
    runtime.holdingStyrofoam = null;
    runtime.holdingPlasticCup = null;
    runtime.holdingTakeawayWrap = null;
    if (runtime.ojol) {
        runtime.ojol.state = "idle";
        runtime.ojol.packedItems = [];
        runtime.ojol.bagSealed = false;
        runtime.ojol.timer = 10;
    }
    if (typeof opBagGrp !== "undefined") opBagGrp.visible = false;
    if (typeof ojolVehicle !== "undefined") ojolVehicle.visible = false;
    runtime.warungOpen = false;
    runtime.backDoorOpen = false;
    frontShutterCollider.disabled = false;
    backDoorCollider.disabled = false;
    backDoorOpenLeafCollider.disabled = true;
    if (typeof backDoorPivot !== "undefined") backDoorPivot.rotation.y = 0;
    if (runtime.camPos.z < -0.95 || runtime.camPos.x > 3.45 || runtime.camPos.x < -3.45) {
        runtime.camPos = { x: 0.5, y: 1.65, z: 1.95 };
    }
    runtime.shutterAnim = 0;
    runtime.nightCloseWarned = false;
    if (runtime.activeCustomer) sendCustomerWalkingAway(true);
    while (runtime.customerQueue.length > 0) {
        const q = runtime.customerQueue.shift();
        if (q.spot) q.spot.occupant = null;
        setCharacterSeated(q.mesh, false);
        customerRoot.remove(q.mesh);
    }
    if ((state.day - 1) % 31 === 0) state.monthlyRevenue = 0;
    applyEnvironmentLighting(runtime.forceNight);
    syncWarungPrepVisuals();
    document.getElementById("modalOverlay").classList.add("hidden");
    playSfx("cash");
    if (state.bills && state.day > state.bills.dueDay) {
        state.bills.lateFee = (state.bills.lateFee || 0) + 10000;
        state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.15) * 100) / 100);
        toast("⚠️ Tagihan bulanan menunggak! Denda +Rp 10.000 & rating turun!", "bad");
    }
    saveGame(); updateHud();
    const deductInfo = totalDeduction > 0
        ? ` • Potongan hari ini: -${rp(totalDeduction)}${staffPay > 0 ? ` (Gaji Staf ${rp(staffPay)})` : ""}${loanPay > 0 ? ` (Koperasi ${rp(loanPay)})` : ""}${billAutoPay > 0 ? ` (Tagihan Bulanan ${rp(billAutoPay)})` : ""}`
        : "";
    const minusWarn = state.saldo < 0 ? ` • ⚠️ SALDO MINUS (${rp(state.saldo)})!` : "";
    const xpBonusInfo = dailyXpBonus > 0 ? ` • ⭐ Bonus Rating ≥4.0: +${dailyXpBonus} EXP!` : "";
    if (loanJustPaidOff) {
        toast("🎉 Selamat! Pinjaman Modal Koperasi sudah LUNAS sepenuhnya!");
    }
    const hasAnyStaleLauk = state.laukStale && Object.values(state.laukStale).some(Boolean);
    if ((state.riceStale && (state.stock.nasi || 0) > 0) || hasAnyStaleLauk) {
        toast(`🌅 Hari ke-${state.day} (06:00 Pagi)! ⚠️ Sisa nasi/lauk kemarin BASI — angkat [E] & buang ke Tempat Sampah [R]! Gunakan Pintu Belakang untuk belanja pagi.${deductInfo}${minusWarn}${xpBonusInfo}`, "warn");
    } else {
        const evNow = DAILY_EVENTS[state.dailyEvent || "hari_normal"];
        toast(`🌅 Hari ke-${state.day} • ${evNow ? evNow.badge : "☀️ Hari Normal"}! Buka Pintu Belakang [E] jika ingin belanja bahan pagi.${deductInfo}${minusWarn}${xpBonusInfo}`, state.saldo < 0 ? "bad" : undefined);
    }
    if (state.bills && state.day >= state.bills.dueDay) {
        setTimeout(() => openModal("tagihan"), 450);
    }
};

const _skyColA = new THREE.Color();
const _skyColB = new THREE.Color();
function applyEnvironmentLighting(isDuskOrNight) {
    const m = typeof state !== "undefined" ? (state.minute || 480) : 480;
    const weather = (typeof state !== "undefined" && state.weather) ? state.weather : "cerah";
    const isRain = weather === "hujan";
    const isCloudy = weather === "mendung" || isRain;
    const forceDark = Boolean(isDuskOrNight || runtime.forceNight);

    // Tentukan fase langit dinamis: Pagi (360-570) -> Siang (570-930) -> Senja (930-1095) -> Malam (1095+)
    let skyHex = 0x93c5fd, fogHex = 0xdbeafe, sunHex = 0xfff5e4;
    let sunInt = 1.15, hemiInt = 0.88, lampsOn = false, starOp = 0;

    if (forceDark || m >= 1095) {
        // Malam
        skyHex = 0x172036; fogHex = 0x1e293b; sunHex = 0x94a3b8;
        sunInt = 0.28; hemiInt = 0.40; lampsOn = true; starOp = isCloudy ? 0.1 : 0.88;
    } else if (m >= 930) {
        // Senja / Golden Hour (15:30 - 18:15) transisi mulus ke oranye senja -> malam!
        const t = Math.min(1, (m - 930) / 165);
        _skyColA.setHex(t < 0.55 ? 0xfb923c : 0x7c2d12);
        _skyColB.setHex(t < 0.55 ? 0x93c5fd : 0x1e293b);
        const mix = t < 0.55 ? (t / 0.55) : ((t - 0.55) / 0.45);
        if (t < 0.55) _skyColB.lerp(_skyColA, mix);
        else _skyColA.lerp(_skyColB, mix);
        skyHex = (t < 0.55 ? _skyColB : _skyColA).getHex();
        fogHex = skyHex;
        sunHex = 0xfb923c;
        sunInt = 0.95 - t * 0.55;
        hemiInt = 0.72 - t * 0.26;
        lampsOn = t > 0.35;
        starOp = Math.max(0, (t - 0.65) * 2.2) * (isCloudy ? 0.15 : 1);
    } else if (m < 540) {
        // Pagi Cerah Hangat (06:00 - 09:00)
        const t = Math.max(0, Math.min(1, (m - 360) / 180));
        _skyColA.setHex(0xfde68a).lerp(_skyColB.setHex(0x93c5fd), t);
        skyHex = _skyColA.getHex();
        fogHex = 0xe0f2fe;
        sunHex = 0xfef3c7;
        sunInt = 0.85 + t * 0.32;
        hemiInt = 0.74 + t * 0.14;
        lampsOn = t < 0.25;
    }

    // Modifikasi Cuaca Mendung / Hujan
    if (isCloudy && !forceDark && m < 1095) {
        _skyColA.setHex(skyHex).lerp(_skyColB.setHex(isRain ? 0x475569 : 0x64748b), isRain ? 0.72 : 0.45);
        skyHex = _skyColA.getHex();
        fogHex = isRain ? 0x64748b : 0x94a3b8;
        sunInt *= isRain ? 0.42 : 0.68;
        hemiInt *= isRain ? 0.72 : 0.85;
        if (isRain) lampsOn = true;
    }

    scene.background.setHex(skyHex);
    scene.fog.color.setHex(fogHex);
    hemiLight.intensity = hemiInt;
    sunLight.color.setHex(sunHex);
    sunLight.intensity = sunInt;
    indoorLight.intensity = lampsOn ? 1.25 : 0.62;
    frontWarmLight.intensity = lampsOn ? 1.75 : 0.45;
    if (typeof warmLampBulbMat !== "undefined") {
        warmLampBulbMat.color.setHex(lampsOn ? 0xfef08a : 0x64748b);
    }
    if (typeof cloudMat !== "undefined") {
        cloudMat.color.setHex(isRain ? 0x64748b : (forceDark || m >= 1095) ? 0x334155 : isCloudy ? 0xcbd5e1 : 0xffffff);
    }

    // Gerak Matahari & Bulan melintasi langit
    const dayProg = Math.max(0, Math.min(1, (m - 360) / 720)); // 06:00 -> 18:00
    const sunAng = dayProg * Math.PI;
    if (typeof sunDiscMesh !== "undefined") {
        sunDiscMesh.visible = !forceDark && m < 1095 && !isRain;
        sunDiscMesh.position.set(Math.cos(sunAng) * 30, 5 + Math.sin(sunAng) * 24, -40);
        sunLight.position.set(Math.cos(sunAng) * 20, Math.max(6, Math.sin(sunAng) * 26), -14);
    }
    if (typeof moonDiscMesh !== "undefined") {
        moonDiscMesh.visible = (forceDark || m >= 1095) && !isRain;
    }
    if (typeof starMat !== "undefined") {
        starMat.opacity = starOp;
    }
    if (typeof rainSystem !== "undefined") {
        rainSystem.visible = isRain && !runtime.inMenu;
    }
}

window.toggleNightMode = function () {
    runtime.forceNight = !runtime.forceNight;
    applyEnvironmentLighting(runtime.inMenu || runtime.forceNight || state.minute >= 960);
    toast(runtime.forceNight ? "🌙 Mode Malam Diaktifkan!" : "☀️ Mode Siang Otomatis Aktif");
    if (!document.getElementById("modalOverlay").classList.contains("hidden")) openModal("settings");
};

window.toggleFullScreen = function () {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { });
    else document.exitFullscreen().catch(() => { });
};

// ================= PEMUTAR IKLAN VIDEO VAST (ZONA 7740753) =================
const VAST_AD_TAG_URL = "https://wearydouble.com/d/mjFNz.dFGrNqvLZnG_Um/he_mO9VuQZhUllOk_PTTncG3DNTDuA/3jN/TsMBtgN/zEcu0EMYDLce1sNuwA";

function pingVastUrls(urls) {
    (urls || []).forEach(u => {
        const clean = (u || "").trim();
        if (!clean || !/^https?:\/\//i.test(clean)) return;
        try { const img = new Image(); img.src = clean; } catch (_) { }
    });
}

async function resolveVastXml(url, depth = 0) {
    if (depth > 4) return null;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tId = ctrl ? setTimeout(() => ctrl.abort(), 7000) : null;
    try {
        const res = await fetch(url, { credentials: "omit", signal: ctrl ? ctrl.signal : undefined });
        if (tId) clearTimeout(tId);
        if (!res.ok) return null;
        const xmlText = await res.text();
        const doc = new DOMParser().parseFromString(xmlText, "text/xml");
        const impressions = [...doc.querySelectorAll("Impression")].map(n => n.textContent.trim()).filter(Boolean);
        const wrapperUri = doc.querySelector("Wrapper > VASTAdTagURI");
        if (wrapperUri && wrapperUri.textContent.trim()) {
            const inner = await resolveVastXml(wrapperUri.textContent.trim(), depth + 1);
            if (inner) inner.impressions = [...impressions, ...(inner.impressions || [])];
            return inner;
        }
        const mediaNodes = [...doc.querySelectorAll("MediaFile")];
        const mp4 = mediaNodes.find(m => /mp4|webm/i.test(m.getAttribute("type") || "") || /\.(mp4|webm)/i.test(m.textContent || "")) || mediaNodes[0];
        if (!mp4 || !mp4.textContent.trim()) return null;
        const tracking = {};
        doc.querySelectorAll("Tracking[event]").forEach(tr => {
            const ev = tr.getAttribute("event");
            if (!tracking[ev]) tracking[ev] = [];
            if (tr.textContent.trim()) tracking[ev].push(tr.textContent.trim());
        });
        const clickEl = doc.querySelector("VideoClicks > ClickThrough");
        const clickTrack = [...doc.querySelectorAll("VideoClicks > ClickTracking")].map(n => n.textContent.trim()).filter(Boolean);
        return {
            mediaUrl: mp4.textContent.trim(),
            impressions,
            tracking,
            clickThrough: clickEl ? clickEl.textContent.trim() : "",
            clickTrack
        };
    } catch (_) {
        if (tId) clearTimeout(tId);
        return null;
    }
}

window.playVastVideoAd = async function (opts = {}) {
    const ov = document.getElementById("vastAdOverlay");
    const vid = document.getElementById("vastVideoEl");
    const loadEl = document.getElementById("vastLoadingMsg");
    const skipBtn = document.getElementById("vastSkipBtn");
    const muteBtn = document.getElementById("vastMuteBtn");
    const clickLink = document.getElementById("vastClickLink");
    const titleEl = document.getElementById("vastAdTitle");
    if (!ov || !vid) { if (opts.onComplete) opts.onComplete(false); return; }

    if (document.pointerLockElement) document.exitPointerLock();
    ov.classList.remove("hidden");
    if (loadEl) { loadEl.classList.remove("hidden"); loadEl.innerHTML = "<span>⏳ Memuat iklan video...</span>"; }
    if (titleEl) titleEl.textContent = opts.title || "🎬 Iklan Video Sponsor";
    if (clickLink) clickLink.classList.add("hidden");

    let finished = false;
    let skipSec = 5;
    let skipInterval = null;
    let rewarded = false;
    const firedQ = {};

    const cleanup = (wasRewarded) => {
        if (finished) return;
        finished = true;
        if (skipInterval) { clearInterval(skipInterval); skipInterval = null; }
        try { vid.pause(); vid.removeAttribute("src"); vid.load(); } catch (_) { }
        ov.classList.add("hidden");
        if (opts.onComplete) opts.onComplete(Boolean(wasRewarded));
    };

    if (skipBtn) {
        skipBtn.disabled = true;
        skipBtn.textContent = `Tunggu ${skipSec} dtk...`;
        skipBtn.style.background = "#475569";
        skipBtn.onclick = () => { if (!skipBtn.disabled) cleanup(rewarded); };
    }
    if (muteBtn) {
        vid.muted = false;
        muteBtn.textContent = "🔊 Suara";
        muteBtn.onclick = () => {
            vid.muted = !vid.muted;
            muteBtn.textContent = vid.muted ? "🔇 Bisu" : "🔊 Suara";
        };
    }

    const vast = await resolveVastXml(VAST_AD_TAG_URL);
    if (!vast || !vast.mediaUrl) {
        if (loadEl) loadEl.innerHTML = "<span>⚠️ Iklan video tidak tersedia saat ini.</span>";
        if (skipBtn) {
            skipBtn.disabled = false;
            skipBtn.textContent = "Tutup ✕";
            skipBtn.style.background = "#22c55e";
        }
        setTimeout(() => cleanup(false), 1600);
        return;
    }

    if (vast.clickThrough && clickLink) {
        clickLink.href = vast.clickThrough;
        clickLink.classList.remove("hidden");
        clickLink.onclick = () => pingVastUrls(vast.clickTrack);
    }

    vid.src = vast.mediaUrl;
    vid.onplaying = () => {
        if (loadEl) loadEl.classList.add("hidden");
        if (!firedQ.imp) {
            firedQ.imp = true;
            pingVastUrls(vast.impressions);
            pingVastUrls(vast.tracking.start);
        }
        if (!skipInterval) {
            skipInterval = setInterval(() => {
                skipSec--;
                if (skipSec <= 0) {
                    clearInterval(skipInterval);
                    skipInterval = null;
                    rewarded = true;
                    if (skipBtn) {
                        skipBtn.disabled = false;
                        skipBtn.textContent = opts.rewardText ? `✓ Klaim ${opts.rewardText}` : "Lewati Iklan ⏭";
                        skipBtn.style.background = "#22c55e";
                        skipBtn.style.color = "#052e16";
                    }
                } else if (skipBtn) {
                    skipBtn.textContent = `Tunggu ${skipSec} dtk...`;
                }
            }, 1000);
        }
    };
    vid.ontimeupdate = () => {
        if (!vid.duration || !isFinite(vid.duration)) return;
        const ratio = vid.currentTime / vid.duration;
        if (ratio >= 0.25 && !firedQ.q1) { firedQ.q1 = true; pingVastUrls(vast.tracking.firstQuartile); }
        if (ratio >= 0.50 && !firedQ.q2) { firedQ.q2 = true; pingVastUrls(vast.tracking.midpoint); }
        if (ratio >= 0.75 && !firedQ.q3) { firedQ.q3 = true; pingVastUrls(vast.tracking.thirdQuartile); }
    };
    vid.onended = () => {
        rewarded = true;
        pingVastUrls(vast.tracking.complete);
        cleanup(true);
    };
    vid.onerror = () => cleanup(false);

    try {
        await vid.play();
    } catch (_) {
        vid.muted = true;
        if (muteBtn) muteBtn.textContent = "🔇 Bisu";
        try { await vid.play(); } catch (__) { cleanup(false); }
    }
};

let _adSenseBusy = false;
window.watchRewardedAdSense = function (continueNextDay = false) {
    if (_adSenseBusy) return;
    _adSenseBusy = true;
    let settled = false;
    let rewarded = false;
    const finish = (msg, type) => {
        if (settled) return;
        settled = true;
        _adSenseBusy = false;
        if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
        if (msg) toast(msg, type);
        if (continueNextDay) window.nextDay();
        else {
            const ov = document.getElementById("modalOverlay");
            if (ov && !ov.classList.contains("hidden")) openModal("kasir");
        }
    };
    let fallbackTimer = setTimeout(() => {
        finish("ℹ️ Iklan Google AdSense belum tersedia saat ini (atau diblokir AdBlocker). Coba lagi sebentar.", "warn");
    }, 4000);
    try {
        if (!document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
            const s = document.createElement("script");
            s.async = true;
            s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4626501946259699";
            s.crossOrigin = "anonymous";
            s.onerror = () => finish("ℹ️ Iklan Google AdSense diblokir atau gagal dimuat.", "warn");
            document.head.appendChild(s);
        }
        if (document.pointerLockElement) document.exitPointerLock();
        if (typeof window.adBreak !== "function") {
            finish("ℹ️ Iklan Google AdSense belum siap. Coba lagi sebentar.", "warn");
            return;
        }
        window.adBreak({
            type: "reward",
            name: "bonus_kas_10000",
            beforeAd: () => {
                if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
                if (document.pointerLockElement) document.exitPointerLock();
            },
            afterAd: () => { },
            beforeReward: (showAdFn) => {
                if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
                if (typeof showAdFn === "function") showAdFn();
            },
            adDismissed: () => {
                finish("ℹ️ Iklan ditutup sebelum selesai. Bonus +Rp 10.000 belum didapat.", "warn");
            },
            adViewed: () => {
                rewarded = true;
                state.saldo += 10000;
                playSfx("cash");
                spawnFloatPop("💵 Bonus Iklan +Rp 10.000!", "#4ade80");
                saveGame();
                updateHud();
                finish("🎉 Terima kasih telah menonton! Saldo kas bertambah +Rp 10.000!");
            },
            adBreakDone: (placementInfo) => {
                if (!settled && !rewarded) {
                    const st = placementInfo && placementInfo.breakStatus ? placementInfo.breakStatus : "";
                    if (st === "frequencyCapped") {
                        finish("⏳ Iklan sedang jeda (limit harian/frekuensi). Coba lagi beberapa saat.", "warn");
                    } else {
                        finish("ℹ️ Iklan Google AdSense belum tersedia saat ini. Coba lagi sebentar.", "warn");
                    }
                }
            }
        });
    } catch (_) {
        finish("ℹ️ Iklan Google AdSense tidak dapat dimuat saat ini.", "warn");
    }
};

const VAST_AD_REWARD = 4000;
const VAST_AD_MAX_STOCK = 10;
const VAST_AD_COOLDOWN_MS = 5 * 60 * 1000; // 5 menit
function formatVastCooldown(ms) {
    const totalSec = Math.max(0, Math.ceil((ms || 0) / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function getVastAdDailyInfo() {
    const now = Date.now();
    if (!state.vastAdDaily || typeof state.vastAdDaily !== "object") {
        state.vastAdDaily = { count: 0, resetAt: 0 };
    }
    let used = Math.max(0, Number(state.vastAdDaily.count) || 0);
    let resetAt = Number(state.vastAdDaily.resetAt) || 0;
    if (used >= VAST_AD_MAX_STOCK) {
        if (!resetAt) {
            resetAt = now + VAST_AD_COOLDOWN_MS;
            state.vastAdDaily.resetAt = resetAt;
        } else if (now >= resetAt) {
            used = 0;
            resetAt = 0;
            state.vastAdDaily = { count: 0, resetAt: 0 };
        }
    } else if (resetAt) {
        resetAt = 0;
        state.vastAdDaily.resetAt = 0;
    }
    const left = Math.max(0, VAST_AD_MAX_STOCK - used);
    const remainMs = left <= 0 && resetAt > now ? resetAt - now : 0;
    return { used, left, max: VAST_AD_MAX_STOCK, resetAt, remainMs };
}
if (!window._vastCooldownTimer) {
    window._vastCooldownTimer = setInterval(() => {
        if (!state || !state.vastAdDaily) return;
        const qText = document.getElementById("vastAdQuotaText");
        const kBtn = document.getElementById("vastAdKasirBtn");
        const rBtn = document.getElementById("vastAdReportBtn");
        if (!qText && !kBtn && !rBtn) return;
        const vi = getVastAdDailyInfo();
        if (vi.left <= 0) {
            const cd = formatVastCooldown(vi.remainMs);
            if (qText) qText.textContent = `Habis (${vi.max}/${vi.max}) • Tersedia lagi dalam ${cd}`;
            if (kBtn) { kBtn.disabled = true; kBtn.textContent = `⏳ Tunggu ${cd}`; kBtn.style.background = "#475569"; kBtn.style.color = "#cbd5e1"; }
            if (rBtn) { rBtn.disabled = true; rBtn.textContent = `⏳ Isi Ulang (${cd})`; rBtn.style.background = "#475569"; rBtn.style.color = "#cbd5e1"; }
        } else {
            if (qText) qText.textContent = `Stok: ${vi.left}/${vi.max} (reset 5 mnt jika habis)`;
            if (kBtn && kBtn.disabled) { kBtn.disabled = false; kBtn.textContent = `▶ Tonton (+Rp 4.000)`; kBtn.style.background = "#0284c7"; kBtn.style.color = "#fff"; }
            if (rBtn && rBtn.disabled) { rBtn.disabled = false; rBtn.textContent = `🎬 Iklan Video (+Rp 4.000 • ${vi.left}/${vi.max})`; rBtn.style.background = "#f59e0b"; rBtn.style.color = "#0f172a"; }
        }
    }, 1000);
}

window.watchRewardedVastAd = function (continueNextDay = false) {
    const info = getVastAdDailyInfo();
    if (info.left <= 0) {
        toast(`⏳ Stok iklan video habis (${info.max}/${info.max})! Bisa digunakan lagi dalam ${formatVastCooldown(info.remainMs)}.`, "warn");
        if (continueNextDay) window.nextDay();
        return;
    }
    window.playVastVideoAd({
        title: `🎬 Iklan Sponsor • Bonus Kas +Rp 4.000 (${info.used + 1}/${info.max})`,
        rewardText: "+Rp 4.000",
        onComplete: (ok) => {
            if (ok) {
                const cur = getVastAdDailyInfo();
                const nextCount = cur.used + 1;
                state.vastAdDaily = {
                    count: nextCount,
                    resetAt: nextCount >= cur.max ? Date.now() + VAST_AD_COOLDOWN_MS : 0
                };
                const sisa = Math.max(0, cur.max - nextCount);
                state.saldo += VAST_AD_REWARD;
                playSfx("cash");
                spawnFloatPop("🎬 Bonus Iklan +Rp 4.000!", "#4ade80");
                toast(sisa > 0
                    ? `🎉 Terima kasih telah menonton! Saldo kas +Rp 4.000 (Stok: ${sisa}/${cur.max}).`
                    : `🎉 Saldo kas +Rp 4.000! Stok iklan habis (${cur.max}/${cur.max}), tersedia lagi dalam 5 menit.`);
                saveGame(); updateHud();
            } else {
                toast("ℹ️ Iklan belum tersedia / dilewati sebelum selesai.", "warn");
            }
            if (continueNextDay) window.nextDay();
            else if (!document.getElementById("modalOverlay").classList.contains("hidden")) openModal("kasir");
        }
    });
};

window.confirmNewGameModal = function () {
    const u = (document.getElementById("inpNewOwner").value || "").trim() || "Budi";
    const p = document.getElementById("inpNewPass").value || "";
    const acc = getAccounts();
    acc[u] = { pass: p, save: defaultState() };
    saveAccounts(acc);
    currentUser = u;
    localStorage.setItem(CURRENT_USER_KEY, u);
    loadUserSave(u);
    document.getElementById("modalOverlay").classList.add("hidden");
    startGameplay(false, true);
};

window.switchAccountAndPlay = function (u) {
    const acc = getAccounts();
    if (acc[u] && acc[u].pass) {
        const entered = prompt("Masukkan kata sandi untuk akun " + u + ":");
        if (entered !== acc[u].pass) return alert("Kata sandi salah!");
    }
    currentUser = u;
    localStorage.setItem(CURRENT_USER_KEY, u);
    loadUserSave(u);
    refreshMenuViews();
    document.getElementById("modalOverlay").classList.add("hidden");
    startGameplay(false);
};

window.loginFromLoadModal = function () {
    const u = (document.getElementById("inpSwitchUser").value || "").trim();
    const p = document.getElementById("inpSwitchPass").value || "";
    if (u.length < 2) return alert("Masukkan username minimal 2 karakter!");
    const acc = getAccounts();
    if (acc[u] && acc[u].pass && acc[u].pass !== p) return alert("Kata sandi salah!");
    if (!acc[u]) { acc[u] = { pass: p, save: defaultState() }; saveAccounts(acc); }
    currentUser = u;
    localStorage.setItem(CURRENT_USER_KEY, u);
    loadUserSave(u);
    refreshMenuViews();
    document.getElementById("modalOverlay").classList.add("hidden");
    toast("Berhasil masuk sebagai " + u);
};

// ================= SISTEM TUTORIAL PRAKTIK PELAYANAN PERTAMA =================
const tutorialBeacon = new THREE.Group();
const tutCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.28, 6),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
);
tutCone.rotation.x = Math.PI;
const tutRing = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.20, 16),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide })
);
tutRing.rotation.x = -Math.PI / 2;
tutRing.position.y = -0.18;
tutorialBeacon.add(tutCone, tutRing);
tutorialBeacon.visible = false;
scene.add(tutorialBeacon);

let tutCompleteTimer = null;

function getTutorialTargetInfo() {
    const insideWarung = runtime.camPos.z > -0.55 && runtime.camPos.x > -3.9 && runtime.camPos.x < 3.9;
    const maxCap = getMaxRiceCapacity();

    // LANGKAH 1 / 6: BELANJA BAHAN DI TOKO SEMBAKO TERDEKAT
    if (!state.unpackedOnce && !hasBagItems()) {
        if (insideWarung) {
            return {
                step: 0, icon: "🚪",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 1 / 6 (BELANJA)",
                title: "Langkah 1: Keluar Lewat Pintu Belakang Menuju Toko Sembako",
                desc: "Modal awalmu <b>Rp 150.000</b> &amp; seluruh rak masih <b>0</b>! Buka <b>Pintu Belakang [E]</b> di dinding kanan dapur untuk keluar belanja ke <b>Toko Sembako Pak Haji</b>.",
                pos: new THREE.Vector3(3.85, 1.45, 1.85),
                label: "▼ PINTU BELAKANG [E]"
            };
        }
        return {
            step: 0, icon: "🛒",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 1 / 6 (BELANJA)",
            title: "Langkah 1: Belanja Beras, Galon & Bahan Masak",
            desc: "Seberangi jalan ke <b>Toko Sembako Pak Haji</b>, tekan <b>[E]</b> lalu beli <b>Paket Lengkap (Rp 145.000)</b> atau beli bahan satuan.",
            pos: new THREE.Vector3(-6.5, 2.55, -11.7),
            label: "▼ TOKO SEMBAKO PAK HAJI [E]"
        };
    }

    // LANGKAH 2 / 6: MENATA BAHAN BELANJAAN KE RAK PENYIMPANAN
    if (hasBagItems()) {
        if (!insideWarung) {
            return {
                step: 1, icon: "🛍️",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 2 / 6 (TATA BAHAN)",
                title: "Langkah 2: Kembali ke Dalam Warung Lewat Pintu Belakang",
                desc: "Belanjaan sudah di kantong! Masuk kembali ke dalam warung lewat <b>Pintu Belakang</b> untuk menata bahan ke rak.",
                pos: new THREE.Vector3(3.95, 1.45, 1.85),
                label: "▼ MASUK PINTU BELAKANG"
            };
        }
        return {
            step: 1, icon: "📦",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 2 / 6 (TATA BAHAN)",
            title: "Langkah 2: Tata Bahan di Rak Penyimpanan Bahan",
            desc: "Arahkan ke <b>Rak Penyimpanan Bahan</b> di dinding kiri lalu tekan <b>[E]</b> untuk menata beras, galon air, gula, teh, kopi, mie, lauk &amp; es batu!",
            pos: new THREE.Vector3(-3.40, 1.48, 1.48),
            label: "▼ TATA BAHAN KE RAK [E]"
        };
    }

    // LANGKAH 3 / 6: MEMASAK NASI (MAGIC COM), AIR PANAS (CERET), & LAUK (WAJAN)
    const prePlacedItems = (runtime.placedPlate && runtime.placedPlate.items) || [];
    const alreadyPlatedRice = runtime.rightPlate.includes("nasi_putih") || prePlacedItems.includes("nasi_putih");
    const alreadyPlatedLauk = runtime.rightPlate.some(id => ITEMS[id]?.isLauk) || prePlacedItems.some(id => ITEMS[id]?.isLauk);
    const alreadyUsedHotWater = runtime.leftHand === "esteh" || runtime.leftHand === "teh_manis" ||
        runtime.placedDrink === "esteh" || runtime.placedDrink === "teh_manis" ||
        runtime.drinkBrewedType === "esteh" || runtime.drinkBrewedType === "teh_manis" ||
        runtime.prepTool === "hot_water";

    if ((state.stock.nasi || 0) <= 0 && !alreadyPlatedRice) {
        if (runtime.riceCooking) {
            return {
                step: 2, icon: "🔴",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                title: `Menanak Nasi di Magic Com (${Math.ceil(runtime.riceTimer)} dtk)...`,
                desc: `Tunggu progress <b>8 detik</b> selesai hingga lampu berubah ke mode <b>Warm (${maxCap}/${maxCap} porsi)</b>.`,
                pos: new THREE.Vector3(-0.42, 1.42, 3.10),
                label: "🔴 MENANAK NASI..."
            };
        }
        if (runtime.riceStage === 0) {
            if (runtime.prepTool !== "rice_cup") {
                return {
                    step: 2, icon: "🌾",
                    badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                    title: "Masak Nasi (1/3): Ambil 1,5 kg Beras dari Karung",
                    desc: "Magic Com kosong (0/15)! Tekan <b>[E]</b> di <b>Karung Beras</b> (di kolong meja sebelah bahan lauk) untuk mengambil 1,5 kg beras.",
                    pos: new THREE.Vector3(0.75, 0.85, 0.55),
                    label: "▼ AMBIL BERAS [E]"
                };
            }
            return {
                step: 2, icon: "🍚",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                title: "Masak Nasi (1/3): Masukkan Beras ke Magic Com",
                desc: "Masukkan 1,5 kg beras ke dalam <b>Magic Com</b> di meja dapur belakang dengan <b>[E]</b>.",
                pos: new THREE.Vector3(-0.42, 1.42, 3.10),
                label: "▼ MASUKKAN BERAS [E]"
            };
        }
        if (runtime.riceStage === 1) {
            if (runtime.prepTool !== "gallon_water" && runtime.prepTool !== "cold_water") {
                return {
                    step: 2, icon: "💧",
                    badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                    title: "Masak Nasi (2/3): Ambil Air dari Galon Air",
                    desc: "Beras sudah di Magic Com! Ambil 2 Liter air di <b>Galon Air</b> (samping rak kiri) dengan <b>[E]</b>.",
                    pos: new THREE.Vector3(-3.42, 1.45, 2.38),
                    label: "▼ AMBIL AIR GALON [E]"
                };
            }
            return {
                step: 2, icon: "💧",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                title: "Masak Nasi (2/3): Tuang Air Galon ke Magic Com",
                desc: "Tuangkan air galon ke dalam <b>Magic Com</b> dengan <b>[E]</b>!",
                pos: new THREE.Vector3(-0.42, 1.42, 3.10),
                label: "▼ TUANG AIR KE MAGIC COM [E]"
            };
        }
        return {
            step: 2, icon: "🔴",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
            title: "Masak Nasi (3/3): Tekan [E] Masak Nasi (8 dtk)!",
            desc: "Beras &amp; air sudah siap! Tekan <b>[E]</b> pada <b>Magic Com</b> untuk mulai menanak 15 porsi nasi segar.",
            pos: new THREE.Vector3(-0.42, 1.42, 3.10),
            label: "▼ MASAK NASI [E]"
        };
    }

    if ((runtime.kettleQuota <= 0 || runtime.kettleHotTimer <= 0) && !alreadyUsedHotWater) {
        if (runtime.kettleBoiling) {
            return {
                step: 2, icon: "🔥",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 3 / 6 (NASI & AIR PANAS)",
                title: `Merebus Air di Ceret (${Math.ceil(runtime.kettleTimer)} dtk)...`,
                desc: "Tunggu <b>6 detik</b> hingga air mendidih dengan uap &amp; suara peluit (<b>5/5 gelas</b>, tahan panas 180 detik).",
                pos: new THREE.Vector3(0.28, 1.54, 3.05),
                label: "🔥 MEREBUS AIR..."
            };
        }
        if (runtime.kettleQuota > 0 && runtime.kettleHotTimer <= 0) {
            return {
                step: 2, icon: "🔥",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 3 / 6 (AIR CERET DINGIN)",
                title: "Panaskan Ulang Air di Ceret [E]",
                desc: "Air di Ceret sudah dingin! Tekan <b>[E]</b> pada <b>Ceret Air</b> untuk memanaskannya kembali (6 detik).",
                pos: new THREE.Vector3(0.28, 1.54, 3.05),
                label: "▼ PANASKAN CERET [E]"
            };
        }
        if (runtime.kettleStage === 1) {
            return {
                step: 2, icon: "🔥",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                title: "Rebus Air (2/2): Nyalakan Kompor Ceret [E]",
                desc: "Air galon sudah di Ceret! Tekan <b>[E]</b> pada <b>Ceret Air</b> untuk menyalakan kompor (6 detik).",
                pos: new THREE.Vector3(0.28, 1.54, 3.05),
                label: "▼ NYALAKAN KOMPOR [E]"
            };
        }
        if (runtime.prepTool !== "gallon_water" && runtime.prepTool !== "cold_water") {
            return {
                step: 2, icon: "💧",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 3 / 6 (NASI & AIR PANAS)",
                title: "Rebus Air (1/2): Ambil Air dari Galon untuk Ceret",
                desc: "Ceret Air masih kosong (0/5)! Ambil air di <b>Galon Air</b> dengan <b>[E]</b> untuk mengisi ceret.",
                pos: new THREE.Vector3(-3.42, 1.45, 2.38),
                label: "▼ AMBIL AIR GALON [E]"
            };
        }
        return {
            step: 2, icon: "🫖",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
            title: "Rebus Air (1/2): Tuang Air Galon ke Ceret Air",
            desc: "Tuangkan air galon ke <b>Ceret Air</b> di sebelah Magic Com dengan <b>[E]</b>!",
            pos: new THREE.Vector3(0.28, 1.54, 3.05),
            label: "▼ TUANG KE CERET [E]"
        };
    }

    if (!hasAnyLaukReady() && !alreadyPlatedLauk) {
        if (runtime.wokReady) {
            return {
                step: 2, icon: "🍗",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                title: "Lauk Matang! Angkat ke Etalase Lauk [E]",
                desc: "Tekan <b>[E]</b> pada <b>Wajan Lauk</b> untuk memindahkan lauk matang ke Etalase Kaca!",
                pos: new THREE.Vector3(-2.04, 1.48, 3.10),
                label: "▼ ANGKAT LAUK [E]"
            };
        }
        if (runtime.wokCooking) {
            return {
                step: 2, icon: "🔥",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 3 / 6 (MEMASAK)",
                title: `Memasak Lauk di Wajan (${Math.ceil(runtime.wokTimer)} dtk)...`,
                desc: "Tunggu lauk matang lalu tekan <b>[E]</b> di Wajan untuk menatanya di Etalase Lauk.",
                pos: new THREE.Vector3(-2.04, 1.48, 3.10),
                label: "🔥 MEMASAK LAUK..."
            };
        }
        if (runtime.laukPrepReady) {
            return {
                step: 2, icon: "🍳",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 4 / 6 (GORENG LAUK)",
                title: `Goreng ${RAW_RECIPES[runtime.laukPrepReady]?.mixLabel || "Lauk"} di Wajan [E]`,
                desc: "Tekan <b>[E]</b> di Wajan untuk mulai menggoreng.",
                pos: new THREE.Vector3(-2.04, 1.48, 3.10),
                label: "▼ GORENG DI WAJAN [E]"
            };
        }
        if (runtime.laukPrepStage === 1) {
            return {
                step: 2, icon: "🥣",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 4 / 6 (RACIK BUMBU)",
                title: `Racik Bumbu di Mangkuk [E]`,
                desc: "Tekan <b>[E]</b> di Mangkuk Racik sebelah kanan Talenan.",
                pos: new THREE.Vector3(-1.02, 1.38, 3.10),
                label: "▼ RACIK DI MANGKUK [E]"
            };
        }
        if (runtime.prepTool === "raw_lauk") {
            return {
                step: 2, icon: "🔪",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 4 / 6 (TALENAN)",
                title: "Taruh & Potong di Talenan [E]",
                desc: "Tekan <b>[E]</b> di Talenan (samping kanan Wajan) untuk memotong bahan.",
                pos: new THREE.Vector3(-1.44, 1.38, 3.10),
                label: "▼ POTONG DI TALENAN [E]"
            };
        }
        return {
            step: 2, icon: "🤲",
            badge: "🎓 TUTORIAL HARI 1 • TAHAP 4 / 6 (AMBIL BAHAN)",
            title: "Ambil Bahan Lauk di Bawah Meja [E]",
            desc: "Ambil Ayam / Telur / Bakwan / Orek mentah di rak bawah meja counter depan [E].",
            pos: new THREE.Vector3(-1.05, 0.85, 0.86),
            label: "▼ AMBIL BAHAN LAUK [E]"
        };
    }

    // LANGKAH 4 / 6: MEMBUKA WARUNG (TUTUP -> BUKA)
    if (!runtime.warungOpen) {
        return {
            step: 3, icon: "🚪",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 4 / 6 (BUKA WARUNG)",
            title: "Langkah 4: Balik Papan TUTUP menjadi BUKA!",
            desc: "Nasi, Air Panas (5/5), &amp; Etalase Lauk sudah siap! Arahkan ke <b>Papan Status Warung</b> lalu tekan <b>[E]</b> untuk membuka warung!",
            pos: new THREE.Vector3(2.05, 2.32, -0.35),
            label: "▼ BUKA WARUNG [E]"
        };
    }

    // LANGKAH 5 / 6: MERACIK PESANAN PERTAMA (NASI PUTIH + LAUK + ES TEH)
    const placedItems = (runtime.placedPlate && runtime.placedPlate.items) || [];
    // Sinkronkan pesanan Pak Hendra dengan lauk yang sudah ditaruh pemain di piring (mencegah bug salah jenis lauk di tutorial!)
    const platedAnyLauk = runtime.rightPlate.find(id => ITEMS[id]?.isLauk) || placedItems.find(id => ITEMS[id]?.isLauk) || null;
    if (runtime.activeCustomer && platedAnyLauk && !runtime.activeCustomer.order.includes(platedAnyLauk)) {
        runtime.activeCustomer.order = ["nasi_putih", platedAnyLauk, "esteh"];
    }
    const tutOrder = runtime.activeCustomer ? runtime.activeCustomer.order : ["nasi_putih", platedAnyLauk || pickFirstReadyLauk(), "esteh"];
    const tutLaukId = tutOrder.find(id => ITEMS[id] && ITEMS[id].isLauk) || platedAnyLauk || pickFirstReadyLauk();
    const tutLaukName = ITEMS[tutLaukId] ? ITEMS[tutLaukId].name : "Lauk";
    const placedHasFoodComplete = placedItems.includes("nasi_putih") && placedItems.includes(tutLaukId);
    const handHasFoodComplete = runtime.rightPlate.includes("nasi_putih") && runtime.rightPlate.includes(tutLaukId);
    const hasFoodComplete = handHasFoodComplete || placedHasFoodComplete;
    const placedHasEsTeh = runtime.placedDrink === "esteh";
    const handHasEsTeh = runtime.leftHand === "esteh";
    const hasEsTeh = handHasEsTeh || placedHasEsTeh;

    // Jika pemain sedang aktif meracik minuman (memegang gelas/teh/gula/ceret air panas/es atau gelas sudah di tatakan), prioritaskan panduan Es Teh dulu!
    const activelyMakingDrink = !hasEsTeh && !runtime.holdingEmptyPlate && runtime.rightPlate.length === 0 && (
        runtime.drinkHasGlass || Boolean(runtime.drinkBrewedType) || runtime.leftHand === "teh_manis" ||
        ["empty_glass", "tea", "sugar", "hot_water", "ice"].includes(runtime.prepTool)
    );

    const buildEsTehTutorialStep = () => {
        if (handHasFoodComplete) {
            return {
                step: 4, icon: "🍽️",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (TARUH PIRING)",
                title: "Taruh Piring Makanan di Meja Saji Dulu!",
                desc: "Arahkan ke <b>Meja Saji</b> di tengah meja kasir lalu tekan <b>[E]</b> untuk menaruh piring sementara agar bisa meracik Es Teh.",
                pos: new THREE.Vector3(-0.42, 1.28, 0.34),
                label: "▼ TARUH PIRING DI MEJA [E]"
            };
        }
        if (runtime.leftHand === "teh_manis") {
            return {
                step: 4, icon: "🧊",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                title: "Tambahkan Es Batu dari Kulkas Es [E]",
                desc: "Kamu memegang Teh Manis! Tekan <b>[E]</b> di <b>Kulkas Es</b> (kanan belakang dapur) untuk menjadikannya Es Teh.",
                pos: new THREE.Vector3(3.00, 0.95, 3.05),
                label: "▼ TAMBAH ES BATU [E]"
            };
        }
        if (runtime.drinkBrewedType === "esteh") {
            return {
                step: 4, icon: "🧋",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                title: "Ambil Gelas Es Teh dari Tatakan Minuman [E]",
                desc: "Es Teh sudah siap! Tekan <b>[E]</b> di <b>Tatakan Racik Minuman</b> untuk mengambilnya.",
                pos: new THREE.Vector3(-1.20, 1.48, 0.44),
                label: "▼ AMBIL ES TEH [E]"
            };
        }
        if (runtime.drinkBrewedType === "teh_manis") {
            if (runtime.prepTool !== "ice") {
                return {
                    step: 4, icon: "🧊",
                    badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                    title: "Es Teh (4/4): Ambil Es Batu di Kulkas Es [E]",
                    desc: "Teh Manis sudah teraduk! Ambil es batu di <b>Kulkas Es</b> (kanan belakang dapur) dengan <b>[E]</b>.",
                    pos: new THREE.Vector3(3.00, 0.95, 3.05),
                    label: "▼ AMBIL ES BATU [E]"
                };
            }
            return {
                step: 4, icon: "🧊",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                title: "Es Teh (4/4): Masukkan Es Batu ke Gelas [E]",
                desc: "Masukkan es batu ke gelas di <b>Tatakan Racik Minuman</b> dengan <b>[E]</b>!",
                pos: new THREE.Vector3(-1.20, 1.48, 0.44),
                label: "▼ MASUKKAN ES BATU [E]"
            };
        }
        if (!runtime.drinkHasGlass) {
            if (runtime.prepTool !== "empty_glass") {
                return {
                    step: 4, icon: "🥛",
                    badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                    title: "Es Teh (1/4): Ambil Gelas Bersih di Rak Gelas [E]",
                    desc: "Ambil 1 gelas bersih di <b>Rak Gelas</b> (tingkat bawah rak piring) dengan <b>[E]</b>.",
                    pos: new THREE.Vector3(1.06, 1.15, 3.05),
                    label: "▼ AMBIL GELAS [E]"
                };
            }
            return {
                step: 4, icon: "🥛",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                title: "Es Teh (1/4): Taruh Gelas di Tatakan Minuman [E]",
                desc: "Taruh gelas kosong di <b>Tatakan Racik Minuman</b> dengan <b>[E]</b>!",
                pos: new THREE.Vector3(-1.20, 1.44, 0.44),
                label: "▼ TARUH GELAS [E]"
            };
        }
        if (!runtime.drinkHasTea) {
            if (runtime.prepTool !== "tea") {
                return {
                    step: 4, icon: "🏷️",
                    badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                    title: "Es Teh (2/4): Ambil Kantong Teh di Rak Bahan [E]",
                    desc: "Ambil <b>Kantong Teh Celup</b> di rak dinding kiri dengan <b>[E]</b>.",
                    pos: new THREE.Vector3(-3.40, 1.38, 1.66),
                    label: "▼ AMBIL KANTONG TEH [E]"
                };
            }
            return {
                step: 4, icon: "🏷️",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                title: "Es Teh (2/4): Masukkan Kantong Teh ke Gelas [E]",
                desc: "Masukkan Kantong Teh ke gelas di <b>Tatakan Racik Minuman</b> dengan <b>[E]</b>!",
                pos: new THREE.Vector3(-1.20, 1.48, 0.44),
                label: "▼ MASUKKAN TEH [E]"
            };
        }
        if (!runtime.drinkHasSugar) {
            if (runtime.prepTool !== "sugar") {
                return {
                    step: 4, icon: "🍬",
                    badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                    title: "Es Teh (2/4): Ambil Gula Pasir di Toples Gula [E]",
                    desc: "Ambil gula di <b>Toples Gula</b> (rak dinding kiri) dengan <b>[E]</b>.",
                    pos: new THREE.Vector3(-3.40, 1.38, 1.24),
                    label: "▼ AMBIL GULA [E]"
                };
            }
            return {
                step: 4, icon: "🍬",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
                title: "Es Teh (2/4): Masukkan Gula ke Gelas [E]",
                desc: "Masukkan gula ke gelas di <b>Tatakan Racik Minuman</b> dengan <b>[E]</b>!",
                pos: new THREE.Vector3(-1.20, 1.48, 0.44),
                label: "▼ MASUKKAN GULA [E]"
            };
        }
        if (runtime.prepTool !== "hot_water") {
            return {
                step: 4, icon: "♨️",
                badge: "🎓 TUTORIAL HARI 1 • TAHAP 5 / 6 (RACIK ES TEH)",
                title: "Es Teh (3/4): Ambil Air Panas di Ceret [E]",
                desc: "Ambil air panas dari <b>Ceret Air</b> di meja kompor dengan <b>[E]</b>!",
                pos: new THREE.Vector3(0.28, 1.54, 3.05),
                label: "▼ AMBIL AIR PANAS [E]"
            };
        }
        return {
            step: 4, icon: "♨️",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK ES TEH)",
            title: "Es Teh (3/4): Seduh Air Panas ke Gelas [E]",
            desc: "Tuang Air Panas ke gelas di <b>Tatakan Racik Minuman</b> dengan <b>[E]</b> (aduk otomatis 2 detik)!",
            pos: new THREE.Vector3(-1.20, 1.48, 0.44),
            label: "▼ SEDUH AIR PANAS [E]"
        };
    };

    if (activelyMakingDrink) {
        return buildEsTehTutorialStep();
    }

    if (!hasFoodComplete) {
        if (runtime.placedPlate && !runtime.holdingEmptyPlate && runtime.rightPlate.length === 0) {
            const placedHasRice = placedItems.includes("nasi_putih");
            return {
                step: 4, icon: "🍽️",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (AMBIL PIRING)",
                title: placedHasRice ? "Ambil Piring Nasi dari Meja Saji [E]" : "Ambil Piring dari Meja Saji [E]",
                desc: placedHasRice
                    ? `Ambil piring Nasi Putih di <b>Meja Saji [E]</b>, lalu tambah <b>${tutLaukName}</b> di Etalase.`
                    : "Tekan <b>[E]</b> di <b>Meja Saji</b> untuk mengambil piringmu kembali.",
                pos: new THREE.Vector3(-0.42, 1.28, 0.34),
                label: "▼ AMBIL PIRING [E]"
            };
        }
        if (!runtime.holdingEmptyPlate && runtime.rightPlate.length === 0) {
            return {
                step: 4, icon: "🍽️",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK PESANAN)",
                title: "Makanan (1/3): Ambil Piring Bersih [E]",
                desc: `Pesanan: <b>Nasi + ${tutLaukName} + Es Teh</b>. Ambil piring di <b>Rak Piring [E]</b>.`,
                pos: new THREE.Vector3(1.06, 1.56, 3.05),
                label: "▼ AMBIL PIRING [E]"
            };
        }
        if (!runtime.rightPlate.includes("nasi_putih")) {
            return {
                step: 4, icon: "🍚",
                badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK PESANAN)",
                title: "Makanan (2/3): Ambil Nasi Putih di Magic Com [E]",
                desc: "Arahkan ke <b>Magic Com</b> lalu tekan <b>[E]</b> untuk mengisi 1 porsi Nasi Putih hangat.",
                pos: new THREE.Vector3(-0.42, 1.42, 3.10),
                label: "▼ AMBIL NASI PUTIH [E]"
            };
        }
        const trayPos = (tutLaukId === "lauk_ayam" || tutLaukId === "lauk_orek")
            ? new THREE.Vector3(-3.03, 1.55, 0.14)
            : new THREE.Vector3(-2.33, 1.55, 0.14);
        return {
            step: 4, icon: ITEMS[tutLaukId]?.icon || "🍗",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (RACIK PESANAN)",
            title: `Makanan (3/3): Tambah ${tutLaukName} di Etalase [E]`,
            desc: `Tekan <b>[E]</b> pada nampan <b>${tutLaukName}</b> di Etalase Kaca untuk menaruh lauk ke piring.`,
            pos: trayPos,
            label: `▼ TAMBAH ${tutLaukName.toUpperCase()} [E]`
        };
    }

    if (!hasEsTeh) {
        return buildEsTehTutorialStep();
    }

    // Jika Es Teh atau Piring Makanan masih ditaruh di Meja Saji -> Ambil kembali agar siap disajikan!
    if ((placedHasFoodComplete && !handHasFoodComplete) || (placedHasEsTeh && !handHasEsTeh)) {
        return {
            step: 4, icon: "🍽️",
            badge: "🎓 TUTORIAL HARI 1 • LANGKAH 5 / 6 (AMBIL PESANAN)",
            title: "Ambil Pesanan dari Meja Saji [E]",
            desc: "Makanan &amp; Es Teh sudah siap! Tekan <b>[E]</b> di <b>Meja Saji</b> untuk membawanya ke pelanggan.",
            pos: new THREE.Vector3(-0.42, 1.28, 0.34),
            label: "▼ AMBIL DARI MEJA SAJI [E]"
        };
    }

    // LANGKAH 6 / 6: MELAYANI PELANGGAN PERTAMA
    const cPos = runtime.activeCustomer ? runtime.activeCustomer.mesh.position : new THREE.Vector3(-0.35, 0, -0.86);
    return {
        step: 5, icon: "🤝",
        badge: "🎓 TUTORIAL HARI 1 • LANGKAH 6 / 6 (LAYANI PELANGGAN)",
        title: `Langkah 6: Sajikan Nasi Putih + ${tutLaukName} & Es Teh!`,
        desc: "Pesanan lengkap! Arahkan ke <b>Pak Hendra</b> di depan meja lalu tekan <b>[E]</b> untuk menyajikan &amp; terima bayaran!",
        pos: new THREE.Vector3(cPos.x, 2.38, cPos.z),
        label: "▼ SAJIKAN KE PAK HENDRA [E]"
    };
}

function syncTutorialProgress(justServed = false) {
    if (!runtime.tutorialActive) return;
    const hud = document.getElementById("tutorialHud");
    const tag = document.getElementById("tutBeaconTag");

    if (justServed) {
        runtime.tutorialActive = false;
        state.tutorialDone = true;
        if (state.minute < 420) state.minute = 420; // Mulai jam operasional 07:00 pagi!
        saveGame();
        tutorialBeacon.visible = false;
        tag.classList.add("hidden");

        document.getElementById("tutStepBadge").textContent = "🎉 TAHAP 6 / 6 • TUTORIAL HARI PERTAMA SELESAI!";
        document.getElementById("tutIcon").textContent = "🏆";
        document.getElementById("tutTitle").textContent = "Mantap, Juragan! Warungmu Resmi Beroperasi!";
        document.getElementById("tutDesc").innerHTML = "Kamu sudah menguasai dasar mengelola warung. Terus layani pelanggan, jaga stok sebelum habis, &amp; kumpulkan uang untuk upgrade peralatan di Mesin Kasir! Tekan <b>[Tab]</b> kapan saja untuk membuka <b>Buku Panduan Juragan Warung</b>.";
        ["tutChk0", "tutChk1", "tutChk2", "tutChk3", "tutChk4", "tutChk5"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.className = "tut-chk-pill done";
        });
        document.getElementById("btnTutSkip").textContent = "Siap Jualan! ✓";
        if (tutCompleteTimer) clearTimeout(tutCompleteTimer);
        tutCompleteTimer = setTimeout(() => { hud.classList.add("hidden"); }, 6500);
        return;
    }

    // Saat warung dibuka di Langkah 4, segera datangkan pelanggan pertama Pak Hendra (Nasi Putih + Lauk + Es Teh)
    if (runtime.warungOpen && !runtime.activeCustomer) {
        const preLauk = runtime.rightPlate.find(id => ITEMS[id]?.isLauk) ||
            ((runtime.placedPlate && runtime.placedPlate.items) || []).find(id => ITEMS[id]?.isLauk) ||
            pickFirstReadyLauk();
        spawnCustomer("pak_hendra");
        if (runtime.activeCustomer) {
            runtime.activeCustomer.order = ["nasi_putih", preLauk, "esteh"];
            runtime.activeCustomer.isKasbon = false;
            runtime.activeCustomer.isTakeaway = false;
            runtime.activeCustomer.patience = runtime.activeCustomer.maxPatience;
        }
        toast(`🚶 Pelanggan pertama (Pak Hendra) datang memesan Nasi Putih & ${ITEMS[preLauk].name} & Es Teh!`);
    }

    const prevStep = runtime.tutorialStep;
    const info = getTutorialTargetInfo();
    runtime.tutorialStep = info.step;

    if (info.step > prevStep && prevStep >= 0) playSfx("clean");

    document.getElementById("tutStepBadge").textContent = info.badge;
    document.getElementById("tutIcon").textContent = info.icon;
    document.getElementById("tutTitle").textContent = info.title;
    document.getElementById("tutDesc").innerHTML = info.desc;
    document.getElementById("btnTutSkip").textContent = "Lewati Tutorial ⏭";

    const done0 = state.unpackedOnce || hasBagItems();
    const done1 = state.unpackedOnce && !hasBagItems();
    const done2 = (state.stock.nasi || 0) > 0 && runtime.kettleQuota > 0 && hasAnyLaukReady();
    const done3 = runtime.warungOpen;
    const done4 = runtime.activeCustomer ? checkOrderMatched(runtime.activeCustomer.order) : false;

    const checks = [
        { id: "tutChk0", done: done0, step: 0, text: "🛒 Belanja" },
        { id: "tutChk1", done: done1, step: 1, text: "📦 Tata" },
        { id: "tutChk2", done: done2, step: 2, text: "🍚 Masak" },
        { id: "tutChk3", done: done3, step: 3, text: "🚪 Buka" },
        { id: "tutChk4", done: done4, step: 4, text: "🍛 Racik" },
        { id: "tutChk5", done: false, step: 5, text: "🤝 Sajikan" }
    ];
    checks.forEach((c, idx) => {
        const el = document.getElementById(c.id);
        if (!el) return;
        el.className = "tut-chk-pill " + (c.done ? "done" : info.step === c.step ? "current" : "");
        el.textContent = (c.done ? "✓ " : `${idx + 1}. `) + c.text;
    });

    tutorialBeacon.visible = Boolean(info.pos);
    if (!info.pos) tag.classList.add("hidden");
}

function getRestockTutorialInfo() {
    const insideWarung = runtime.camPos.z > -0.55 && runtime.camPos.x > -3.9 && runtime.camPos.x < 3.9;
    const lbl = runtime.restockItemLabel || "Bahan Mentah";
    if (!runtime.restockBought) {
        if (insideWarung) {
            return {
                step: 0, icon: "🚪",
                badge: "🏪 TUTORIAL BELANJA BAHAN • 1 / 3",
                title: `Stok ${lbl} Habis! Keluar Lewat Pintu Belakang`,
                desc: "Untuk beli bahan mentah, buka &amp; keluar lewat <b>Pintu Belakang [E]</b> di dinding kanan dapur.",
                pos: new THREE.Vector3(3.85, 1.45, 1.85),
                label: "▼ PINTU BELAKANG [E]"
            };
        }
        return {
            step: 1, icon: "🏪",
            badge: "🏪 TUTORIAL BELANJA BAHAN • 2 / 3",
            title: "Seberangi Jalan ke Toko Sembako Pak Haji!",
            desc: `Ikuti panah emas (atau kotak kuning <b>G</b> di minimap) ke <b>Toko Sembako Pak Haji</b> di seberang jalan, lalu tekan <b>[E]</b> &amp; beli <b>${lbl}</b>!`,
            pos: new THREE.Vector3(-6.5, 2.55, -11.7),
            label: "▼ TOKO SEMBAKO PAK HAJI [E]"
        };
    }
    return {
        step: 2, icon: "🍳",
        badge: "🏪 TUTORIAL BELANJA BAHAN • 3 / 3",
        title: "Bahan Sudah Dibeli! Kembali ke Warung & Tata di Rak",
        desc: "Mantap! Sekarang pulang masuk ke <b>dalam warung</b> lewat <b>Pintu Belakang</b> lalu tata bahan belanjaan di Rak Penyimpanan Bahan!",
        pos: new THREE.Vector3(3.95, 1.45, 1.85),
        label: "▼ MASUK PINTU BELAKANG"
    };
}

function syncRestockTutorial(completed = false) {
    if (!runtime.restockTutorialActive) return;
    const hud = document.getElementById("tutorialHud");
    const tag = document.getElementById("tutBeaconTag");

    if (completed) {
        runtime.restockTutorialActive = false;
        state.restockTutorialDone = true;
        saveGame();
        tutorialBeacon.visible = false;
        tag.classList.add("hidden");
        playSfx("cash");
        document.getElementById("tutStepBadge").textContent = "🎉 TUTORIAL BELANJA SELESAI!";
        document.getElementById("tutIcon").textContent = "📦";
        document.getElementById("tutTitle").textContent = "Siap! Bahan Mentah Sudah di Warung!";
        document.getElementById("tutDesc").innerHTML = "Sekarang tata bahan di <b>Rak Penyimpanan Bahan</b> lalu masak di dapur!";
        ["tutChk0", "tutChk1", "tutChk2", "tutChk3", "tutChk4", "tutChk5"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.className = "tut-chk-pill done";
        });
        document.getElementById("btnTutSkip").textContent = "Oke, Paham! ✓";
        if (tutCompleteTimer) clearTimeout(tutCompleteTimer);
        tutCompleteTimer = setTimeout(() => hud.classList.add("hidden"), 5500);
        return;
    }

    const info = getRestockTutorialInfo();
    document.getElementById("tutStepBadge").textContent = info.badge;
    document.getElementById("tutIcon").textContent = info.icon;
    document.getElementById("tutTitle").textContent = info.title;
    document.getElementById("tutDesc").innerHTML = info.desc;
    document.getElementById("btnTutSkip").textContent = "Lewati Tutorial ⏭";

    const labels = [
        { id: "tutChk0", done: info.step > 0, cur: info.step === 0, txt: "🚶 Keluar" },
        { id: "tutChk1", done: runtime.restockBought, cur: info.step === 1, txt: "🏪 Pak Haji" },
        { id: "tutChk2", done: false, cur: info.step === 2, txt: "📦 Pulang" },
        { id: "tutChk3", done: false, cur: false, txt: "🔥 Masak" },
        { id: "tutChk4", done: false, cur: false, txt: "🍛 Jual" }
    ];
    labels.forEach((l, i) => {
        const el = document.getElementById(l.id);
        if (!el) return;
        el.className = "tut-chk-pill " + (l.done ? "done" : l.cur ? "current" : "");
        el.textContent = (l.done ? "✓ " : `${i + 1}. `) + l.txt;
    });
}

window.startRestockTutorial = function (itemLabel = "Bahan Mentah", force = false) {
    if (runtime.tutorialActive) return;
    if (!force && (state.restockTutorialDone || runtime.restockTutorialActive)) return;
    if (tutCompleteTimer) { clearTimeout(tutCompleteTimer); tutCompleteTimer = null; }
    runtime.mieTutorialActive = false;
    runtime.restockTutorialActive = true;
    runtime.restockBought = false;
    runtime.restockItemLabel = itemLabel;
    document.getElementById("tutorialHud").classList.remove("hidden");
    syncRestockTutorial(false);
};

function getMieTutorialInfo() {
    if (runtime.prepTool === "cooked_mie") {
        return {
            step: 4, icon: "🥢",
            badge: "🍜 TUTORIAL MIE REBUS • 5 / 5",
            title: "Langkah 5: Aduk Mie Matang dengan Bumbu di Piring!",
            desc: "Mie matang sudah ditiriskan! Bawa ke <b>Piring Racik &amp; Saji Mie</b> di meja kasir lalu tekan <b>[E]</b> untuk mencampur bumbu!",
            pos: new THREE.Vector3(0.26, 1.38, 0.48),
            label: "▼ CAMPUR MIE & BUMBU [E]"
        };
    }
    if (runtime.miePotReady) {
        return {
            step: 3, icon: "🍜",
            badge: "🍜 TUTORIAL MIE REBUS • 4 / 5",
            title: "Langkah 4: Mie Matang! Tiriskan dari Panci",
            desc: "Mie rebus sudah matang! Tekan <b>[E]</b> pada <b>Panci Rebus Mie</b> untuk meniriskan &amp; mengangkat mie!",
            pos: new THREE.Vector3(-2.48, 1.50, 3.05),
            label: "▼ TIRISKAN MIE MATANG [E]"
        };
    }
    if (runtime.miePotCooking) {
        return {
            step: 3, icon: "🔥",
            badge: "🍜 TUTORIAL MIE REBUS • 4 / 5",
            title: "Langkah 4: Sedang Merebus Mie...",
            desc: "Tunggu beberapa detik sampai mie empuk matang di dalam <b>Panci Rebus Mie</b>!",
            pos: new THREE.Vector3(-2.48, 1.50, 3.05),
            label: "🍜 MEREBUS MIE..."
        };
    }
    if (!runtime.miePlateHasPlate) {
        if (!runtime.holdingEmptyPlate) {
            return {
                step: 0, icon: "🍽️",
                badge: "🍜 TUTORIAL MIE REBUS • 1 / 5",
                title: "Langkah 1: Ambil Piring Bersih di Rak Piring",
                desc: "Ambil <b>Piring Bersih</b> dulu di <b>Rak Piring</b> sebelah Bak Cuci dapur dengan <b>[E]</b>!",
                pos: new THREE.Vector3(0.82, 1.56, 3.05),
                label: "▼ AMBIL PIRING [E]"
            };
        }
        return {
            step: 0, icon: "🍽️",
            badge: "🍜 TUTORIAL MIE REBUS • 1 / 5",
            title: "Langkah 1: Taruh Piring di Tatakan Mie",
            desc: "Arahkan ke <b>Tatakan Racik Mie</b> di meja kasir lalu tekan <b>[E]</b> untuk menaruh piring kosong!",
            pos: new THREE.Vector3(0.26, 1.38, 0.48),
            label: "▼ TARUH PIRING [E]"
        };
    }
    if (!runtime.miePotWaterHot) {
        if (runtime.miePotBoiling) {
            return {
                step: 1, icon: "🔥",
                badge: "🍜 TUTORIAL MIE REBUS • 2 / 5",
                title: "Langkah 2: Memasak Air Panci...",
                desc: "Tunggu air di <b>Panci Rebus Mie</b> mendidih terlebih dahulu!",
                pos: new THREE.Vector3(-2.48, 1.50, 3.05),
                label: "🔥 MEMASAK AIR..."
            };
        }
        return {
            step: 1, icon: "🔥",
            badge: "🍜 TUTORIAL MIE REBUS • 2 / 5",
            title: "Langkah 2: Masak Air di Panci Rebus Mie",
            desc: "Menuju <b>Panci Rebus Mie</b> di dapur kiri belakang lalu tekan <b>[E]</b> untuk memasak air!",
            pos: new THREE.Vector3(-2.48, 1.50, 3.05),
            label: "▼ MASAK AIR PANCI [E]"
        };
    }
    if (runtime.prepTool === "mie_bumbu") {
        return {
            step: 2, icon: "🍽️",
            badge: "🍜 TUTORIAL MIE REBUS • 3 / 5",
            title: "Langkah 3: Buka Bungkus & Tuang Bumbu di Piring Mie",
            desc: "Arahkan ke <b>Piring Racik &amp; Saji Mie</b> di meja kasir lalu tekan <b>[E]</b> untuk menuang bumbu!",
            pos: new THREE.Vector3(0.26, 1.38, 0.48),
            label: "▼ TUANG BUMBU KE PIRING [E]"
        };
    }
    if (runtime.prepTool === "raw_mie") {
        return {
            step: 3, icon: "🍜",
            badge: "🍜 TUTORIAL MIE REBUS • 4 / 5",
            title: "Langkah 4: Masukkan Mie Mentah ke Panci Mendidih",
            desc: "Bumbu sudah siap di piring! Bawa <b>Mie Mentah</b> ke <b>Panci Air Mendidih</b> lalu tekan <b>[E]</b>!",
            pos: new THREE.Vector3(-2.48, 1.50, 3.05),
            label: "▼ REBUS MIE DI PANCI [E]"
        };
    }
    return {
        step: 2, icon: "📦",
        badge: "🍜 TUTORIAL MIE REBUS • 3 / 5",
        title: "Langkah 3: Ambil Bungkus Mie Instan",
        desc: "Arahkan ke <b>Bungkus Mie Gantung</b> di atas meja kasir kanan lalu tekan <b>[E]</b>!",
        pos: new THREE.Vector3(0.71, 2.25, -0.32),
        label: "▼ AMBIL BUNGKUS MIE [E]"
    };
}

function syncMieTutorial(completed = false) {
    if (!runtime.mieTutorialActive) return;
    const hud = document.getElementById("tutorialHud");
    const tag = document.getElementById("tutBeaconTag");

    if (completed) {
        runtime.mieTutorialActive = false;
        state.mieTutorialDone = true;
        saveGame();
        tutorialBeacon.visible = false;
        tag.classList.add("hidden");
        playSfx("cash");
        document.getElementById("tutStepBadge").textContent = "🎉 MIE REBUS MATANG SEMPURNA!";
        document.getElementById("tutIcon").textContent = "🍜";
        document.getElementById("tutTitle").textContent = "Mantap! Kamu Sudah Bisa Membuat Mie Rebus!";
        document.getElementById("tutDesc").innerHTML = "Mie matang tampil di <b>Piring Racik &amp; Saji Mie</b>! Tekan <b>[E]</b> untuk mengambil &amp; menyajikan ke pelanggan.";
        ["tutChk0", "tutChk1", "tutChk2", "tutChk3", "tutChk4"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.className = "tut-chk-pill done";
        });
        document.getElementById("btnTutSkip").textContent = "Siap Masak! ✓";
        if (tutCompleteTimer) clearTimeout(tutCompleteTimer);
        tutCompleteTimer = setTimeout(() => hud.classList.add("hidden"), 5500);
        return;
    }

    const info = getMieTutorialInfo();
    document.getElementById("tutStepBadge").textContent = info.badge;
    document.getElementById("tutIcon").textContent = info.icon;
    document.getElementById("tutTitle").textContent = info.title;
    document.getElementById("tutDesc").innerHTML = info.desc;
    document.getElementById("btnTutSkip").textContent = "Lewati Tutorial ⏭";

    const labels = [
        { id: "tutChk0", done: runtime.miePlateHasPlate, cur: info.step === 0, txt: "🍽️ Piring" },
        { id: "tutChk1", done: runtime.miePotWaterHot || runtime.miePotCooking || runtime.miePotReady || runtime.prepTool === "cooked_mie", cur: info.step === 1, txt: "🔥 Air" },
        { id: "tutChk2", done: runtime.miePlateHasBumbu, cur: info.step === 2, txt: "📦 Bumbu" },
        { id: "tutChk3", done: runtime.prepTool === "cooked_mie", cur: info.step === 3, txt: "🍜 Rebus" },
        { id: "tutChk4", done: false, cur: info.step === 4, txt: "🥢 Aduk" }
    ];
    labels.forEach((l, i) => {
        const el = document.getElementById(l.id);
        if (!el) return;
        el.className = "tut-chk-pill " + (l.done ? "done" : l.cur ? "current" : "");
        el.textContent = (l.done ? "✓ " : `${i + 1}. `) + l.txt;
    });
}

window.startMieTutorial = function (force = false) {
    if (runtime.tutorialActive) return;
    if (!force && (state.mieTutorialDone || runtime.mieTutorialActive)) return;
    if (tutCompleteTimer) { clearTimeout(tutCompleteTimer); tutCompleteTimer = null; }
    if (force) {
        state.stock.indomie = 0;
        if ((state.raw.mie || 0) < 1) state.raw.mie = 1;
        runtime.prepTool = null;
        runtime.miePotBoiling = false;
        runtime.miePotWaterHot = false;
        runtime.miePotCooking = false;
        runtime.miePotReady = false;
        runtime.miePotDirty = false;
        runtime.miePotInSink = false;
        runtime.miePlateHasPlate = false;
        runtime.miePlateHasBumbu = false;
        syncWarungPrepVisuals();
        updateHud();
    }
    runtime.restockTutorialActive = false;
    runtime.mieTutorialActive = true;
    document.getElementById("tutorialHud").classList.remove("hidden");
    syncMieTutorial(false);
};

function updateTutorialBeaconVisual(nowSec) {
    const tag = document.getElementById("tutBeaconTag");
    if ((!runtime.tutorialActive && !runtime.restockTutorialActive && !runtime.mieTutorialActive) || runtime.inMenu) {
        tutorialBeacon.visible = false;
        tag.classList.add("hidden");
        return;
    }
    let info;
    if (runtime.tutorialActive) {
        info = getTutorialTargetInfo();
    } else if (runtime.mieTutorialActive) {
        syncMieTutorial(false);
        info = getMieTutorialInfo();
    } else {
        if (runtime.restockBought && runtime.camPos.z > 0.25 && runtime.camPos.x > -3.9 && runtime.camPos.x < 3.9) {
            syncRestockTutorial(true);
            return;
        }
        syncRestockTutorial(false);
        info = getRestockTutorialInfo();
    }
    if (!info.pos) {
        tutorialBeacon.visible = false;
        tag.classList.add("hidden");
        return;
    }
    tutorialBeacon.visible = true;
    tutorialBeacon.position.set(info.pos.x, info.pos.y + Math.sin(nowSec * 5.2) * 0.08, info.pos.z);
    tutorialBeacon.rotation.y = nowSec * 2.4;

    const proj = info.pos.clone();
    proj.y += 0.25;
    proj.project(camera);

    const isBehind = proj.z > 1;
    let sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
    let sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
    let label = info.label;

    if (isBehind) {
        sx = proj.x > 0 ? 75 : window.innerWidth - 75;
        sy = window.innerHeight * 0.45;
        label = proj.x > 0 ? "◀ " + info.label.replace("▼ ", "") : info.label.replace("▼ ", "") + " ▶";
    } else if (sx < 85) {
        sx = 85;
        label = "◀ " + info.label.replace("▼ ", "");
    } else if (sx > window.innerWidth - 85) {
        sx = window.innerWidth - 85;
        label = info.label.replace("▼ ", "") + " ▶";
    }
    sy = Math.max(175, Math.min(window.innerHeight - 125, sy));

    tag.classList.remove("hidden");
    tag.textContent = label;
    tag.style.left = sx + "px";
    tag.style.top = sy + "px";
}

window.openTutorial = function (force = false) {
    if (!force && state.tutorialDone) return;
    if (tutCompleteTimer) { clearTimeout(tutCompleteTimer); tutCompleteTimer = null; }

    // Hari 1 Modul 4 & 6: Modal awal Rp 150.000, pukul 06:00 pagi, SEMUA rak, galon, kulkas es, etalase, Magic Com (0/15), & Ceret (0/10) mulai dari 0!
    state.day = 1;
    state.minute = 360;
    state.saldo = 150000;
    state.unpackedOnce = false;
    state.riceStale = false;
    state.teaHalfUsed = false;
    state.kettleQuota = 0;
    state.expenseToday = 0;
    state.revenueToday = 0;
    state.stock = { nasi: 0, lauk_ayam: 0, lauk_telur: 0, lauk_orek: 0, gorengan: 0, indomie: 0, teh_manis: 0, esteh: 0, kopi: 0 };
    state.raw = { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0 };
    state.bag = { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0 };

    runtime.leftHand = null;
    runtime.rightPlate = [];
    runtime.placedPlate = null;
    runtime.placedDrink = null;
    runtime.holdingEmptyPlate = false;
    runtime.cleanPlatesOnRack = 6;
    runtime.cleanGlassesOnRack = 6;
    syncDishRackVisuals();
    runtime.prepTool = null;
    runtime.drinkHasGlass = false;
    runtime.drinkType = null;
    runtime.drinkBrewedType = null;
    runtime.drinkHasSugar = false;
    runtime.drinkHasTea = false;
    runtime.drinkHasKopi = false;
    runtime.drinkStage = 0;
    runtime.holdingDirtyDishes = false;
    runtime.dirtyDishesCount = 0;
    runtime.holdingCleanDishes = false;
    runtime.cleanDishesCount = 0;
    runtime.combo = 0;
    runtime.tableDirty = false;
    runtime.expenseToday = 0;
    runtime.revenueToday = 0;
    runtime.servedToday = 0;
    DINING_TABLES.forEach(t => {
        t.dirty = false;
        t.occupant = null;
        t.messGrp.visible = false;
        if (t.eatingMealGrp) t.eatingMealGrp.visible = false;
    });
    runtime.diningCustomers.forEach(d => customerRoot.remove(d.mesh));
    runtime.diningCustomers = [];
    runtime.customerQueue.forEach(q => {
        if (q.spot) q.spot.occupant = null;
        customerRoot.remove(q.mesh);
    });
    runtime.customerQueue = [];
    runtime.warungOpen = false;
    runtime.backDoorOpen = false;
    frontShutterCollider.disabled = false;
    backDoorCollider.disabled = false;
    backDoorOpenLeafCollider.disabled = true;
    if (typeof backDoorPivot !== "undefined") backDoorPivot.rotation.y = 0;
    if (runtime.camPos.z < -0.95 || runtime.camPos.x > 3.45 || runtime.camPos.x < -3.45) {
        runtime.camPos = { x: 0.5, y: 1.65, z: 1.95 };
    }
    runtime.shutterAnim = 0;
    warungShutter.scale.y = 1.0;
    warungShutter.position.y = 1.55;
    runtime.prepCooked = false;
    runtime.prepRice = false;
    runtime.prepBrewed = false;
    runtime.wokCooking = false;
    runtime.wokReady = false;
    runtime.riceCooking = false;
    runtime.riceReady = false;
    runtime.riceStage = 0;
    runtime.kettleBoiling = false;
    runtime.kettleReady = false;
    runtime.kettleQuota = 0;
    runtime.kettleStage = 0;

    if (runtime.activeCustomer) {
        const idx = interactables.indexOf(runtime.activeCustomer.hit);
        if (idx !== -1) interactables.splice(idx, 1);
        customerRoot.remove(runtime.activeCustomer.mesh);
        runtime.activeCustomer = null;
        document.getElementById("customerTag").classList.add("hidden");
    }

    runtime.tutorialActive = true;
    runtime.tutorialStep = 0;
    document.getElementById("tutorialHud").classList.remove("hidden");
    syncWarungPrepVisuals();
    updateHud();
    syncTutorialProgress(false);
};

function finishTutorial(wasSkipped = false) {
    if (tutCompleteTimer) { clearTimeout(tutCompleteTimer); tutCompleteTimer = null; }
    runtime.tutorialActive = false;
    state.tutorialDone = true;
    runtime.warungOpen = true;
    frontShutterCollider.disabled = true;
    runtime.leftHand = null;
    runtime.rightPlate = [];
    runtime.placedPlate = null;
    runtime.placedDrink = null;
    runtime.holdingEmptyPlate = false;
    runtime.prepTool = null;
    runtime.cleanPlatesOnRack = 6;
    runtime.cleanGlassesOnRack = 6;
    syncDishRackVisuals();

    if (wasSkipped) {
        state.unpackedOnce = true;
        state.riceStale = false;
        if (state.minute < 420) state.minute = 420;
        if (!state.raw) state.raw = {};
        if ((state.raw.beras || 0) < 1) state.raw.beras = 1;
        if ((state.raw.galon || 0) < 60) state.raw.galon = 60;
        if ((state.raw.gula || 0) < 50) state.raw.gula = 50;
        if ((state.raw.teh || 0) < 25) state.raw.teh = 25;
        if ((state.raw.kopi || 0) < 10) state.raw.kopi = 10;
        if ((state.raw.mie || 0) < 10) state.raw.mie = 10;
        if ((state.raw.lauk || 0) < 10) state.raw.lauk = 10;
        if ((state.raw.es || 0) < 25) state.raw.es = 25;
        state.bag = { beras: 0, galon: 0, gula: 0, teh: 0, kopi: 0, mie: 0, lauk: 0, es: 0 };
        state.stock.nasi = getMaxRiceCapacity();
        state.stock.lauk_ayam = Math.max(5, state.stock.lauk_ayam || 0);
        state.stock.lauk_telur = Math.max(5, state.stock.lauk_telur || 0);
        state.stock.lauk_orek = Math.max(5, state.stock.lauk_orek || 0);
        state.stock.gorengan = Math.max(5, state.stock.gorengan || 0);
        runtime.kettleQuota = KETTLE_MAX_QUOTA;
        runtime.kettleReady = true;
        state.kettleQuota = KETTLE_MAX_QUOTA;
        runtime.kettleHotTimer = KETTLE_HOT_DURATION;
        state.kettleHotTimer = KETTLE_HOT_DURATION;
        ["lauk_ayam", "lauk_telur", "lauk_orek", "gorengan"].forEach(k => {
            if (state.laukWarmth) state.laukWarmth[k] = 100;
            if (state.laukStale) state.laukStale[k] = false;
            if (state.laukAge) state.laukAge[k] = 0;
        });
        if (state.saldo >= 150000 && (runtime.expenseToday || 0) === 0) {
            state.saldo = 5000;
            runtime.expenseToday = 145000;
            state.expenseToday = 145000;
        }
    }
    runtime.riceCooking = false;
    runtime.riceReady = false;
    runtime.riceStage = 0;
    runtime.kettleBoiling = false;
    runtime.kettleStage = 0;
    runtime.drinkHasGlass = false;
    runtime.drinkType = null;
    runtime.drinkBrewedType = null;
    runtime.drinkHasSugar = false;
    runtime.drinkHasTea = false;
    runtime.drinkHasKopi = false;
    runtime.drinkStage = 0;
    syncWarungPrepVisuals();
    if (!runtime.activeCustomer) {
        spawnCustomer("pak_hendra");
        if (runtime.activeCustomer) {
            runtime.activeCustomer.order = ["nasi_putih", pickFirstReadyLauk(), "esteh"];
            runtime.activeCustomer.isKasbon = false;
        }
    }
    saveGame();
    updateHud();
    tutorialBeacon.visible = false;
    document.getElementById("tutorialHud").classList.add("hidden");
    document.getElementById("tutBeaconTag").classList.add("hidden");
    playSfx("clean");
    if (wasSkipped) {
        toast(`⏭ Tutorial dilewati! Bahan awal sudah ditata, Magic Com ${getMaxRiceCapacity()}/${getMaxRiceCapacity()}, Ceret ${KETTLE_MAX_QUOTA}/${KETTLE_MAX_QUOTA} & Warung BUKA!`);
    }
}

document.getElementById("btnTutSkip").addEventListener("click", () => {
    if (runtime.tutorialActive) finishTutorial(true);
    else if (runtime.mieTutorialActive) {
        runtime.mieTutorialActive = false;
        state.mieTutorialDone = true;
        saveGame();
        tutorialBeacon.visible = false;
        document.getElementById("tutorialHud").classList.add("hidden");
        document.getElementById("tutBeaconTag").classList.add("hidden");
        toast("⏭ Tutorial Mie Rebus dilewati.");
    } else if (runtime.restockTutorialActive) {
        runtime.restockTutorialActive = false;
        state.restockTutorialDone = true;
        saveGame();
        tutorialBeacon.visible = false;
        document.getElementById("tutorialHud").classList.add("hidden");
        document.getElementById("tutBeaconTag").classList.add("hidden");
        toast("⏭ Tutorial belanja dilewati! Toko Sembako Pak Haji ada di seberang jalan (kotak kuning G di minimap).");
    } else {
        document.getElementById("tutorialHud").classList.add("hidden");
    }
});

function resetRuntimeSession() {
    runtime.leftHand = null;
    runtime.rightPlate = [];
    runtime.placedPlate = null;
    runtime.placedDrink = null;
    runtime.holdingEmptyPlate = false;
    runtime.holdingDirtyDishes = false;
    runtime.dirtyDishesCount = 0;
    runtime.holdingCleanDishes = false;
    runtime.cleanDishesCount = 0;
    runtime.cleanPlatesOnRack = 6;
    runtime.cleanGlassesOnRack = 6;
    runtime.prepTool = null;
    runtime.handActionAnim = null;
    runtime.busyAction = null;
    document.getElementById("actionProgressBox").classList.add("hidden");
    runtime.activeCraft = null;
    runtime.wokCooking = false;
    runtime.wokReady = false;
    runtime.riceCooking = false;
    runtime.riceReady = false;
    runtime.riceStage = 0;
    runtime.kettleBoiling = false;
    runtime.kettleStage = 0;
    runtime.kettleQuota = typeof state.kettleQuota === "number" ? state.kettleQuota : 0;
    runtime.kettleReady = runtime.kettleQuota > 0;
    runtime.expenseToday = state.expenseToday || 0;
    runtime.revenueToday = state.revenueToday || 0;
    runtime.cleaner = { state: "idle", waypoints: [], targetTable: null, timer: 0, carrying: null, walkCycle: 0 };
    if (typeof cleanerNpc !== "undefined") {
        cleanerNpc.position.set(2.92, 0, -1.22);
        cleanerNpc.rotation.y = -0.35;
    }
    runtime.drinkHasGlass = false;
    runtime.drinkType = null;
    runtime.drinkBrewedType = null;
    runtime.drinkHasSugar = false;
    runtime.drinkHasTea = false;
    runtime.drinkHasKopi = false;
    runtime.drinkStage = 0;
    runtime.miePotBoiling = false;
    runtime.miePotWaterHot = false;
    runtime.miePotCooking = false;
    runtime.miePotReady = false;
    runtime.miePlateHasBumbu = false;
    runtime.miePlateHasRawMie = false;
    runtime.combo = 0;
    runtime.tableDirty = false;
    runtime.warungOpen = Boolean(state.tutorialDone && state.minute >= 420 && state.minute < 1260 && (state.stock.nasi || 0) > 0);
    runtime.backDoorOpen = false;
    frontShutterCollider.disabled = runtime.warungOpen;
    backDoorCollider.disabled = false;
    backDoorOpenLeafCollider.disabled = true;
    if (typeof backDoorPivot !== "undefined") backDoorPivot.rotation.y = 0;
    runtime.shutterAnim = runtime.warungOpen ? 1 : 0;
    warungShutter.scale.y = runtime.warungOpen ? 0.08 : 1.0;
    warungShutter.position.y = runtime.warungOpen ? 2.98 : 1.55;
    DINING_TABLES.forEach(t => {
        t.dirty = false;
        t.occupant = null;
        t.messGrp.visible = false;
        if (t.eatingMealGrp) t.eatingMealGrp.visible = false;
    });
    runtime.diningCustomers.forEach(d => customerRoot.remove(d.mesh));
    runtime.diningCustomers = [];
    runtime.customerQueue.forEach(q => {
        if (q.spot) q.spot.occupant = null;
        customerRoot.remove(q.mesh);
    });
    runtime.customerQueue = [];
    runtime.departingCustomers.forEach(d => customerRoot.remove(d.mesh));
    runtime.departingCustomers = [];
    if (runtime.activeCustomer) {
        const idx = interactables.indexOf(runtime.activeCustomer.hit);
        if (idx !== -1) interactables.splice(idx, 1);
        customerRoot.remove(runtime.activeCustomer.mesh);
        runtime.activeCustomer = null;
        document.getElementById("customerTag").classList.add("hidden");
    }
    runtime.spawnTimer = 1.8;
    syncDishRackVisuals();
    syncWarungPrepVisuals();
}

function startGameplay(resetFresh = false, showNewTutorial = false) {
    if (resetFresh) { state = defaultState(); saveGame(); }
    resetRuntimeSession();
    runtime.inMenu = false;
    cgGameplayStart();
    applyEnvironmentLighting(runtime.forceNight || state.minute >= 960);
    runtime.camPos = { x: -0.25, y: 1.65, z: 1.45 };
    runtime.yaw = 0.08;
    runtime.pitch = -0.05;
    camera.up.set(0, 1, 0);
    camera.rotation.set(runtime.pitch, runtime.yaw, 0, "YXZ");
    document.getElementById("mainMenuScreen").classList.add("hidden");
    document.getElementById("gameHud").classList.remove("hidden");
    // Lipat otomatis panel Misi Warung di layar HP kecil agar pandangan dapur & tutorial lega
    if (isMobileTouchActive() && (window.innerWidth < 860 || window.innerHeight < 520)) {
        const mBody = document.getElementById("misiBodyWrap");
        const mBtn = document.getElementById("btnToggleMisi");
        if (mBody && !mBody.classList.contains("hidden")) {
            mBody.classList.add("hidden");
            if (mBtn) mBtn.textContent = "+";
        }
    }
    updateViewportAdaptation();
    updateHud();
    if (showNewTutorial || resetFresh || !state.tutorialDone) {
        openTutorial(true);
    } else {
        runtime.mieTutorialActive = false;
        runtime.restockTutorialActive = false;
        tutorialBeacon.visible = false;
        document.getElementById("tutorialHud").classList.add("hidden");
        document.getElementById("tutBeaconTag").classList.add("hidden");
    }
}

// =========================================================
// 10. INPUT HANDLERS & HIGHLIGHT 3D
// =========================================================
document.getElementById("btnMenuNew").addEventListener("click", () => openModal("new_game"));
document.getElementById("btnMenuContinue").addEventListener("click", () => startGameplay(false));
document.getElementById("btnMenuLoad").addEventListener("click", () => openModal("load_game"));
document.getElementById("btnMenuSettings").addEventListener("click", () => openModal("settings"));
document.getElementById("btnMenuPrestasi").addEventListener("click", () => openModal("prestasi"));
document.getElementById("btnMenuUpdateInfo").addEventListener("click", () => openModal("update_notes"));
document.getElementById("btnMenuExit").addEventListener("click", () => openModal("exit_confirm"));

window.deleteAccountSave = function (u) {
    if (!u || u === currentUser) return;
    const acc = getAccounts();
    if (!acc[u]) return;
    delete acc[u];
    saveAccounts(acc);
    playSfx("clean");
    toast(`🗑️ Akun "${u}" telah dihapus.`);
    openModal("load_game");
};

window.confirmExitGame = function () {
    saveGame();
    playSfx("clean");
    const body = document.getElementById("modalBody");
    const head = document.getElementById("modalHeading");
    if (head) head.textContent = lang === "en" ? "👋 See You Again, Boss!" : "👋 Sampai Jumpa, Juragan!";
    if (body) {
        body.innerHTML = `
  <div class="shop-card" style="flex-direction:column;align-items:center;text-align:center;gap:8px;padding:18px;border-color:#4ade80;background:rgba(34,197,94,0.10)">
    <div style="font-size:34px">🏪✨</div>
    <strong>${lang === "en" ? "All progress has been saved safely!" : "Semua progres warungmu sudah aman tersimpan!"}</strong>
    <small>${lang === "en" ? "You can now close this browser tab, or click below to return to the Main Menu." : "Kamu bisa menutup tab browser ini sekarang, atau klik tombol di bawah untuk kembali bermain."}</small>
    <button class="act-btn" style="margin-top:6px;padding:10px 18px" onclick="document.getElementById('modalOverlay').classList.add('hidden');">▶ ${lang === "en" ? "Back to Main Menu" : "Kembali ke Menu Utama"}</button>
  </div>`;
    }
    try { window.close(); } catch (_) { }
};

window.cycleCameraSensitivity = function () {
    const cur = Number(runtime.camSensitivity || 1.0);
    runtime.camSensitivity = cur < 0.85 ? 1.0 : cur < 1.2 ? 1.4 : 0.7;
    try { localStorage.setItem("warung_cam_sens", String(runtime.camSensitivity)); } catch (_) { }
    playSfx("pickup");
    openModal("settings");
};
try {
    const savedSens = parseFloat(localStorage.getItem("warung_cam_sens"));
    if (!isNaN(savedSens) && savedSens >= 0.5 && savedSens <= 2.0) runtime.camSensitivity = savedSens;
    const savedLang = localStorage.getItem("warung_lang");
    if (savedLang === "id" || savedLang === "en") lang = savedLang;
} catch (_) { }

function applyMenuLanguage() {
    const isId = lang === "id";
    const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
    setTxt("lblNew", isId ? "MULAI BARU" : "NEW GAME");
    setTxt("lblContinue", isId ? "LANJUTKAN" : "CONTINUE");
    setTxt("lblLoad", "LOAD GAME");
    setTxt("lblSettings", isId ? "PENGATURAN" : "SETTINGS");
    setTxt("lblPrestasi", isId ? "PRESTASI" : "ACHIEVEMENTS");
    setTxt("lblExit", isId ? "KELUAR" : "EXIT");
    setTxt("langBtnLabel", isId ? "PILIH BAHASA (ID)" : "LANGUAGE (EN)");
    setTxt("lblUpdTitle", isId ? "UPDATE TERBARU:" : "LATEST UPDATE:");
    setTxt("lblUpdDesc", isId ? "Mode Malam & Resep Baru!" : "Night Mode & New Recipes!");
    const mobActive = typeof isMobileTouchActive === "function" && isMobileTouchActive();
    setTxt("lblAndroidFs", deferredPwaPrompt
        ? (isId ? "INSTALL APLIKASI ANDROID" : "INSTALL ANDROID APP")
        : mobActive
            ? (isId ? "MODE HP: AKTIF" : "MOBILE MODE: ON")
            : (isId ? "MODE HP / LAYAR PENUH" : "MOBILE / FULLSCREEN"));
    const fl = document.getElementById("langFlagBadge");
    if (fl && fl.style) {
        fl.style.background = isId
            ? "linear-gradient(180deg, #ef4444 50%, #ffffff 50%)"
            : "linear-gradient(135deg, #1d4ed8 0%, #1d4ed8 35%, #ffffff 35%, #ef4444 50%, #ffffff 65%, #1d4ed8 65%)";
    }
    const sub = document.getElementById("menuContinueSub");
    if (sub) sub.textContent = `${isId ? "Hari" : "Day"} ${state.day} • ${rp(state.saldo)}`;
}

document.getElementById("btnMenuLang").addEventListener("click", () => {
    lang = lang === "id" ? "en" : "id";
    try { localStorage.setItem("warung_lang", lang); } catch (_) { }
    playSfx("pickup");
    applyMenuLanguage();
    refreshMenuViews();
    toast(lang === "id" ? "🇮🇩 Bahasa diubah ke Bahasa Indonesia" : "🇬🇧 Language switched to English");
});

function returnToMainMenu() {
    if (document.pointerLockElement) document.exitPointerLock();
    if (tutCompleteTimer) { clearTimeout(tutCompleteTimer); tutCompleteTimer = null; }
    runtime.tutorialActive = false;
    runtime.mieTutorialActive = false;
    runtime.restockTutorialActive = false;
    runtime.keys = {};
    tutorialBeacon.visible = false;
    document.getElementById("tutorialHud").classList.add("hidden");
    document.getElementById("tutBeaconTag").classList.add("hidden");
    saveGame();
    runtime.inMenu = true;
    cgGameplayStop();
    applyEnvironmentLighting(true);
    document.getElementById("gameHud").classList.add("hidden");
    document.getElementById("mainMenuScreen").classList.remove("hidden");
    refreshMenuViews();
}
document.getElementById("btnPauseMenu").addEventListener("click", returnToMainMenu);
document.getElementById("btnOpenGuide").addEventListener("click", () => openModal("guide"));

const lockBtn = document.getElementById("btnPointerLock");
function togglePointerLock() {
    if (document.pointerLockElement === canvas3d) document.exitPointerLock();
    else if (canvas3d.requestPointerLock) canvas3d.requestPointerLock();
}
lockBtn.addEventListener("click", togglePointerLock);
let pointerLockGrace = 0;
document.addEventListener("pointerlockchange", () => {
    const locked = document.pointerLockElement === canvas3d;
    lockBtn.classList.toggle("active-lock", locked);
    lockBtn.textContent = locked ? "🔒 [~] FPS Aktif" : "🔒 [~] Kunci Mouse (FPS)";
    isDragging = false;
    activePointerId = null;
    if (locked) pointerLockGrace = 3;
});

const raycaster = new THREE.Raycaster();
let isDragging = false, dragMoved = false, lastX = 0, lastY = 0, activePointerId = null;
let joyPointerId = null, joyCenterX = 0, joyCenterY = 0;
let deferredPwaPrompt = null;

// Deteksi otomatis perangkat Android / HP layar sentuh + opsi manual di Pengaturan
function detectNativeTouchDevice() {
    const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
    if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
    if (typeof window.matchMedia === "function" && window.matchMedia("(hover: none) and (pointer: coarse)").matches) return true;
    if (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 920) return true;
    return false;
}

function isMobileTouchActive() {
    if (typeof runtime.forceTouchMode === "boolean") return runtime.forceTouchMode;
    return detectNativeTouchDevice();
}

window.toggleMobileTouchMode = function (fromMobileModal = false) {
    runtime.forceTouchMode = !isMobileTouchActive();
    updateViewportAdaptation();
    if (typeof applyMenuLanguage === "function") applyMenuLanguage();
    toast(runtime.forceTouchMode ? "📱 Kontrol Layar Sentuh Android Diaktifkan!" : "🖱️ Mode Kontrol Desktop Aktif");
    if (!document.getElementById("modalOverlay").classList.contains("hidden")) {
        openModal(fromMobileModal ? "mobile_mode" : "settings");
    }
};

window.enterAndroidFullscreen = function (tryInstall = false) {
    if (tryInstall && deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        deferredPwaPrompt.userChoice.then(() => { deferredPwaPrompt = null; }).catch(() => { });
        return;
    }
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().then(() => {
            if (screen.orientation && screen.orientation.lock && detectNativeTouchDevice()) {
                screen.orientation.lock("landscape").catch(() => { });
            }
        }).catch(() => { });
    } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
    }
};

if (typeof window.addEventListener === "function") {
    window.addEventListener("beforeinstallprompt", e => {
        e.preventDefault();
        deferredPwaPrompt = e;
        const lbl = document.getElementById("lblAndroidFs");
        if (lbl) lbl.textContent = "INSTALL APLIKASI ANDROID";
    });
}
if (typeof navigator !== "undefined" && "serviceWorker" in navigator && typeof location !== "undefined" && /^https?:/i.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => { });
}

const btnMenuAndroidFs = document.getElementById("btnMenuAndroidFs");
if (btnMenuAndroidFs) btnMenuAndroidFs.addEventListener("click", () => openModal("mobile_mode"));
const btnMobFullscreen = document.getElementById("btnMobFullscreen");
if (btnMobFullscreen) btnMobFullscreen.addEventListener("click", () => window.enterAndroidFullscreen(false));

function updateViewportAdaptation() {
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const aspect = vw / vh;
    const mobileOn = isMobileTouchActive();
    if (document.body && document.body.classList) {
        document.body.classList.toggle("mobile-mode", mobileOn);
    }
    // FOV adaptif: lebarkan sudut pandang otomatis saat HP posisi Portrait agar meja dapur & pelanggan tidak sempit
    camera.fov = aspect < 0.65 ? 78 : aspect < 0.95 ? 70 : aspect < 1.35 ? 63 : 60;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileOn ? 1.0 : 1.15));
    renderer.setSize(vw, vh);
    resizeHands();
}

function triggerDiscardOrRejectAction() {
    if (isNearAnyTrashBin() && discardHeldToTrash()) return;
    if (runtime.activeCustomer && runtime.activeCustomer.isKasbon) {
        toast(`${runtime.activeCustomer.name}: "Oke Juragan, besok saya bawa tunai ya!"`, "warn");
        sendCustomerWalkingAway(false);
        runtime.spawnTimer = getNextSpawnDelay();
        return;
    }
    if (runtime.prepTool === "stale_rice" || runtime.prepTool === "stale_lauk" || runtime.rightPlate.length > 0 || runtime.leftHand || runtime.holdingTakeawayWrap || runtime.holdingOnlineBag || runtime.heldPrepDrink) {
        playSfx("error");
        toast("🗑️ Dekati Tempat Sampah (pojok kanan dapur / luar) lalu tekan tombol Buang!", "warn");
    } else {
        toast("🗑️ Tidak ada barang di tangan untuk dibuang.");
    }
}

// Multi-Touch Joystick Analog 360 Derajat (Jempol Kiri) — Independen dari Geser Kamera!
const mobJoyZone = document.getElementById("mobJoyZone");
const mobJoyKnob = document.getElementById("mobJoyKnob");
function updateJoystickFromPoint(clientX, clientY) {
    const maxR = Math.max(28, (mobJoyZone ? mobJoyZone.clientWidth : 110) * 0.36);
    const dx = clientX - joyCenterX;
    const dy = clientY - joyCenterY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(ang) * clamped : 0;
    const ky = dist > 0 ? Math.sin(ang) * clamped : 0;
    runtime.joyX = kx / maxR;
    runtime.joyY = ky / maxR;
    if (mobJoyKnob && mobJoyKnob.style) {
        mobJoyKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
    }
}
function resetJoystick() {
    joyPointerId = null;
    runtime.joyX = 0;
    runtime.joyY = 0;
    if (mobJoyKnob && mobJoyKnob.style) mobJoyKnob.style.transform = "translate(0px, 0px)";
}
if (mobJoyZone) {
    mobJoyZone.addEventListener("pointerdown", e => {
        e.preventDefault();
        e.stopPropagation();
        if (joyPointerId !== null) return;
        joyPointerId = e.pointerId;
        const rect = mobJoyZone.getBoundingClientRect ? mobJoyZone.getBoundingClientRect() : { left: 20, top: window.innerHeight - 130, width: 110, height: 110 };
        joyCenterX = rect.left + rect.width * 0.5;
        joyCenterY = rect.top + rect.height * 0.5;
        if (mobJoyZone.setPointerCapture) {
            try { mobJoyZone.setPointerCapture(e.pointerId); } catch (_) { }
        }
        updateJoystickFromPoint(e.clientX, e.clientY);
    });
    mobJoyZone.addEventListener("pointermove", e => {
        if (e.pointerId !== joyPointerId) return;
        e.preventDefault();
        updateJoystickFromPoint(e.clientX, e.clientY);
    });
    const endJoy = e => { if (e.pointerId === joyPointerId) resetJoystick(); };
    mobJoyZone.addEventListener("pointerup", endJoy);
    mobJoyZone.addEventListener("pointercancel", endJoy);
}

// Cluster Tombol Aksi Layar Sentuh (Jempol Kanan)
const btnMobInteract = document.getElementById("btnMobInteract");
const btnMobDiscard = document.getElementById("btnMobDiscard");
const btnMobClear = document.getElementById("btnMobClear");
const btnMobSprint = document.getElementById("btnMobSprint");
if (btnMobInteract) {
    btnMobInteract.addEventListener("pointerdown", e => {
        e.preventDefault(); e.stopPropagation();
        if (runtime.aimedTarget) {
            executeInteraction(runtime.aimedTarget);
        } else if (runtime.activeCustomer && camera.position.distanceTo(runtime.activeCustomer.mesh.position) < 3.4) {
            executeInteraction(runtime.activeCustomer.hit.userData.interact);
        } else {
            toast("👆 Arahkan titik tengah ke objek dapur / pelanggan lalu tekan Aksi!");
        }
    });
}
if (btnMobDiscard) {
    btnMobDiscard.addEventListener("pointerdown", e => {
        e.preventDefault(); e.stopPropagation();
        triggerDiscardOrRejectAction();
    });
}
if (btnMobClear) {
    btnMobClear.addEventListener("pointerdown", e => {
        e.preventDefault(); e.stopPropagation();
        clearHandsToStock();
    });
}
if (btnMobSprint) {
    btnMobSprint.addEventListener("pointerdown", e => {
        e.preventDefault(); e.stopPropagation();
        runtime.mobileSprint = !runtime.mobileSprint;
        btnMobSprint.classList.toggle("active-sprint", Boolean(runtime.mobileSprint));
    });
}

canvas3d.addEventListener("pointerdown", e => {
    if (runtime.inMenu) return;
    if (e.pointerId === joyPointerId) return;
    if (document.pointerLockElement === canvas3d) {
        if (runtime.aimedTarget) executeInteraction(runtime.aimedTarget);
        return;
    }
    if (activePointerId !== null && activePointerId !== e.pointerId) return;
    activePointerId = e.pointerId;
    isDragging = true; dragMoved = false; lastX = e.clientX; lastY = e.clientY;
});

window.addEventListener("pointermove", e => {
    if (runtime.inMenu) return;
    if (e.pointerId === joyPointerId) return;
    if (document.pointerLockElement === canvas3d) {
        if (pointerLockGrace > 0) { pointerLockGrace--; return; }
        const mx = e.movementX || 0;
        const my = e.movementY || 0;
        if (Math.abs(mx) > 160 || Math.abs(my) > 160) return;
        const cmx = Math.max(-55, Math.min(55, mx));
        const cmy = Math.max(-55, Math.min(55, my));
        runtime.yaw -= cmx * 0.0024;
        runtime.pitch = Math.max(-0.65, Math.min(0.55, runtime.pitch - cmy * 0.0022));
        return;
    }
    if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    const rawDx = e.clientX - lastX, rawDy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    if (Math.abs(rawDx) > 180 || Math.abs(rawDy) > 180) return;
    const dx = Math.max(-65, Math.min(65, rawDx));
    const dy = Math.max(-65, Math.min(65, rawDy));
    if (Math.abs(dx) + Math.abs(dy) > 6) dragMoved = true;
    const sens = (isMobileTouchActive() ? 0.0052 : 0.0040) * (runtime.camSensitivity || 1.0);
    runtime.yaw -= dx * sens;
    runtime.pitch = Math.max(-0.65, Math.min(0.55, runtime.pitch - dy * (sens * 0.82)));
});

function isObjectVisibleInHierarchy(obj) {
    let cur = obj;
    while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
    }
    return true;
}

window.addEventListener("pointerup", e => {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    if (!runtime.inMenu && isDragging && !dragMoved && e.target === canvas3d) {
        const mouse = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(interactables, false).filter(h => isObjectVisibleInHierarchy(h.object));
        if (hits.length > 0 && hits[0].distance < 5.5) executeInteraction(hits[0].object.userData.interact);
    }
    isDragging = false;
    activePointerId = null;
});

window.addEventListener("pointercancel", e => {
    if (e && e.pointerId === joyPointerId) resetJoystick();
    if (!e || e.pointerId === activePointerId) { isDragging = false; activePointerId = null; }
});
window.addEventListener("blur", () => { isDragging = false; activePointerId = null; resetJoystick(); runtime.keys = {}; });

window.addEventListener("keydown", e => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const k = e.key.toLowerCase();
    const ov = document.getElementById("modalOverlay");
    const modalOpen = !ov.classList.contains("hidden");
    if (k === "escape") {
        if (modalOpen) {
            ov.classList.add("hidden");
            runtime.activeCraft = null;
            if (craftAnimRaf) { cancelAnimationFrame(craftAnimRaf); craftAnimRaf = null; }
        } else if (!runtime.inMenu) {
            returnToMainMenu();
        }
        return;
    }
    if (k === "tab" && !runtime.inMenu) {
        e.preventDefault();
        if (modalOpen) {
            ov.classList.add("hidden");
            runtime.activeCraft = null;
            if (craftAnimRaf) { cancelAnimationFrame(craftAnimRaf); craftAnimRaf = null; }
        } else {
            runtime.keys = {};
            if (document.pointerLockElement) document.exitPointerLock();
            openModal("guide");
        }
        return;
    }
    if (runtime.inMenu || modalOpen) return;
    runtime.keys[k] = true;
    if (e.repeat) return;
    if (k === "`" || k === "~") { e.preventDefault(); togglePointerLock(); }
    if (k >= "1" && k <= "6") selectSlot(Number(k));
    if (k === "e" && runtime.aimedTarget) executeInteraction(runtime.aimedTarget);
    if (k === "r") {
        triggerDiscardOrRejectAction();
    }
    if (k === "x") clearHandsToStock();
});
window.addEventListener("keyup", e => { runtime.keys[e.key.toLowerCase()] = false; });

document.querySelectorAll(".k-cap[data-move]").forEach(btn => {
    const k = btn.dataset.move;
    btn.addEventListener("pointerdown", e => { e.preventDefault(); runtime.keys[k] = true; btn.classList.add("pressed"); });
    const stop = () => { runtime.keys[k] = false; btn.classList.remove("pressed"); };
    btn.addEventListener("pointerup", stop); btn.addEventListener("pointerleave", stop);
});
document.querySelectorAll(".k-cap[data-turn]").forEach(btn => {
    const dir = btn.dataset.turn;
    btn.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (dir === "left") runtime.turnLeft = true; else runtime.turnRight = true;
        btn.classList.add("pressed");
    });
    const stop = () => { runtime.turnLeft = false; runtime.turnRight = false; btn.classList.remove("pressed"); };
    btn.addEventListener("pointerup", stop); btn.addEventListener("pointerleave", stop);
});

document.getElementById("interactPrompt").addEventListener("click", () => { if (runtime.aimedTarget) executeInteraction(runtime.aimedTarget); });
document.getElementById("customerTag").addEventListener("click", () => { if (runtime.activeCustomer) executeInteraction(runtime.activeCustomer.hit.userData.interact); });
document.querySelectorAll(".hotbar-slot").forEach(el => el.addEventListener("click", () => selectSlot(Number(el.dataset.slot))));
document.getElementById("clearHandBtn").addEventListener("click", clearHandsToStock);
document.getElementById("btnToggleMisi").addEventListener("click", () => {
    const body = document.getElementById("misiBodyWrap");
    const btn = document.getElementById("btnToggleMisi");
    const isHidden = body.classList.toggle("hidden");
    btn.textContent = isHidden ? "+" : "−";
});
document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("modalOverlay").classList.add("hidden");
    runtime.activeCraft = null;
});

window.addEventListener("resize", updateViewportAdaptation);
window.addEventListener("orientationchange", () => setTimeout(updateViewportAdaptation, 120));
updateViewportAdaptation();

function canMoveTo(nx, nz) {
    if (nx < -24 || nx > 24 || nz < -21 || nz > 3.35) return false;
    frontShutterCollider.disabled = Boolean(runtime.warungOpen);
    backDoorCollider.disabled = Boolean(runtime.backDoorOpen);
    backDoorOpenLeafCollider.disabled = !runtime.backDoorOpen;
    const r = 0.28;
    for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (c.disabled) continue;
        if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return false;
    }
    return true;
}

function setMeshHighlight(mesh, on) {
    if (!mesh || !mesh.material || !mesh.material.emissive) return;
    mesh.material.emissive.setHex(on ? 0x244f32 : 0x000000);
}

// =========================================================
// 11. GAME LOOP UTAMA
// =========================================================
let prevTime = performance.now();
let hudTimer = 0;
let tvAnimTimer = 0;
let atmosTimer = 0;
let lastLoopErrTime = 0;
const gpPrevBtns = {};

function pollGamepad(dt) {
    if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return;
    const pads = navigator.getGamepads();
    let gp = null;
    for (let i = 0; i < pads.length; i++) { if (pads[i] && pads[i].connected) { gp = pads[i]; break; } }
    const statusEl = document.getElementById("menuInputStatus");
    if (statusEl) {
        const connected = Boolean(gp);
        if (runtime._gpConnected !== connected) {
            runtime._gpConnected = connected;
            statusEl.textContent = connected
                ? "🎮 Gamepad Terhubung! • 🖱️ [Mouse / Keyboard] • 📱 [Android Touch]"
                : "🖱️ [Mouse / Keyboard] • 📱 [Android Touch] • 🎮 [Gamepad Supported]";
        }
    }
    if (!gp || runtime.inMenu) return;
    const ov = document.getElementById("modalOverlay");
    if (ov && !ov.classList.contains("hidden")) return;

    const dz = v => Math.abs(v) > 0.16 ? v : 0;
    const lx = dz(gp.axes[0] || 0);
    const ly = dz(gp.axes[1] || 0);
    const rx = dz(gp.axes[2] || 0);
    const ry = dz(gp.axes[3] || 0);
    runtime.gpMoveX = lx + (gp.buttons[15]?.pressed ? 1 : 0) - (gp.buttons[14]?.pressed ? 1 : 0);
    runtime.gpMoveY = ly + (gp.buttons[13]?.pressed ? 1 : 0) - (gp.buttons[12]?.pressed ? 1 : 0);
    runtime.gpSprint = Boolean(gp.buttons[4]?.pressed || gp.buttons[10]?.pressed);
    if (rx || ry) {
        const gSens = 2.4 * (runtime.camSensitivity || 1.0);
        runtime.yaw -= rx * gSens * dt;
        runtime.pitch = Math.max(-0.65, Math.min(0.55, runtime.pitch - ry * (gSens * 0.78) * dt));
    }
    const edge = (idx, fn) => {
        const p = Boolean(gp.buttons[idx]?.pressed);
        if (p && !gpPrevBtns[idx]) fn();
        gpPrevBtns[idx] = p;
    };
    edge(0, () => {
        if (runtime.aimedTarget) executeInteraction(runtime.aimedTarget);
        else if (runtime.activeCustomer && camera.position.distanceTo(runtime.activeCustomer.mesh.position) < 3.4) {
            executeInteraction(runtime.activeCustomer.hit.userData.interact);
        }
    });
    edge(1, () => clearHandsToStock());
    edge(2, () => triggerDiscardOrRejectAction());
    edge(9, () => returnToMainMenu());
}

function animate(now) {
    requestAnimationFrame(animate);
    try {
    const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;

    // Animasi Awan & Motor Lewat
    cloudList.forEach(c => {
        c.position.x += dt * 0.45;
        if (c.position.x > 34) c.position.x = -34;
    });
    runtime.motorX += dt * 5.4 * runtime.motorDir;
    passingMotor.position.x = runtime.motorX;
    if (runtime.motorX > 24) { runtime.motorDir = -1; passingMotor.rotation.y = -Math.PI / 2; }
    if (runtime.motorX < -24) { runtime.motorDir = 1; passingMotor.rotation.y = Math.PI / 2; }

    // Sinkronkan jumlah motor pelanggan di area Parkiran Motor
    if (typeof customerParkedBikes !== "undefined") {
        const buyers = runtime.warungOpen ? ((runtime.activeCustomer ? 1 : 0) + (runtime.customerQueue ? runtime.customerQueue.length : 0)) : 0;
        for (let bi = 0; bi < customerParkedBikes.length; bi++) {
            customerParkedBikes[bi].visible = bi < buyers;
        }
    }

    // Animasi Orang Lewat di Jalan/Trotoar
    for (let i = runtime.passersby.length - 1; i >= 0; i--) {
        const pb = runtime.passersby[i];
        pb.walkCycle += dt * pb.speed * 4.8;
        pb.mesh.position.x += pb.dir * pb.speed * dt;
        pb.mesh.position.y = Math.abs(Math.sin(pb.walkCycle)) * 0.035;
        animateCharacterWalk(pb.mesh, pb.walkCycle, true);
        if (Math.abs(pb.mesh.position.x) > 26) {
            const prevLane = pb.lane;
            passersbyRoot.remove(pb.mesh);
            runtime.passersby.splice(i, 1);
            spawnPasserby(null, prevLane);
        }
    }

    if (runtime.inMenu) {
        runtime.menuAngle += dt * 0.45;
        const camX = 3.35 + Math.sin(runtime.menuAngle) * 0.16;
        const camZ = -5.35 + Math.cos(runtime.menuAngle * 0.7) * 0.12;
        camera.up.set(0, 1, 0);
        camera.position.set(camX, 1.72, camZ);
        const dx = 1.45 - camX, dz = 0.25 - camZ;
        camera.rotation.set(0.03, Math.atan2(-dx, -dz), 0, "YXZ");
        updateTutorialBeaconVisual(now / 1000);
        renderer.render(scene, camera);
        return;
    }

    runtime.handAnimPush = Math.max(0, runtime.handAnimPush - dt * 4.2);
    runtime.handPickupBounce = Math.max(0, runtime.handPickupBounce - dt * 5.0);

    // Animasi Rolling Shutter Warung
    const targetShutter = runtime.warungOpen ? 1 : 0;
    runtime.shutterAnim += (targetShutter - runtime.shutterAnim) * Math.min(1, dt * 6);
    const shScale = 1.0 - runtime.shutterAnim * 0.92;
    warungShutter.scale.y = shScale;
    warungShutter.position.y = 3.10 - (3.10 * shScale) * 0.5;

    // Animasi Toko Sembako Pak Haji
    const gOpen = isGrosirOpen();
    if (gOpen !== lastGrosirOpenState) {
        lastGrosirOpenState = gOpen;
        grosirStatusMat.map = gOpen ? gOpenSignTex : gClosedSignTex;
        grosirStatusMat.needsUpdate = true;
        if (!runtime.inMenu) {
            toast(gOpen
                ? "☀️ Pagi tiba! Toko Sembako Pak Haji sudah BUKA kembali."
                : "🌙 Hari mulai malam — Toko Sembako Pak Haji tutup hingga besok pukul 06:00!", "warn");
        }
    }
    grosirShutterAnim += ((gOpen ? 1 : 0) - grosirShutterAnim) * Math.min(1, dt * 5);
    grosirShutter.position.y = 1.38 + grosirShutterAnim * 2.45;
    pakHaji.visible = grosirShutterAnim > 0.35;
    grosirLight.intensity = gOpen ? 0.9 : 0.0;
    grosirLamp.material.color.setHex(gOpen ? 0xfef08a : 0x334155);

    if (ceilingFanGrp.visible) fanBladesGrp.rotation.y += dt * 7.5;

    // Animasi Visual 3D Upgrade: TV Tabung menyala (di-throttle 4fps agar GPU ringan), LED CCTV berkedip merah, Mbak Sari & Pak Budi!
    if (tvTabungGrp.visible) {
        tvAnimTimer += dt;
        if (tvAnimTimer >= 0.25) {
            tvAnimTimer = 0;
            const tvT = now * 0.002;
            tvScreenCtx.fillStyle = "#0f172a";
            tvScreenCtx.fillRect(0, 0, 128, 96);
            tvScreenCtx.fillStyle = "#38bdf8";
            tvScreenCtx.fillRect(0, 0, 128, 56);
            tvScreenCtx.fillStyle = "#22c55e";
            tvScreenCtx.fillRect(0, 56, 128, 40);
            const bx = 64 + Math.sin(tvT * 1.4) * 36;
            const by = 38 + Math.abs(Math.sin(tvT * 3.0)) * 12;
            tvScreenCtx.fillStyle = "#facc15";
            tvScreenCtx.beginPath(); tvScreenCtx.arc(bx, by, 10, 0, Math.PI * 2); tvScreenCtx.fill();
            tvScreenCtx.fillStyle = "#dc2626";
            tvScreenCtx.fillRect(0, 78, 128, 18);
            tvScreenCtx.fillStyle = "#ffffff";
            tvScreenCtx.font = "bold 10px Segoe UI";
            tvScreenCtx.fillText("WARUNG TV • LIVE", 12 + ((now * 0.02) % 24) - 12, 90);
            tvScreenTex.needsUpdate = true;
        }
    }
    if (cctvGuardGrp.visible) {
        cctvLedMat.color.setHex(Math.sin(now * 0.007) > 0 ? 0xff1e1e : 0x450a0a);
    }
    if (typeof cookAssistantNpc !== "undefined" && cookAssistantNpc.visible) {
        cookAssistantNpc.position.y = Math.sin(now * 0.003) * 0.012;
        if (cookAssistantNpc.userData.arms) {
            cookAssistantNpc.userData.arms[1].rotation.x = -0.85 + Math.sin(now * 0.008) * 0.25;
        }
    }
    if (typeof autoCashierNpc !== "undefined" && autoCashierNpc.visible) {
        autoCashierNpc.position.y = Math.sin(now * 0.0026 + 1) * 0.010;
        if (autoCashierNpc.userData.arms) {
            const busyCash = Boolean(runtime.activeCustomer);
            autoCashierNpc.userData.arms[0].rotation.x = busyCash ? -0.75 + Math.sin(now * 0.012) * 0.16 : -0.35;
            autoCashierNpc.userData.arms[1].rotation.x = busyCash ? -0.75 - Math.sin(now * 0.012) * 0.16 : -0.35;
        }
    }

    // Animasi Api Kompor & Panci Rebus Mie
    wokFlameMesh.visible = runtime.wokCooking;
    miePotFlame.visible = runtime.miePotBoiling || runtime.miePotCooking;
    if (miePotFlame.visible) {
        const turboFlame = state.upgrades && state.upgrades.kompor_turbo ? 1.38 : 1.0;
        const mf = (0.85 + Math.sin(now * 0.034) * 0.18) * turboFlame;
        miePotFlame.scale.set(mf, turboFlame, mf);
    }
    if (runtime.miePotBoiling) {
        runtime.miePotTimer -= dt;
        if (runtime.miePotTimer <= 0) {
            runtime.miePotBoiling = false;
            runtime.miePotWaterHot = true;
            playSfx("clean");
            toast("♨️ Air Panci Mie sudah mendidih! Tuang bumbu mie di Piring Mie lalu masukkan mie mentah ke panci [E].");
            if (runtime.mieTutorialActive) syncMieTutorial(false);
        }
    }
    if (runtime.miePotCooking) {
        runtime.miePotTimer -= dt;
        if (runtime.miePotTimer <= 0) {
            runtime.miePotCooking = false;
            runtime.miePotReady = true;
            playSfx("clean");
            toast("🍜 Mie di Panci Mie sudah matang! Tekan [E] di Panci untuk tiriskan lalu aduk di Piring Bumbu Mie!");
            if (runtime.mieTutorialActive) syncMieTutorial(false);
        }
    }
    miePotNoodles.visible = runtime.miePotCooking || runtime.miePotReady;
    miePotSteam.visible = runtime.miePotBoiling || runtime.miePotWaterHot || runtime.miePotCooking || runtime.miePotReady;
    if (miePotSteam.visible) {
        miePotSteam.position.y = 1.22 + ((now * 0.0013) % 0.24);
        miePotSteam.scale.setScalar(0.75 + ((now * 0.0013) % 0.24) * 2.1);
    }

    // Animasi Ceret Air Panas (6 detik -> Whistle & 10/10 Gelas!)
    kettleFlame.visible = runtime.kettleBoiling;
    const kettleMaxDur = state.upgrades.kompor_turbo ? 3.5 : 6.0;
    const boilProgress = runtime.kettleBoiling ? Math.max(0, Math.min(1, 1 - runtime.kettleTimer / kettleMaxDur)) : 0;
    if (runtime.kettleBoiling) {
        const turboK = state.upgrades && state.upgrades.kompor_turbo ? 1.38 : 1.0;
        const kf = (0.85 + Math.sin(now * 0.032) * 0.18) * turboK;
        kettleFlame.scale.set(kf, turboK, kf);
        kettleBody.position.x = boilProgress > 0.45 ? Math.sin(now * 0.09) * 0.004 * boilProgress : 0;
        runtime.kettleBoilSfxTimer -= dt;
        if (boilProgress > 0.35 && runtime.kettleBoilSfxTimer <= 0) {
            playSfx("boil");
            runtime.kettleBoilSfxTimer = Math.max(0.55, 1.4 - boilProgress * 0.8);
        }
        runtime.kettleTimer -= dt;
            if (runtime.kettleTimer <= 0) {
                const wasReheat = runtime.kettleReheating;
                runtime.kettleBoiling = false;
                runtime.kettleReheating = false;
                runtime.kettleStage = 0;
                if (!wasReheat || runtime.kettleQuota <= 0) {
                    runtime.kettleQuota = KETTLE_MAX_QUOTA;
                }
                runtime.kettleHotTimer = KETTLE_HOT_DURATION;
                state.kettleQuota = runtime.kettleQuota;
                state.kettleHotTimer = KETTLE_HOT_DURATION;
                runtime.kettleReady = true;
                kettleBody.position.x = 0;
                playSfx("whistle");
                syncWarungPrepVisuals();
                spawnFloatPop(`♨️ Air Panas ${runtime.kettleQuota}/${KETTLE_MAX_QUOTA}!`, "#38bdf8");
                toast(`😗💨 PRIIIIT! Air di Ceret mendidih (${runtime.kettleQuota}/${KETTLE_MAX_QUOTA} gelas) — tetap panas selama 180 detik!`);
                saveGame(); updateHud();
                if (runtime.tutorialActive) syncTutorialProgress(false);
            }
        } else {
            kettleBody.position.x = 0;
            // Hitung mundur durasi panas Ceret (180 detik) -> jika habis, air menjadi DINGIN & wajib dipanaskan lagi!
            if (runtime.kettleQuota > 0 && runtime.kettleHotTimer > 0 && !runtime.tutorialActive) {
                runtime.kettleHotTimer = Math.max(0, runtime.kettleHotTimer - dt);
                if (runtime.kettleHotTimer <= 0) {
                    runtime.kettleReady = false;
                    state.kettleHotTimer = 0;
                    toast("❄️ Air di Ceret sudah DINGIN (lewat 180 detik)! Tekan [E] pada Ceret untuk memanaskannya kembali.", "warn");
                    saveGame(); updateHud();
                }
            }
        }
        const isKettleHotNow = runtime.kettleQuota > 0 && runtime.kettleHotTimer > 0;
        const showKettleSteam = kettleBody.visible && (isKettleHotNow || (runtime.kettleBoiling && boilProgress > 0.25));
        kettleSteam.visible = showKettleSteam;
        kettleSteam2.visible = showKettleSteam && (isKettleHotNow || boilProgress > 0.6);
    if (kettleSteam.visible) {
        const p1 = (now * 0.0014) % 0.28;
        kettleSteam.position.y = 1.25 + p1;
        kettleSteam.scale.setScalar(0.75 + p1 * 2.4);
    }
    if (kettleSteam2.visible) {
        const p2 = ((now * 0.0014) + 0.14) % 0.28;
        kettleSteam2.position.y = 1.25 + p2;
        kettleSteam2.scale.setScalar(0.65 + p2 * 2.2);
    }

    // Animasi Penanak Nasi / Magic Com (8 detik -> Warm 15/15!)
    rcSteamMesh.visible = runtime.riceCooking;
    if (rcSteamMesh.visible) {
        const rp1 = (now * 0.0011) % 0.22;
        rcSteamMesh.position.y = 0.36 + rp1;
        rcSteamMesh.scale.setScalar(0.65 + rp1 * 2.0);
    }
    if (runtime.riceCooking) {
        runtime.riceTimer -= dt;
        if (runtime.riceTimer <= 0) {
            const maxCap = getMaxRiceCapacity();
            runtime.riceCooking = false;
            runtime.riceReady = false;
            runtime.riceStage = 0;
            state.stock.nasi = maxCap;
            state.riceStale = false;
            state.missions.restocked += maxCap;
            runtime.prepRice = true;
            playSfx("clean");
            syncWarungPrepVisuals();
            spawnFloatPop(`🍚 WARM ${maxCap}/${maxCap}!`, "#4ade80");
            toast(`🟢 KLIK! Nasi matang sempurna — lampu Magic Com berpindah ke Mode WARM (${maxCap}/${maxCap} porsi Segar)!`);
            checkMissionRewards(); saveGame(); updateHud();
            if (runtime.tutorialActive) syncTutorialProgress(false);
        }
    }

        // Animasi Partikel Hujan 3D saat Cuaca Hujan!
        if (typeof rainSystem !== "undefined" && rainSystem.visible) {
            const rAttr = rainGeo.attributes.position;
            const rArr = rAttr.array;
            for (let i = 0; i < RAIN_COUNT; i++) {
                rArr[i * 3 + 1] -= dt * 13.5;
                rArr[i * 3] -= dt * 1.4;
                if (rArr[i * 3 + 1] < 0.05) {
                    rArr[i * 3 + 1] = 12 + Math.random() * 3;
                    let rx = (Math.random() - 0.5) * 34;
                    let rz = (Math.random() - 0.5) * 28 - 4;
                    if (rx > -4.2 && rx < 4.2 && rz > -1.2 && rz < 4.0) rz -= 6.5;
                    rArr[i * 3] = rx;
                    rArr[i * 3 + 2] = rz;
                }
            }
            rAttr.needsUpdate = true;
        }

        // Animasi Partikel Asap/Uap Wajan saat Menggoreng!
        if (typeof wokSmokePuffs !== "undefined") {
            wokSmokePuffs.forEach(p => {
                p.mesh.visible = runtime.wokCooking;
                if (runtime.wokCooking) {
                    p.phase = (p.phase + dt * 0.72) % 1;
                    p.mesh.position.set(-2.04 + Math.sin(now * 0.004 + p.phase * 6) * 0.08, 1.20 + p.phase * 0.78, 3.08);
                    p.mesh.scale.setScalar(0.6 + p.phase * 1.35);
                    p.mesh.material.opacity = (1 - p.phase) * 0.45;
                }
            });
        }

        if (runtime.wokCooking) {
            const fl = 0.88 + Math.sin(now * 0.03) * 0.16;
            wokFlameMesh.scale.set(fl, 1, fl);
        }
    wokFoodGrp.visible = runtime.wokCooking || runtime.wokReady;
    if (wokFoodGrp.visible) {
        const col = runtime.wokItem === "lauk_ayam" ? 0x9a3412
            : runtime.wokItem === "lauk_telur" ? 0xdc2626
                : runtime.wokItem === "lauk_orek" ? 0x15803d
                    : 0xd97706;
        wokFoodMat.color.setHex(runtime.wokReady ? col : 0xfbbf24);
        wokFoodGrp.position.y = 1.11 + (runtime.wokCooking ? Math.sin(now * 0.025) * 0.012 : 0);
        wokFoodGrp.rotation.y += dt * (runtime.wokCooking ? 0.9 : 0);
    }

    if (runtime.wokCooking) {
        runtime.wokTimer -= dt;
        if (runtime.wokTimer <= 0) {
            runtime.wokCooking = false;
            runtime.wokReady = true;
            const wi = ITEMS[runtime.wokItem] || ITEMS.lauk_ayam;
            playSfx("clean");
            toast(`🔥 ${wi.name} di wajan sudah matang! Segera angkat [E]`);
            if (runtime.tutorialActive) syncTutorialProgress(false);
        }
    }

    if (runtime.busyAction) {
        runtime.busyAction.timer += dt;
        const pct = Math.min(100, (runtime.busyAction.timer / runtime.busyAction.duration) * 100);
        document.getElementById("actionProgressFill").style.width = pct + "%";
        if (runtime.busyAction.timer >= runtime.busyAction.duration) {
            const cb = runtime.busyAction.onDone;
            runtime.busyAction = null;
            document.getElementById("actionProgressBox").classList.add("hidden");
            if (cb) cb();
        }
    }

    if (runtime.turnLeft) runtime.yaw += dt * 1.9;
    if (runtime.turnRight) runtime.yaw -= dt * 1.9;

        pollGamepad(dt);
        // Gerak & Sprint (Keyboard WASD + Analog Joystick 360 Android + Gamepad + Sepatu Lari +30% & Motor Bebek +20%)
        const joyX = (runtime.joyX || 0) + (runtime.gpMoveX || 0), joyY = (runtime.joyY || 0) + (runtime.gpMoveY || 0);
        const joyMag = Math.min(1, Math.hypot(joyX, joyY));
        const isSprinting = (runtime.keys["shift"] || runtime.mobileSprint || runtime.gpSprint || joyMag > 0.94) && state.energy > 5;
        const insideWarungNow = runtime.camPos.x > -3.9 && runtime.camPos.x < 3.9 && runtime.camPos.z > -1.3 && runtime.camPos.z < 3.6;
        const outsideBonus = (!insideWarungNow && state.upgrades && state.upgrades.motor_bebek) ? 1.20 : 1.0;
        const baseSpd = (state.upgrades.sepatu ? 3.9 : 3.0) * outsideBonus;
        const analogScale = (joyMag > 0.08 && !runtime.keys["w"] && !runtime.keys["s"] && !runtime.keys["a"] && !runtime.keys["d"]) ? Math.max(0.35, joyMag) : 1.0;
        const speed = baseSpd * analogScale * (isSprinting ? 1.55 : 1.0) * dt;

        let moveX = 0, moveZ = 0;
        const fx = -Math.sin(runtime.yaw), fz = -Math.cos(runtime.yaw);
        const rx = Math.cos(runtime.yaw), rz = -Math.sin(runtime.yaw);
        if (runtime.keys["w"] || runtime.keys["arrowup"]) { moveX += fx; moveZ += fz; }
        if (runtime.keys["s"] || runtime.keys["arrowdown"]) { moveX -= fx; moveZ -= fz; }
        if (runtime.keys["a"] || runtime.keys["arrowleft"]) { moveX -= rx; moveZ -= rz; }
        if (runtime.keys["d"] || runtime.keys["arrowright"]) { moveX += rx; moveZ += rz; }
        if (joyMag > 0.08) {
            moveX += fx * (-joyY) + rx * joyX;
            moveZ += fz * (-joyY) + rz * joyX;
        }

    const moving = (moveX !== 0 || moveZ !== 0) && !runtime.busyAction;
    if (moving) {
        const len = Math.hypot(moveX, moveZ) || 1;
        const dx = (moveX / len) * speed, dz = (moveZ / len) * speed;
        if (canMoveTo(runtime.camPos.x + dx, runtime.camPos.z)) runtime.camPos.x += dx;
        if (canMoveTo(runtime.camPos.x, runtime.camPos.z + dz)) runtime.camPos.z += dz;
        if (isSprinting) state.energy = Math.max(0, state.energy - dt * 16);
    } else {
        state.energy = Math.min(100, state.energy + dt * 9.5);
    }

    runtime.bobPhase += dt * (moving ? (isSprinting ? 13 : 9) : 1.8);
    camera.up.set(0, 1, 0);
    camera.position.set(runtime.camPos.x, runtime.camPos.y + Math.sin(runtime.bobPhase) * (moving ? 0.035 : 0.006), runtime.camPos.z);
    camera.rotation.set(runtime.pitch, runtime.yaw, 0, "YXZ");

        if (!runtime.tutorialActive) {
            if (state.minute < 1380) {
                state.minute = Math.min(1380, state.minute + dt * 2.4);
            }
            updateCrowdPhase(dt);
            // Transisi pencahayaan pagi -> siang -> senja -> malam + cuaca setiap 0.5 detik!
            atmosTimer += dt;
            if (atmosTimer >= 0.5) {
                atmosTimer = 0;
                applyEnvironmentLighting(runtime.forceNight);
            }
            // Peluang hujan sore dinamis pukul 15:00 di hari biasa
            if (state.minute >= 900 && !runtime.afternoonWeatherChecked && state.weather === "cerah" && state.day >= 2) {
                runtime.afternoonWeatherChecked = true;
                if (Math.random() < 0.28) {
                    state.weather = "hujan";
                    applyEnvironmentLighting(runtime.forceNight);
                    toast("🌧️ Hujan sore mulai turun! Pelanggan bakal banyak pesan Mie, Kopi Panas & Teh Manis!");
                }
            }
            if (state.minute >= 1260 && !runtime.nightCloseWarned) {
            runtime.nightCloseWarned = true;
            playSfx("clean");
            toast("🌙 Pukul 21:00 malam! Pelanggan baru berhenti datang — tutup warung manual untuk Laporan Harian, atau warung otomatis tutup pukul 23:00!", "warn");
        }
        if (state.minute >= 1380) {
            toast("🕚 Pukul 23:00 malam! Warung otomatis ditutup & berlanjut ke hari berikutnya!");
            window.nextDay();
        }

            // 1. Durasi Hangat Realistis per Lauk (Gorengan 55s, Telur 75s, Orek 105s, Ayam 120s) + Display Warmer (2x awet, min 50%) + Sayur Tumis > 6 jam (150s) layu/basi!
            if (runtime.warungOpen && state.laukWarmth) {
                if (!state.laukStale) state.laukStale = { lauk_ayam: false, lauk_telur: false, lauk_orek: false, gorengan: false };
                if (!state.laukAge) state.laukAge = { lauk_ayam: 0, lauk_telur: 0, lauk_orek: 0, gorengan: 0 };
                const hasWarmer = Boolean(state.upgrades && state.upgrades.display_warmer);
                const floorWarm = hasWarmer ? 50 : 0;
                ["lauk_ayam", "lauk_telur", "lauk_orek", "gorengan"].forEach(k => {
                    if ((state.stock[k] || 0) > 0 && !state.laukStale[k]) {
                        const dur = LAUK_WARM_DURATION[k] || 90;
                        const rate = (100 / dur) * (hasWarmer ? 0.5 : 1.0);
                        state.laukWarmth[k] = Math.max(floorWarm, ((state.laukWarmth[k] ?? 100) - rate * dt));
                        state.laukAge[k] = (state.laukAge[k] || 0) + dt;
                        // Khusus Sayur Tumis / Orek: lewat 240 detik (4 menit) tanpa habis bisa layu/basi!
                        if (k === "lauk_orek" && state.laukAge[k] >= 240) {
                            state.laukStale[k] = true;
                            state.laukWarmth[k] = 0;
                            toast("🤢 Tempe & Sayur Tumis sudah lewat 6 jam & layu/basi! Angkat [E] lalu buang ke Tempat Sampah [R].", "warn");
                        }
                    }
                });
            }

        // 2. Asisten Masak & Etalase (Mbak Sari): AI otomatis goreng lauk jika stok nampan menipis (<= 2 porsi)!
        if (runtime.warungOpen && state.upgrades && state.upgrades.cook_assistant && !runtime.wokCooking && !runtime.wokReady && (state.raw?.lauk || 0) > 0) {
            runtime.sariTimer += dt;
            const sariInterval = state.upgrades.wajan_pro ? 6.0 : 9.0;
            if (runtime.sariTimer >= sariInterval) {
                runtime.sariTimer = 0;
                    const lowTray = ["lauk_ayam", "lauk_telur", "lauk_orek", "gorengan"].find(k => (state.stock[k] || 0) <= 2 && !(state.laukStale && state.laukStale[k]));
                    if (lowTray) {
                        const takeP = Math.min(5, state.raw.lauk || 0);
                        const outY = takeP + (state.upgrades.wajan_pro ? 2 : 0);
                        state.raw.lauk = Math.max(0, (state.raw.lauk || 0) - takeP);
                        state.stock[lowTray] = (state.stock[lowTray] || 0) + outY;
                        if (!state.laukWarmth) state.laukWarmth = {};
                        state.laukWarmth[lowTray] = 100;
                        if (state.laukStale) state.laukStale[lowTray] = false;
                    state.missions.restocked += outY;
                    playSfx("clean");
                    syncWarungPrepVisuals();
                    toast(`👩‍🍳 Mbak Sari otomatis menggoreng +${outY} porsi ${ITEMS[lowTray].name} ke Etalase!`);
                    saveGame(); updateHud();
                }
            }
        }

        // 3. CCTV & Papan Peringatan: cegah kejadian pelanggan kabur tanpa bayar (ngeloyor) saat warung sedang ramai!
        if (runtime.warungOpen && runtime.crowdPhase === "ramai" && runtime.diningCustomers.length > 0) {
            runtime.ngeloyorCheckTimer -= dt;
            if (runtime.ngeloyorCheckTimer <= 0) {
                runtime.ngeloyorCheckTimer = 26 + Math.random() * 14;
                if (Math.random() < 0.25) {
                    if (state.upgrades && state.upgrades.cctv_guard) {
                        toast("📹 CCTV & Papan Peringatan mencegah pelanggan nakal kabur tanpa bayar!");
                    } else {
                        const loss = Math.min(state.saldo, 10000);
                            state.saldo = state.saldo - loss;
                        playSfx("error");
                        spawnFloatPop(`🚨 Ngeloyor -${rp(loss)}!`, "#ef4444");
                        toast(`🚨 Pelanggan nakal kabur tanpa bayar saat jam ramai (-${rp(loss)})! Pasang CCTV di Mesin Kasir untuk mencegahnya!`, "bad");
                        saveGame(); updateHud();
                    }
                }
            }
        }
    }

    const tSec = now * 0.001;
    pakHaji.position.y = Math.sin(tSec * 2.4) * 0.015;
    if (pakHaji.userData.arms) {
        const distHaji = Math.hypot(runtime.camPos.x - (-6.5), runtime.camPos.z - (-12.5));
        pakHaji.userData.arms[1].rotation.x = distHaji < 5.5 ? -1.2 + Math.sin(tSec * 7) * 0.35 : Math.sin(tSec * 1.8) * 0.08;
    }

        // Driver Ojol Online + Motor Ojol 3D (Aktif setelah beli Tablet Order Online di Level 25)
        const hasOnlineTablet = Boolean(state.upgrades && state.upgrades.tablet_online);
        const ooCard = document.getElementById("onlineOrderCard");
        if (!hasOnlineTablet) {
            ojolVehicle.visible = false;
            if (ooCard) ooCard.classList.add("hidden");
        } else {
            const oj = runtime.ojol;
            if (oj.state === "idle") {
                ojolVehicle.visible = false;
                if (ooCard) ooCard.classList.add("hidden");
                if (state.tabletOnlineActive && runtime.warungOpen && !runtime.tutorialActive) {
                    oj.timer -= dt;
                    if (oj.timer <= 0) {
                        generateOjolOrder();
                        oj.state = "returning";
                        ojolVehicle.position.set(42, 0, -5.45);
                        ojolVehicle.visible = true;
                        updateHud();
                    }
                }
            } else if (oj.state === "returning") {
                ojolVehicle.visible = true;
                ojolBikeGrp.rotation.z = 0;
                ojolBikeGrp.position.y = Math.sin(tSec * 30) * 0.008;
                ojolNpc.position.set(0, 0.24 + Math.sin(tSec * 30) * 0.008, -0.10);
                ojolNpc.rotation.y = 0;
                if (ojolNpc.userData.legs) {
                    ojolNpc.userData.legs[0].rotation.x = -0.82;
                    ojolNpc.userData.legs[1].rotation.x = -0.82;
                }
                if (ojolNpc.userData.arms) {
                    ojolNpc.userData.arms[0].rotation.x = -1.08;
                    ojolNpc.userData.arms[1].rotation.x = -1.08;
                }
                const targetX = ojolVehicle.position.x > 5.2 ? 4.8 : 4.25;
                const targetZ = ojolVehicle.position.x > 5.2 ? -5.45 : -3.35;
                const dx = targetX - ojolVehicle.position.x, dz = targetZ - ojolVehicle.position.z;
                const dist = Math.hypot(dx, dz);
                const distPark = Math.hypot(4.25 - ojolVehicle.position.x, -3.35 - ojolVehicle.position.z);
                if (distPark > 0.24 && dist > 0.05) {
                    const spd = ojolVehicle.position.x > 6.5 ? 9.5 : 5.5;
                    ojolVehicle.position.x += (dx / dist) * dt * spd;
                    ojolVehicle.position.z += (dz / dist) * dt * spd;
                    ojolVehicle.rotation.y = Math.atan2(dx, dz);
                    ojolWheels.forEach(w => { w.rotation.x += dt * (spd * 2.2); });
                } else {
                    oj.state = "waiting";
                    ojolVehicle.position.set(4.25, 0, -3.35);
                    ojolVehicle.rotation.y = -0.78;
                    if (typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
                    toast(`🛵 Driver ${oj.driverName} sudah tiba di depan warung untuk mengambil ${oj.orderId}!`);
                    updateHud();
                }
            } else if (oj.state === "waiting") {
                ojolVehicle.visible = true;
                ojolVehicle.position.set(4.25, 0, -3.35);
                ojolVehicle.rotation.y = -0.78;
                ojolBikeGrp.position.y = 0;
                ojolBikeGrp.rotation.z = 0.06;
                ojolNpc.position.set(-0.62, Math.sin(tSec * 3.1) * 0.015, 0.08);
                ojolNpc.rotation.y = 0.15 + Math.sin(tSec * 1.2) * 0.18;
                animateCharacterWalk(ojolNpc, 0, false);
                if (ojolNpc.userData.legs) {
                    ojolNpc.userData.legs[0].rotation.x = 0;
                    ojolNpc.userData.legs[1].rotation.x = 0;
                }
                if (ojolNpc.userData.arms) {
                    ojolNpc.userData.arms[0].rotation.x = 0;
                    ojolNpc.userData.arms[1].rotation.x = -0.75 + Math.sin(tSec * 4.5) * 0.12;
                }
                if (!runtime.tutorialActive && runtime.warungOpen) {
                    oj.timer -= dt;
                    if (oj.timer <= 0) {
                        playSfx("error");
                        runtime.combo = 0;
                        state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.20) * 100) / 100);
                        loseXp(30, "Order Online Hangus");
                        runtime.holdingOnlineBag = null;
                        oj.packedItems = [];
                        oj.bagSealed = false;
                        if (typeof opBagGrp !== "undefined") opBagGrp.visible = false;
                        toast(`⏰ Waktu penyiapan ${oj.orderId} habis! Orderan online dibatalkan (Rating -0.2 ★, -30 EXP).`, "bad");
                        oj.state = "delivering";
                        oj.timer = 16 + Math.random() * 12;
                        if (typeof refreshOnlineTabletScreen === "function") refreshOnlineTabletScreen();
                        saveGame(); updateHud();
                    }
                }
            } else if (oj.state === "delivering") {
                ojolBikeGrp.rotation.z = 0;
                ojolBikeGrp.position.y = Math.sin(tSec * 32) * 0.008;
                ojolNpc.position.set(0, 0.24 + Math.sin(tSec * 32) * 0.008, -0.10);
                ojolNpc.rotation.y = 0;
                if (ojolNpc.userData.legs) {
                    ojolNpc.userData.legs[0].rotation.x = -0.82;
                    ojolNpc.userData.legs[1].rotation.x = -0.82;
                }
                if (ojolNpc.userData.arms) {
                    ojolNpc.userData.arms[0].rotation.x = -1.08;
                    ojolNpc.userData.arms[1].rotation.x = -1.08;
                }
                if (ojolVehicle.position.x < 46) {
                    ojolVehicle.visible = true;
                    ojolVehicle.rotation.y = Math.PI / 2;
                    ojolVehicle.position.x += dt * 9.5;
                    ojolVehicle.position.z += (-5.45 - ojolVehicle.position.z) * Math.min(1, dt * 3.8);
                    ojolWheels.forEach(w => { w.rotation.x += dt * 20; });
                } else {
                    ojolVehicle.visible = false;
                    oj.state = "idle";
                    oj.timer = 16 + Math.random() * 14;
                }
            }

            // Render Kartu Pesanan Online khusus di HUD saat order sedang aktif (returning / waiting)
            if (ooCard) {
                const showCard = (oj.state === "waiting" || oj.state === "returning") && !runtime.tutorialActive;
                ooCard.classList.toggle("hidden", !showCard);
                if (showCard) {
                    const sec = Math.max(0, Math.ceil(oj.timer));
                    const packed = oj.packedItems || [];
                    const holdBag = Boolean(runtime.holdingOnlineBag);
                    const ooKey = `${oj.orderId}|${oj.state}|${sec}|${packed.join(",")}|${oj.bagSealed ? 1 : 0}|${holdBag ? 1 : 0}`;
                    if (oj._lastCardKey !== ooKey) {
                        oj._lastCardKey = ooKey;
                        ooCard.classList.toggle("urgent", sec <= 20);
                        const remPacked = [...packed];
                        const chips = (oj.order || []).map(id => {
                            const it = ITEMS[id];
                            const pIdx = remPacked.indexOf(id);
                            const isDone = pIdx !== -1;
                            if (isDone) remPacked.splice(pIdx, 1);
                            return `<span class="fc-chip ${isDone ? "ready" : ""}">${it ? it.icon : "🍽️"} ${it ? it.name : id}${isDone ? `<span class="fc-chip-chk">✓</span>` : ""}</span>`;
                        }).join("");
                        const statusTxt = holdBag
                            ? `✅ Membawa Kantong! Serahkan ke ${oj.driverName} di depan [E]`
                            : oj.bagSealed
                                ? `🛍️ Kantong Tersegel! Ambil di Area Bungkus Online [E]`
                                : oj.state === "returning"
                                    ? `🛵 ${oj.driverName} sedang menuju warung • Kemas di Area Bungkus [E]`
                                    : `📦 Kemas item ke Area Bungkus Online (${packed.length}/${oj.order.length})`;
                        ooCard.innerHTML = `
                            <div class="oo-head">
                                <span>🛵 PESANAN ONLINE • ${oj.orderId}</span>
                                <span>⏳ ${sec} dtk</span>
                            </div>
                            <div class="oo-body">
                                <div class="oo-meta">
                                    <span>Driver: <b>${oj.driverName}</b></span>
                                    <strong style="color:#4ade80">+${rp(oj.reward)}</strong>
                                </div>
                                <div class="oo-chips">${chips}</div>
                                <div class="oo-status ${sec <= 20 ? "warn" : ""}">${statusTxt}</div>
                            </div>`;
                    }
                }
            }
        }

        // NPC Warga Random Duduk Santai di Bangku Pohon (30 - 60 detik)
        if (!runtime.benchNpc) {
            runtime.benchNpc = { mesh: null, id: null, name: "", phase: "cooldown", timer: 5, seatOffsetX: 0, walkCycle: 0, exitDir: 1 };
        }
        const bn = runtime.benchNpc;
        if (bn.phase === "cooldown") {
            bn.timer -= dt;
            if (bn.timer <= 0) {
                const activeId = runtime.activeCustomer ? runtime.activeCustomer.id : null;
                const candidates = CUSTOMER_POOL.filter(c => c.id !== activeId);
                const pick = (candidates.length ? candidates : CUSTOMER_POOL)[Math.floor(Math.random() * (candidates.length || CUSTOMER_POOL.length))];
                const fromRight = Math.random() < 0.5;
                const mesh = buildCharacterMesh(pick.id);
                mesh.position.set(fromRight ? 20 : -14, 0, -4.15);
                passersbyRoot.add(mesh);
                bn.mesh = mesh;
                bn.id = pick.id;
                bn.name = pick.name;
                bn.seatOffsetX = [-0.36, 0, 0.36][Math.floor(Math.random() * 3)];
                bn.exitDir = fromRight ? -1 : 1;
                bn.walkCycle = 0;
                bn.phase = "walking_to_bench";
            }
        } else if (bn.phase === "walking_to_bench" && bn.mesh) {
            const bx = 7.55 + bn.seatOffsetX;
            const bz = Math.abs(bn.mesh.position.x - bx) > 0.8 ? -4.15 : -3.48;
            const dx = bx - bn.mesh.position.x, dz = bz - bn.mesh.position.z;
            const dist = Math.hypot(dx, dz);
            const distSeat = Math.hypot(bx - bn.mesh.position.x, -3.48 - bn.mesh.position.z);
            if (distSeat > 0.16 && dist > 0.05) {
                bn.mesh.position.x += (dx / dist) * dt * 2.1;
                bn.mesh.position.z += (dz / dist) * dt * 2.1;
                bn.mesh.rotation.y = Math.atan2(dx, dz);
                bn.walkCycle += dt * 8.5;
                bn.mesh.position.y = Math.abs(Math.sin(bn.walkCycle)) * 0.03;
                animateCharacterWalk(bn.mesh, bn.walkCycle, true);
            } else {
                bn.phase = "sitting";
                bn.timer = 30 + Math.random() * 30; // Duduk santai 30 - 60 detik!
                bn.mesh.position.set(bx, -0.29, -3.18);
                bn.mesh.rotation.y = Math.PI;
                setCharacterSeated(bn.mesh, true);
            }
        } else if (bn.phase === "sitting" && bn.mesh) {
            bn.timer -= dt;
            bn.mesh.position.y = -0.29 + Math.sin(tSec * 2.4) * 0.008;
            bn.mesh.rotation.y = Math.PI + Math.sin(tSec * 0.7) * 0.08;
            if (bn.mesh.userData.legs) {
                bn.mesh.userData.legs[0].rotation.x = -1.42;
                bn.mesh.userData.legs[1].rotation.x = -1.42;
            }
            if (bn.mesh.userData.arms) {
                bn.mesh.userData.arms[0].rotation.x = -0.55 + Math.sin(tSec * 1.4) * 0.05;
                bn.mesh.userData.arms[1].rotation.x = -0.55 + Math.cos(tSec * 1.2) * 0.05;
            }
            if (bn.timer <= 0) {
                setCharacterSeated(bn.mesh, false);
                bn.mesh.position.set(7.55 + bn.seatOffsetX, 0, -3.55);
                bn.walkCycle = 0;
                bn.phase = "leaving";
            }
        } else if (bn.phase === "leaving" && bn.mesh) {
            const exitX = bn.exitDir > 0 ? 22 : -16;
            const dx = exitX - bn.mesh.position.x, dz = -4.15 - bn.mesh.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.4) {
                bn.mesh.position.x += (dx / dist) * dt * 2.15;
                bn.mesh.position.z += (dz / dist) * dt * 2.15;
                bn.mesh.rotation.y = Math.atan2(dx, dz);
                bn.walkCycle += dt * 8.5;
                bn.mesh.position.y = Math.abs(Math.sin(bn.walkCycle)) * 0.03;
                animateCharacterWalk(bn.mesh, bn.walkCycle, true);
            } else {
                passersbyRoot.remove(bn.mesh);
                bn.mesh = null;
                bn.name = "";
                bn.phase = "cooldown";
                bn.timer = 10 + Math.random() * 12;
            }
        }

    // Animasi 3D Mas Udin (Karyawan Kebersihan)
    if (state.upgrades && state.upgrades.cleaner) {
        cleanerNpc.visible = true;
        const cl = runtime.cleaner;
        cleanerHeldDirtyGrp.visible = cl.carrying === "dirty";
        cleanerHeldCleanGrp.visible = cl.carrying === "clean";

        if (cl.waypoints.length > 0) {
            const wp = cl.waypoints[0];
            const cdx = wp.x - cleanerNpc.position.x, cdz = wp.z - cleanerNpc.position.z;
            const cdist = Math.hypot(cdx, cdz);
            if (cdist > 0.14) {
                const spd = 2.45;
                cleanerNpc.position.x += (cdx / cdist) * dt * spd;
                cleanerNpc.position.z += (cdz / cdist) * dt * spd;
                cleanerNpc.rotation.y = Math.atan2(cdx, cdz);
                cl.walkCycle += dt * 10;
                cleanerNpc.position.y = Math.abs(Math.sin(cl.walkCycle)) * 0.032;
                animateCharacterWalk(cleanerNpc, cl.walkCycle, true);
                if (cl.carrying && cleanerNpc.userData.arms) {
                    cleanerNpc.userData.arms[0].rotation.x = -0.88;
                    cleanerNpc.userData.arms[1].rotation.x = -0.88;
                }
            } else {
                cleanerNpc.position.set(wp.x, 0, wp.z);
                cl.waypoints.shift();
                if (cl.waypoints.length === 0) {
                    animateCharacterWalk(cleanerNpc, 0, false);
                    if (cl.state === "to_table") {
                        cl.state = "picking";
                        cl.timer = 0.85;
                    } else if (cl.state === "to_sink") {
                        cl.state = "washing";
                        cl.timer = state.upgrades.wastafel_pro ? 0.9 : 1.7;
                    } else if (cl.state === "to_rack") {
                        cl.state = "placing";
                        cl.timer = 0.75;
                    } else if (cl.state === "to_standby") {
                        cl.state = "idle";
                        cleanerNpc.rotation.y = -0.35;
                    }
                }
            }
        } else if (cl.state === "idle") {
            cleanerNpc.position.y = Math.sin(tSec * 2.5) * 0.014;
            animateCharacterWalk(cleanerNpc, 0, false);
            const dirtyTbl = DINING_TABLES.find(t => t.dirty && !t.occupant);
            if (dirtyTbl) {
                cl.targetTable = dirtyTbl;
                cl.state = "to_table";
                const wps = [];
                if (cleanerNpc.position.z > -0.9) {
                    wps.push({ x: 2.92, z: 0.22 }, { x: 2.92, z: -1.65 });
                }
                if (dirtyTbl.idx === 2) {
                    wps.push({ x: 0.4, z: -1.82 }, { x: -2.55, z: -1.85 }, { x: -2.65, z: -2.25 });
                } else if (dirtyTbl.idx === 1) {
                    wps.push({ x: 4.05, z: -1.30 });
                } else {
                    wps.push({ x: dirtyTbl.x, z: dirtyTbl.z + 0.68 });
                }
                cl.waypoints = wps;
            } else if (runtime.miePotInSink) {
                cl.targetTable = null;
                cl.state = "to_sink";
                const wps = [];
                if (cleanerNpc.position.z < 0.2) {
                    wps.push({ x: 2.92, z: -1.22 }, { x: 2.92, z: 0.22 });
                }
                wps.push({ x: 2.92, z: 2.12 }, { x: 1.95, z: 2.12 });
                cl.waypoints = wps;
            }
        } else if (cl.state === "picking") {
            const tbl = cl.targetTable;
            if (tbl) cleanerNpc.rotation.y = Math.atan2(tbl.x - cleanerNpc.position.x, tbl.z - cleanerNpc.position.z);
            if (cleanerNpc.userData.arms) {
                cleanerNpc.userData.arms[0].rotation.x = -0.95 + Math.sin(tSec * 9) * 0.2;
                cleanerNpc.userData.arms[1].rotation.x = -0.95 - Math.sin(tSec * 9) * 0.2;
            }
            cl.timer -= dt;
            if (cl.timer <= 0) {
                if (tbl && tbl.dirty && !tbl.occupant) {
                    tbl.dirty = false;
                    tbl.messGrp.visible = false;
                    runtime.tableDirty = countDirtyTables() > 0;
                    cl.carrying = "dirty";
                    playSfx("pickup");
                    cl.state = "to_sink";
                    const wps = [];
                    if (tbl.idx === 2) wps.push({ x: -2.55, z: -1.85 }, { x: 0.4, z: -1.82 });
                    wps.push(
                        { x: 2.92, z: -1.55 },
                        { x: 2.92, z: 0.22 },
                        { x: 2.92, z: 2.12 },
                        { x: 1.95, z: 2.12 }
                    );
                    cl.waypoints = wps;
                    updateHud();
                } else {
                    cl.targetTable = null;
                    cl.carrying = null;
                    cl.state = "to_standby";
                    cl.waypoints = [{ x: 2.92, z: -1.22 }];
                }
            }
        } else if (cl.state === "washing") {
            cleanerNpc.rotation.y = 0;
            if (cleanerNpc.userData.arms) {
                cleanerNpc.userData.arms[0].rotation.x = -0.92 + Math.sin(tSec * 13) * 0.24;
                cleanerNpc.userData.arms[1].rotation.x = -0.92 - Math.sin(tSec * 13) * 0.24;
            }
            cl.timer -= dt;
            if (cl.timer <= 0) {
                if (runtime.miePotInSink) {
                    runtime.miePotInSink = false;
                    runtime.miePotDirty = false;
                }
                playSfx("clean");
                if (cl.carrying === "dirty") {
                    cl.carrying = "clean";
                    cl.state = "to_rack";
                    cl.waypoints = [{ x: 0.85, z: 2.12 }];
                } else {
                    cl.carrying = null;
                    cl.state = "to_standby";
                    cl.waypoints = [{ x: 2.92, z: 2.12 }, { x: 2.92, z: 0.22 }, { x: 2.92, z: -1.22 }];
                }
                syncWarungPrepVisuals();
                updateHud();
            }
        } else if (cl.state === "placing") {
            cleanerNpc.rotation.y = 0;
            if (cleanerNpc.userData.arms) {
                cleanerNpc.userData.arms[0].rotation.x = -0.95;
                cleanerNpc.userData.arms[1].rotation.x = -0.95;
            }
            cl.timer -= dt;
            if (cl.timer <= 0) {
                cl.carrying = null;
                runtime.cleanPlatesOnRack = Math.min(6, runtime.cleanPlatesOnRack + 1);
                runtime.cleanGlassesOnRack = Math.min(6, runtime.cleanGlassesOnRack + 1);
                syncDishRackVisuals();
                syncWarungPrepVisuals();
                state.missions.cleaned += 1;
                checkMissionRewards();
                playSfx("clean");
                toast("🧹 Mas Udin selesai mencuci & menaruh piring + gelas bersih kembali ke Rak!");
                saveGame(); updateHud();
                const nextDirty = DINING_TABLES.find(t => t.dirty && !t.occupant);
                if (nextDirty) {
                    cl.targetTable = nextDirty;
                    cl.state = "to_table";
                    const wps = [{ x: 2.92, z: 2.12 }, { x: 2.92, z: 0.22 }, { x: 2.92, z: -1.65 }];
                    if (nextDirty.idx === 2) {
                        wps.push({ x: 0.4, z: -1.82 }, { x: -2.55, z: -1.85 }, { x: -2.65, z: -2.25 });
                    } else if (nextDirty.idx === 1) {
                        wps.push({ x: 4.05, z: -1.30 });
                    } else {
                        wps.push({ x: nextDirty.x, z: nextDirty.z + 0.68 });
                    }
                    cl.waypoints = wps;
                } else {
                    cl.targetTable = null;
                    cl.state = "to_standby";
                    cl.waypoints = [{ x: 2.92, z: 2.12 }, { x: 2.92, z: 0.22 }, { x: 2.92, z: -1.22 }];
                }
            }
        }
    }

    // Animasi Pelanggan Makan di 4 Meja Teras
    const dTag = document.getElementById("diningTag");
    let nearestDiner = null, nearestDist = 16;
    for (let i = runtime.diningCustomers.length - 1; i >= 0; i--) {
        const dc = runtime.diningCustomers[i];
        const tbl = dc.table;
        if (dc.phase === "to_table") {
            const dx = tbl.seatX - dc.mesh.position.x, dz = tbl.seatZ - dc.mesh.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.16) {
                dc.mesh.position.x += (dx / dist) * dt * 2.1;
                dc.mesh.position.z += (dz / dist) * dt * 2.1;
                dc.mesh.rotation.y = Math.atan2(dx, dz);
                dc.walkCycle += dt * 9;
                dc.mesh.position.y = Math.abs(Math.sin(dc.walkCycle)) * 0.03;
                animateCharacterWalk(dc.mesh, dc.walkCycle, true);
            } else {
                dc.phase = "eating";
                dc.mesh.position.set(tbl.seatX, -0.34, tbl.seatZ);
                dc.mesh.rotation.y = tbl.seatRot;
                setCharacterSeated(dc.mesh, true);
                if (tbl.eatingMealGrp) {
                    tbl.eatingMealGrp.visible = true;
                    if (tbl.eatFood) tbl.eatFood.scale.set(1.05, 0.55, 1.05);
                    if (tbl.eatDrinkLiquid) {
                        const isKopi = dc.order && dc.order.includes("kopi");
                        tbl.eatDrinkLiquid.material.color.setHex(isKopi ? 0x29140a : 0xb45309);
                        tbl.eatDrinkLiquid.scale.y = 1.0;
                    }
                }
            }
        } else {
            dc.eatTimer -= dt;
            const remainRatio = Math.max(0.18, Math.min(1, dc.eatTimer / (dc.maxEatTimer || 11)));
            dc.mesh.position.y = -0.34 + Math.sin(tSec * 4.5 + i) * 0.012;
            if (dc.mesh.userData.legs) {
                dc.mesh.userData.legs[0].rotation.x = -1.42;
                dc.mesh.userData.legs[1].rotation.x = -1.42;
            }
            if (dc.mesh.userData.arms) {
                dc.mesh.userData.arms[0].rotation.x = -0.75 + Math.sin(tSec * 2.2 + i) * 0.05;
                dc.mesh.userData.arms[1].rotation.x = -1.02 + Math.sin(tSec * 5.2 + i) * 0.42;
            }
            if (tbl.eatFood) {
                tbl.eatFood.scale.set(1.05 * (0.45 + 0.55 * remainRatio), 0.55 * remainRatio, 1.05 * (0.45 + 0.55 * remainRatio));
            }
            if (tbl.eatDrinkLiquid) tbl.eatDrinkLiquid.scale.y = remainRatio;
            const distCam = camera.position.distanceTo(dc.mesh.position);
            if (distCam < nearestDist) { nearestDist = distCam; nearestDiner = dc; }

            if (dc.eatTimer <= 0) {
                tbl.occupant = null;
                tbl.dirty = true;
                if (tbl.eatingMealGrp) tbl.eatingMealGrp.visible = false;
                tbl.messGrp.visible = true;
                runtime.tableDirty = true;
                setCharacterSeated(dc.mesh, false);
                runtime.departingCustomers.push({
                    mesh: dc.mesh,
                    dir: Math.random() < 0.5 ? -1 : 1,
                    phase: "to_road",
                    walkCycle: 0
                });
                runtime.diningCustomers.splice(i, 1);
                toast(`🍽️ ${dc.name} selesai makan di ${tbl.name}! Bereskan piring kotor & cuci di dapur.`);
                updateHud();
            }
        }
    }
    if (nearestDiner) {
        const dPos = nearestDiner.mesh.position.clone();
        dPos.y += 1.88;
        dPos.project(camera);
        if (dPos.z < 1) {
            const sx = Math.max(125, Math.min(window.innerWidth - 125, (dPos.x * 0.5 + 0.5) * window.innerWidth));
            const sy = Math.max(90, Math.min(window.innerHeight - 80, (-dPos.y * 0.5 + 0.5) * window.innerHeight));
            const pct = Math.max(0, Math.min(100, Math.round((1 - nearestDiner.eatTimer / (nearestDiner.maxEatTimer || 11)) * 100)));
            const menuTxt = (nearestDiner.order && nearestDiner.order.length > 0)
                ? nearestDiner.order.map(id => `${ITEMS[id]?.icon || "🍽️"} ${ITEMS[id]?.name || id}`).join(" + ")
                : "🍽️ Hidangan Warung";
            dTag.classList.remove("hidden");
            dTag.style.left = sx + "px";
            dTag.style.top = sy + "px";
            dTag.innerHTML = `
                <div class="dc-head">
                    <span class="dc-name">🍽️ ${nearestDiner.name}</span>
                    <span class="dc-badge">Meja ${nearestDiner.table.idx + 1}</span>
                </div>
                <div class="dc-menu">${menuTxt}</div>
                <div class="dc-prog-row">
                    <div class="dc-bar-track"><div class="dc-bar-fill" style="width:${pct}%"></div></div>
                    <span class="dc-time">${Math.ceil(nearestDiner.eatTimer)} dtk</span>
                </div>
            `;
        } else dTag.classList.add("hidden");
    } else {
        dTag.classList.add("hidden");
    }

    // Animasi Pelanggan Pulang
    for (let i = runtime.departingCustomers.length - 1; i >= 0; i--) {
        const dc = runtime.departingCustomers[i];
        dc.walkCycle += dt * 10;
        animateCharacterWalk(dc.mesh, dc.walkCycle, true);
        dc.mesh.position.y = Math.abs(Math.sin(dc.walkCycle)) * 0.035;
        if (dc.phase === "to_road") {
            dc.mesh.rotation.y = Math.PI;
            dc.mesh.position.z -= dt * 2.2;
            if (dc.mesh.position.z <= -4.5) dc.phase = "along_road";
        } else {
            dc.mesh.rotation.y = dc.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
            dc.mesh.position.x += dc.dir * dt * 2.4;
            if (Math.abs(dc.mesh.position.x) > 18) {
                customerRoot.remove(dc.mesh);
                runtime.departingCustomers.splice(i, 1);
            }
        }
    }

    // Antrean Pelanggan
    if (runtime.warungOpen && !runtime.tutorialActive && runtime.activeCustomer && state.minute < 1260) {
        runtime.queueSpawnTimer -= dt;
        if (runtime.queueSpawnTimer <= 0) {
            spawnQueuedCustomer();
            runtime.queueSpawnTimer = runtime.crowdPhase === "ramai"
                ? (5.5 + Math.random() * 4.0)
                : runtime.crowdPhase === "normal"
                    ? (10.0 + Math.random() * 6.0)
                    : (18.0 + Math.random() * 8.0);
        }
    }
    for (let i = runtime.customerQueue.length - 1; i >= 0; i--) {
        const q = runtime.customerQueue[i];
        const sp = q.spot;
        if (!q.arrived) {
            const dx = sp.x - q.mesh.position.x, dz = sp.z - q.mesh.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.14) {
                q.mesh.position.x += (dx / dist) * dt * 2.0;
                q.mesh.position.z += (dz / dist) * dt * 2.0;
                q.mesh.rotation.y = Math.atan2(dx, dz);
                q.walkCycle += dt * 9;
                q.mesh.position.y = Math.abs(Math.sin(q.walkCycle)) * 0.03;
                animateCharacterWalk(q.mesh, q.walkCycle, true);
            } else {
                q.arrived = true;
                q.mesh.rotation.y = 0;
                if (sp.type === "sit") {
                    q.mesh.position.set(sp.x, -0.34, sp.z);
                    setCharacterSeated(q.mesh, true);
                } else {
                    q.mesh.position.set(sp.x, 0, sp.z);
                    animateCharacterWalk(q.mesh, 0, false);
                }
            }
        } else {
            q.waitTimer -= dt * getPatienceDrainMultiplier();
            const impatientQ = q.waitTimer < 30;
            if (sp.type === "sit") {
                q.mesh.position.y = -0.34 + Math.sin(tSec * (impatientQ ? 6.5 : 2.4) + i) * 0.008;
                q.mesh.rotation.y = Math.sin(tSec * (impatientQ ? 4.5 : 1.1) + i) * (impatientQ ? 0.14 : 0.08);
            } else {
                q.mesh.position.y = Math.sin(tSec * (impatientQ ? 6.5 : 2.6) + i) * 0.012;
                q.mesh.rotation.y = Math.sin(tSec * (impatientQ ? 4.5 : 1.3) + i) * (impatientQ ? 0.14 : 0.07);
            }
            if (q.waitTimer <= 0) {
                if (sp) sp.occupant = null;
                setCharacterSeated(q.mesh, false);
                playSfx("error");
                state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.08) * 100) / 100);
                spawnFloatPop("😠 Antrean Pergi -0.08", "#f87171");
                toast(`😠 ${q.prof.name} kelamaan mengantre & pergi! Rating -0.08`, "bad");
                runtime.departingCustomers.push({
                    mesh: q.mesh,
                    dir: Math.random() < 0.5 ? -1 : 1,
                    phase: "to_road",
                    walkCycle: 0
                });
                runtime.customerQueue.splice(i, 1);
                saveGame(); updateHud();
            }
        }
    }

    // Pelanggan Aktif & Kartu Melayang
    if (!runtime.activeCustomer) {
        const readyForCustomers = runtime.warungOpen && state.minute < 1260 && !runtime.tutorialActive;
        if (readyForCustomers) {
            if (runtime.customerQueue.length > 0) {
                promoteNextQueuedCustomer();
            } else {
                runtime.spawnTimer -= dt;
                if (runtime.spawnTimer <= 0) spawnCustomer();
            }
        }
    } else {
        const c = runtime.activeCustomer;
        const tx = c.targetX !== undefined ? c.targetX : -0.35;
        const tz = c.targetZ !== undefined ? c.targetZ : -0.86;
        const cdx = tx - c.mesh.position.x, cdz = tz - c.mesh.position.z;
        const cdist = Math.hypot(cdx, cdz);
        if (cdist > 0.12) {
            c.mesh.position.x += (cdx / cdist) * dt * 2.2;
            c.mesh.position.z += (cdz / cdist) * dt * 2.2;
            c.mesh.rotation.y = Math.atan2(cdx, cdz);
            c.walkCycle += dt * 10;
            c.mesh.position.y = Math.abs(Math.sin(c.walkCycle)) * 0.035;
            animateCharacterWalk(c.mesh, c.walkCycle, true);
        } else {
            c.mesh.position.x = tx;
            c.mesh.position.z = tz;
            const impatient = c.patience < c.maxPatience * 0.30;
            c.mesh.position.y = Math.sin(tSec * (impatient ? 9 : 2.8)) * (impatient ? 0.025 : 0.012);
            c.mesh.rotation.y = impatient ? Math.sin(tSec * 7) * 0.14 : Math.sin(tSec * 1.4) * 0.05;
            animateCharacterWalk(c.mesh, 0, false);
            if (!runtime.tutorialActive) {
                c.patience -= dt * getPatienceDrainMultiplier();

                // Kasir Otomatis (Pak Budi): otomatis melayani pembayaran & pesanan di meja kasir saat stok tersedia!
                if (state.upgrades && state.upgrades.auto_cashier && runtime.warungOpen) {
                    runtime.budiTimer += dt;
                    if (runtime.budiTimer >= 3.2) {
                        runtime.budiTimer = 0;
                        const ord = c.order || [];
                        const needRice = ord.includes("nasi_putih");
                        const needMie = ord.includes("indomie");
                        const reqLauks = ord.filter(id => ITEMS[id] && ITEMS[id].isLauk);
                        const reqDrink = ord.find(id => id === "teh_manis" || id === "esteh" || id === "kopi") || null;

                            const needFoodBox = Boolean(c.isTakeaway && (needRice || needMie || reqLauks.length > 0));
                            const needDrinkCup = Boolean(c.isTakeaway && reqDrink);
                            const needPlasticBag = Boolean(c.isTakeaway);
                            const hasEnoughStock =
                                (!needFoodBox || (state.raw?.styrofoam || 0) > 0) &&
                                (!needDrinkCup || (state.raw?.gelas_plastik || 0) > 0) &&
                                (!needPlasticBag || (state.raw?.kantong_plastik || 0) > 0) &&
                                (!needRice || ((state.stock.nasi || 0) > 0 && !state.riceStale)) &&
                                (!needMie || (state.raw?.mie || 0) > 0) &&
                                reqLauks.every(l => (state.stock[l] || 0) > 0 && !(state.laukStale && state.laukStale[l])) &&
                                (!reqDrink || (runtime.kettleQuota > 0 && runtime.kettleHotTimer > 0 && (
                                    reqDrink === "kopi"
                                        ? (state.raw?.kopi || 0) > 0
                                        : (((state.raw?.teh || 0) > 0 || state.teaHalfUsed) && (state.raw?.gula || 0) > 0 && (reqDrink !== "esteh" || (state.raw?.es || 0) > 0))
                                )));

                            if (hasEnoughStock) {
                                if (needFoodBox) state.raw.styrofoam = Math.max(0, state.raw.styrofoam - 1);
                                if (needDrinkCup) state.raw.gelas_plastik = Math.max(0, state.raw.gelas_plastik - 1);
                                if (needPlasticBag) state.raw.kantong_plastik = Math.max(0, state.raw.kantong_plastik - 1);
                                if (needRice) state.stock.nasi = Math.max(0, state.stock.nasi - 1);
                            if (needMie) state.raw.mie = Math.max(0, state.raw.mie - 1);
                            reqLauks.forEach(l => { state.stock[l] = Math.max(0, (state.stock[l] || 0) - 1); });
                            if (reqDrink) {
                                runtime.kettleQuota = Math.max(0, runtime.kettleQuota - 1);
                                state.kettleQuota = runtime.kettleQuota;
                                if (reqDrink === "kopi") state.raw.kopi = Math.max(0, state.raw.kopi - 1);
                                else {
                                    if (state.teaHalfUsed) state.teaHalfUsed = false;
                                    else { state.raw.teh = Math.max(0, state.raw.teh - 1); state.teaHalfUsed = true; }
                                    state.raw.gula = Math.max(0, state.raw.gula - 1);
                                    if (reqDrink === "esteh") state.raw.es = Math.max(0, state.raw.es - 1);
                                }
                            }
                            let autoTotal = 0;
                            ord.forEach(id => { autoTotal += (ITEMS[id] ? ITEMS[id].price : 0); });
                            let autoTip = 0;
                            if (state.upgrades.tv_tabung && Math.random() < 0.35) {
                                autoTip = (2 + Math.floor(Math.random() * 4)) * 1000;
                                autoTotal += autoTip;
                            }
                            state.saldo += autoTotal;
                            runtime.revenueToday += autoTotal;
                            state.revenueToday = runtime.revenueToday;
                            state.monthlyRevenue = (state.monthlyRevenue || 0) + autoTotal;
                            runtime.servedToday++;
                            state.missions.served++;
                                state.reputasi = Math.min(5.0, Math.round((state.reputasi + 0.05) * 100) / 100);
                                const autoMoodRatio = c.maxPatience > 0 ? (c.patience / c.maxPatience) : 1;
                                gainXp(autoMoodRatio > 0.45 ? 25 : 15);
                                playSfx("cash");
                            spawnFloatPop(`🧑‍💼 Pak Budi +${rp(autoTotal)}${autoTip > 0 ? ` (📺 Tip)` : ""}`, "#4ade80");
                            toast(`🧑‍💼 Pak Budi otomatis melayani ${c.name} (${formatOrderText(ord)}) • +${rp(autoTotal)}!`);
                                const wentToDine = c.isTakeaway ? false : sendCustomerToDineOutside();
                                if (!wentToDine) sendCustomerWalkingAway(true);
                            runtime.spawnTimer = getNextSpawnDelay();
                            checkMissionRewards(); syncWarungPrepVisuals(); saveGame(); updateHud();
                        }
                    }
                }

                    if (runtime.activeCustomer && c.patience <= 0) {
                        playSfx("error");
                        runtime.combo = 0;
                        state.reputasi = Math.max(1.0, Math.round((state.reputasi - 0.12) * 100) / 100);
                        loseXp(20, "Pelanggan Kabur");
                        spawnFloatPop("😠 Rating -0.12 • -20 EXP", "#f87171");
                        toast(`😠 ${c.name} kesal karena kelamaan & pergi! Rating -0.12, -20 EXP (⭐ ${state.reputasi.toFixed(2)})`, "bad");
                        sendCustomerWalkingAway(false);
                        runtime.spawnTimer = getNextSpawnDelay();
                        saveGame(); updateHud();
                    }
            }
        }

        if (runtime.activeCustomer) {
            const pos = c.mesh.position.clone();
            pos.y += 2.04;
            const distToCust = camera.position.distanceTo(c.mesh.position);
            pos.project(camera);
            const tag = document.getElementById("customerTag");
                if (pos.z < 1 && distToCust < 15) {
                    const padEdge = window.innerWidth < 640 ? 115 : 155;
                    const sx = Math.max(padEdge, Math.min(window.innerWidth - padEdge, (pos.x * 0.5 + 0.5) * window.innerWidth));
                    const sy = Math.max(76, Math.min(window.innerHeight - 90, (-pos.y * 0.5 + 0.5) * window.innerHeight));
                    const evalHud = evaluateOrderSubmission(c.order);
                    const matched = evalHud.status === "matched";
                    const pct = Math.max(0, c.patience / c.maxPatience);
                    const moodCls = pct > 0.45 ? "mood-calm" : pct > 0.25 ? "mood-warn" : "mood-critical";
                    tag.classList.remove("hidden", "not-ready", "mood-calm", "mood-warn", "mood-critical");
                    tag.classList.add(moodCls);
                    tag.style.left = sx + "px"; tag.style.top = sy + "px";

                    // Subtle shake sekali saat mood baru turun ke tahap kritis ("Mulai kesal")
                    if (pct <= 0.25 && !c._shookAngry) {
                        c._shookAngry = true;
                        tag.classList.remove("fc-shake-once");
                        void tag.offsetWidth;
                        tag.classList.add("fc-shake-once");
                        setTimeout(() => tag.classList.remove("fc-shake-once"), 460);
                    }

                    const secLeft = Math.ceil(c.patience);
                    const placedItems = (runtime.placedPlate && runtime.placedPlate.items) || [];
                    const wrapItemsNow = runtime.holdingTakeawayWrap
                        ? [...runtime.holdingTakeawayWrap.items, ...(runtime.leftHand ? [runtime.leftHand] : [])]
                        : [
                            ...(runtime.holdingStyrofoam ? runtime.holdingStyrofoam.items : []),
                            ...(runtime.holdingPlasticCup ? [runtime.holdingPlasticCup] : [])
                        ];
                    const isTakeawayMatched = Boolean(c.isTakeaway && runtime.holdingTakeawayWrap && isOnlineBagExactMatch(wrapItemsNow, c.order));
                    const effectiveMatched = c.isTakeaway ? isTakeawayMatched : matched;
                    const isItemPrepared = (id) => {
                        if (c.isTakeaway) {
                            return wrapItemsNow.includes(id);
                        }
                        if (id === "teh_manis" || id === "esteh" || id === "kopi") {
                            return runtime.leftHand === id || runtime.placedDrink === id || runtime.drinkBrewedType === id;
                        }
                        return (runtime.rightPlate || []).includes(id) || placedItems.includes(id);
                    };
                    const chipFlags = (c.order || []).map(id => isItemPrepared(id) ? "1" : "0").join("");
                    const warnKey = c.isTakeaway ? (runtime.rightPlate.length > 0 ? "plate_err" : "") : (evalHud.wrongItems || []).join(",");
                    const tagKey = `${c.id}|${c.isTakeaway ? "TW" : "DI"}|${effectiveMatched ? 1 : 0}|${evalHud.status}|${warnKey}|${moodCls}|${secLeft}|${chipFlags}`;

                    if (c._lastTagKey !== tagKey) {
                        c._lastTagKey = tagKey;
                        const ringCircum = 94.2; // 2 * PI * 15
                        const dashOffset = Math.round(ringCircum * (1 - pct));
                        const ringColor = pct > 0.45 ? "#22c55e" : pct > 0.25 ? "#facc15" : "#ef4444";
                        const moodFace = pct > 0.45 ? "😊" : pct > 0.25 ? "😐" : "😡";
                        const avatarIcon = c.id === "ibu_ratna" ? "👩"
                            : c.id === "mas_aris" ? "🛵"
                                : c.id === "rian" ? "🎒"
                                    : c.id === "pak_supri" ? "👴"
                                        : c.id === "mas_joko" ? "👷"
                                            : "👨";
                        const sabarBadge = "★".repeat(c.sabarStars || 3);
                        const chipsHtml = (c.order || []).map(id => {
                            const it = ITEMS[id];
                            const ready = isItemPrepared(id);
                            return `<span class="fc-chip ${ready ? "ready" : ""}">${it ? it.icon : "🍽️"} ${it ? it.name : id}${ready ? `<span class="fc-chip-chk">✓</span>` : ""}</span>`;
                        }).join("");
                        const extraWarnNames = (evalHud.wrongItems || []).map(id => ITEMS[id] ? ITEMS[id].name : id).join(", ");
                        const servePill = effectiveMatched
                            ? `<span class="fc-serve-pill">✓ [E] ${c.isTakeaway ? "Serahkan Bungkusan" : "Sajikan Sekarang"}</span>`
                            : c.isTakeaway && runtime.rightPlate.length > 0
                                ? `<span class="fc-warn-pill">❌ Minta Dibungkus, bukan pakai piring!</span>`
                                : !c.isTakeaway && (evalHud.status === "extra" || evalHud.status === "wrong") && extraWarnNames
                                    ? `<span class="fc-warn-pill">⚠️ Tidak dipesan: ${extraWarnNames}</span>`
                                    : "";
                        const takeawayPill = c.isTakeaway
                            ? `<span class="fc-takeaway-badge">🛍️ TAKEAWAY (BUNGKUS)</span>`
                            : "";
                        const angryNote = pct <= 0.25
                            ? `<div class="fc-mood-footer">⚠️ Mulai kesal! Segera sajikan sebelum rating turun</div>`
                            : "";

                        tag.innerHTML = `
      <div class="fc-top">
        <div class="fc-id-wrap">
          <span class="fc-avatar">${avatarIcon}</span>
          <div class="fc-name-col">
            <strong>${c.name}</strong>
            <span class="fc-role-pill">${c.isKasbon ? "Kasbon +25% • [R] Tolak" : c.role}</span>
            ${takeawayPill}
          </div>
        </div>
        <span class="fc-stars">${sabarBadge}</span>
      </div>
      <div class="fc-bottom">
        <div class="fc-chips-col">
          <div class="fc-chips-wrap">${chipsHtml}</div>
          ${servePill}
        </div>
        <div class="fc-timer-wrap">
          <div class="fc-ring-box">
            <svg width="38" height="38" viewBox="0 0 38 38">
              <circle cx="19" cy="19" r="15" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="3.4" />
              <circle cx="19" cy="19" r="15" fill="none" stroke="${ringColor}" stroke-width="3.4"
                      stroke-dasharray="${ringCircum}" stroke-dashoffset="${dashOffset}" transform="rotate(-90 19 19)" stroke-linecap="round" />
            </svg>
            <span class="fc-ring-face">${moodFace}</span>
          </div>
          <span class="fc-timer-sec" style="color:${ringColor}">${secLeft}d</span>
        </div>
      </div>
      ${angryNote}
    `;
                }
            } else tag.classList.add("hidden");
        }
    }

        // Animasi halus ayunan Pintu Belakang Warung (engsel di z=2.34, mengayun ke luar belakang -0.56*PI agar jalur ke jalan depan lega!)
        if (typeof backDoorPivot !== "undefined") {
            const bdTarget = runtime.backDoorOpen ? -Math.PI * 0.56 : 0;
            backDoorPivot.rotation.y += (bdTarget - backDoorPivot.rotation.y) * Math.min(1, dt * 8);
        }

        // Animasi 3D Pisau Memotong Lauk di Talenan + Partikel Potongan + Aduk Mangkuk
        if (typeof knifePivot !== "undefined") {
            if (runtime.handActionAnim === "chop_lauk") {
                const chopWave = Math.abs(Math.sin(tSec * 15));
                knifePivot.position.set(-0.02 + Math.sin(tSec * 5) * 0.04, 0.055 + chopWave * 0.10, -0.01);
                knifePivot.rotation.set(0, -0.25, -0.15 + chopWave * 0.45);
                if (typeof rawLaukCrateVisuals !== "undefined") {
        const hasRawLauk = (state.raw?.lauk || 0) > 0;
        Object.keys(rawLaukCrateVisuals).forEach(k => {
            if (rawLaukCrateVisuals[k]) rawLaukCrateVisuals[k].visible = hasRawLauk;
        });
    }
    if (typeof talenanFoodMesh !== "undefined") {
                    talenanFoodMesh.visible = true;
                    talenanFoodMesh.scale.set(1 + (1 - chopWave) * 0.08, 0.85 + chopWave * 0.15, 1);
                }
                if (typeof chopBits !== "undefined") {
                    chopBits.forEach(b => {
                        const p = ((tSec * 2.4 + b.phase) % 1);
                        b.mesh.visible = true;
                        b.mesh.position.set(-0.02 + b.dirX * p, 0.045 + Math.sin(p * Math.PI) * 0.09, -0.02 + b.dirZ * p);
                        b.mesh.rotation.set(p * 6, p * 4, 0);
                    });
                }
                runtime.chopSfxTimer = (runtime.chopSfxTimer || 0) - dt;
                if (runtime.chopSfxTimer <= 0) {
                    playSfx("chop");
                    runtime.chopSfxTimer = 0.24;
                }
            } else {
                knifePivot.position.set(0.02, 0.035, 0.06);
                knifePivot.rotation.set(0, -0.35, 0);
                if (typeof talenanFoodMesh !== "undefined") talenanFoodMesh.scale.set(1, 1, 1);
                if (typeof chopBits !== "undefined") chopBits.forEach(b => { b.mesh.visible = false; });
            }
        }
        if (typeof mangkukFillMesh !== "undefined") {
            if (runtime.handActionAnim === "mix_lauk") {
                mangkukFillMesh.visible = true;
                mangkukFillMesh.rotation.y += dt * 9;
                mangkukFillMesh.position.y = 0.078 + Math.sin(tSec * 14) * 0.008;
            } else {
                mangkukFillMesh.visible = false;
            }
        }

        // Sorot kuning berkedip di Talenan jika pemain coba goreng langsung ke Wajan tanpa meracik
        if (typeof talenanFlashRing !== "undefined") {
            if (runtime.talenanFlashTimer > 0) {
                runtime.talenanFlashTimer = Math.max(0, runtime.talenanFlashTimer - dt);
                talenanFlashRing.visible = Math.sin(tSec * 14) > -0.2;
                talenanFlashRing.scale.setScalar(1 + Math.sin(tSec * 10) * 0.10);
            } else {
                talenanFlashRing.visible = false;
            }
        }
        if (typeof mangkukHighlightRing !== "undefined" && mangkukHighlightRing.visible) {
            mangkukHighlightRing.scale.setScalar(1 + Math.sin(tSec * 7) * 0.08);
        }

        // Render Mini Step-by-Step Guide (Takeaway / Mie / Teh / Kopi / 4 Lauk)
        renderMiniStepGuide(tSec);

        // Raycast Crosshair di-throttle 20Hz (setiap 0.05 dtk) agar CPU & FPS super mulus!
        runtime.raycastTimer = (runtime.raycastTimer || 0) + dt;
        if (runtime.raycastTimer >= 0.05) {
            runtime.raycastTimer = 0;
            raycaster.setFromCamera({ x: 0, y: 0.04 }, camera);
            const hits = raycaster.intersectObjects(interactables, false).filter(h => isObjectVisibleInHierarchy(h.object));
            const promptEl = document.getElementById("interactPrompt");
            const crossEl = document.getElementById("crosshair");
            const wsLabelEl = document.getElementById("worldSpaceLabel");

            let newHighlight = null;
            if (hits.length > 0 && hits[0].distance < 4.6) {
                const hitObj = hits[0].object;
                const info = hitObj.userData.interact;
                runtime.aimedTarget = info;
                newHighlight = hitObj.userData.highlightMesh || null;
                crossEl.classList.add("aiming");

                if (info.type === "customer") {
                    promptEl.classList.add("hidden");
                    if (wsLabelEl) wsLabelEl.classList.add("hidden");
                } else {
                    promptEl.classList.remove("hidden");
                    const rawSub = typeof info.sub === "function" ? info.sub() : info.sub;
                    document.getElementById("promptKeyCap").textContent = info.keyCap || "[E]";
                    document.getElementById("promptTitle").textContent = typeof info.title === "function" ? info.title() : info.title;
                    document.getElementById("promptSub").textContent = rawSub || "";
                    if (wsLabelEl) wsLabelEl.classList.add("hidden");
                }
            } else {
                runtime.aimedTarget = null;
                promptEl.classList.add("hidden");
                if (wsLabelEl) wsLabelEl.classList.add("hidden");
                crossEl.classList.remove("aiming");
            }

            if (runtime.lastHighlightedMesh !== newHighlight) {
                setMeshHighlight(runtime.lastHighlightedMesh, false);
                setMeshHighlight(newHighlight, true);
                runtime.lastHighlightedMesh = newHighlight;
            }

            // Update tombol Aksi utama di HP Android secara kontekstual (menyala hijau saat mengarah ke objek / pelanggan!)
            if (btnMobInteract) {
                const tInfo = runtime.aimedTarget;
                const nearCust = !tInfo && runtime.activeCustomer && camera.position.distanceTo(runtime.activeCustomer.mesh.position) < 3.4;
                const canAct = Boolean(tInfo || nearCust);
                btnMobInteract.classList.toggle("ready", canAct);
                const icoEl = document.getElementById("mobInteractIco");
                const lblEl = document.getElementById("mobInteractLbl");
                if (icoEl && lblEl) {
                    if (tInfo && tInfo.type === "customer" || nearCust) { icoEl.textContent = "🤝"; lblEl.textContent = "Sajikan"; }
                    else if (tInfo && (tInfo.type === "toggle_back_door" || tInfo.type === "toggle_warung_open")) { icoEl.textContent = "🚪"; lblEl.textContent = "Pintu"; }
                    else if (tInfo && (tInfo.type === "wok_cook" || tInfo.type === "talenan_lauk" || tInfo.type === "mangkuk_lauk" || tInfo.type === "cook_rice" || tInfo.type === "kettle_water")) { icoEl.textContent = "🍳"; lblEl.textContent = "Masak"; }
                    else if (tInfo && tInfo.type === "grosir_shop") { icoEl.textContent = "🛒"; lblEl.textContent = "Belanja"; }
                    else if (tInfo) { icoEl.textContent = "✋"; lblEl.textContent = "Ambil"; }
                    else { icoEl.textContent = "✋"; lblEl.textContent = "Aksi"; }
                }
            }
        }

        hudTimer += dt;
        if (hudTimer > 0.22) { hudTimer = 0; updateHud(); }

        updateTutorialBeaconVisual(now / 1000);

        renderer.render(scene, camera);
        drawFirstPersonHands();
        runtime.minimapTimer = (runtime.minimapTimer || 0) + dt;
        if (runtime.minimapTimer >= 0.066) {
            runtime.minimapTimer = 0;
            drawMinimap();
        }
    } catch (err) {
        console.error("Game loop error:", err);
        if (now - lastLoopErrTime > 5000) {
            lastLoopErrTime = now;
        }
    }
}

dirtyMessGroup.visible = runtime.tableDirty;
syncDishRackVisuals();
syncWarungPrepVisuals();
initPassersby();
applyEnvironmentLighting(true);
applyMenuLanguage();
refreshMenuViews();
requestAnimationFrame(animate);
