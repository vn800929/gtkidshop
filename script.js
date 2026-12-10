// 1. Cây danh mục 2 hàng tiếng Việt
const menuRows = [
    [
        { key: "all", label: "Tất cả sản phẩm", className: "active", subs: [] },
        { key: "new", label: "🌸 Hàng mới tuần này", className: "highlight-pink", subs: [] },
        {
            key: "holiday",
            label: "🎄 Đồ Lễ & Tết",
            className: "highlight-green",
            subs: ["Khu Giáng Sinh", "Khu Năm Mới"]
        },
        {
            key: "baby",
            label: "Sơ sinh",
            className: "",
            subs: [
                "Áo liền quần / Bodysuit",
                "Áo bé",
                "Quần / Váy dưới bé",
                "Set đồ bé",
                "Áo khoác・Áo gile bé",
                "Phụ kiện bé",
                "Khu chụp ảnh / Kỷ niệm",
                "Đồ mặc nhà・Đồ ngủ bé"
            ]
        },
        {
            key: "girls",
            label: "Bé gái",
            className: "",
            subs: [
                "Áo bé gái",
                "Quần / Váy bé gái",
                "Set đồ bé gái",
                "Áo khoác・Áo gile bé gái",
                "Đồ mặc nhà・Đồ ngủ bé gái"
            ]
        },
        {
            key: "boys",
            label: "Bé trai",
            className: "",
            subs: [
                "Áo bé trai",
                "Quần bé trai",
                "Set đồ bé trai",
                "Áo khoác・Áo gile bé trai",
                "Phụ kiện bé trai",
                "Đồ mặc nhà・Đồ ngủ bé trai"
            ]
        },
        {
            key: "older",
            label: "Trẻ lớn",
            className: "",
            subs: ["Bé trai lớn", "Bé gái lớn"]
        },
        {
            key: "matching",
            label: "Đồ đôi mẹ & bé",
            className: "",
            subs: [
                "Áo đôi",
                "Váy đôi",
                "Set đồ đôi",
                "Áo khoác đôi",
                "Đồ đôi dáng bodysuit",
                "Phụ kiện đôi"
            ]
        },
        {
            key: "shoes",
            label: "Giày dép",
            className: "",
            subs: ["Giày em bé", "Giày bé trai・bé gái"]
        },
        {
            key: "accessories",
            label: "Phụ kiện・Trang sức",
            className: "",
            subs: [
                "Mũ / Nón",
                "Tất / Vớ",
                "Trang sức",
                "Kính mắt・Phụ kiện mặt",
                "Khăn quàng・Găng tay",
                "Khăn yếm / Yếm dãi",
                "Túi xách・Túi bỉm sữa"
            ]
        },
        {
            key: "goods",
            label: "Đồ dùng sinh hoạt",
            className: "",
            subs: [
                "Bình giữ nhiệt・Khay ăn / Hộp cơm",
                "Khăn tắm・Khăn xô",
                "Đồ nhà cửa・Trang trí",
                "Thảm lót sàn / Thảm chùi chân",
                "Gối",
                "Túi ngủ・Ga trải giường",
                "Chăn lông・Chăn đắp nhỏ・Chăn ủ",
                "Bộ chăn ga gối đệm・Chăn bông"
            ]
        }
    ],
    [
        {
            key: "small-items",
            label: "Đồ nhỏ・Vật dụng",
            className: "",
            subs: [
                "Đồ nhỏ tiện ích・Bình nước",
                "Văn phòng phẩm・Học tập",
                "Đồ chơi",
                "Khác"
            ]
        },
        { key: "shock-ready", label: "📢 Hàng sẵn giá sốc", className: "highlight-red", subs: [] },
        { key: "gift-set", label: "Set quà đầy tháng", className: "", subs: [] },
        { key: "swimwear", label: "Đồ bơi & phụ kiện", className: "", subs: [] },
        { key: "sale", label: "🔥 Góc SALE", className: "highlight-orange", subs: [] },
        { key: "themes", label: "💡 Bộ sưu tập theo chủ đề", className: "", subs: [] }
    ]
];

const allMenuItems = menuRows.flat();
const menuMap = Object.fromEntries(allMenuItems.map(item => [item.key, item]));
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const CART_STORAGE_KEY = "gt_kid_cart_items";

// Cấu hình tự sinh mã QR VietQR nhận cọc
const BANK_BIN = "970416";
const BANK_ACCOUNT_NO = "6241461";
const BANK_ACCOUNT_NAME = "TRAN DINH TUAN VU";
const VIETQR_TEMPLATE = "compact2";

// Cấu hình phương án vận chuyển cho đơn dưới 900.000đ
const SHIPPING_OPTIONS = [
    { id: "actual", label: "Báo phí ship theo ĐVVC khi hàng về (chưa cộng vào đơn)", fee: 0 },
    { id: "inner", label: "Nội thành (ước tính ~25.000đ)", fee: 25000 },
    { id: "province", label: "Ngoại thành / Tỉnh (ước tính ~35.000đ)", fee: 35000 }
];

let selectedShippingId = "actual";

function buildVietQrImageUrl({ amount, addInfo }) {
    const cleanAmount = Math.max(0, Math.round(Number(amount || 0)));
    const cleanMemo = String(addInfo || "GT KID COC")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9\s-]/g, " ")
        .trim()
        .slice(0, 50);

    const params = new URLSearchParams({
        amount: String(cleanAmount),
        addInfo: cleanMemo,
        accountName: BANK_ACCOUNT_NAME
    });

    return `https://img.vietqr.io/image/${BANK_BIN}-${BANK_ACCOUNT_NO}-${VIETQR_TEMPLATE}.png?${params.toString()}`;
}

// 2. Banner riêng cho các trang chính
const specialBanners = {
    all: {
        bannerClass: "",
        bannerHTML: `
            <div class="banner-text">
                <span class="badge-top">PHONG CÁCH NHÍ XUỐNG PHỐ</span>
                <h2>SOÁI CA NHÍ<br>THỜI TRANG THU ĐÔNG</h2>
                <p>Phối đồ cực chất - Đón gió đầu mùa</p>
                <div class="promo-box">
                    Đơn từ <strong>1.800k</strong> giảm ngay <strong>100k</strong> • Freeship từ <strong>900k</strong>
                </div>
            </div>
        `
    },
    new: {
        bannerClass: "banner-autumn",
        bannerHTML: `
            <div class="banner-text">
                <div class="script-title">🍂 Hello Autumn 🍁</div>
                <h2>LÁ VÀNG KHẼ RƠI<br>GIÓ THU SE LẠNH</h2>
                <div class="autumn-pill">
                    Khoác thêm chút ấm áp mùa thu cho bé yêu
                </div>
            </div>
        `
    },
    holiday: {
        bannerClass: "",
        bannerHTML: `
            <div class="banner-text">
                <span class="badge-top">BỘ SƯU TẬP LỄ HỘI</span>
                <h2>ĐÓN LỄ RỘN RÀNG<br>BÉ DIỆN ĐỒ SANG</h2>
                <p>Áo dài cách tân & Set đồ đỏ may mắn</p>
            </div>
        `
    }
};

