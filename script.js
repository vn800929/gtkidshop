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
                    Đơn từ <strong>1.800k</strong> giảm ngay <strong>100k</strong>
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

let products = loadStockProducts();

// 4. Dữ liệu 3 món mua kèm ưu đãi trong Giỏ hàng
const cartAddonItems = [
    {
        id: "addon-bra",
        title: "Áo bra dáng U lưng cao thoáng khí không hằn",
        price: 290000,
        oldPrice: null,
        img: "https://placehold.co/120x120/fdf2f8/9d174d?text=Ao+Bra+Dang+U",
        options: ["Da nhạt - Size M", "Đen - Size M", "Kem - Size L"]
    },
    {
        id: "addon-clip",
        title: "(Set 5 chiếc) Kẹp tóc nhỏ xinh giữ tóc mái cho bé",
        price: 130000,
        oldPrice: null,
        img: "https://placehold.co/120x120/fef9c3/854d0e?text=Kep+Toc+Cho+Be",
        options: ["Hồng đào", "Vàng chanh", "Hỗn hợp"]
    },
    {
        id: "addon-band",
        title: "(Set 10 chiếc) Chun buộc tóc nhỏ xinh cho bé",
        price: 90000,
        oldPrice: 120000,
        img: "https://placehold.co/120x120/ecfdf5/065f46?text=Chun+Buoc+Toc",
        options: ["Mix màu pastel", "Mix màu rực rỡ"]
    }
];

let currentCategory = "all";
let currentSubName = null;
let currentList = [...products];
let sortReversed = false;
let likedIds = new Set();

// Danh sách món đang nằm trong giỏ hàng
let cartItems = [
    {
        uid: "init-1",
        name: "Dép bông giữ ấm đáng yêu cho bé & gia đình",
        variant: "Xanh bơ - Size 30-31 (18cm)",
        price: 399000,
        qty: 1,
        img: "https://placehold.co/120x120/e0f7fa/00695c?text=Dep+Bong+Cho+Be"
    }
];

function syncProductsFromStock() {
    products = loadStockProducts();
    currentList = [...products];
}

function formatVND(number) {
    return Number(number || 0).toLocaleString("vi-VN") + "đ";
}

