/* ============================================================================
   MỤC LỤC FILE script.js (Bấm Cmd+F tìm tên phần để tới nhanh)
   ----------------------------------------------------------------------------
   [PHẦN 1] CẤU HÌNH DANH MỤC, NGÂN HÀNG VIETQR & HẰNG SỐ LƯU TRỮ
   [PHẦN 2] QUẢN LÝ KHÁCH HÀNG & TÀI KHOẢN THÀNH VIÊN (ĐĂNG NHẬP / ĐĂNG KÝ)
   [PHẦN 3] BANNER DANH MỤC & DỮ LIỆU SẢN PHẨM MẶC ĐỊNH
   [PHẦN 4] ĐỒNG BỘ SẢN PHẨM TỪ KHO MẪU & KHUYẾN MÃI SALE REALTIME
   [PHẦN 5] GIỎ HÀNG LƯU TRỮ & ĐỊNH DẠNG TIỀN TỆ
   [PHẦN 6] ĐIỀU HƯỚNG MENU, SIDEBAR & BỘ LỌC / SẮP XẾP SẢN PHẨM
   [PHẦN 7] HIỂN THỊ LƯỚI SẢN PHẨM (Ô VUÔNG SIZE + GIÁ CĂN GIỮA)
   [PHẦN 8] TRANG CHI TIẾT SẢN PHẨM & CHỌN SIZE / MUA KÈM
   [PHẦN 9] TRANG GIỎ HÀNG & TÍNH TỔNG TIỀN / ƯU ĐÃI / FREESHIP
   [PHẦN 10] TRANG THANH TOÁN, TẠO QR CỌC & SINH MÃ ĐƠN (GT + MMYY + 001)
   [PHẦN 11] GIAO DIỆN MOBILE DRAWER & MENU DI ĐỘNG
   [PHẦN 12] TRA CỨU ĐƠN HÀNG & MÃ VẬN ĐƠN GHN
============================================================================ */


/* ============================================================================
   [PHẦN 1] CẤU HÌNH DANH MỤC, NGÂN HÀNG VIETQR & HẰNG SỐ LƯU TRỮ
============================================================================ */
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
                "Chăn lông・Chăn đắp nhỏ・ăn ủ",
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
const CUSTOMERS_STORAGE_KEY = "gt_kid_customers";
const CURRENT_CUSTOMER_SESSION_KEY = "gt_kid_current_customer_phone";

// Thông tin tài khoản nhận cọc VietQR
const BANK_BIN = "970416";
const BANK_ACCOUNT_NO = "6241461";
const BANK_ACCOUNT_NAME = "TRAN DINH TUAN VU";
const VIETQR_TEMPLATE = "compact2";


/* ============================================================================
   [PHẦN 2] QUẢN LÝ KHÁCH HÀNG & TÀI KHOẢN THÀNH VIÊN (ĐĂNG NHẬP / ĐĂNG KÝ)
============================================================================ */
function normalizePhone(raw) {
    return String(raw || "").replace(/\D/g, "");
}

function loadCustomersMap() {
    try {
        const raw = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

function saveCustomersMap(map) {
    try {
        localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(map));
    } catch {}
}

function upsertCustomerProfile({ phone, customerName, fbLink, address, isRegistered = false }) {
    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone) return null;

    const map = loadCustomersMap();
    const existing = map[cleanPhone] || {
        phone: cleanPhone,
        customerName: "",
        fbLink: "",
        addresses: [],
        isRegistered: false,
        updatedAt: new Date().toISOString()
    };

    const nextAddresses = Array.isArray(existing.addresses) ? [...existing.addresses] : [];
    const trimmedAddr = String(address || "").trim();
    if (trimmedAddr) {
        const idx = nextAddresses.findIndex(a => a.toLowerCase() === trimmedAddr.toLowerCase());
        if (idx !== -1) nextAddresses.splice(idx, 1);
        nextAddresses.unshift(trimmedAddr);
    }

    const updated = {
        ...existing,
        phone: cleanPhone,
        customerName: String(customerName || "").trim() || existing.customerName,
        fbLink: String(fbLink || "").trim() || existing.fbLink,
        addresses: nextAddresses.slice(0, 6),
        isRegistered: Boolean(existing.isRegistered || isRegistered),
        updatedAt: new Date().toISOString()
    };

    map[cleanPhone] = updated;
    saveCustomersMap(map);
    return updated;
}

function getCustomerByPhone(phone) {
    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone) return null;
    const map = loadCustomersMap();
    return map[cleanPhone] || null;
}

function getLoggedInCustomer() {
    try {
        const phone = localStorage.getItem(CURRENT_CUSTOMER_SESSION_KEY) || "";
        return phone ? getCustomerByPhone(phone) : null;
    } catch {
        return null;
    }
}

function setLoggedInCustomerPhone(phone) {
    try {
        const cleanPhone = normalizePhone(phone);
        if (cleanPhone) {
            localStorage.setItem(CURRENT_CUSTOMER_SESSION_KEY, cleanPhone);
        } else {
            localStorage.removeItem(CURRENT_CUSTOMER_SESSION_KEY);
        }
    } catch {}
    updateAccountNavUI();
}

function updateAccountNavUI() {
    const linkEl = document.getElementById("member-auth-link");
    if (!linkEl) return;
    const user = getLoggedInCustomer();
    if (user) {
        const displayName = user.customerName || user.phone;
        linkEl.innerHTML = `<i class="fa-solid fa-user-check"></i> ${displayName}`;
    } else {
        linkEl.textContent = "Đăng nhập / Đăng ký";
    }
}

function openMemberAuthModal(event, defaultTab = "login") {
    if (event) event.preventDefault();
    const user = getLoggedInCustomer();

    if (user) {
        let orders = [];
        try {
            const raw = JSON.parse(localStorage.getItem("gt_kid_orders") || "[]");
            if (Array.isArray(raw)) {
                orders = raw.filter(o => normalizePhone(o.phone) === user.phone);
            }
        } catch {}

        const ordersHTML = orders.length > 0
            ? orders.map(o => `
                <div style="border:1px solid #e5e7eb;border-radius:8px;padding:10px;margin-top:8px;font-size:12.5px;background:#f9fafb;">
                    <div style="display:flex;justify-content:space-between;font-weight:700;">
                        <span>${o.code} • ${o.productName}</span>
                        <span style="color:#0f766e;">${o.status}</span>
                    </div>
                    <div style="color:#4b5563;margin-top:4px;">Tổng: ${formatVND(o.totalAmount)} • Đã cọc: ${formatVND(o.deposit)}</div>
                </div>
            `).join("")
            : `<div style="font-size:12.5px;color:#6b7280;margin-top:6px;">Chưa có đơn hàng nào gắn với SĐT này.</div>`;

        openInfoModal(
            "Tài khoản thành viên",
            `
            <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
                <div style="background:#f0fdf4;border:1px solid #bbf7d0;padding:12px;border-radius:8px;line-height:1.6;">
                    <div><strong>Khách hàng:</strong> ${user.customerName || "-"}</div>
                    <div><strong>Số điện thoại:</strong> ${user.phone}</div>
                    <div><strong>Facebook / Zalo:</strong> ${user.fbLink || "-"}</div>
                    <div><strong>Địa chỉ mặc định:</strong> ${(user.addresses && user.addresses[0]) || "-"}</div>
                </div>

                <div>
                    <strong>Đơn hàng của bạn (${orders.length}):</strong>
                    ${ordersHTML}
                </div>

                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
                    <button type="button" class="btn-back-list" onclick="handleMemberLogout()">Đăng xuất</button>
                </div>
            </div>
            `
        );
        return;
    }

    const isReg = defaultTab === "register";
    openInfoModal(
        isReg ? "Đăng ký thành viên nhanh" : "Đăng nhập thành viên",
        `
        <div style="display:flex;gap:8px;margin-bottom:14px;">
            <button type="button" onclick="openMemberAuthModal(null, 'login')" style="flex:1;padding:8px;border-radius:6px;border:1px solid ${!isReg ? "#0f766e" : "#d1d5db"};background:${!isReg ? "#ecfdf5" : "#fff"};font-weight:600;cursor:pointer;">Đăng nhập</button>
            <button type="button" onclick="openMemberAuthModal(null, 'register')" style="flex:1;padding:8px;border-radius:6px;border:1px solid ${isReg ? "#0f766e" : "#d1d5db"};background:${isReg ? "#ecfdf5" : "#fff"};font-weight:600;cursor:pointer;">Đăng ký</button>
        </div>

        ${isReg ? `
            <form onsubmit="handleMemberRegisterSubmit(event)" style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
                <div>
                    <label style="display:block;font-weight:600;margin-bottom:4px;">Họ và tên khách hàng *</label>
                    <input type="text" id="reg-name" required placeholder="VD: Chị Lan / Mom Bé..." style="width:100%;height:36px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>
                <div>
                    <label style="display:block;font-weight:600;margin-bottom:4px;">Số điện thoại *</label>
                    <input type="tel" id="reg-phone" required placeholder="09..." style="width:100%;height:36px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>
                <div>
                    <label style="display:block;font-weight:600;margin-bottom:4px;">Link Facebook / Zalo</label>
                    <input type="text" id="reg-fb" placeholder="https://fb.com/..." style="width:100%;height:36px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>
                <div>
                    <label style="display:block;font-weight:600;margin-bottom:4px;">Địa chỉ nhận hàng *</label>
                    <input type="text" id="reg-address" required placeholder="Số nhà, đường, phường/xã, tỉnh/TP..." style="width:100%;height:36px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>
                <button type="submit" class="btn-checkout-green" style="width:100%;margin-top:4px;">Đăng ký & Lưu thông tin</button>
            </form>
        ` : `
            <form onsubmit="handleMemberLoginSubmit(event)" style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
                <div>
                    <label style="display:block;font-weight:600;margin-bottom:4px;">Số điện thoại đã đăng ký hoặc từng đặt đơn *</label>
                    <input type="tel" id="login-phone" required placeholder="Nhập SĐT của bạn..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                </div>
                <div style="font-size:12px;color:#6b7280;">Hệ thống sẽ tự động điền thông tin nhận hàng và hiển thị đơn hàng của bạn.</div>
                <button type="submit" class="btn-checkout-green" style="width:100%;margin-top:4px;">Đăng nhập</button>
            </form>
        `}
        `
    );
}