// 3. Danh sách sản phẩm mặc định (dùng khi chưa có dữ liệu từ Kho mẫu)
const defaultProducts = [
    {
        id: 1,
        sku: "BBA032201162",
        name: "Bodysuit váy nhung đỏ phối nơ ruy băng tay phồng cho bé",
        price: 450000,
        oldPrice: 530000,
        tag: "Tết & Lễ",
        tagClass: "tag-sale",
        categories: ["all", "new", "holiday", "baby", "girls"],
        subTags: ["Khu Năm Mới", "Khu Giáng Sinh", "Áo liền quần / Bodysuit", "Set đồ bé gái"],
        variants: ["Đỏ nhung - Size 66cm", "Đỏ nhung - Size 73cm", "Đỏ nhung - Size 80cm", "Đỏ nhung - Size 90cm"],
        img: "https://placehold.co/400x480/fde8e8/9b1c1c?text=Bodysuit+Vay+Nhung+Do",
        gallery: [
            "https://placehold.co/680x780/fde8e8/9b1c1c?text=Anh+Chi+Tiet+1+-+Mat+Truoc+Bodysuit",
            "https://placehold.co/680x780/fff1f2/881337?text=Anh+Chi+Tiet+2+-+Chat+Vai+Nhung+Mem",
            "https://placehold.co/680x500/f8fafc/334155?text=Bang+Thong+So+Size+66+-+90cm"
        ]
    },
    {
        id: 2,
        sku: "BBA032201188",
        name: "Bộ liền thân nỉ bông hình khủng long giữ ấm cho bé",
        price: 380000,
        oldPrice: 440000,
        tag: "Mới tuần này",
        tagClass: "tag-new",
        categories: ["all", "new", "baby", "boys", "shock-ready"],
        subTags: ["Áo liền quần / Bodysuit", "Set đồ bé trai", "Set đồ bé"],
        variants: ["Xanh mint - Size 73cm", "Xanh mint - Size 80cm", "Nâu gấu - Size 80cm", "Nâu gấu - Size 90cm"],
        img: "https://placehold.co/400x480/e2e8f0/475569?text=Bo+Khung+Long+Bong",
        gallery: [
            "https://placehold.co/680x780/e2e8f0/475569?text=Anh+Chi+Tiet+1+-+Bo+Khung+Long",
            "https://placehold.co/680x780/f1f5f9/334155?text=Anh+Chi+Tiet+2+-+Lop+Ni+Bong+Ben+Trong"
        ]
    },
    {
        id: 3,
        sku: "BOY04110205",
        name: "Áo khoác kaki dáng rộng phong cách Hàn Quốc",
        price: 450000,
        oldPrice: null,
        tag: "Mới tuần này",
        tagClass: "tag-new",
        categories: ["all", "new", "boys", "older", "themes"],
        subTags: ["Áo khoác・Áo gile bé trai", "Áo bé trai", "Bé trai lớn"],
        variants: ["Be nhạt - Size 90cm", "Be nhạt - Size 100cm", "Xanh rêu - Size 110cm", "Xanh rêu - Size 120cm"],
        img: "https://placehold.co/400x480/e2e8f0/475569?text=Ao+Khoac+Kaki",
        gallery: [
            "https://placehold.co/680x780/e2e8f0/475569?text=Anh+Chi+Tiet+Ao+Khoac+Kaki",
            "https://placehold.co/680x500/f8fafc/334155?text=Bang+Size+90+-+130cm"
        ]
    },
    {
        id: 4,
        sku: "GRL05190312",
        name: "Set áo len tăm phối quần ống rộng kèm giày bốt",
        price: 520000,
        oldPrice: 610000,
        tag: "-15%",
        tagClass: "tag-sale",
        categories: ["all", "new", "girls", "shoes", "sale"],
        subTags: ["Set đồ bé gái", "Quần / Váy bé gái", "Giày bé trai・bé gái"],
        variants: ["Kem sữa - Size 90cm", "Kem sữa - Size 100cm", "Kem sữa - Size 110cm"],
        img: "https://placehold.co/400x480/e2e8f0/475569?text=Set+Quan+Ong+Rong",
        gallery: [
            "https://placehold.co/680x780/e2e8f0/475569?text=Anh+Chi+Tiet+Set+Be+Gai"
        ]
    },
    {
        id: 5,
        sku: "FAM09881102",
        name: "Set đồ đôi mẹ và bé chất nỉ cotton mềm mịn",
        price: 680000,
        oldPrice: 750000,
        tag: "Hot",
        tagClass: "tag-new",
        categories: ["all", "matching", "girls", "themes"],
        subTags: ["Set đồ đôi", "Áo đôi", "Set đồ bé gái"],
        variants: ["Set Mẹ (FreeSize) + Bé 90cm", "Set Mẹ (FreeSize) + Bé 100cm", "Set Mẹ (FreeSize) + Bé 110cm"],
        img: "https://placehold.co/400x480/fef3c7/92400e?text=Do+Doi+Me+Va+Be",
        gallery: [
            "https://placehold.co/680x780/fef3c7/92400e?text=Anh+Chi+Tiet+Do+Doi+Me+Be"
        ]
    },
    {
        id: 6,
        sku: "ACC01120089",
        name: "Mũ len giữ ấm, tất chống trượt và yếm ăn dặm cho bé",
        price: 165000,
        oldPrice: 200000,
        tag: "Sale",
        tagClass: "tag-sale",
        categories: ["all", "baby", "accessories", "goods", "small-items", "gift-set", "sale"],
        subTags: ["Phụ kiện bé", "Mũ / Nón", "Tất / Vớ", "Khăn yếm / Yếm dãi", "Đồ nhỏ tiện ích・Bình nước"],
        variants: ["Set Hồng pastel", "Set Xanh dương", "Set Nâu kem"],
        img: "https://placehold.co/400x480/e0f2fe/075985?text=Phu+Kien+Va+Do+Dung",
        gallery: [
            "https://placehold.co/680x780/e0f2fe/075985?text=Anh+Chi+Tiet+Phu+Kien+Cho+Be"
        ]
    }
];

function isProductNewThisWeek(item) {
    if (String(item.tag || "").toLowerCase().includes("mới tuần này")) {
        return true;
    }
    const createdMs = item.createdAt
        ? new Date(item.createdAt).getTime()
        : (typeof item.id === "number" ? item.id : 0);
    if (!createdMs || Number.isNaN(createdMs)) return false;
    return Date.now() - createdMs <= SEVEN_DAYS_MS;
}

function isProductOnSaleBadge(item) {
    const tagLower = String(item.tag || "").trim().toLowerCase();
    return (
        item.tagClass === "tag-sale" ||
        tagLower === "sale" ||
        tagLower.startsWith("-") ||
        (item.oldPrice && Number(item.oldPrice) > Number(item.price))
    );
}

function matchCategoryRule(item, activeCategory) {
    const cat = activeCategory || "all";
    if (cat === "all") return true;
    if (cat === "new") return isProductNewThisWeek(item);
    if (cat === "sale") return isProductOnSaleBadge(item);

    const cats = Array.isArray(item.categories) ? item.categories : [];
    return cats.includes(cat) || item.primaryCategory === cat;
}

