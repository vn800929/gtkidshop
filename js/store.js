export const defaultProducts = [];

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
    trashProducts: loadJSON("gt_kid_trash_products", []),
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
    saveJSON("gt_kid_trash_products", state.trashProducts);
}

export function persistTrashProducts() {
    saveJSON("gt_kid_trash_products", state.trashProducts);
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
    state.trashProducts = loadJSON("gt_kid_trash_products", []);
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

// ============================================================================
// CHIA SẺ SẢN PHẨM: ZALO, FACEBOOK & COPY LINK
// ============================================================================
export function buildProductShareUrl(product = null) {
    const url = new URL(window.location.href);
    const id = product?.id ?? url.searchParams.get("id");
    if (id) {
        url.searchParams.set("id", String(id));
    }
    return url.toString();
}

export function renderShareButtonsHTML() {
    return `
        <div class="gt-share-bar" id="gt-share-bar">
            <button type="button" class="gt-share-btn zalo" id="btn-gt-share-zalo" title="Chia sẻ sản phẩm lên Zalo">ZALO</button>
            <button type="button" class="gt-share-btn fb" id="btn-gt-share-fb" title="Chia sẻ sản phẩm lên Facebook">f</button>
            <button type="button" class="gt-share-btn copy-link" id="btn-gt-copy-link" title="Copy link sản phẩm">⤴</button>
        </div>
    `;
}

export function bindShareButtons(product = null) {
    const shareUrl = buildProductShareUrl(product);
    const titleText = product?.name ? `${product.name} - Shop GT Kid` : document.title;

    const zaloBtn = document.getElementById("btn-gt-share-zalo");
    const fbBtn = document.getElementById("btn-gt-share-fb");
    const copyBtn = document.getElementById("btn-gt-copy-link");

    if (zaloBtn) {
        zaloBtn.onclick = () => {
            const zaloUrl = `https://zalo.me/share/?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(titleText)}`;
            window.open(zaloUrl, "_blank", "noopener,noreferrer");
        };
    }

    if (fbBtn) {
        fbBtn.onclick = () => {
            const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
            window.open(fbUrl, "gt_fb_share", "width=640,height=680,noopener,noreferrer");
        };
    }

    if (copyBtn) {
        copyBtn.onclick = async () => {
            try {
                await navigator.clipboard.writeText(shareUrl);
            } catch {
                const temp = document.createElement("textarea");
                temp.value = shareUrl;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand("copy");
                document.body.removeChild(temp);
            }

            const prevBg = copyBtn.style.backgroundColor;
            copyBtn.style.backgroundColor = "#16a34a";
            alert(`Đã copy link sản phẩm:\n${shareUrl}`);
            setTimeout(() => {
                copyBtn.style.backgroundColor = prevBg || "";
            }, 1200);
        };
    }
}