function handleMemberRegisterSubmit(event) {
    event.preventDefault();
    const customerName = document.getElementById("reg-name")?.value.trim() || "";
    const phone = document.getElementById("reg-phone")?.value.trim() || "";
    const fbLink = document.getElementById("reg-fb")?.value.trim() || "";
    const address = document.getElementById("reg-address")?.value.trim() || "";

    const profile = upsertCustomerProfile({
        phone,
        customerName,
        fbLink,
        address,
        isRegistered: true
    });

    if (!profile) return;
    setLoggedInCustomerPhone(profile.phone);
    closeInfoModal(null, true);
    if (document.getElementById("customer-checkout-form")) {
        openCustomerCheckoutPage();
    }
}

function handleMemberLoginSubmit(event) {
    event.preventDefault();
    const rawPhone = document.getElementById("login-phone")?.value.trim() || "";
    const found = getCustomerByPhone(rawPhone);
    if (!found) {
        openMemberAuthModal(null, "register");
        const regPhone = document.getElementById("reg-phone");
        if (regPhone) regPhone.value = rawPhone;
        return;
    }

    setLoggedInCustomerPhone(found.phone);
    closeInfoModal(null, true);
    if (document.getElementById("customer-checkout-form")) {
        openCustomerCheckoutPage();
    }
}

function handleMemberLogout() {
    setLoggedInCustomerPhone("");
    closeInfoModal(null, true);
}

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


/* ============================================================================
   [PHẦN 3] BANNER DANH MỤC & DỮ LIỆU SẢN PHẨM MẶC ĐỊNH
============================================================================ */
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


/* ============================================================================
   [PHẦN 4] ĐỒNG BỘ SẢN PHẨM TỪ KHO MẪU & KHUYẾN MÃI SALE REALTIME
============================================================================ */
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


/* ============================================================================
   [PHẦN 5] GIỎ HÀNG LƯU TRỮ & ĐỊNH DẠNG TIỀN TỆ
============================================================================ */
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


/* ============================================================================
   [PHẦN 6] ĐIỀU HƯỚNG MENU, SIDEBAR & BỘ LỌC / SẮP XẾP SẢN PHẨM
============================================================================ */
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

    if (window.GTBranding?.applySiteLogo) {
        window.GTBranding.applySiteLogo();
    }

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

    if (window.GTBranding?.mountCategoryBanner) {
        bannerEl.className = "hero-banner";
        window.GTBranding.mountCategoryBanner(bannerEl, catKey || "all");
        return;
    }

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


/* ============================================================================
   [PHẦN 7] HIỂN THỊ LƯỚI SẢN PHẨM (Ô VUÔNG SIZE + TAG SẴN KHO + GIÁ CĂN GIỮA)
============================================================================ */
function isProductReadyStock(item) {
    if (!item || typeof item !== "object") return false;
    const qty = Number(item.readyStockQty ?? item.stockQty ?? 0);
    const hasFlag = Boolean(item.isReadyStock || item.readyStock || item.hasReadyStock);
    const tagText = String(item.tag || "").toLowerCase();
    return hasFlag || qty > 0 || tagText.includes("sẵn kho");
}

function getReadyStockQty(item) {
    if (!isProductReadyStock(item)) return 0;
    const qty = Number(item.readyStockQty ?? item.stockQty ?? 0);
    return qty > 0 ? qty : 1;
}

function extractProductSizeBadges(item) {
    const rawSources = [];

    if (Array.isArray(item.sizes) && item.sizes.length > 0) {
        rawSources.push(...item.sizes);
    }
    if (Array.isArray(item.variants) && item.variants.length > 0) {
        rawSources.push(...item.variants);
    }

    const extracted = [];

    for (const src of rawSources) {
        const str = String(src || "").trim();
        if (!str) continue;

        const matches = str.match(/(?<!\d)(\d{2,3})(?=\s*(?:cm|kg|t|m)?(?:\b|[^0-9]))/gi);
        if (matches && matches.length > 0) {
            for (const m of matches) {
                const num = m.replace(/[^\d]/g, "");
                if (num) extracted.push(num);
            }
            continue;
        }

        if (/free\s*size/i.test(str)) {
            extracted.push("Free");
        }
    }

    return Array.from(new Set(extracted));
}

function renderProducts(list) {
    const container = document.getElementById("product-list");
    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 40px; color: #888;">Chưa có sản phẩm nào phù hợp.</p>`;
        return;
    }

    container.innerHTML = list.map(item => {
        const sizeList = extractProductSizeBadges(item);
        const sizeBoxesHTML = sizeList.length > 0
            ? `<div class="product-size-boxes">
                ${sizeList.map(sz => `<span class="size-box-item">${sz}</span>`).join("")}
               </div>`
            : `<div class="product-size-boxes"><span class="size-box-item">Free</span></div>`;

        const readyStock = isProductReadyStock(item);
        const readyQty = getReadyStockQty(item);
        const readyBadgeHTML = readyStock
            ? `<span class="gt-tb-ready-badge">Sẵn kho (${readyQty})</span>`
            : "";

        const priceHTML = item.oldPrice
            ? `
                <div class="product-price-center">
                    <div class="old-price-line">${formatVND(item.oldPrice)}</div>
                    <div class="sale-price-line">Giá ưu đãi ${formatVND(item.price)}</div>
                </div>
              `
            : `
                <div class="product-price-center">
                    <div class="normal-price-line">${formatVND(item.price)}</div>
                </div>
              `;

        return `
            <div class="product-card product-card-clean" onclick="openProductDetail(${item.id})" style="cursor: pointer;">
                <div class="product-img">
                    <img src="${item.img}" alt="${item.name}">
                    ${item.tag ? `<span class="${item.tagClass}">${item.tag}</span>` : ""}
                    ${readyBadgeHTML}
                </div>
                <div class="product-info product-info-center">
                    <h3 class="product-name">${item.name}</h3>
                    ${sizeBoxesHTML}
                    ${priceHTML}
                </div>
            </div>
        `;
    }).join("");
}


/* ============================================================================
   [PHẦN 8] TRANG CHI TIẾT SẢN PHẨM KIỂU TAOBAO & CHỌN MÀU / SIZE NHẢY GIÁ
============================================================================ */
let detailSelectionState = {
    productId: null,
    selectedColor: "",
    selectedSize: "",
    activeImage: ""
};

function getProductShareUrl(item) {
    const url = new URL(window.location.href);
    if (item?.id != null) {
        url.searchParams.set("product", String(item.id));
    }
    return url.toString();
}

async function copyProductShareLink(item) {
    const shareUrl = getProductShareUrl(item);
    try {
        await navigator.clipboard.writeText(shareUrl);
    } catch {
        const temp = document.createElement("textarea");
        temp.value = shareUrl;
        document.body.appendChild(temp);
        temp.select();
        try {
            document.execCommand("copy");
        } catch {}
        document.body.removeChild(temp);
    }
    openInfoModal(
        "Đã copy link sản phẩm",
        `Đã sao chép đường dẫn sản phẩm <strong>${item?.name || "Shop GT Kid"}</strong>:<br><code style="display:block;margin-top:8px;padding:8px;background:#f3f4f6;border-radius:6px;word-break:break-all;">${shareUrl}</code>`
    );
}