function applyRealtimeSaleToProduct(item) {
    const basePrice = Number(item.basePrice || item.price || 0);
    let campaign = null;
    try {
        campaign = JSON.parse(localStorage.getItem("gt_kid_sale_campaign") || "null");
    } catch {}

    if (!campaign || !campaign.active || campaign.percent <= 0 || campaign.percent >= 100) {
        return { ...item, price: basePrice, oldPrice: item.oldPrice || null };
    }

    const now = Date.now();
    const startMs = campaign.startAt ? new Date(campaign.startAt).getTime() : 0;
    const endMs = campaign.endAt ? new Date(campaign.endAt).getTime() : Infinity;

    if (now < startMs || now > endMs) {
        return { ...item, price: basePrice, oldPrice: null };
    }

    const matched =
        campaign.scope === "all" ||
        (Array.isArray(campaign.selectedSkus) && campaign.selectedSkus.includes(item.sku));

    if (!matched) {
        return { ...item, price: basePrice, oldPrice: null };
    }

    const salePrice = Math.max(1000, Math.round(((basePrice * (100 - campaign.percent)) / 100) / 1000) * 1000);
    return {
        ...item,
        price: salePrice,
        oldPrice: basePrice,
        tag: `-${campaign.percent}%`,
        tagClass: "tag-sale",
        categories: Array.from(new Set([...(item.categories || ["all"]), "sale"]))
    };
}

function loadStockProducts() {
    try {
        const raw = localStorage.getItem("gt_kid_products");
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.map(item => applyRealtimeSaleToProduct({
                    ...item,
                    categories: Array.isArray(item.categories) && item.categories.length > 0
                        ? item.categories
                        : ["all", "new", "baby", "girls", "boys"],
                    subTags: Array.isArray(item.subTags) ? item.subTags : [],
                    variants: Array.isArray(item.variants) && item.variants.length > 0
                        ? item.variants
                        : ["Mặc định - Free size"],
                    img: item.img || "https://placehold.co/400x480/fde8e8/9b1c1c?text=Shop+GT+Kid",
                    gallery: Array.isArray(item.gallery) && item.gallery.length > 0
                        ? item.gallery
                        : [item.img || "https://placehold.co/680x780/fde8e8/9b1c1c?text=Shop+GT+Kid"]
                }));
            }
        }
    } catch {}
    return defaultProducts.map(item => applyRealtimeSaleToProduct(item));
}

let products = loadStockProducts();

function getDynamicAddonProducts(excludeIds = [], limit = 3) {
    const excluded = new Set(excludeIds.map(id => String(id)));
    const candidates = products.filter(p => !excluded.has(String(p.id)));
    return candidates.slice(0, limit).map(p => ({
        id: p.id,
        sku: p.sku,
        title: p.name,
        price: p.price,
        oldPrice: p.oldPrice || null,
        img: p.img,
        options: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : ["Mặc định - Free size"]
    }));
}

function loadCartFromStorage() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveCartToStorage() {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {}
}

let currentCategory = "all";
let currentSubName = null;
let currentList = [...products];
let sortReversed = false;
let likedIds = new Set();

// Danh sách món đang nằm trong giỏ hàng (lấy từ localStorage, mặc định rỗng)
let cartItems = loadCartFromStorage();

let customerCheckoutData = {
    customerName: "",
    phone: "",
    fbLink: "",
    address: "",
    note: "",
    depositTransferred: false
};

function syncProductsFromStock() {
    products = loadStockProducts();
    currentList = [...products];
}

function formatVND(number) {
    return Number(number || 0).toLocaleString("vi-VN") + "đ";
}

function updateCartBadge() {
    const totalQty = cartItems.reduce((sum, item) => sum + Number(item.qty || 1), 0);
    const badge = document.getElementById("cart-count");
    if (badge) badge.innerText = totalQty;
}

function restoreShopMainContainer() {
    let mainEl = document.querySelector("main.main-layout, main.cart-page-wrap");
    if (!mainEl) {
        mainEl = document.createElement("main");
        const footerEl = document.querySelector("footer");
        if (footerEl && footerEl.parentNode) {
            footerEl.parentNode.insertBefore(mainEl, footerEl);
        } else {
            document.body.appendChild(mainEl);
        }
    }
    mainEl.className = "container main-layout";
    return mainEl;
}

// Vẽ thanh menu 2 tầng + menu con sổ xuống
function renderNav() {
    const navEl = document.getElementById("dynamic-nav");
    navEl.innerHTML = menuRows.map((row, idx) => `
        <ul class="nav-row ${idx === 1 ? "sub-row" : ""}">
            ${row.map(item => `
                <li class="nav-item">
                    <a href="#" data-key="${item.key}" class="${item.className}" onclick="selectMenu('${item.key}', null, event)">
                        ${item.label}
                    </a>
                    ${item.subs.length > 0 ? `
                        <ul class="dropdown-menu">
                            ${item.subs.map(sub => `
                                <li><a href="#" onclick="selectMenu('${item.key}', '${sub.replace(/'/g, "\\'")}', event)">${sub}</a></li>
                            `).join("")}
                        </ul>
                    ` : ""}
                </li>
            `).join("")}
        </ul>
    `).join("");
}

function renderSidebar(catKey, activeSub) {
    const item = menuMap[catKey] || menuMap.all;
    const headingEl = document.getElementById("sidebar-heading");
    const subListEl = document.getElementById("sidebar-sublist");
    if (!headingEl || !subListEl) return;

    headingEl.innerText = item.label;
    const subItems = ["Toàn bộ sản phẩm", ...(item.subs || [])];

    subListEl.innerHTML = subItems.map((subLabel, index) => {
        const isAll = index === 0;
        const isActive = isAll ? !activeSub : activeSub === subLabel;
        const targetSubArg = isAll ? "null" : `'${subLabel.replace(/'/g, "\\'")}'`;
        return `
            <li>
                <a href="#" class="${isActive ? "active" : ""}" onclick="selectSidebarSub('${catKey}', ${targetSubArg}, event)">
                    ${subLabel}
                </a>
            </li>
        `;
    }).join("");
}

// Đảm bảo khung 2 cột (Sidebar + Content) hiển thị lại khi rời trang Giỏ hàng / Thanh toán
function ensureTwoColumnLayout() {
    const mainEl = restoreShopMainContainer();
    if (!mainEl.querySelector(".sidebar") || !mainEl.querySelector(".content-area")) {
        mainEl.innerHTML = `
            <aside class="sidebar">
                <h2 class="sidebar-title" id="sidebar-heading">Tất cả sản phẩm</h2>
                <ul class="sidebar-menu" id="sidebar-sublist"></ul>
            </aside>
            <section class="content-area"></section>
        `;
    }
    renderSidebar(currentCategory, currentSubName);
}

function selectMenu(catKey, subName, event) {
    if (event) event.preventDefault();
    syncProductsFromStock();
    currentCategory = catKey;
    currentSubName = subName || null;

    ensureTwoColumnLayout();
    document.querySelectorAll(".nav-item > a").forEach(a => a.classList.remove("active"));
    const mainLink = document.querySelector(`.nav-item > a[data-key="${catKey}"]`);
    if (mainLink) mainLink.classList.add("active");

    renderSidebar(catKey, currentSubName);
    restoreListingLayout();
    updateBanner(catKey, currentSubName);
    applyProductFilter();
}

function selectSidebarSub(catKey, subName, event) {
    if (event) event.preventDefault();
    syncProductsFromStock();
    currentCategory = catKey;
    currentSubName = subName || null;

    ensureTwoColumnLayout();
    renderSidebar(catKey, currentSubName);
    restoreListingLayout();
    updateBanner(catKey, currentSubName);
    applyProductFilter();
}