function updateCartBadge() {
    const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById("cart-count");
    if (badge) badge.innerText = totalQty;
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
    document.getElementById("sidebar-heading").innerText = item.label;

    const subListEl = document.getElementById("sidebar-sublist");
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

// Đảm bảo khung 2 cột (Sidebar + Content) hiển thị lại khi rời trang Giỏ hàng
function ensureTwoColumnLayout() {
    const mainEl = document.querySelector("main.main-layout");
    if (!document.querySelector(".sidebar")) {
        mainEl.className = "container main-layout";
        mainEl.innerHTML = `
            <aside class="sidebar">
                <h2 class="sidebar-title" id="sidebar-heading">Tất cả sản phẩm</h2>
                <ul class="sidebar-menu" id="sidebar-sublist"></ul>
            </aside>
            <section class="content-area"></section>
        `;
    }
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
    if (!document.getElementById("product-list")) {
        contentArea.innerHTML = `
            <div class="hero-banner" id="category-banner"></div>
            <div class="filter-bar">
                <button class="btn-filter" onclick="openInfoModal('Lọc nâng cao', 'Lọc theo độ tuổi, kích thước, màu sắc và tình trạng còn hàng.', event)">Lọc nâng cao <i class="fa-solid fa-caret-down"></i></button>
                <div class="sort-controls">
                    <span>Sắp xếp theo</span>
                    <select id="sort-select" onchange="sortProducts()">
                        <option value="newest">Thời gian đăng</option>
                        <option value="price-asc">Giá: Thấp đến Cao</option>
                        <option value="price-desc">Giá: Cao đến Thấp</option>
                    </select>
                    <button class="btn-order" onclick="toggleSortDirection()" title="Đảo chiều sắp xếp"><i class="fa-solid fa-arrow-down-wide-short"></i></button>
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
        : products.filter(p => (p.categories || ["all"]).includes(currentCategory));

    if (currentSubName) {
        const exactSub = baseByCat.filter(p => (p.subTags || []).includes(currentSubName));
        currentList = exactSub.length > 0 ? exactSub : baseByCat;
    } else {
        currentList = baseByCat.length > 0 ? baseByCat : [...products];
    }

    renderProducts(currentList);
}

function sortProducts() {
    const sortVal = document.getElementById("sort-select").value;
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
    const keyword = document.getElementById("search-input").value.toLowerCase();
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
                <button class="btn-add-cart" onclick="openProductDetail(${item.id})">Chọn phân loại & Đặt mua</button>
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

    contentArea.innerHTML = `
        <div class="detail-back-bar">
            <button class="btn-back-list" onclick="selectMenu('${currentCategory}', ${currentSubName ? `'${currentSubName.replace(/'/g, "\\'")}'` : "null"}, event)">
                <i class="fa-solid fa-arrow-left"></i> Quay lại danh sách
            </button>
        </div>

        <div class="pdetail-top">
            <div class="pdetail-left">
                <div class="pdetail-main-img">
                    <img src="${item.img}" alt="${item.name}">
                </div>
                <button class="btn-wishlist ${isLiked ? "liked" : ""}" id="wishlist-btn-${item.id}" onclick="toggleWishlist(${item.id})">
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
                    <span class="promo-tag-gray">Miễn phí vận chuyển từ 990k</span>
                    <span class="promo-detail-link" onclick="openInfoModal('Chi tiết ưu đãi', '• Giảm ngay <strong>100.000đ</strong> cho đơn hàng từ 1.800.000đ.<br>• Miễn phí giao hàng toàn quốc cho đơn từ 990.000đ.')">... Chi tiết</span>
                </div>

                <div class="pdetail-row">
                    <span class="pdetail-label">Số lượng :</span>
                    <input type="number" class="pdetail-qty-input" id="detail-qty" value="1" min="1">
                </div>

                <button class="btn-pdetail-cart" onclick="submitDetailCart(${item.id})">Thêm vào giỏ hàng</button>

                <div class="pdetail-share">
                    <span class="share-btn share-line" title="Chia sẻ LINE">LINE</span>
                    <span class="share-btn share-fb" title="Chia sẻ Facebook"><i class="fa-brands fa-facebook-f"></i></span>
                    <span class="share-btn share-link" title="Sao chép liên kết" onclick="openInfoModal('Chia sẻ sản phẩm', 'Đã sao chép đường dẫn sản phẩm <strong>${item.name}</strong>!')"><i class="fa-solid fa-share-nodes"></i></span>
                </div>
            </div>
        </div>

        <div class="addon-box">
            <div class="addon-item">
                <input type="checkbox" id="addon-1">
                <img src="https://placehold.co/120x120/f1f5f9/475569?text=Quan+Ni+Co+Gian" alt="Mua kèm 1">
                <div class="addon-info">
                    <div class="addon-price-text">Mua kèm chỉ <strong>165.000đ</strong></div>
                    <div class="addon-name">Quần nỉ co giãn lưng cao mặc bỉm thoải mái</div>
                    <select>
                        <option>Vui lòng chọn phân loại</option>
                        <option>Họa tiết gấu - Size 80cm</option>
                        <option>Họa tiết thỏ - Size 90cm</option>
                    </select>
                    <div class="addon-qty">
                        <span>Số lượng :</span>
                        <input type="number" value="1" min="1">
                    </div>
                </div>
            </div>

            <div class="addon-item">
                <input type="checkbox" id="addon-2">
                <img src="https://placehold.co/120x120/fef2f2/991b1b?text=Mu+Len+Tet+Be" alt="Mua kèm 2">
                <div class="addon-info">
                    <div class="addon-price-text">Mua kèm chỉ <strong>215.000đ</strong></div>
                    <div class="addon-name">Mũ len giữ ấm phong cách Lễ Tết đáng yêu</div>
                    <select>
                        <option>Vui lòng chọn phân loại</option>
                        <option>Đỏ may mắn - Vòng đầu 46-50cm</option>
                        <option>Kem sữa - Vòng đầu 46-50cm</option>
                    </select>
                    <div class="addon-qty">
                        <span>Số lượng :</span>
                        <input type="number" value="1" min="1">
                    </div>
                </div>
            </div>
        </div>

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
    const variant = document.getElementById("detail-variant").value;
    const qty = parseInt(document.getElementById("detail-qty").value, 10) || 1;

    if (!variant) {
        openInfoModal("Chưa chọn phân loại", "Vui lòng chọn <strong>màu sắc / size</strong> ở mục Phân loại trước khi thêm vào giỏ hàng!");
        return;
    }

    cartItems.push({
        uid: "p-" + item.id + "-" + Date.now(),
        name: item.name,
        variant: variant,
        price: item.price,
        qty: qty,
        img: item.img
    });

    updateCartBadge();
    openCartPage();
}

// --- TRANG GIỎ HÀNG Y HỆT MẪU ---
function openCartPage(event) {
    if (event) event.preventDefault();
    updateCartBadge();

    const mainEl = document.querySelector("main.main-layout");
    mainEl.className = "container cart-page-wrap";

    const rowsHTML = cartItems.length > 0
        ? cartItems.map((c, idx) => `
            <tr>
                <td>
                    <button class="btn-cart-remove" title="Xóa sản phẩm" onclick="removeCartItem(${idx})">−</button>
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

    const addonHTML = cartAddonItems.map((ad, idx) => `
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
                    <button class="btn-addon-add" onclick="addCartAddon(${idx})">Thêm vào giỏ</button>
                </div>
            </div>
        </div>
    `).join("");

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = subtotal >= 1800000 ? 100000 : 0;
    const totalPay = Math.max(0, subtotal - discount);

    mainEl.innerHTML = `
        <div class="cart-page-header">
            <i class="fa-solid fa-cart-shopping"></i>
            <span>Giỏ hàng</span>
        </div>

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

        <div class="cart-addon-strip">
            ${addonHTML}
        </div>

        <div class="cart-summary-bar">
            <div>Tạm tính: <strong>${formatVND(subtotal)}</strong>${discount > 0 ? ` • Giảm ưu đãi đơn từ 1.800k: <strong style="color:#e53935;">-${formatVND(discount)}</strong>` : ""}</div>
            <div>Tổng thanh toán dự kiến: <strong style="font-size:16px; color:#333;">${formatVND(totalPay)}</strong></div>
        </div>

        <div class="cart-checkout-wrap">
            <button class="btn-checkout-green" onclick="checkoutCart(${totalPay})">Thanh toán</button>
        </div>
    `;

    window.scrollTo({ top: 120, behavior: "smooth" });
}

function removeCartItem(index) {
    cartItems.splice(index, 1);
    openCartPage();
}

function changeCartQty(index, newQty) {
    const parsed = parseInt(newQty, 10);
    if (!parsed || parsed < 1) {
        cartItems[index].qty = 1;
    } else {
        cartItems[index].qty = parsed;
    }
    openCartPage();
}

function addCartAddon(addonIndex) {
    const ad = cartAddonItems[addonIndex];
    const selectedOpt = document.getElementById(`cart-addon-opt-${addonIndex}`).value || ad.options[0];
    const qty = parseInt(document.getElementById(`cart-addon-qty-${addonIndex}`).value, 10) || 1;

    cartItems.push({
        uid: "addon-" + ad.id + "-" + Date.now(),
        name: `(Mua kèm ưu đãi) ${ad.title}`,
        variant: selectedOpt,
        price: ad.price,
        qty: qty,
        img: ad.img
    });

    openCartPage();
}

function checkoutCart(totalPay) {
    if (cartItems.length === 0) {
        openInfoModal("Giỏ hàng trống", "Vui lòng thêm ít nhất 1 sản phẩm trước khi thanh toán.");
        return;
    }
    openInfoModal(
        "Xác nhận thanh toán",
        `Tổng tiền đơn hàng của bạn là <strong>${formatVND(totalPay)}</strong>.<br>Bước tiếp theo sẽ kết nối trực tiếp với biểu mẫu thông tin nhận hàng và lưu đơn vào hệ thống.`
    );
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
    if (e.key === "gt_kid_products") {
        syncProductsFromStock();
        if (document.getElementById("product-list")) {
            applyProductFilter();
        }
    }
});

// Khởi chạy
syncProductsFromStock();
renderNav();
selectMenu("all", null);
updateCartBadge();