function shareProductToZalo(item) {
    const shareUrl = getProductShareUrl(item);
    const shareText = item?.name ? `${item.name} - Shop GT Kid` : document.title;
    const zaloUrl = `https://zalo.me/share/?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(zaloUrl, "_blank", "noopener,noreferrer");
}

function shareProductToFacebook(item) {
    const shareUrl = getProductShareUrl(item);
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(fbUrl, "gt_fb_share", "width=640,height=680,noopener,noreferrer");
}

function parseProductColorsAndSizes(item) {
    const colorSet = new Set();
    const sizeSet = new Set();

    if (item.colorsRaw && String(item.colorsRaw).trim()) {
        String(item.colorsRaw).split(/[\n,;]+/).map(c => c.trim()).filter(Boolean).forEach(c => colorSet.add(c));
    }
    if (item.sizesRaw && String(item.sizesRaw).trim()) {
        String(item.sizesRaw).trim().split(/[\s,;]+/).map(s => s.replace(/^size\s+/i, "").trim()).filter(Boolean).forEach(s => sizeSet.add(s));
    }

    if (colorSet.size === 0 && sizeSet.size === 0 && Array.isArray(item.variants)) {
        for (const v of item.variants) {
            const parts = String(v || "").split(" - ");
            if (parts.length >= 2) {
                if (parts[0] && parts[0].trim() !== "Mặc định") colorSet.add(parts[0].trim());
                const sz = parts[1].replace(/^size\s+/i, "").trim();
                if (sz) sizeSet.add(sz);
            } else if (parts[0]) {
                const raw = parts[0].trim();
                if (/^(?:size\s*)?\d{2,3}(?:cm)?$|^free\s*size$/i.test(raw)) {
                    sizeSet.add(raw.replace(/^size\s+/i, "").trim());
                } else if (raw !== "Mặc định") {
                    colorSet.add(raw);
                }
            }
        }
    }

    return {
        colors: Array.from(colorSet),
        sizes: Array.from(sizeSet)
    };
}

function getDetailDynamicPriceInfo(item, sizeKey = "") {
    let basePrice = Number(item.basePrice || item.price || 0);
    const cleanSize = String(sizeKey || "").replace(/^size\s+/i, "").replace(/cm$/i, "").trim();

    if (cleanSize && item.sizePrices && Number(item.sizePrices[cleanSize]) > 0) {
        basePrice = Number(item.sizePrices[cleanSize]);
    }

    let campaign = null;
    try {
        campaign = JSON.parse(localStorage.getItem("gt_kid_sale_campaign") || "null");
    } catch {}

    if (campaign && campaign.active && campaign.percent > 0 && campaign.percent < 100) {
        const now = Date.now();
        const startMs = campaign.startAt ? new Date(campaign.startAt).getTime() : 0;
        const endMs = campaign.endAt ? new Date(campaign.endAt).getTime() : Infinity;
        const matched = campaign.scope === "all" || (Array.isArray(campaign.selectedSkus) && campaign.selectedSkus.includes(item.sku));

        if (now >= startMs && now <= endMs && matched) {
            const finalPrice = Math.max(1000, Math.round(((basePrice * (100 - campaign.percent)) / 100) / 1000) * 1000);
            return {
                finalPrice,
                oldPrice: basePrice,
                isOnSale: true,
                discountPercent: campaign.percent
            };
        }
    }

    return {
        finalPrice: basePrice,
        oldPrice: item.oldPrice && Number(item.oldPrice) > basePrice ? Number(item.oldPrice) : null,
        isOnSale: Boolean(item.oldPrice && Number(item.oldPrice) > basePrice),
        discountPercent: 0
    };
}

function selectDetailGalleryImage(src, thumbEl) {
    const mainImg = document.getElementById("gt-tb-main-img");
    if (mainImg && src) {
        mainImg.src = src;
        mainImg.style.transformOrigin = "center center";
        mainImg.style.transform = "scale(1)";
        detailSelectionState.activeImage = src;
    }
    document.querySelectorAll(".gt-tb-thumb-item").forEach(el => el.classList.remove("active"));
    if (thumbEl) thumbEl.classList.add("active");
}

function handleDetailImageMouseMove(event, stageEl) {
    const img = stageEl?.querySelector("img");
    if (!img) return;
    const rect = stageEl.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    img.style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
    img.style.transform = "scale(2.1)";
}

function handleDetailImageMouseLeave(stageEl) {
    const img = stageEl?.querySelector("img");
    if (!img) return;
    img.style.transformOrigin = "center center";
    img.style.transform = "scale(1)";
}

function selectDetailColor(colorVal, btnEl) {
    detailSelectionState.selectedColor = colorVal;
    document.querySelectorAll(".gt-tb-color-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");

    const labelEl = document.getElementById("gt-tb-chosen-color");
    if (labelEl) labelEl.innerText = colorVal || "Chưa chọn";

    const item = products.find(p => p.id === detailSelectionState.productId);
    if (item) {
        const { colors } = parseProductColorsAndSizes(item);
        const colorIdx = colors.indexOf(colorVal);
        const allImgs = Array.from(new Set([item.img, ...(item.gallery || [])].filter(Boolean)));
        if (colorIdx >= 0 && allImgs[colorIdx]) {
            const thumbEls = document.querySelectorAll(".gt-tb-thumb-item");
            selectDetailGalleryImage(allImgs[colorIdx], thumbEls[colorIdx] || null);
        }
    }
}

function selectDetailSize(sizeVal, btnEl) {
    const cleanVal = String(sizeVal || "").replace(/^size\s+/i, "").trim();
    detailSelectionState.selectedSize = cleanVal;

    document.querySelectorAll(".gt-tb-size-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");

    const labelEl = document.getElementById("gt-tb-chosen-size");
    if (labelEl) {
        labelEl.innerText = cleanVal ? (/^\d+$/.test(cleanVal) ? `${cleanVal}cm` : cleanVal) : "Chưa chọn";
    }

    const item = products.find(p => p.id === detailSelectionState.productId);
    if (!item) return;

    const priceInfo = getDetailDynamicPriceInfo(item, cleanVal);
    const salePriceEl = document.getElementById("gt-tb-dynamic-price");
    const oldPriceWrap = document.getElementById("gt-tb-old-price-wrap");
    const oldPriceEl = document.getElementById("gt-tb-dynamic-old-price");

    if (salePriceEl) {
        salePriceEl.innerText = formatVND(priceInfo.finalPrice);
    }
    if (oldPriceWrap && oldPriceEl) {
        if (priceInfo.oldPrice) {
            oldPriceWrap.style.display = "inline-flex";
            oldPriceEl.innerText = formatVND(priceInfo.oldPrice);
        } else {
            oldPriceWrap.style.display = "none";
        }
    }
}

function changeDetailQty(delta) {
    const input = document.getElementById("detail-qty");
    if (!input) return;
    const cur = parseInt(input.value, 10) || 1;
    input.value = Math.max(1, cur + delta);
}

function openProductDetail(productId) {
    syncProductsFromStock();
    const item = products.find(p => p.id === productId);
    if (!item) return;

    ensureTwoColumnLayout();
    renderSidebar(currentCategory, currentSubName);

    const allImages = Array.from(new Set([item.img, ...(item.gallery || [])].filter(Boolean)));
    const { colors, sizes } = parseProductColorsAndSizes(item);

    detailSelectionState = {
        productId: item.id,
        selectedColor: colors.length === 1 ? colors[0] : "",
        selectedSize: sizes.length === 1 ? sizes[0] : "",
        activeImage: allImages[0] || item.img
    };

    const initialPriceInfo = getDetailDynamicPriceInfo(item, detailSelectionState.selectedSize);
    const isLiked = likedIds.has(item.id);
    const contentArea = document.querySelector(".content-area");

    const readyStock = isProductReadyStock(item);
    const readyQty = getReadyStockQty(item);
    const readyStockMetaHTML = readyStock
        ? `<span class="gt-tb-meta-sep">|</span><span class="gt-tb-stock-pill">● Sẵn kho: <strong>${readyQty}</strong> cái • Hàng Order 7–14 ngày</span>`
        : "";

    const sizePriceVals = Object.values(item.sizePrices || {}).map(Number).filter(v => v > 0);
    let initialPriceDisplay = formatVND(initialPriceInfo.finalPrice);
    if (!detailSelectionState.selectedSize && sizePriceVals.length > 0) {
        const allPrices = [Number(item.basePrice || item.price || 0), ...sizePriceVals].map(base => {
            const fake = { ...item, basePrice: base, sizePrices: {} };
            return getDetailDynamicPriceInfo(fake, "").finalPrice;
        });
        const minP = Math.min(...allPrices);
        const maxP = Math.max(...allPrices);
        if (maxP > minP) {
            initialPriceDisplay = `${formatVND(minP)} - ${formatVND(maxP)}`;
        }
    }

    const detailAddons = getDynamicAddonProducts([item.id], 2);
    const detailAddonHTML = detailAddons.length > 0
        ? `
        <div class="addon-box" id="detail-addon-list">
            ${detailAddons.map((ad, idx) => `
                <div class="addon-item">
                    <input type="checkbox" id="detail-addon-chk-${idx}" data-product-id="${ad.id}">
                    <img src="${ad.img}" alt="${ad.title}">
                    <div class="addon-info">
                        <div class="addon-price-text">Mua kèm <strong>${formatVND(ad.price)}</strong></div>
                        <div class="addon-name">${ad.title}</div>
                        <select id="detail-addon-opt-${idx}">
                            <option value="">Vui lòng chọn size</option>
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

    const colorsHTML = colors.length > 0
        ? `
        <div class="gt-tb-sku-group">
            <div class="gt-tb-sku-header">
                <span class="gt-tb-label">Màu sắc / Mẫu :</span>
                <span class="gt-tb-chosen-val" id="gt-tb-chosen-color">${detailSelectionState.selectedColor || "Vui lòng chọn màu"}</span>
            </div>
            <div class="gt-tb-color-grid">
                ${colors.map((c, idx) => {
                    const thumbSrc = allImages[idx] || allImages[0] || item.img;
                    const isActive = detailSelectionState.selectedColor === c;
                    return `
                        <button type="button" class="gt-tb-color-btn ${isActive ? "active" : ""}" onclick="selectDetailColor('${c.replace(/'/g, "\\'")}', this)">
                            <img src="${thumbSrc}" alt="${c}">
                            <span>${c}</span>
                        </button>
                    `;
                }).join("")}
            </div>
        </div>
        `
        : "";

    const sizesHTML = sizes.length > 0
        ? `
        <div class="gt-tb-sku-group">
            <div class="gt-tb-sku-header">
                <span class="gt-tb-label">Kích cỡ (Size) :</span>
                <span class="gt-tb-chosen-val" id="gt-tb-chosen-size">${detailSelectionState.selectedSize ? (/^\d+$/.test(detailSelectionState.selectedSize) ? `${detailSelectionState.selectedSize}cm` : detailSelectionState.selectedSize) : "Vui lòng chọn size"}</span>
            </div>
            <div class="gt-tb-size-grid">
                ${sizes.map(sz => {
                    const isActive = detailSelectionState.selectedSize === sz;
                    const displaySz = /^\d+$/.test(sz) ? `${sz}cm` : sz;
                    const hasCustomPrice = item.sizePrices && Number(item.sizePrices[sz]) > 0;
                    return `
                        <button type="button" class="gt-tb-size-btn ${isActive ? "active" : ""}" data-size="${sz.replace(/"/g, "&quot;")}" onclick="selectDetailSize('${sz.replace(/'/g, "\\'")}', this)">
                            ${displaySz}
                            ${hasCustomPrice ? `<span class="gt-tb-size-dot" title="Có giá riêng theo size"></span>` : ""}
                        </button>
                    `;
                }).join("")}
            </div>
        </div>
        `
        : "";

    contentArea.innerHTML = `
        <div class="detail-back-bar">
            <button type="button" class="btn-back-list" onclick="selectMenu('${currentCategory}', ${currentSubName ? `'${currentSubName.replace(/'/g, "\\'")}'` : "null"}, event)">
                <i class="fa-solid fa-arrow-left"></i> Quay lại danh sách
            </button>
        </div>

        <div class="gt-tb-detail-card">
            <div class="gt-tb-gallery-col">
                <div class="gt-tb-gallery-stage">
                    <div class="gt-tb-thumb-rail">
                        ${allImages.map((src, idx) => `
                            <div class="gt-tb-thumb-item ${idx === 0 ? "active" : ""}" onmouseenter="selectDetailGalleryImage('${src}', this)" onclick="selectDetailGalleryImage('${src}', this)">
                                <img src="${src}" alt="Ảnh ${idx + 1}">
                            </div>
                        `).join("")}
                    </div>

                    <div class="gt-tb-main-stage" onmousemove="handleDetailImageMouseMove(event, this)" onmouseleave="handleDetailImageMouseLeave(this)">
                        <img id="gt-tb-main-img" src="${allImages[0] || item.img}" alt="${item.name}">
                        ${item.tag ? `<span class="gt-tb-main-badge ${item.tagClass || ""}">${item.tag}</span>` : ""}
                        ${readyStock ? `<span class="gt-tb-ready-badge-detail">Sẵn kho (${readyQty})</span>` : ""}
                    </div>
                </div>

                <div class="gt-tb-stage-tabs">
                    <a href="#gt-tb-section-notice" class="gt-tb-stage-tab active"><i class="fa-regular fa-images"></i> Bộ ảnh (${allImages.length})</a>
                    <a href="#gt-tb-section-notice" class="gt-tb-stage-tab"><i class="fa-solid fa-ruler-horizontal"></i> Lưu ý &amp; Size</a>
                    <a href="#gt-tb-section-photos" class="gt-tb-stage-tab"><i class="fa-solid fa-align-left"></i> Chi tiết sản phẩm</a>
                    <button type="button" class="btn-wishlist ${isLiked ? "liked" : ""}" id="wishlist-btn-${item.id}" onclick="toggleWishlist(${item.id})" style="margin-left:auto;padding:5px 12px;font-size:12px;">
                        ${isLiked ? "Đã yêu thích ♥" : "Yêu thích ♡"}
                    </button>
                </div>
            </div>

            <div class="gt-tb-info-col">
                <h1 class="gt-tb-title">${item.name}</h1>

                <div class="gt-tb-meta-line">
                    <span>Mã SP: <strong>${item.sku}</strong></span>
                    ${readyStockMetaHTML}
                </div>

                <div class="gt-tb-price-box">
                    <div class="gt-tb-price-main-row">
                        <span class="gt-tb-currency">₫</span>
                        <span class="gt-tb-price-value" id="gt-tb-dynamic-price">${initialPriceDisplay}</span>
                        <span id="gt-tb-old-price-wrap" style="display:${initialPriceInfo.oldPrice ? "inline-flex" : "none"};align-items:center;gap:6px;margin-left:8px;">
                            <span class="gt-tb-old-price" id="gt-tb-dynamic-old-price">${initialPriceInfo.oldPrice ? formatVND(initialPriceInfo.oldPrice) : ""}</span>
                        </span>
                    </div>
                    <div class="gt-tb-promo-pills">
                        <span class="gt-tb-pill-red">Đơn từ 1.800k giảm 100k</span>
                        <span class="gt-tb-pill-teal">Freeship đơn từ 900k</span>
                        <span class="gt-tb-pill-link" onclick="openInfoModal('Chi tiết ưu đãi', '• Giảm ngay <strong>100.000đ</strong> cho đơn hàng từ 1.800.000đ.<br>• Miễn phí giao hàng toàn quốc cho đơn từ 900.000đ.')">Chi tiết &gt;</span>
                    </div>
                </div>

                <div class="gt-tb-ship-box">
                    <div class="gt-tb-ship-row">
                        <span class="gt-tb-label">Vận chuyển :</span>
                        <span>Giao toàn quốc • Đồng kiểm khi nhận hàng</span>
                    </div>
                    <div class="gt-tb-ship-row">
                        <span class="gt-tb-label">Thanh toán :</span>
                        <span>Chuyển khoản cọc 50% (VietQR tự động) • Nhận hàng thanh toán nốt</span>
                    </div>
                </div>

                ${colorsHTML}
                ${sizesHTML}

                <div class="gt-tb-qty-row">
                    <span class="gt-tb-label">Số lượng :</span>
                    <div class="gt-tb-qty-stepper">
                        <button type="button" onclick="changeDetailQty(-1)">−</button>
                        <input type="number" id="detail-qty" value="1" min="1">
                        <button type="button" onclick="changeDetailQty(1)">+</button>
                    </div>
                    <span class="gt-tb-qty-hint">${readyStock ? `Có sẵn ${readyQty} cái & nhận Order` : "Còn hàng"}</span>
                </div>

                <div class="gt-tb-action-bar">
                    <button type="button" class="gt-tb-btn-add" onclick="submitDetailCart(${item.id}, false)">
                        <i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ hàng
                    </button>
                    <button type="button" class="gt-tb-btn-buy" onclick="submitDetailCart(${item.id}, true)">
                        Đặt hàng ngay
                    </button>
                </div>

                <div class="pdetail-share" style="margin-top:12px;">
                    <button type="button" class="share-btn" style="background:#0068ff;color:#fff;width:auto;padding:0 10px;font-size:11px;font-weight:700;border:none;cursor:pointer;" title="Chia sẻ lên Zalo" onclick="shareProductToZalo(products.find(p => p.id === ${item.id}))">ZALO</button>
                    <button type="button" class="share-btn share-fb" style="border:none;cursor:pointer;" title="Chia sẻ lên Facebook" onclick="shareProductToFacebook(products.find(p => p.id === ${item.id}))"><i class="fa-brands fa-facebook-f"></i></button>
                    <button type="button" class="share-btn share-link" style="border:none;cursor:pointer;" title="Copy link sản phẩm" onclick="copyProductShareLink(products.find(p => p.id === ${item.id}))"><i class="fa-solid fa-share-nodes"></i></button>
                </div>
            </div>
        </div>

        ${detailAddonHTML}

        <div class="gt-notice-card" id="gt-tb-section-notice">
            <svg class="gt-decor-star-tl" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <polygon points="12,2 14.8,8.5 22,9.2 16.5,13.9 18.2,21 12,17.2 5.8,21 7.5,13.9 2,9.2 9.2,8.5" fill="#fbbf24" />
            </svg>

            <div class="gt-decor-moon-wrap" aria-hidden="true">
                <svg viewBox="0 0 110 86" width="96" height="75">
                    <polygon points="18,12 20,17 25,17 21,20 22.5,25 18,22 13.5,25 15,20 11,17 16,17" fill="#fbbf24" />
                    <polygon points="95,48 96.8,52 101,52 97.6,54.5 99,58.5 95,56 91,58.5 92.4,54.5 89,52 93.2,52" fill="#f59e0b" />
                    <polygon points="97,18 98.2,21 101.5,21 98.8,23 99.8,26 97,24.2 94.2,26 95.2,23 92.5,21 95.8,21" fill="#fde047" />
                    <path d="M67 14 A26 26 0 1 0 90 48 A20.5 20.5 0 1 1 67 14 Z" fill="#fef08a" stroke="#eab308" stroke-width="1.6" stroke-linejoin="round" />
                    <path d="M62 32 Q64 34.5 66 32" fill="none" stroke="#7c5a3c" stroke-width="1.7" stroke-linecap="round" />
                    <path d="M72 34 Q74 36.5 76 34" fill="none" stroke="#7c5a3c" stroke-width="1.7" stroke-linecap="round" />
                    <path d="M66.5 39 Q68.5 41.5 70.5 39" fill="none" stroke="#7c5a3c" stroke-width="1.7" stroke-linecap="round" />
                    <circle cx="60.5" cy="36.5" r="2.2" fill="#fb7185" opacity="0.65" />
                    <circle cx="77.5" cy="38.5" r="2.2" fill="#fb7185" opacity="0.65" />
                </svg>
            </div>

            <div class="gt-notice-title">LƯU Ý MUA HÀNG, VUI LÒNG ĐỌC KỸ</div>

            <ul class="gt-notice-list">
                <li><span class="gt-star-solid">★</span> Toàn bộ cửa hàng bán theo hình thức <strong>Hàng có sẵn + Hàng Order (Đặt trước)</strong>:</li>
                <li class="gt-sub-item"><span class="gt-star-outline">☆</span> Hàng Order dự kiến về sau <strong>7 – 14 ngày làm việc</strong> kể từ ngày chốt đơn.</li>
                <li class="gt-sub-item"><span class="gt-star-outline">☆</span> Do số lượng hàng có sẵn giới hạn, nếu mẫu có sẵn hết hàng hệ thống sẽ tự động chuyển sang diện đặt Order.</li>
                <li class="gt-sub-item"><span class="gt-star-outline">☆</span> Nếu cần gấp, vui lòng nhắn tin trực tiếp cho Fanpage hoặc Zalo/LINE của shop để kiểm tra tồn kho sẵn trước khi đặt.</li>
                <li><span class="gt-star-solid">★</span> Hình ảnh có thể chênh lệch nhẹ về màu sắc do ánh sáng chụp và màn hình hiển thị, màu chuẩn theo sản phẩm thực tế.</li>
                <li><span class="gt-star-solid">★</span> Do vóc dáng và thói quen mặc của mỗi bé khác nhau, bảng thông số size có sai số <strong>±3cm</strong> chỉ mang tính chất tham khảo.</li>
                <li><span class="gt-star-solid">★</span> Để xem chi tiết cách đặt hàng, thanh toán và vận chuyển, vui lòng xem mục <strong>"Hướng dẫn mua sắm &amp; thanh toán"</strong> ở cuối trang.</li>
                <li><span class="gt-star-solid">★</span> Mọi thắc mắc về sản phẩm vui lòng nhắn tin trực tiếp cho Fanpage Shop GT Kid.</li>
            </ul>

            <div class="gt-notice-agree-row">
                <span class="gt-mini-star">✦</span>
                <label for="agree-notice-checkbox">Đặt hàng thành công đồng nghĩa với việc bạn đã đọc và đồng ý với các lưu ý trên</label>
                <input type="checkbox" id="agree-notice-checkbox" checked>
                <span class="gt-mini-star">✦</span>
            </div>

            <div class="gt-decor-rainbow-wrap" aria-hidden="true">
                <svg viewBox="0 0 112 64" width="98" height="56">
                    <path d="M18 54 A38 38 0 0 1 94 54" fill="none" stroke="#f87171" stroke-width="5.5" stroke-linecap="round" />
                    <path d="M23.5 54 A32.5 32.5 0 0 1 88.5 54" fill="none" stroke="#fbbf24" stroke-width="5.5" stroke-linecap="round" />
                    <path d="M29 54 A27 27 0 0 1 83 54" fill="none" stroke="#4ade80" stroke-width="5.5" stroke-linecap="round" />
                    <path d="M34.5 54 A21.5 21.5 0 0 1 77.5 54" fill="none" stroke="#60a5fa" stroke-width="5.5" stroke-linecap="round" />
                    <path d="M10 56 H32 A7 7 0 0 0 25 49 A9.5 9.5 0 0 0 10 52.5 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />
                    <path d="M80 56 H102 A7 7 0 0 0 95 52.5 A9.5 9.5 0 0 0 80 49 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />
                </svg>
            </div>
        </div>

        <div class="pdetail-gallery" id="gt-tb-section-photos">
            ${allImages.map(src => `<img src="${src}" alt="${item.name}">`).join("")}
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

function submitDetailCart(productId, goCheckout = true) {
    const item = products.find(p => p.id === productId);
    if (!item) return;

    const { colors, sizes } = parseProductColorsAndSizes(item);
    const activeSizeEl = document.querySelector(".gt-tb-size-btn.active");
    const activeColorEl = document.querySelector(".gt-tb-color-btn.active");

    const chosenSize = (
        activeSizeEl?.getAttribute("data-size") ||
        activeSizeEl?.textContent ||
        detailSelectionState.selectedSize ||
        document.getElementById("detail-variant")?.value ||
        ""
    ).replace(/cm$/i, "").replace(/^size\s*/i, "").trim();

    const chosenColor = (
        activeColorEl?.querySelector("span")?.textContent ||
        activeColorEl?.textContent ||
        detailSelectionState.selectedColor ||
        ""
    ).trim();

    if (colors.length > 0 && !chosenColor) {
        openInfoModal("Chưa chọn màu sắc", "Vui lòng bấm chọn <strong>Màu sắc / Mẫu</strong> trước khi thêm vào giỏ hàng!");
        return;
    }
    if (sizes.length > 0 && !chosenSize) {
        openInfoModal("Chưa chọn size", "Vui lòng bấm chọn <strong>Kích cỡ (Size)</strong> trước khi thêm vào giỏ hàng!");
        return;
    }

    const sizeLabel = chosenSize ? (/^\d+$/.test(chosenSize) ? `Size ${chosenSize}` : chosenSize) : "";
    const variantLabel = [chosenColor, sizeLabel].filter(Boolean).join(" - ") || (item.variants?.[0] || "Mặc định");
    const priceInfo = getDetailDynamicPriceInfo(item, chosenSize);
    const qty = parseInt(document.getElementById("detail-qty")?.value, 10) || 1;

    cartItems.push({
        uid: "p-" + item.id + "-" + Date.now(),
        productId: item.id,
        sku: item.sku || "",
        taobaoUrl: item.taobaoUrl || "",
        name: item.name,
        variant: variantLabel,
        price: priceInfo.finalPrice,
        qty,
        img: detailSelectionState.activeImage || item.img
    });

    saveCartToStorage();
    updateCartBadge();
    if (goCheckout) openCartPage();
    else openInfoModal("Đã thêm vào giỏ hàng", `Đã thêm <strong>${item.name}</strong> (${variantLabel}) vào giỏ hàng!`);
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
        openInfoModal("Chưa chọn size", "Vui lòng chọn <strong>màu sắc / size</strong> ở mục Size trước khi thêm vào giỏ hàng!");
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
            openInfoModal("Chưa chọn size mua kèm", `Vui lòng chọn size cho sản phẩm mua kèm <strong>${addonProd.name}</strong>!`);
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


/* ============================================================================
   [PHẦN 9] TRANG GIỎ HÀNG & TÍNH TỔNG TIỀN / ƯU ĐÃI / FREESHIP
============================================================================ */
function calculateCartTotals() {
    const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0);
    const discount = subtotal >= 1800000 ? 100000 : 0;
    const merchandiseTotal = Math.max(0, subtotal - discount);

    const isFreeShip = merchandiseTotal >= 900000;
    const shippingFee = 0;

    const depositAmount = Math.round((merchandiseTotal * 0.5) / 1000) * 1000;
    const totalPay = merchandiseTotal;
    const remainingAmount = Math.max(0, totalPay - depositAmount);

    return {
        subtotal,
        discount,
        merchandiseTotal,
        isFreeShip,
        shippingFee,
        totalPay,
        depositAmount,
        remainingAmount
    };
}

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
                    <option value="">Vui lòng chọn size</option>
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

    const shippingLineHTML = isFreeShip
        ? `<div>Phí ship thanh toán với shipper: <strong style="color:#059669;">Miễn phí (0đ - Đơn từ 900k)</strong></div>`
        : `<div>Phí ship thanh toán với shipper: <strong>Thanh toán trực tiếp với shipper khi nhận hàng</strong></div>`;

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
                    <th>Size / Phân loại</th>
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
            ${shippingLineHTML}
            <div>Cọc dự kiến (50% tiền hàng): <strong style="color:#0f766e;">${formatVND(depositAmount)}</strong> • Tổng tiền hàng: <strong style="font-size:16px; color:#333;">${formatVND(totalPay)}</strong></div>
        </div>

        <div class="cart-checkout-wrap">
            <button type="button" class="btn-checkout-green" onclick="openCustomerCheckoutPage(event)">Thanh toán</button>
        </div>
    `;

    window.scrollTo({ top: 120, behavior: "smooth" });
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
        openInfoModal("Chưa chọn size", `Vui lòng chọn size cho <strong>${ad.name}</strong> trước khi thêm vào giỏ!`);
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


/* ============================================================================
   [PHẦN 10] TRANG THANH TOÁN, TẠO QR CỌC & SINH MÃ ĐƠN (GT + MMYY + 001)
============================================================================ */
function refreshAddressSuggestionsByPhone(rawPhone, autoFillContact = false) {
    const matched = getCustomerByPhone(rawPhone);
    const datalistEl = document.getElementById("saved-addresses-datalist");
    const boxEl = document.getElementById("saved-address-chips");
    const nameEl = document.getElementById("chk-name");
    const fbEl = document.getElementById("chk-fb");
    const addrEl = document.getElementById("chk-address");

    if (!matched) {
        if (datalistEl) datalistEl.innerHTML = "";
        if (boxEl) {
            boxEl.style.display = "none";
            boxEl.innerHTML = "";
        }
        return;
    }

    if (autoFillContact) {
        if (nameEl && !nameEl.value.trim() && matched.customerName) {
            nameEl.value = matched.customerName;
        }
        if (fbEl && !fbEl.value.trim() && matched.fbLink) {
            fbEl.value = matched.fbLink;
        }
    }

    const addresses = Array.isArray(matched.addresses) ? matched.addresses : [];
    if (datalistEl) {
        datalistEl.innerHTML = addresses
            .map(addr => `<option value="${addr.replace(/"/g, "&quot;")}"></option>`)
            .join("");
    }

    if (boxEl && addresses.length > 0) {
        boxEl.style.display = "flex";
        boxEl.innerHTML = `
            <span style="font-size:11.5px;color:#0f766e;font-weight:600;width:100%;">Địa chỉ đã lưu cho SĐT này (bấm để chọn):</span>
            ${addresses.map(addr => `
                <button type="button" data-pick-addr="${addr.replace(/"/g, "&quot;")}" style="text-align:left;font-size:12px;padding:5px 9px;border-radius:6px;border:1px solid #99f6e4;background:#f0fdfa;color:#115e59;cursor:pointer;">
                    📍 ${addr}
                </button>
            `).join("")}
        `;
        boxEl.querySelectorAll("[data-pick-addr]").forEach(btn => {
            btn.addEventListener("click", () => {
                if (addrEl) {
                    addrEl.value = btn.getAttribute("data-pick-addr") || "";
                    customerCheckoutData.address = addrEl.value;
                }
            });
        });

        if (autoFillContact && addrEl && !addrEl.value.trim()) {
            addrEl.value = addresses[0];
        }
    } else if (boxEl) {
        boxEl.style.display = "none";
        boxEl.innerHTML = "";
    }
}

function openCustomerCheckoutPage(event) {
    if (event) event.preventDefault();
    if (cartItems.length === 0) {
        openInfoModal("Giỏ hàng trống", "Vui lòng thêm ít nhất 1 sản phẩm trước khi thanh toán.");
        return;
    }

    const loggedIn = getLoggedInCustomer();
    if (loggedIn) {
        if (!customerCheckoutData.customerName) customerCheckoutData.customerName = loggedIn.customerName || "";
        if (!customerCheckoutData.phone) customerCheckoutData.phone = loggedIn.phone || "";
        if (!customerCheckoutData.fbLink) customerCheckoutData.fbLink = loggedIn.fbLink || "";
        if (!customerCheckoutData.address && loggedIn.addresses?.[0]) customerCheckoutData.address = loggedIn.addresses[0];
    }

    const mainEl = restoreShopMainContainer();
    mainEl.className = "container cart-page-wrap";
    const {
        subtotal,
        discount,
        isFreeShip,
        totalPay,
        depositAmount,
        remainingAmount
    } = calculateCartTotals();

    const defaultMemo = `GT KID COC ${customerCheckoutData.phone || "KHACH"}`.trim();
    const initialQrUrl = buildVietQrImageUrl({ amount: depositAmount, addInfo: defaultMemo });

    const shippingRowHTML = isFreeShip
        ? `<div>Phí ship thanh toán với shipper: <strong style="color:#059669;">Miễn phí (Đơn từ 900k)</strong></div>`
        : `<div>Phí ship thanh toán với shipper: <strong>Thanh toán trực tiếp với shipper khi nhận hàng</strong></div>`;

    const remainingNote = isFreeShip
        ? `<strong>${formatVND(remainingAmount)}</strong>`
        : `<strong>${formatVND(remainingAmount)}</strong> + phí ship với shipper`;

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
                    <input type="text" id="chk-address" list="saved-addresses-datalist" required value="${(customerCheckoutData.address || "").replace(/"/g, "&quot;")}" placeholder="Số nhà, đường, phường/xã, tỉnh/TP..." style="width:100%;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;">
                    <datalist id="saved-addresses-datalist"></datalist>
                    <div id="saved-address-chips" style="display:none;flex-direction:column;gap:5px;margin-top:6px;"></div>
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

    const phoneInput = document.getElementById("chk-phone");
    phoneInput?.addEventListener("input", (e) => {
        refreshAddressSuggestionsByPhone(e.target.value, true);
    });

    if (phoneInput?.value) {
        refreshAddressSuggestionsByPhone(phoneInput.value, false);
    }

    window.scrollTo({ top: 120, behavior: "smooth" });
}