function restoreListingLayout() {
    const contentArea = document.querySelector(".content-area");
    if (!contentArea) return;
    if (!contentArea.querySelector("#product-list")) {
        contentArea.innerHTML = `
            <div class="hero-banner" id="category-banner"></div>
            <div class="filter-bar">
                <button type="button" class="btn-filter" onclick="openInfoModal('Lọc nâng cao', 'Lọc theo độ tuổi, kích thước, màu sắc và tình trạng còn hàng.', event)">Lọc nâng cao <i class="fa-solid fa-caret-down"></i></button>
                <div class="sort-controls">
                    <span>Sắp xếp theo</span>
                    <select id="sort-select" onchange="sortProducts()">
                        <option value="newest">Thời gian đăng</option>
                        <option value="price-asc">Giá: Thấp đến Cao</option>
                        <option value="price-desc">Giá: Cao đến Thấp</option>
                    </select>
                    <button type="button" class="btn-order" onclick="toggleSortDirection()" title="Đảo chiều sắp xếp"><i class="fa-solid fa-arrow-down-wide-short"></i></button>
                </div>
            </div>
            <div class="product-grid" id="product-list"></div>
        `;
    }
}

function updateBanner(catKey, subName) {
    const item = menuMap[catKey] || menuMap.all;
    const bannerEl = document.getElementById("category-banner");
    if (!bannerEl) return;

    if (!subName && specialBanners[catKey]) {
        bannerEl.className = "hero-banner " + specialBanners[catKey].bannerClass;
        bannerEl.innerHTML = specialBanners[catKey].bannerHTML;
    } else {
        const titleSource = subName || item.label;
        const cleanTitle = titleSource.replace(/^[^\w\sÀ-ỹ]+\s*/u, "").toUpperCase();
        bannerEl.className = "hero-banner";
        bannerEl.innerHTML = `
            <div class="banner-text">
                <span class="badge-top">${item.label.toUpperCase()}</span>
                <h2>${cleanTitle}<br>CHẤT LƯỢNG CHO BÉ</h2>
                <p>Tuyển chọn kỹ lưỡng - Thoải mái vận động cả ngày</p>
            </div>
        `;
    }
}

function applyProductFilter() {
    const baseByCat = currentCategory === "all"
        ? [...products]
        : products.filter(p => matchCategoryRule(p, currentCategory));

    if (currentSubName) {
        currentList = baseByCat.filter(p => (p.subTags || []).includes(currentSubName));
    } else {
        currentList = baseByCat;
    }

    renderProducts(currentList);
}

function sortProducts() {
    const sortVal = document.getElementById("sort-select")?.value || "newest";
    let sorted = [...currentList];
    if (sortVal === "price-asc") {
        sorted.sort((a, b) => a.price - b.price);
    } else if (sortVal === "price-desc") {
        sorted.sort((a, b) => b.price - a.price);
    }
    if (sortReversed) sorted.reverse();
    renderProducts(sorted);
}

function toggleSortDirection() {
    sortReversed = !sortReversed;
    sortProducts();
}

function searchProducts() {
    syncProductsFromStock();
    const keyword = (document.getElementById("search-input")?.value || "").toLowerCase();
    ensureTwoColumnLayout();
    restoreListingLayout();
    updateBanner(currentCategory, currentSubName);
    const filtered = products.filter(p => p.name.toLowerCase().includes(keyword));
    renderProducts(filtered);
}

function renderProducts(list) {
    const container = document.getElementById("product-list");
    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 40px; color: #888;">Chưa có sản phẩm nào phù hợp.</p>`;
        return;
    }

    container.innerHTML = list.map(item => `
        <div class="product-card">
            <div class="product-img" onclick="openProductDetail(${item.id})" style="cursor: pointer;">
                <img src="${item.img}" alt="${item.name}">
                ${item.tag ? `<span class="${item.tagClass}">${item.tag}</span>` : ""}
            </div>
            <div class="product-info">
                <h3 class="product-name" onclick="openProductDetail(${item.id})" style="cursor: pointer;">${item.name}</h3>
                <p class="product-price">
                    ${formatVND(item.price)}
                    ${item.oldPrice ? `<span class="old-price">${formatVND(item.oldPrice)}</span>` : ""}
                </p>
                <button type="button" class="btn-add-cart" onclick="openProductDetail(${item.id})">Chọn phân loại & Đặt mua</button>
            </div>
        </div>
    `).join("");
}

