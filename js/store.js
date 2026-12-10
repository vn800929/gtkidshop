export const defaultProducts = [
    {
        id: 1,
        sku: "BBA032201162",
        name: "Bodysuit váy nhung đỏ phối nơ ruy băng tay phồng cho bé",
        price: 450000,
        costCNY: 56,
        cost: 217840,
        oldPrice: 530000,
        tag: "Tết & Lễ",
        tagClass: "tag-sale",
        categories: ["all", "new", "holiday", "baby", "girls"],
        subTags: ["Khu Năm Mới", "Khu Giáng Sinh", "Áo liền quần / Bodysuit", "Set đồ bé gái"],
        variants: ["Đỏ nhung - Size 66cm", "Đỏ nhung - Size 73cm", "Đỏ nhung - Size 80cm", "Đỏ nhung - Size 90cm"],
        img: "https://placehold.co/400x480/fde8e8/9b1c1c?text=Bodysuit+Vay+Nhung+Do",
        gallery: ["https://placehold.co/680x780/fde8e8/9b1c1c?text=Bodysuit+Vay+Nhung+Do"]
    },
    {
        id: 2,
        sku: "BBA032201188",
        name: "Bộ liền thân nỉ bông hình khủng long giữ ấm cho bé",
        price: 380000,
        costCNY: 48,
        cost: 186720,
        oldPrice: 440000,
        tag: "Mới tuần này",
        tagClass: "tag-new",
        categories: ["all", "new", "baby", "boys", "shock-ready"],
        subTags: ["Áo liền quần / Bodysuit", "Set đồ bé trai", "Set đồ bé"],
        variants: ["Xanh mint - Size 73cm", "Xanh mint - Size 80cm", "Nâu gấu - Size 80cm", "Nâu gấu - Size 90cm"],
        img: "https://placehold.co/400x480/e2e8f0/475569?text=Bo+Khung+Long+Bong",
        gallery: ["https://placehold.co/680x780/e2e8f0/475569?text=Bo+Khung+Long+Bong"]
    },
    {
        id: 3,
        sku: "BOY04110205",
        name: "Áo khoác kaki dáng rộng phong cách Hàn Quốc",
        price: 450000,
        costCNY: 60,
        cost: 233400,
        oldPrice: null,
        tag: "Mới tuần này",
        tagClass: "tag-new",
        categories: ["all", "new", "boys", "older", "themes"],
        subTags: ["Áo khoác・Áo gile bé trai", "Áo bé trai", "Bé trai lớn"],
        variants: ["Be nhạt - Size 90cm", "Be nhạt - Size 100cm", "Xanh rêu - Size 110cm"],
        img: "https://placehold.co/400x480/e2e8f0/475569?text=Ao+Khoac+Kaki",
        gallery: ["https://placehold.co/680x780/e2e8f0/475569?text=Anh+Chi+Tiet+Ao+Khoac+Kaki"]
    },
    {
        id: 4,
        sku: "GRL05190312",
        name: "Set áo len tăm phối quần ống rộng kèm giày bốt",
        price: 520000,
        costCNY: 68,
        cost: 264520,
        oldPrice: 610000,
        tag: "-15%",
        tagClass: "tag-sale",
        categories: ["all", "new", "girls", "shoes", "sale"],
        subTags: ["Set đồ bé gái", "Quần / Váy bé gái", "Giày bé trai・bé gái"],
        variants: ["Kem sữa - Size 90cm", "Kem sữa - Size 100cm", "Kem sữa - Size 110cm"],
        img: "https://placehold.co/400x480/e2e8f0/475569?text=Set+Quan+Ong+Rong",
        gallery: ["https://placehold.co/680x780/e2e8f0/475569?text=Anh+Chi+Tiet+Set+Be+Gai"]
    }
];

export const ORDER_STATUSES = [
    "Chờ đặt",
    "Đang về kho",
    "Đã về",
    "Đang giao",
    "Hoàn thành",
    "Bom hàng",
    "Đã hủy"
];

export const defaultOrders = [];

export const defaultSettings = {
    jpyRate: 3890,
    twdRate: 786,
    taxFreeLimit: 100000000,
    taxRate: 1.5
};

export function loadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

export function saveJSON(key, val) {
    try {
        localStorage.setItem(key, JSON.stringify(val));
    } catch {}
}

export const state = {
    products: loadJSON("gt_kid_products", defaultProducts),
    orders: loadJSON("gt_kid_orders", defaultOrders),
    trashOrders: loadJSON("gt_kid_trash_orders", []),
    settings: loadJSON("gt_kid_settings", defaultSettings),
    activeSection: "orders",
    selectedStatusFilter: "Tất cả",
    selectedPaymentFilter: "ALL",
    searchQuery: "",
    uploadedStockImgData: ""
};

export function persistProducts() {
    saveJSON("gt_kid_products", state.products);
}

export function persistOrders() {
    saveJSON("gt_kid_orders", state.orders);
    saveJSON("gt_kid_trash_orders", state.trashOrders);
}

export function persistSettings() {
    saveJSON("gt_kid_settings", state.settings);
}

export function reloadStoreFromStorage() {
    state.products = loadJSON("gt_kid_products", defaultProducts);
    state.orders = loadJSON("gt_kid_orders", defaultOrders);
    state.trashOrders = loadJSON("gt_kid_trash_orders", []);
    state.settings = loadJSON("gt_kid_settings", defaultSettings);
}

export function formatVND(num) {
    return Math.round(Number(num || 0)).toLocaleString("vi-VN") + "đ";
}

export function cnyToVnd(cny) {
    const rate = Number(state.settings.jpyRate || 3890);
    return Math.round(Number(cny || 0) * rate);
}

export function toMonthKey(monthYM) {
    const [yyyy, mm] = (monthYM || "2026-12").split("-");
    return `${mm}/${yyyy}`;
}

export function generateNextOrderCode(monthYM = "2026-12") {
    const [yyyy, mm] = monthYM.split("-");
    const mmyy = `${mm}${String(yyyy).slice(-2)}`;
    const prefix = `GT${mmyy}`;

    const sameMonthCodes = [...state.orders, ...state.trashOrders]
        .filter(o => (o.code || "").startsWith(prefix))
        .map(o => parseInt((o.code || "").slice(prefix.length), 10))
        .filter(n => !Number.isNaN(n));

    const nextSeq = (sameMonthCodes.length > 0 ? Math.max(...sameMonthCodes) : 0) + 1;
    return `${prefix}${String(nextSeq).padStart(3, "0")}`;
}

export function parseThousandVND(rawValue) {
    if (rawValue === null || rawValue === undefined || rawValue === "") return 0;
    const cleaned = String(rawValue).replace(/[^\d.-]/g, "").trim();
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return num < 1000 ? Math.round(num * 1000) : Math.round(num);
}