function handlePayDepositClick(event) {
    if (event) event.preventDefault();
    customerCheckoutData.customerName = document.getElementById("chk-name")?.value.trim() || "";
    customerCheckoutData.phone = document.getElementById("chk-phone")?.value.trim() || "";
    customerCheckoutData.fbLink = document.getElementById("chk-fb")?.value.trim() || "";
    customerCheckoutData.address = document.getElementById("chk-address")?.value.trim() || "";
    customerCheckoutData.note = document.getElementById("chk-note")?.value.trim() || "";

    upsertCustomerProfile({
        phone: customerCheckoutData.phone,
        customerName: customerCheckoutData.customerName,
        fbLink: customerCheckoutData.fbLink,
        address: customerCheckoutData.address,
        isRegistered: false
    });
    refreshAddressSuggestionsByPhone(customerCheckoutData.phone, false);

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

// Sinh mã đơn chuẩn: GT + MMYY + 001
function generateNextOrderCode(nowDate = new Date()) {
    const mm = String(nowDate.getMonth() + 1).padStart(2, "0");
    const yy = String(nowDate.getFullYear()).slice(-2);
    const prefix = `GT${mm}${yy}`;
    const currentMonthYM = `${nowDate.getFullYear()}-${mm}`;

    let existingOrders = [];
    try {
        const parsed = JSON.parse(localStorage.getItem("gt_kid_orders") || "[]");
        if (Array.isArray(parsed)) existingOrders = parsed;
    } catch {}

    let maxSeq = 0;
    const exactRegex = new RegExp(`^${prefix}(\\d+)$`, "i");

    for (const o of existingOrders) {
        if (!o || typeof o !== "object") continue;
        const codeStr = String(o.code || "").trim().toUpperCase();
        const exactMatch = codeStr.match(exactRegex);
        if (exactMatch) {
            const num = parseInt(exactMatch[1], 10);
            if (!Number.isNaN(num) && num > maxSeq) {
                maxSeq = num;
            }
            continue;
        }

        if (o.monthYM === currentMonthYM) {
            const tailMatch = codeStr.match(/(\d{1,4})$/);
            if (tailMatch) {
                const num = parseInt(tailMatch[1], 10);
                if (!Number.isNaN(num) && num > maxSeq && num < 1000) {
                    maxSeq = num;
                }
            }
        }
    }

    const nextSeqStr = String(maxSeq + 1).padStart(3, "0");
    return `${prefix}${nextSeqStr}`;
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

    upsertCustomerProfile({
        phone,
        customerName: name,
        fbLink,
        address,
        isRegistered: false
    });

    const { totalPay, depositAmount, isFreeShip, shippingFee } = calculateCartTotals();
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
        : "Phí ship thanh toán với shipper";

    const newOrder = {
        id: "ord-" + Date.now(),
        code: generateNextOrderCode(now),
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
    } else if (e.key === "gt_kid_site_branding_v1") {
        window.GTBranding?.applySiteLogo();
        window.GTBranding?.mountCategoryBanner(document.getElementById("category-banner"), currentCategory);
    }
});