// --- TRANG CHI TIẾT SẢN PHẨM ---
function openProductDetail(productId) {
    syncProductsFromStock();
    const item = products.find(p => p.id === productId);
    if (!item) return;

    ensureTwoColumnLayout();
    renderSidebar(currentCategory, currentSubName);

    const isLiked = likedIds.has(item.id);
    const contentArea = document.querySelector(".content-area");
    const detailAddons = getDynamicAddonProducts([item.id], 2);
    const detailAddonHTML = detailAddons.length > 0
        ? `
        <div class="addon-box" id="detail-addon-list">
            ${detailAddons.map((ad, idx) => `
                <div class="addon-item">
                    <input type="checkbox" id="detail-addon-chk-${idx}" data-product-id="${ad.id}">
                    <img src="${ad.img}" alt="${ad.title}">
                    <div class="addon-info">
                        <div class="addon-price-text">Mua kèm chỉ <strong>${formatVND(ad.price)}</strong></div>
                        <div class="addon-name">${ad.title}</div>
                        <select id="detail-addon-opt-${idx}">
                            <option value="">Vui lòng chọn phân loại</option>
                            ${ad.options.map(op => `<option value="${op}">${op}</option>`).join("")}
                        </select>
                        <div class="addon-qty">
                            <span>Số lượng :</span>
                            <input type="number" id="detail-addon-qty-${idx}" value="1" min="1">
                        </div>
                    </div>
                </div>
            `).join("")}
        </div>
        `
        : "";

    contentArea.innerHTML = `
        <div class="detail-back-bar">
            <button type="button" class="btn-back-list" onclick="selectMenu('${currentCategory}', ${currentSubName ? `'${currentSubName.replace(/'/g, "\\'")}'` : "null"}, event)">
                <i class="fa-solid fa-arrow-left"></i> Quay lại danh sách
            </button>
        </div>

        <div class="pdetail-top">
            <div class="pdetail-left">
                <div class="pdetail-main-img">
                    <img src="${item.img}" alt="${item.name}">
                </div>
                <button type="button" class="btn-wishlist ${isLiked ? "liked" : ""}" id="wishlist-btn-${item.id}" onclick="toggleWishlist(${item.id})">
                    ${isLiked ? "Đã yêu thích ♥" : "Yêu thích ♡"}
                </button>
            </div>

            <div class="pdetail-right">
                <div class="pdetail-title-box">${item.name}</div>

                <div class="pdetail-row">
                    <span class="pdetail-label">Mã sản phẩm :</span>
                    <span>${item.sku}</span>
                </div>

                ${item.oldPrice ? `
                <div class="pdetail-row">
                    <span class="pdetail-label">Giá gốc :</span>
                    <span class="pdetail-old-price">${formatVND(item.oldPrice)}</span>
                </div>
                ` : ""}

                <div class="pdetail-row">
                    <span class="pdetail-label pdetail-sale-label">Giá ưu đãi :</span>
                    <span class="pdetail-sale-price">${formatVND(item.price)}</span>
                </div>

                <div class="pdetail-row">
                    <span class="pdetail-label">Phân loại :</span>
                    <select class="pdetail-select" id="detail-variant">
                        <option value="">Vui lòng chọn phân loại sản phẩm</option>
                        ${(item.variants || []).map(v => `<option value="${v}">${v}</option>`).join("")}
                    </select>
                </div>

                <div class="pdetail-promos">
                    <span class="promo-tag-gray">Đơn toàn shop từ 1.800k giảm 100k</span>
                    <span class="promo-tag-gray">Miễn phí vận chuyển từ 900k</span>
                    <span class="promo-detail-link" onclick="openInfoModal('Chi tiết ưu đãi', '• Giảm ngay <strong>100.000đ</strong> cho đơn hàng từ 1.800.000đ.<br>• Miễn phí giao hàng toàn quốc cho đơn từ 900.000đ.')">... Chi tiết</span>
                </div>

                <div class="pdetail-row">
                    <span class="pdetail-label">Số lượng :</span>
                    <input type="number" class="pdetail-qty-input" id="detail-qty" value="1" min="1">
                </div>

                <button type="button" class="btn-pdetail-cart" onclick="submitDetailCart(${item.id})">Thêm vào giỏ hàng</button>

                <div class="pdetail-share">
                    <span class="share-btn share-line" title="Chia sẻ LINE">LINE</span>
                    <span class="share-btn share-fb" title="Chia sẻ Facebook"><i class="fa-brands fa-facebook-f"></i></span>
                    <span class="share-btn share-link" title="Sao chép liên kết" onclick="openInfoModal('Chia sẻ sản phẩm', 'Đã sao chép đường dẫn sản phẩm <strong>${item.name}</strong>!')"><i class="fa-solid fa-share-nodes"></i></span>
                </div>
            </div>
        </div>

        ${detailAddonHTML}

        <div class="purchase-notice-card">
            <h3>LƯU Ý MUA HÀNG, VUI LÒNG ĐỌC KỸ</h3>
            <ul>
                <li class="main-note">Toàn bộ cửa hàng bán theo hình thức <strong>Hàng có sẵn + Hàng Order (Đặt trước)</strong>:</li>
                <li class="sub-note">Hàng Order dự kiến về sau <strong>7 – 14 ngày làm việc</strong> kể từ ngày chốt đơn.</li>
                <li class="sub-note">Do số lượng hàng có sẵn giới hạn, nếu mẫu có sẵn hết hàng hệ thống sẽ tự động chuyển sang diện đặt Order.</li>
                <li class="sub-note">Nếu cần gấp, vui lòng nhắn tin trực tiếp cho Fanpage hoặc Zalo/LINE của shop để kiểm tra tồn kho sẵn trước khi đặt.</li>
                <li class="main-note">Hình ảnh có thể chênh lệch nhẹ về màu sắc do ánh sáng chụp và màn hình hiển thị, màu chuẩn theo sản phẩm thực tế.</li>
                <li class="main-note">Do vóc dáng và thói quen mặc của mỗi bé khác nhau, bảng thông số size có sai số <strong>±3cm</strong> chỉ mang tính chất tham khảo.</li>
                <li class="main-note">Để xem chi tiết cách đặt hàng, thanh toán và vận chuyển, vui lòng xem mục <strong>"Hướng dẫn mua sắm & thanh toán"</strong> ở cuối trang.</li>
                <li class="main-note">Mọi thắc mắc về sản phẩm vui lòng nhắn tin trực tiếp cho Fanpage Shop GT Kid.</li>
            </ul>
            <div class="notice-footer-agree">
                ✔ Đặt hàng thành công đồng nghĩa với việc bạn đã đọc và đồng ý với các lưu ý trên
            </div>
        </div>

        <div class="pdetail-gallery">
            ${(item.gallery || [item.img]).map(src => `<img src="${src}" alt="${item.name}">`).join("")}
        </div>
    `;

    window.scrollTo({ top: 180, behavior: "smooth" });
}

function toggleWishlist(productId) {
    const btn = document.getElementById(`wishlist-btn-${productId}`);
    if (!btn) return;
    if (likedIds.has(productId)) {
        likedIds.delete(productId);
        btn.classList.remove("liked");
        btn.innerText = "Yêu thích ♡";
    } else {
        likedIds.add(productId);
        btn.classList.add("liked");
        btn.innerText = "Đã yêu thích ♥";
    }
}

function submitDetailCart(productId) {
    const item = products.find(p => p.id === productId);
    const variant = document.getElementById("detail-variant")?.value || "";
    const qty = parseInt(document.getElementById("detail-qty")?.value, 10) || 1;

    if (!variant) {
        openInfoModal("Chưa chọn phân loại", "Vui lòng chọn <strong>màu sắc / size</strong> ở mục Phân loại trước khi thêm vào giỏ hàng!");
        return;
    }

    const addonCheckboxes = Array.from(document.querySelectorAll('#detail-addon-list input[type="checkbox"]:checked'));
    const pendingAddons = [];

    for (const cb of addonCheckboxes) {
        const idx = cb.id.replace("detail-addon-chk-", "");
        const addonProdId = cb.getAttribute("data-product-id");
        const addonProd = products.find(p => String(p.id) === String(addonProdId));
        if (!addonProd) continue;

        const addonOpt = document.getElementById(`detail-addon-opt-${idx}`)?.value || "";
        const addonQty = parseInt(document.getElementById(`detail-addon-qty-${idx}`)?.value, 10) || 1;
        if (!addonOpt) {
            openInfoModal("Chưa chọn phân loại mua kèm", `Vui lòng chọn phân loại cho sản phẩm mua kèm <strong>${addonProd.name}</strong>!`);
            return;
        }
        pendingAddons.push({ prod: addonProd, variant: addonOpt, qty: addonQty });
    }

    cartItems.push({
        uid: "p-" + item.id + "-" + Date.now(),
        productId: item.id,
        name: item.name,
        variant: variant,
        price: item.price,
        qty: qty,
        img: item.img
    });

    for (const ad of pendingAddons) {
        cartItems.push({
            uid: "addon-" + ad.prod.id + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
            productId: ad.prod.id,
            name: `(Mua kèm) ${ad.prod.name}`,
            variant: ad.variant,
            price: ad.prod.price,
            qty: ad.qty,
            img: ad.prod.img
        });
    }

    saveCartToStorage();
    updateCartBadge();
    openCartPage();
}

function calculateCartTotals() {
    const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0);
    // 1. Đơn từ 1.800.000đ giảm 100.000đ
    const discount = subtotal >= 1800000 ? 100000 : 0;
    const merchandiseTotal = Math.max(0, subtotal - discount);

    // 2. Đơn từ 900.000đ (sau giảm) là miễn phí vận chuyển
    const isFreeShip = merchandiseTotal >= 900000;
    const shipOption = SHIPPING_OPTIONS.find(s => s.id === selectedShippingId) || SHIPPING_OPTIONS[0];
    const shippingFee = isFreeShip ? 0 : shipOption.fee;

    // 3. Cọc 50% tính trên tiền hàng (không tính trên ship biến động)
    const depositAmount = Math.round((merchandiseTotal * 0.5) / 1000) * 1000;
    const totalPay = merchandiseTotal + shippingFee;
    const remainingAmount = Math.max(0, totalPay - depositAmount);

    return {
        subtotal,
        discount,
        merchandiseTotal,
        isFreeShip,
        shipOption,
        shippingFee,
        totalPay,
        depositAmount,
        remainingAmount
    };
}

function handleShippingOptionChange(newId) {
    selectedShippingId = newId || "actual";
    if (document.getElementById("customer-checkout-form")) {
        customerCheckoutData.customerName = document.getElementById("chk-name")?.value || customerCheckoutData.customerName;
        customerCheckoutData.phone = document.getElementById("chk-phone")?.value || customerCheckoutData.phone;
        customerCheckoutData.fbLink = document.getElementById("chk-fb")?.value || customerCheckoutData.fbLink;
        customerCheckoutData.address = document.getElementById("chk-address")?.value || customerCheckoutData.address;
        customerCheckoutData.note = document.getElementById("chk-note")?.value || customerCheckoutData.note;
        openCustomerCheckoutPage();
    } else {
        openCartPage();
    }
}

// --- TRANG GIỎ HÀNG ---
function openCartPage(event) {
    if (event) event.preventDefault();
    updateCartBadge();

    const mainEl = restoreShopMainContainer();
    mainEl.className = "container cart-page-wrap";

    const rowsHTML = cartItems.length > 0
        ? cartItems.map((c, idx) => `
            <tr>
                <td>
                    <button type="button" class="btn-cart-remove" title="Xóa sản phẩm" onclick="removeCartItem(${idx})">−</button>
                </td>
                <td>
                    <div class="cart-prod-cell">
                        <img src="${c.img}" alt="${c.name}">
                        <span class="cart-prod-name">${c.name}</span>
                    </div>
                </td>
                <td>
                    <span class="cart-variant-text">${c.variant}</span>
                </td>
                <td>
                    <span class="cart-price-text">${formatVND(c.price)}</span>
                </td>
                <td>
                    <div class="cart-qty-box">
                        <input type="number" class="cart-qty-input" min="1" value="${c.qty}" onchange="changeCartQty(${idx}, this.value)">
                        <span>cái</span>
                    </div>
                </td>
            </tr>
        `).join("")
        : `
            <tr>
                <td colspan="5" style="text-align: center; padding: 36px; color: #888;">
                    Giỏ hàng hiện đang trống. <a href="#" onclick="selectMenu('all', null, event)" style="color: #82c8c1; text-decoration: underline;">Tiếp tục mua sắm</a>
                </td>
            </tr>
        `;

    const inCartIds = cartItems.map(c => c.productId).filter(Boolean);
    const dynamicCartAddons = getDynamicAddonProducts(inCartIds, 3);

    const addonHTML = dynamicCartAddons.map((ad, idx) => `
        <div class="cart-addon-card">
            <img src="${ad.img}" alt="${ad.title}">
            <div class="cart-addon-body">
                <div class="cart-addon-price">
                    Mua kèm chỉ <strong>${formatVND(ad.price)}</strong>
                    ${ad.oldPrice ? `<span class="cart-addon-old">(Giá gốc: ${formatVND(ad.oldPrice)})</span>` : ""}
                </div>
                <div class="cart-addon-title">${ad.title}</div>
                <select id="cart-addon-opt-${idx}">
                    <option value="">Vui lòng chọn phân loại</option>
                    ${ad.options.map(op => `<option value="${op}">${op}</option>`).join("")}
                </select>
                <div class="cart-addon-actions">
                    <div>
                        <span>Số lượng : </span>
                        <input type="number" id="cart-addon-qty-${idx}" value="1" min="1">
                    </div>
                    <button type="button" class="btn-addon-add" onclick="addCartAddon(${ad.id}, ${idx})">Thêm vào giỏ</button>
                </div>
            </div>
        </div>
    `).join("");

    const {
        subtotal,
        discount,
        merchandiseTotal,
        isFreeShip,
        shippingFee,
        totalPay,
        depositAmount
    } = calculateCartTotals();

    const needForFreeShip = Math.max(0, 900000 - merchandiseTotal);
    const needForDiscount = Math.max(0, 1800000 - subtotal);

    const promoHintHTML = cartItems.length > 0
        ? `
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:12.5px;">
            ${isFreeShip
                ? `<span style="background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:6px;">✔ Đơn đã đạt <strong>Miễn phí vận chuyển</strong> (từ 900k)</span>`
                : `<span style="background:#fffbeb;color:#92400e;border:1px solid #fde68a;padding:4px 10px;border-radius:6px;">Mua thêm <strong>${formatVND(needForFreeShip)}</strong> để được <strong>Freeship</strong></span>`
            }
            ${discount > 0
                ? `<span style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;padding:4px 10px;border-radius:6px;">✔ Đã áp dụng giảm <strong>100.000đ</strong> (đơn từ 1.800k)</span>`
                : `<span style="background:#f3f4f6;color:#374151;border:1px solid #e5e7eb;padding:4px 10px;border-radius:6px;">Mua thêm <strong>${formatVND(needForDiscount)}</strong> để được giảm <strong>100.000đ</strong></span>`
            }
        </div>
        `
        : "";

    const shippingSelectorHTML = isFreeShip
        ? `<div>Vận chuyển: <strong style="color:#059669;">Miễn phí (0đ)</strong></div>`
        : `
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
                <span>Phí ship:</span>
                <select onchange="handleShippingOptionChange(this.value)" style="height:32px;padding:0 8px;border:1px solid #d1d5db;border-radius:6px;font-size:12.5px;">
                    ${SHIPPING_OPTIONS.map(opt => `
                        <option value="${opt.id}" ${opt.id === selectedShippingId ? "selected" : ""}>${opt.label}</option>
                    `).join("")}
                </select>
            </div>
        `;

    mainEl.innerHTML = `
        <div class="cart-page-header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;">
                <i class="fa-solid fa-cart-shopping"></i>
                <span>Giỏ hàng</span>
            </div>
            <button type="button" class="btn-back-list" onclick="selectMenu('${currentCategory}', ${currentSubName ? `'${currentSubName.replace(/'/g, "\\'")}'` : "null"}, event)">
                ← Tiếp tục mua sắm
            </button>
        </div>

        ${promoHintHTML}

        <table class="cart-table">
            <thead>
                <tr>
                    <th>Xóa</th>
                    <th>Tên sản phẩm</th>
                    <th>Phân loại</th>
                    <th>Đơn giá</th>
                    <th>Số lượng mua</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHTML}
            </tbody>
        </table>

        ${addonHTML ? `<div class="cart-addon-strip">${addonHTML}</div>` : ""}

        <div class="cart-summary-bar" style="flex-direction:column;align-items:flex-end;gap:6px;">
            <div>Tạm tính tiền hàng: <strong>${formatVND(subtotal)}</strong>${discount > 0 ? ` • Giảm ưu đãi (từ 1.800k): <strong style="color:#e53935;">-${formatVND(discount)}</strong>` : ""}</div>
            ${shippingSelectorHTML}
            <div>Cọc dự kiến (50% tiền hàng): <strong style="color:#0f766e;">${formatVND(depositAmount)}</strong> • Tổng dự kiến: <strong style="font-size:16px; color:#333;">${formatVND(totalPay)}</strong>${!isFreeShip && shippingFee === 0 ? ` <span style="font-size:12px;color:#6b7280;">(chưa gồm ship thực tế)</span>` : ""}</div>
        </div>

        <div class="cart-checkout-wrap">
            <button type="button" class="btn-checkout-green" onclick="openCustomerCheckoutPage(event)">Thanh toán</button>
        </div>
    `;

    window.scrollTo({ top: 120, behavior: "smooth" });
}