/* ============================================================================
   [PHẦN 11] GIAO DIỆN MOBILE DRAWER & MENU DI ĐỘNG
============================================================================ */
function initMobileNavigation() {
    const headerContainer = document.querySelector(".site-header .container");
    if (!headerContainer || document.getElementById("mobile-top-bar")) return;

    const topBar = document.createElement("div");
    topBar.id = "mobile-top-bar";
    topBar.className = "mobile-top-bar";
    topBar.innerHTML = `
        <button type="button" class="mobile-menu-toggle" onclick="toggleMobileDrawer(true)" aria-label="Mở menu">
            <i class="fa-solid fa-bars"></i>
        </button>
        <div class="mobile-brand-title" onclick="selectMenu('all', null, event)">GT Kid</div>
        <a href="#" class="mobile-cart-icon" onclick="openCartPage(event)" aria-label="Giỏ hàng">
            <i class="fa-solid fa-cart-shopping"></i>
            <span class="mobile-cart-badge" id="mobile-cart-count">0</span>
        </a>
    `;
    headerContainer.prepend(topBar);

    const drawerBackdrop = document.createElement("div");
    drawerBackdrop.id = "mobile-drawer-backdrop";
    drawerBackdrop.className = "mobile-drawer-backdrop";
    drawerBackdrop.onclick = (e) => {
        if (e.target === drawerBackdrop) toggleMobileDrawer(false);
    };

    const categoriesHTML = allMenuItems.map((item, idx) => {
        const hasSubs = Array.isArray(item.subs) && item.subs.length > 0;
        return `
            <div class="m-drawer-cat-group">
                <div class="m-drawer-cat-row">
                    <a href="#" class="m-drawer-cat-link ${item.className || ""}" onclick="selectMobileCategory('${item.key}', null, event)">
                        ${item.label}
                    </a>
                    ${hasSubs ? `
                        <button type="button" class="m-drawer-expand-btn" onclick="toggleMobileSubList(${idx}, this)">
                            <i class="fa-solid fa-caret-down"></i>
                        </button>
                    ` : ""}
                </div>
                ${hasSubs ? `
                    <ul class="m-drawer-sublist" id="m-sublist-${idx}">
                        ${item.subs.map(sub => `
                            <li>
                                <a href="#" onclick="selectMobileCategory('${item.key}', '${sub.replace(/'/g, "\\'")}', event)">${sub}</a>
                            </li>
                        `).join("")}
                    </ul>
                ` : ""}
            </div>
        `;
    }).join("");

    drawerBackdrop.innerHTML = `
        <aside class="mobile-drawer-panel">
            <div class="m-drawer-account" onclick="toggleMobileDrawer(false); openMemberAuthModal(event);">
                <span class="m-drawer-avatar"><i class="fa-solid fa-user"></i></span>
                <span id="mobile-drawer-user-label">Đăng nhập / Đăng ký</span>
            </div>

            <div class="m-drawer-search">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="mobile-search-input" placeholder="Tìm kiếm sản phẩm..." onkeyup="handleMobileSearch(this.value)">
            </div>

            <div class="m-drawer-quick-link" onclick="toggleMobileDrawer(false); openOrderLookupModal(event);">
                <i class="fa-regular fa-file-lines"></i>
                <span>Tra cứu đơn hàng</span>
            </div>

            <nav class="m-drawer-nav-list">
                ${categoriesHTML}
            </nav>
        </aside>
    `;

    document.body.appendChild(drawerBackdrop);
    syncMobileUIState();
}