// --- TRANG ĐIỀN THÔNG TIN KHÁCH & THANH TOÁN CỌC QR ---
function openCustomerCheckoutPage(event) {
    if (event) event.preventDefault();
    if (cartItems.length === 0) {
        openInfoModal("Giỏ hàng trống", "Vui lòng thêm ít nhất 1 sản phẩm trước khi thanh toán.");
        return;
    }

    const mainEl = restoreShopMainContainer();
    mainEl.className = "container cart-page-wrap";
    const {
        subtotal,
        discount,
        isFreeShip,
        shipOption,
        totalPay,
        depositAmount,
        remainingAmount
    } = calculateCartTotals();

    const defaultMemo = `GT KID COC ${customerCheckoutData.phone || "KHACH"}`.trim();
    const initialQrUrl = buildVietQrImageUrl({ amount: depositAmount, addInfo: defaultMemo });

    const shippingRowHTML = isFreeShip
        ? `<div>Phí vận chuyển: <strong style="color:#059669;">Miễn phí (Đơn từ 900k)</strong></div>`
        : `
            <div style="margin:6px 0;">
                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:4px;">Hình thức tính phí ship (đơn dưới 900k):</label>
                <select onchange="handleShippingOptionChange(this.value)" style="width:100%;height:34px;padding:0 8px;border:1px solid #d1d5db;border-radius:6px;font-size:12.5px;background:#fff;">
                    ${SHIPPING_OPTIONS.map(opt => `
                        <option value="${opt.id}" ${opt.id === selectedShippingId ? "selected" : ""}>${opt.label}</option>
                    `).join("")}
                </select>
            </div>
        `;

    const remainingNote = (!isFreeShip && shipOption.id === "actual")
        ? `<strong>${formatVND(remainingAmount)}</strong> + phí ship thực tế khi hàng về`
        : `<strong>${formatVND(remainingAmount)}</strong>`;

    mainEl.innerHTML = `
        <div class="cart-page-header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;">
                <i class="fa-solid fa-user-check"></i>
                <span>Thông tin nhận hàng & Thanh toán cọc</span>
            </div>
            <button type="button" class="btn-back-list" onclick="openCartPage(event)">
                ← Quay lại giỏ hàng
            </button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:16px;">
            <form id="customer-checkout-form" onsubmit="handlePayDepositClick(event)" style="background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:18px;display:flex;flex-direction:column;gap:12px;">
                <h3 style="margin:0 0 4px 0;font-size:16px;color:#111827;">1. Thông tin khách hàng</h3>

                <div>
                    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Họ và tên khách hàng *</label>
                    <input type="text" id="chk-name" required value="${(customerCheckoutData.customerName || "").replace(/"/g, "&quot;")}" placeholder="VD: Chị Lan / Mom Bé..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                    <div>
                        <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Số điện thoại *</label>
                        <input type="tel" id="chk-phone" required value="${(customerCheckoutData.phone || "").replace(/"/g, "&quot;")}" placeholder="09..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Link Facebook / Zalo</label>
                        <input type="text" id="chk-fb" value="${(customerCheckoutData.fbLink || "").replace(/"/g, "&quot;")}" placeholder="https://fb.com/..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                    </div>
                </div>

                <div>
                    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Địa chỉ nhận hàng *</label>
                    <input type="text" id="chk-address" required value="${(customerCheckoutData.address || "").replace(/"/g, "&quot;")}" placeholder="Số nhà, đường, phường/xã, tỉnh/TP..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>

                <div>
                    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Ghi chú đơn hàng</label>
                    <input type="text" id="chk-note" value="${(customerCheckoutData.note || "").replace(/"/g, "&quot;")}" placeholder="Size, giờ giao, lưu ý thêm..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>

                <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px;font-size:13px;line-height:1.6;">
                    <div>Tạm tính tiền hàng: <strong>${formatVND(subtotal)}</strong></div>
                    ${discount > 0 ? `<div>Giảm ưu đãi (từ 1.800k): <strong style="color:#dc2626;">-${formatVND(discount)}</strong></div>` : ""}
                    ${shippingRowHTML}
                    <div>Tổng đơn tạm tính: <strong>${formatVND(totalPay)}</strong></div>
                    <div style="color:#0f766e;font-size:14px;margin-top:4px;">Tiền cọc cần chuyển (50% tiền hàng): <strong>${formatVND(depositAmount)}</strong></div>
                    <div style="color:#6b7280;font-size:12px;">Còn lại thanh toán khi nhận hàng: ${remainingNote}</div>
                </div>

                <button type="submit" class="btn-checkout-green" style="width:100%;">Thanh toán cọc</button>
            </form>

            <div id="qr-payment-panel" style="background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <div>
                    <h3 style="margin:0 0 8px 0;font-size:16px;color:#111827;">2. Quét mã QR thanh toán cọc</h3>
                    <p style="margin:0 0 12px 0;font-size:13px;color:#4b5563;">
                        Bấm <strong>Thanh toán cọc</strong> bên trái để tự sinh mã QR đúng tiền cọc và nội dung chuyển khoản.
                    </p>

                    <div id="qr-box-content" style="display:none;border:1px dashed #9ca3af;border-radius:10px;padding:14px;text-align:center;background:#f8fafc;">
                        <img id="vietqr-img" src="${initialQrUrl}" alt="Mã QR VietQR nhận cọc" style="width:230px;height:230px;object-fit:contain;border-radius:8px;background:#fff;padding:6px;border:1px solid #e5e7eb;">
                        <div style="margin-top:10px;font-size:13px;line-height:1.6;color:#111827;">
                            <div>Ngân hàng: <strong>ACB (${BANK_BIN})</strong></div>
                            <div>Chủ tài khoản: <strong>${BANK_ACCOUNT_NAME}</strong></div>
                            <div>Số tài khoản: <strong>${BANK_ACCOUNT_NO}</strong></div>
                            <div>Số tiền cọc: <strong style="color:#0f766e;font-size:15px;">${formatVND(depositAmount)}</strong></div>
                            <div>Nội dung CK: <strong id="qr-transfer-memo" style="color:#1d4ed8;">${defaultMemo}</strong></div>
                        </div>
                    </div>
                </div>

                <div style="border-top:1px solid #e5e7eb;padding-top:12px;display:flex;flex-direction:column;gap:10px;">
                    <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;color:#111827;">
                        <input type="checkbox" id="chk-transferred-confirm" ${customerCheckoutData.depositTransferred ? "checked" : ""} onchange="toggleCompleteOrderButton()">
                        <span>Khách đã chuyển khoản tiền cọc <strong>${formatVND(depositAmount)}</strong></span>
                    </label>

                    <button type="button" id="btn-complete-order" class="btn-checkout-green" onclick="completeCustomerOrder()" ${customerCheckoutData.depositTransferred ? "" : "disabled"} style="width:100%;opacity:${customerCheckoutData.depositTransferred ? "1" : "0.45"};cursor:${customerCheckoutData.depositTransferred ? "pointer" : "not-allowed"};">
                        Hoàn thành đơn
                    </button>
                </div>
            </div>
        </div>
    `;

    window.scrollTo({ top: 120, behavior: "smooth" });
}

function handlePayDepositClick(event) {
    if (event) event.preventDefault();
    customerCheckoutData.customerName = document.getElementById("chk-name")?.value.trim() || "";
    customerCheckoutData.phone = document.getElementById("chk-phone")?.value.trim() || "";
    customerCheckoutData.fbLink = document.getElementById("chk-fb")?.value.trim() || "";
    customerCheckoutData.address = document.getElementById("chk-address")?.value.trim() || "";
    customerCheckoutData.note = document.getElementById("chk-note")?.value.trim() || "";

    const { depositAmount } = calculateCartTotals();
    const memoText = `GT KID COC ${customerCheckoutData.phone || customerCheckoutData.customerName || "KHACH"}`.trim();

    const memoEl = document.getElementById("qr-transfer-memo");
    if (memoEl) {
        memoEl.innerText = memoText;
    }

    const qrImgEl = document.getElementById("vietqr-img");
    if (qrImgEl) {
        qrImgEl.src = buildVietQrImageUrl({ amount: depositAmount, addInfo: memoText });
    }

    const qrBox = document.getElementById("qr-box-content");
    if (qrBox) {
        qrBox.style.display = "block";
        qrBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

function toggleCompleteOrderButton() {
    const cb = document.getElementById("chk-transferred-confirm");
    const btn = document.getElementById("btn-complete-order");
    const checked = Boolean(cb?.checked);
    customerCheckoutData.depositTransferred = checked;

    if (!btn) return;
    btn.disabled = !checked;
    btn.style.opacity = checked ? "1" : "0.45";
    btn.style.cursor = checked ? "pointer" : "not-allowed";
}

function completeCustomerOrder() {
    const isTransferred = Boolean(document.getElementById("chk-transferred-confirm")?.checked);
    if (!isTransferred) {
        openInfoModal("Chưa xác nhận chuyển khoản", "Vui lòng tích chọn <strong>Khách đã chuyển khoản tiền cọc</strong> sau khi chuyển khoản xong để hoàn thành đơn.");
        return;
    }

    const name = (document.getElementById("chk-name")?.value || customerCheckoutData.customerName || "").trim();
    const phone = (document.getElementById("chk-phone")?.value || customerCheckoutData.phone || "").trim();
    const fbLink = (document.getElementById("chk-fb")?.value || customerCheckoutData.fbLink || "").trim();
    const address = (document.getElementById("chk-address")?.value || customerCheckoutData.address || "").trim();
    const note = (document.getElementById("chk-note")?.value || customerCheckoutData.note || "").trim();

    if (!name || !phone || !address) {
        openInfoModal("Thiếu thông tin khách hàng", "Vui lòng điền đầy đủ <strong>Họ tên</strong>, <strong>Số điện thoại</strong> và <strong>Địa chỉ nhận hàng</strong>.");
        return;
    }

    const { totalPay, depositAmount, isFreeShip, shipOption, shippingFee } = calculateCartTotals();
    const now = new Date();
    const monthYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const firstItem = cartItems[0] || {};
    const totalQty = cartItems.reduce((sum, item) => sum + Number(item.qty || 1), 0);

    let existingOrders = [];
    try {
        existingOrders = JSON.parse(localStorage.getItem("gt_kid_orders") || "[]");
        if (!Array.isArray(existingOrders)) existingOrders = [];
    } catch {
        existingOrders = [];
    }

    const shipNote = isFreeShip
        ? "Freeship (đơn từ 900k)"
        : (shipOption.id === "actual" ? "Ship tính theo ĐVVC khi hàng về" : `Ship ước tính: ${formatVND(shippingFee)}`);

    const newOrder = {
        id: "ord-" + Date.now(),
        code: "GT" + String(existingOrders.length + 1).padStart(4, "0"),
        monthYM,
        customer: name,
        phone,
        fbLink,
        address,
        note: [note, shipNote].filter(Boolean).join(" | "),
        productName: cartItems.length > 1
            ? `${firstItem.name || "Đơn hàng"} (+${cartItems.length - 1} món)`
            : (firstItem.name || "Sản phẩm"),
        variant: firstItem.variant || "",
        qty: totalQty,
        totalAmount: totalPay,
        shippingFee,
        isFreeShip,
        deposit: depositAmount,
        depositK: Math.round(depositAmount / 1000),
        paymentMethod: "Chuyển khoản",
        status: "Chờ đặt",
        createdAt: now.toISOString(),
        items: cartItems.map(i => ({ ...i }))
    };

    existingOrders.unshift(newOrder);
    localStorage.setItem("gt_kid_orders", JSON.stringify(existingOrders));

    cartItems = [];
    saveCartToStorage();
    selectedShippingId = "actual";
    customerCheckoutData = {
        customerName: "",
        phone: "",
        fbLink: "",
        address: "",
        note: "",
        depositTransferred: false
    };
    updateCartBadge();

    openInfoModal(
        "Hoàn thành đơn thành công",
        `Đã ghi nhận đơn <strong>${newOrder.code}</strong> của khách <strong>${name}</strong> với tiền cọc <strong>${formatVND(depositAmount)}</strong>.`
    );
    selectMenu("all", null);
}

function removeCartItem(index) {
    cartItems.splice(index, 1);
    saveCartToStorage();
    openCartPage();
}

function changeCartQty(index, newQty) {
    const parsed = parseInt(newQty, 10);
    if (!parsed || parsed < 1) {
        cartItems[index].qty = 1;
    } else {
        cartItems[index].qty = parsed;
    }
    saveCartToStorage();
    openCartPage();
}

function addCartAddon(productId, addonIndex) {
    const ad = products.find(p => String(p.id) === String(productId));
    if (!ad) return;

    const selectedOpt = document.getElementById(`cart-addon-opt-${addonIndex}`)?.value || "";
    if (!selectedOpt) {
        openInfoModal("Chưa chọn phân loại", `Vui lòng chọn phân loại cho <strong>${ad.name}</strong> trước khi thêm vào giỏ!`);
        return;
    }

    const qty = parseInt(document.getElementById(`cart-addon-qty-${addonIndex}`)?.value, 10) || 1;

    cartItems.push({
        uid: "addon-" + ad.id + "-" + Date.now(),
        productId: ad.id,
        name: `(Mua kèm) ${ad.name}`,
        variant: selectedOpt,
        price: ad.price,
        qty: qty,
        img: ad.img
    });

    saveCartToStorage();
    openCartPage();
}

function openInfoModal(title, htmlContent, event) {
    if (event) event.preventDefault();
    document.getElementById("modal-title").innerText = title;
    document.getElementById("modal-body").innerHTML = htmlContent;
    document.getElementById("info-modal").classList.add("show");
}

function closeInfoModal(event, forceClose) {
    if (forceClose || (event && event.target.id === "info-modal")) {
        document.getElementById("info-modal").classList.remove("show");
    }
}

window.addEventListener("storage", (e) => {
    if (e.key === "gt_kid_products" || e.key === "gt_kid_sale_campaign") {
        syncProductsFromStock();
        if (document.getElementById("product-list")) {
            applyProductFilter();
        }
    } else if (e.key === CART_STORAGE_KEY) {
        cartItems = loadCartFromStorage();
        updateCartBadge();
    }
});

// Khởi chạy
syncProductsFromStock();
renderNav();
selectMenu("all", null);
updateCartBadge();