function toggleMobileDrawer(open) {
    const backdrop = document.getElementById("mobile-drawer-backdrop");
    if (!backdrop) return;
    if (open) {
        syncMobileUIState();
        backdrop.classList.add("open");
        document.body.style.overflow = "hidden";
    } else {
        backdrop.classList.remove("open");
        document.body.style.overflow = "";
    }
}

function toggleMobileSubList(idx, btnEl) {
    const subUl = document.getElementById(`m-sublist-${idx}`);
    if (!subUl) return;
    const isOpen = subUl.classList.toggle("open");
    if (btnEl) btnEl.classList.toggle("rotated", isOpen);
}

function selectMobileCategory(catKey, subName, event) {
    if (event) event.preventDefault();
    toggleMobileDrawer(false);
    selectMenu(catKey, subName, event);
}

function handleMobileSearch(keyword) {
    const desktopInput = document.getElementById("search-input");
    if (desktopInput) desktopInput.value = keyword;
    searchProducts();
}

function syncMobileUIState() {
    const mobileBadge = document.getElementById("mobile-cart-count");
    if (mobileBadge) {
        const totalQty = cartItems.reduce((sum, item) => sum + Number(item.qty || 1), 0);
        mobileBadge.innerText = totalQty;
    }

    const userLabel = document.getElementById("mobile-drawer-user-label");
    if (userLabel) {
        const user = getLoggedInCustomer();
        userLabel.innerText = user ? (user.customerName || user.phone) : "Đăng nhập / Đăng ký";
    }
}

const _origUpdateCartBadge = updateCartBadge;
updateCartBadge = function() {
    _origUpdateCartBadge();
    syncMobileUIState();
};

const _origUpdateAccountNavUI = updateAccountNavUI;
updateAccountNavUI = function() {
    _origUpdateAccountNavUI();
    syncMobileUIState();
};

initMobileNavigation();


/* ============================================================================
   [PHẦN 12] TRA CỨU ĐƠN HÀNG & MÃ VẬN ĐƠN GHN
============================================================================ */
function extractOrderTrackingCode(order) {
    if (!order || typeof order !== "object") return "";

    const directFields = [
        order.trackingCode,
        order.ghnCode,
        order.waybill,
        order.shippingCode,
        order.deliveryCode,
        order.shipCode,
        order.maVanDon,
        order.tracking_number,
        order.ghn_code,
        order.shippingNote,
        order.adminNote
    ];

    for (const val of directFields) {
        if (typeof val === "string" && val.trim()) {
            return val.trim();
        }
    }

    const textSources = [
        order.customerMessage,
        order.note,
        order.shippingInfo
    ].filter(v => typeof v === "string" && v.trim());

    for (const txt of textSources) {
        const match = txt.match(/(?:mã\s*vận(?:\s*đơn)?|ghn|bill|vận\s*đơn)\s*[:#-]?\s*([A-Za-z0-9_-]{3,30})/i);
        if (match && match[1]) {
            return match[1].trim();
        }
    }

    return "";
}

function getOrderTrackingStatusInfo(order) {
    const statusRaw = String(order.status || "Chờ đặt").trim();
    const statusLower = statusRaw.toLowerCase();
    const trackingCode = extractOrderTrackingCode(order);

    if (statusLower.includes("hoàn thành") || statusLower.includes("đã giao")) {
        return {
            badgeBg: "#dcfce7",
            badgeColor: "#166534",
            message: "Cám ơn mom đã mua hàng, rất mong mom để lại feedback."
        };
    }

    if (statusLower.includes("đang giao")) {
        return {
            badgeBg: "#f3e8ff",
            badgeColor: "#6b21a8",
            message: trackingCode
                ? `Đơn đang được giao tới mom. Mã vận đơn GHN: <strong>${trackingCode}</strong> — Mom copy mã và kiểm tra hành trình trên <a href="https://donhang.ghn.vn/" target="_blank" rel="noopener" style="color:#0f766e;text-decoration:underline;font-weight:600;">Giao Hàng Nhanh (GHN)</a> nhé!`
                : `Đơn đang được giao. Shop sẽ cập nhật mã vận đơn Giao Hàng Nhanh (GHN) tại đây ngay khi bưu cục quét mã.`
        };
    }

    if (statusLower.includes("đã về")) {
        return {
            badgeBg: "#e0f2fe",
            badgeColor: "#075985",
            message: "Đơn đã về đến kho shop."
        };
    }

    if (statusLower.includes("đang về")) {
        return {
            badgeBg: "#fef3c7",
            badgeColor: "#92400e",
            message: "Đơn đang được vận chuyển về kho của shop."
        };
    }

    return {
        badgeBg: "#f3f4f6",
        badgeColor: "#374151",
        message: "Shop đã nhận được đơn, đang xử lý."
    };
}

function openOrderLookupModal(event, prefillKeyword = "") {
    if (event) event.preventDefault();
    const loggedIn = getLoggedInCustomer();
    const defaultVal = prefillKeyword || (loggedIn ? loggedIn.phone : "");

    openInfoModal(
        "Tra cứu đơn hàng",
        `
        <form onsubmit="handleOrderLookupSubmit(event)" style="display:flex;gap:8px;margin-bottom:12px;">
            <input type="text" id="order-lookup-input" value="${String(defaultVal).replace(/"/g, "&quot;")}" placeholder="Nhập SĐT đặt hàng hoặc mã đơn (VD: GT1226001)..." required style="flex:1;height:38px;padding:0 10px;border:1px solid #d1d5db;border-radius:6px;box-sizing:border-box;font-size:13px;">
            <button type="submit" class="btn-checkout-green" style="padding:0 16px;height:38px;white-space:nowrap;">Tra cứu</button>
        </form>
        <div id="order-lookup-results" style="max-height:360px;overflow-y:auto;"></div>
        `
    );

    if (defaultVal) {
        renderOrderLookupResults(defaultVal);
    }
}

function handleOrderLookupSubmit(event) {
    if (event) event.preventDefault();
    const kw = document.getElementById("order-lookup-input")?.value || "";
    renderOrderLookupResults(kw);
}

function renderOrderLookupResults(rawKeyword) {
    const box = document.getElementById("order-lookup-results");
    if (!box) return;

    const kw = String(rawKeyword || "").trim();
    const cleanPhone = normalizePhone(kw);
    const kwUpper = kw.toUpperCase();

    let allOrders = [];
    try {
        const parsed = JSON.parse(localStorage.getItem("gt_kid_orders") || "[]");
        if (Array.isArray(parsed)) allOrders = parsed;
    } catch {}

    const matched = allOrders.filter(o => {
        if (o.deleted || o.isDeleted) return false;
        const codeMatch = String(o.code || "").toUpperCase() === kwUpper;
        const phoneMatch = cleanPhone.length >= 6 && normalizePhone(o.phone) === cleanPhone;
        return codeMatch || phoneMatch;
    });

    if (matched.length === 0) {
        box.innerHTML = `<div style="padding:14px;text-align:center;color:#6b7280;font-size:13px;background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;">Không tìm thấy đơn hàng nào khớp với <strong>${kw}</strong>.</div>`;
        return;
    }

    box.innerHTML = matched.map(o => {
        const info = getOrderTrackingStatusInfo(o);
        const trackingCode = extractOrderTrackingCode(o);

        return `
            <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-bottom:10px;background:#fff;font-size:13px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                    <strong style="color:#111827;">Mã đơn: ${o.code || "-"}</strong>
                    <span style="background:${info.badgeBg};color:${info.badgeColor};padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;">
                        ${o.status || "Chờ đặt"}
                    </span>
                </div>
                <div style="color:#374151;margin-bottom:4px;"><strong>Sản phẩm:</strong> ${o.productName || "-"}${o.variant ? ` (${o.variant})` : ""}</div>
                <div style="color:#4b5563;font-size:12.5px;margin-bottom:8px;">
                    Tổng tiền: <strong>${formatVND(o.totalAmount)}</strong> • Đã cọc: <strong style="color:#0f766e;">${formatVND(o.deposit)}</strong>
                </div>
                <div style="background:#f8fafc;border-left:3px solid #82c8c1;padding:8px 10px;border-radius:4px;color:#1f2937;line-height:1.55;">
                    ${info.message}
                    ${trackingCode && String(o.status || "").toLowerCase().includes("đang giao") ? `
                        <div style="margin-top:6px;">
                            <button type="button" onclick="navigator.clipboard?.writeText('${trackingCode.replace(/'/g, "\\'")}');this.innerText='✔ Đã copy mã';" style="font-size:11.5px;padding:3px 9px;border-radius:4px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">
                                Copy mã vận đơn: ${trackingCode}
                            </button>
                        </div>
                    ` : ""}
                </div>
            </div>
        `;
    }).join("");
}
// === GHI ĐÈ DỨT ĐIỂM NÚT THÊM GIỎ HÀNG / ĐẶT HÀNG Ở TRANG CHI TIẾT ===
window.submitDetailCart = function(productId, goCheckout = true) {
    const item = products.find(p => String(p.id) === String(productId));
    if (!item) return;

    const activeColor = document.querySelector(".gt-tb-color-btn.active span")?.textContent.trim()
        || document.querySelector(".gt-tb-color-btn.active")?.textContent.trim()
        || detailSelectionState?.selectedColor || "";

    const activeSize = (
        document.querySelector(".gt-tb-size-btn.active")?.getAttribute("data-size")
        || document.querySelector(".gt-tb-size-btn.active")?.textContent
        || detailSelectionState?.selectedSize
        || ""
    ).replace(/cm$/i, "").replace(/^size\s*/i, "").trim();

    if (document.querySelectorAll(".gt-tb-color-btn").length > 0 && !activeColor) {
        openInfoModal("Chưa chọn màu sắc", "Vui lòng bấm chọn <strong>Màu sắc / Mẫu</strong>!");
        return;
    }
    if (document.querySelectorAll(".gt-tb-size-btn").length > 0 && !activeSize) {
        openInfoModal("Chưa chọn size", "Vui lòng bấm chọn <strong>Kích cỡ (Size)</strong>!");
        return;
    }

    const sizeLabel = activeSize ? (/^\d+$/.test(activeSize) ? `Size ${activeSize}` : activeSize) : "";
    const variantLabel = [activeColor, sizeLabel].filter(Boolean).join(" - ") || "Mặc định";
    const priceInfo = typeof getDetailDynamicPriceInfo === "function"
        ? getDetailDynamicPriceInfo(item, activeSize)
        : { finalPrice: item.price };
    const qty = parseInt(document.getElementById("detail-qty")?.value, 10) || 1;

    cartItems.push({
        uid: "p-" + item.id + "-" + Date.now(),
        productId: item.id,
        sku: item.sku || "",
        taobaoUrl: item.taobaoUrl || "",
        name: item.name,
        variant: variantLabel,
        price: priceInfo.finalPrice,
        qty,
        img: document.getElementById("gt-tb-main-img")?.src || item.img
    });

    saveCartToStorage();
    updateCartBadge();
    if (goCheckout) openCartPage();
    else openInfoModal("Đã thêm vào giỏ hàng", `Đã thêm <strong>${item.name}</strong> (${variantLabel}) vào giỏ!`);
};

/* ============================================================================
   KHỞI CHẠY TRANG SHOP
============================================================================ */
syncProductsFromStock();
renderNav();
selectMenu("all", null);
updateCartBadge();
updateAccountNavUI();