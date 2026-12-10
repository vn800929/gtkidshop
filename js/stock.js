import { state, formatVND, cnyToVnd, persistProducts, parseThousandVND } from "./store.js";

const SALE_STORAGE_KEY = "gt_kid_sale_campaign";
const ITEMS_PER_PAGE = 10;

let editingProductId = null;
let activeStockTab = "products"; // "products" | "sale"
let currentStockPage = 1;
let stockSearchQuery = "";
let stockFilterCat = "all";

const CATEGORY_OPTIONS = [
    { key: "all", label: "Tất cả sản phẩm", subs: [] },
    { key: "new", label: "Hàng mới tuần này", subs: [] },
    { key: "holiday", label: "Đồ Lễ & Tết", subs: ["Khu Giáng Sinh", "Khu Năm Mới"] },
    {
        key: "baby",
        label: "Sơ sinh",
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
        subs: [
            "Áo bé trai",
            "Quần bé trai",
            "Set đồ bé trai",
            "Áo khoác・Áo gile bé trai",
            "Phụ kiện bé trai",
            "Đồ mặc nhà・Đồ ngủ bé trai"
        ]
    },
    { key: "older", label: "Trẻ lớn", subs: ["Bé trai lớn", "Bé gái lớn"] },
    {
        key: "matching",
        label: "Đồ đôi mẹ & bé",
        subs: ["Áo đôi", "Váy đôi", "Set đồ đôi", "Áo khoác đôi", "Đồ đôi dáng bodysuit", "Phụ kiện đôi"]
    },
    { key: "shoes", label: "Giày dép", subs: ["Giày em bé", "Giày bé trai・bé gái"] },
    {
        key: "accessories",
        label: "Phụ kiện・Trang sức",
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
    },
    {
        key: "small-items",
        label: "Đồ nhỏ・Vật dụng",
        subs: ["Đồ nhỏ tiện ích・Bình nước", "Văn phòng phẩm・Học tập", "Đồ chơi", "Khác"]
    },
    { key: "shock-ready", label: "Hàng sẵn giá sốc", subs: [] },
    { key: "gift-set", label: "Set quà đầy tháng", subs: [] },
    { key: "swimwear", label: "Đồ bơi & phụ kiện", subs: [] },
    { key: "sale", label: "Góc SALE", subs: [] },
    { key: "themes", label: "Bộ sưu tập theo chủ đề", subs: [] }
];

const CATEGORY_MAP = Object.fromEntries(CATEGORY_OPTIONS.map(c => [c.key, c]));

const TAG_PRESETS = [
    { value: "Mới tuần này|tag-new", label: "Mới tuần này" },
    { value: "Tết & Lễ|tag-sale", label: "Tết & Lễ" },
    { value: "Hot|tag-new", label: "Hot" },
    { value: "Sale|tag-sale", label: "Sale" }
];

function pad2(n) {
    return String(n).padStart(2, "0");
}

function formatDateInputValue(dateObj) {
    return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
}

function buildHourOptions(selectedHour = "00") {
    return Array.from({ length: 24 }, (_, h) => {
        const val = pad2(h);
        return `<option value="${val}" ${val === String(selectedHour) ? "selected" : ""}>${val}h</option>`;
    }).join("");
}

function buildMinuteOptions(selectedMin = "00") {
    const mins = ["00", "15", "30", "45", "59"];
    const cur = String(selectedMin);
    if (!mins.includes(cur)) mins.unshift(cur);
    return mins.map(m => `<option value="${m}" ${m === cur ? "selected" : ""}>${m}p</option>`).join("");
}

function splitDateTimeParts(rawVal, fallbackDate = "", fallbackHour = "00", fallbackMin = "00") {
    if (!rawVal) return { date: fallbackDate, hour: fallbackHour, minute: fallbackMin };
    const d = new Date(rawVal);
    if (Number.isNaN(d.getTime())) {
        return { date: fallbackDate, hour: fallbackHour, minute: fallbackMin };
    }
    return {
        date: formatDateInputValue(d),
        hour: pad2(d.getHours()),
        minute: pad2(d.getMinutes())
    };
}

function combineDateTimeInputs(dateId, hourId, minId) {
    const dateVal = document.getElementById(dateId)?.value || "";
    if (!dateVal) return "";
    const h = document.getElementById(hourId)?.value || "00";
    const m = document.getElementById(minId)?.value || "00";
    return `${dateVal}T${h}:${m}:00`;
}

export function loadSaleCampaign() {
    try {
        const raw = localStorage.getItem(SALE_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                active: Boolean(parsed.active),
                scope: parsed.scope === "selected" ? "selected" : "all",
                percent: Number(parsed.percent || 0),
                startAt: parsed.startAt || "",
                endAt: parsed.endAt || "",
                selectedSkus: Array.isArray(parsed.selectedSkus) ? parsed.selectedSkus : []
            };
        }
    } catch {}
    return { active: false, scope: "all", percent: 15, startAt: "", endAt: "", selectedSkus: [] };
}

export function saveSaleCampaign(campaign) {
    localStorage.setItem(SALE_STORAGE_KEY, JSON.stringify(campaign));
}

export function computeEffectiveProductPrice(product, campaign = loadSaleCampaign()) {
    const basePrice = Number(product.basePrice || product.price || 0);
    if (!campaign || !campaign.active || campaign.percent <= 0 || campaign.percent >= 100) {
        return { finalPrice: basePrice, originalPrice: null, isOnSale: false, discountPercent: 0 };
    }

    const now = Date.now();
    const startMs = campaign.startAt ? new Date(campaign.startAt).getTime() : 0;
    const endMs = campaign.endAt ? new Date(campaign.endAt).getTime() : Infinity;

    if (now < startMs || now > endMs) {
        return { finalPrice: basePrice, originalPrice: null, isOnSale: false, discountPercent: 0 };
    }

    const matched =
        campaign.scope === "all" ||
        (campaign.selectedSkus || []).includes(product.sku);

    if (!matched) {
        return { finalPrice: basePrice, originalPrice: null, isOnSale: false, discountPercent: 0 };
    }

    const rawSale = (basePrice * (100 - campaign.percent)) / 100;
    const finalPrice = Math.max(1000, Math.round(rawSale / 1000) * 1000);
    return {
        finalPrice,
        originalPrice: basePrice,
        isOnSale: true,
        discountPercent: campaign.percent
    };
}

function buildSubtagOptionsHTML(catKey, selectedSub = "") {
    const cat = CATEGORY_MAP[catKey] || CATEGORY_MAP.all;
    const subs = cat?.subs || [];
    if (subs.length === 0) {
        return `<option value="">-- Không có nhóm con --</option>`;
    }
    return [
        `<option value="">-- Chọn nhóm con --</option>`,
        ...subs.map(sub => `<option value="${sub}" ${sub === selectedSub ? "selected" : ""}>${sub}</option>`)
    ].join("");
}

function formatSizeLabel(rawSize) {
    const trimmed = String(rawSize || "").trim();
    if (!trimmed) return "";
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
        return `Size ${trimmed}`;
    }
    return trimmed;
}

export function buildColorSizeVariants(colorText, sizeText) {
    const colors = colorText && colorText.trim()
        ? colorText.split(/[\n,;]+/).map(c => c.trim()).filter(Boolean)
        : ["Mặc định"];

    const rawSizes = sizeText && sizeText.trim()
        ? sizeText
            .trim()
            .split(/[\s,;]+/)
            .map(formatSizeLabel)
            .filter(Boolean)
        : [];

    if (rawSizes.length === 0) {
        return colors;
    }

    const variants = [];
    for (const color of colors) {
        for (const sz of rawSizes) {
            variants.push(`${color} - ${sz}`);
        }
    }
    return variants;
}

function extractColorsAndSizesFromVariants(variants = []) {
    const colorSet = new Set();
    const sizeSet = new Set();
    for (const v of variants) {
        const parts = String(v).split(" - ");
        if (parts[0] && parts[0] !== "Mặc định") colorSet.add(parts[0].trim());
        if (parts[1]) sizeSet.add(parts[1].replace(/^Size\s+/i, "").trim());
    }
    return {
        colorsRaw: Array.from(colorSet).join(", "),
        sizesRaw: Array.from(sizeSet).join(" ")
    };
}

export function getNextGtSku() {
    let maxNum = 0;
    const allSkus = [
        ...(state.products || []).map(p => p?.sku),
        ...(state.orders || []).flatMap(o => (o?.items || []).map(i => i?.sku))
    ];

    for (const sku of allSkus) {
        if (!sku) continue;
        const match = String(sku).trim().toUpperCase().match(/^GT(\d+)$/);
        if (match) {
            const num = parseInt(match[1], 10);
            if (!Number.isNaN(num) && num > maxNum) {
                maxNum = num;
            }
        }
    }

    const nextNum = maxNum + 1;
    return `GT${String(nextNum).padStart(2, "0")}`;
}

function inferCategoriesFromName(name, selectedCat) {
    const lower = String(name || "").toLowerCase();
    const cats = new Set(["all", "new"]);
    if (selectedCat && selectedCat !== "all") cats.add(selectedCat);

    if (/bodysuit|liền thân|sơ sinh|yếm|đầy tháng/.test(lower)) cats.add("baby");
    if (/váy|bé gái|nơ|đầm/.test(lower)) cats.add("girls");
    if (/bé trai|kaki|khủng long/.test(lower)) cats.add("boys");
    if (/mẹ.*bé|đồ đôi/.test(lower)) cats.add("matching");
    if (/giày|dép|bốt/.test(lower)) cats.add("shoes");
    if (/mũ|nón|tất|vớ|kính|khăn|túi/.test(lower)) cats.add("accessories");
    if (/tết|giáng sinh|lễ/.test(lower)) cats.add("holiday");

    return Array.from(cats);
}

function getFilteredStockItems() {
    const q = stockSearchQuery.trim().toLowerCase();
    return (state.products || []).map((product, realIndex) => ({ product, realIndex })).filter(({ product }) => {
        const matchCat =
            stockFilterCat === "all" ||
            (Array.isArray(product.categories) && product.categories.includes(stockFilterCat));
        if (!matchCat) return false;
        if (!q) return true;
        const skuMatch = String(product.sku || "").toLowerCase().includes(q);
        const nameMatch = String(product.name || "").toLowerCase().includes(q);
        return skuMatch || nameMatch;
    });
}

function renderStockImagePreviewList(images = []) {
    const previewEl = document.getElementById("st-img-preview");
    if (!previewEl) return;
    if (!Array.isArray(images) || images.length === 0) {
        previewEl.innerHTML = "";
        return;
    }
    previewEl.innerHTML = images
        .map((src, idx) => `
            <div style="position:relative;display:inline-flex;align-items:center;">
                <img src="${src}" title="${idx === 0 ? "Ảnh đại diện (Shop)" : `Ảnh chi tiết ${idx + 1}`}" style="width:32px;height:36px;object-fit:cover;border-radius:4px;border:1px solid ${idx === 0 ? "#4ade80" : "#334155"};">
                ${idx === 0 ? `<span style="position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);font-size:8px;background:#16a34a;color:#fff;padding:0 3px;border-radius:3px;line-height:1.2;">1st</span>` : ""}
            </div>
        `)
        .join("");
}

function compressStockImage(file, maxWidth = 720, quality = 0.72) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const rawUrl = e.target?.result || "";
            const img = new Image();
            img.onload = () => {
                const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(img.width * ratio));
                canvas.height = Math.max(1, Math.round(img.height * ratio));
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve(rawUrl);
                    return;
                }
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.onerror = () => resolve(rawUrl);
            img.src = rawUrl;
        };
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
    });
}

export function handleStockFileUpload(event) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    Promise.all(files.map(file => compressStockImage(file))).then((results) => {
        const validImages = results.filter(Boolean);
        state.uploadedStockImgList = validImages;
        state.uploadedStockImgData = validImages[0] || "";
        renderStockImagePreviewList(validImages);
    });
}

export function renderStockSectionHTML() {
    const campaign = loadSaleCampaign();
    const editingItem = editingProductId
        ? state.products.find(p => String(p.id) === String(editingProductId))
        : null;

    const extracted = editingItem ? extractColorsAndSizesFromVariants(editingItem.variants) : { colorsRaw: "", sizesRaw: "" };
    const formSku = editingItem ? editingItem.sku : getNextGtSku();
    const formName = editingItem ? editingItem.name : "";
    const formBasePrice = editingItem ? (editingItem.basePrice || editingItem.price || 0) : "";
    const formCostCny = editingItem ? (editingItem.costCNY || "") : "";
    const formColor = editingItem ? (editingItem.colorsRaw ?? extracted.colorsRaw) : "";
    const formSize = editingItem ? (editingItem.sizesRaw ?? extracted.sizesRaw) : "";
    const formCat = editingItem?.primaryCategory
        || (editingItem?.categories || []).find(c => c !== "all" && c !== "new")
        || "boys";
    const formSub = editingItem?.subTags?.[0] || "";
    const formTagValue = editingItem ? `${editingItem.tag || "Mới tuần này"}|${editingItem.tagClass || "tag-new"}` : "Mới tuần này|tag-new";

    const editingGallery = editingItem
        ? (Array.isArray(editingItem.gallery) && editingItem.gallery.length > 0
            ? editingItem.gallery
            : (editingItem.img ? [editingItem.img] : []))
        : [];

    const catOptionsHTML = CATEGORY_OPTIONS.map(
        c => `<option value="${c.key}" ${c.key === formCat ? "selected" : ""}>${c.label}</option>`
    ).join("");
    const filterCatOptionsHTML = CATEGORY_OPTIONS.map(
        c => `<option value="${c.key}" ${c.key === stockFilterCat ? "selected" : ""}>${c.label}</option>`
    ).join("");
    const initialSubOptionsHTML = buildSubtagOptionsHTML(formCat, formSub);
    const tagOptionsHTML = TAG_PRESETS.map(
        t => `<option value="${t.value}" ${t.value === formTagValue ? "selected" : ""}>${t.label}</option>`
    ).join("");

    const now = new Date();
    const todayStr = formatDateInputValue(now);
    const plus7Str = formatDateInputValue(new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000));
    const startParts = splitDateTimeParts(campaign.startAt, todayStr, pad2(now.getHours()), "00");
    const endParts = splitDateTimeParts(campaign.endAt, plus7Str, "23", "59");

    const filtered = getFilteredStockItems();
    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    if (currentStockPage > totalPages) currentStockPage = totalPages;
    if (currentStockPage < 1) currentStockPage = 1;

    const startIdx = (currentStockPage - 1) * ITEMS_PER_PAGE;
    const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

    const rows = pageItems.map(({ product: p, realIndex }) => {
        const costVnd = p.cost || (p.costCNY ? cnyToVnd(p.costCNY) : 0);
        const cnyText = p.costCNY ? ` • Vốn: ${p.costCNY}¥ (${formatVND(costVnd)})` : "";
        const catsText = (p.categories || []).join(", ");
        const subsText = (p.subTags || []).join(", ");
        const priceInfo = computeEffectiveProductPrice(p, campaign);
        const isCheckedForSale = (campaign.selectedSkus || []).includes(p.sku);
        const galleryCount = Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery.length : 1;

        const priceCellHTML = priceInfo.isOnSale
            ? `<span class="gt-deposit-amount" style="color:#f87171;">${formatVND(priceInfo.finalPrice)}</span>
               <br><span style="font-size:11px;color:#94a3b8;text-decoration:line-through;">${formatVND(priceInfo.originalPrice)}</span>
               <span style="font-size:10px;background:#7f1d1d;color:#fecaca;padding:1px 5px;border-radius:4px;margin-left:4px;">-${priceInfo.discountPercent}%</span>`
            : `<span class="gt-deposit-amount">${formatVND(priceInfo.finalPrice)}</span>`;

        return `
            <tr style="${String(p.id) === String(editingProductId) ? "background:rgba(99,102,241,0.12);" : ""}">
                <td style="width:42px;text-align:center;">
                    <input type="checkbox" class="sale-sku-checkbox" value="${p.sku}" ${isCheckedForSale ? "checked" : ""} title="Chọn sản phẩm này vào chương trình Sale">
                </td>
                <td>
                    <div style="display:flex;align-items:center;gap:10px;">
                        <img src="${p.img}" alt="${p.name}" style="width:40px;height:48px;object-fit:cover;border-radius:4px;border:1px solid #28314e;">
                        <div>
                            <strong>${p.sku || "-"}</strong>
                            <div style="font-size:10px;color:#94a3b8;">${galleryCount} ảnh</div>
                        </div>
                    </div>
                </td>
                <td>
                    ${p.name}
                    <br><span style="font-size:11px;color:#94a3b8;">Phân loại: ${(p.variants || []).join(", ")}${cnyText}</span>
                    <br><span style="font-size:11px;color:#64748b;">Tag: ${p.tag || "Mới tuần này"} • Danh mục: ${catsText || "all"}${subsText ? ` • Nhóm con: ${subsText}` : ""}</span>
                </td>
                <td>${priceCellHTML}</td>
                <td style="text-align:right;white-space:nowrap;">
                    <button type="button" class="gt-btn-detail" style="margin-right:6px;border-color:#3b82f6;color:#93c5fd;" data-action="edit-stock" data-id="${p.id}">Sửa</button>
                    <button type="button" class="gt-btn-detail" style="border-color:#7f1d1d;color:#fca5a5;" data-action="delete-stock" data-index="${realIndex}">Xóa</button>
                </td>
            </tr>
        `;
    }).join("");

    const emptyRowHTML = `
        <tr>
            <td colspan="5" style="text-align:center;padding:24px;color:#94a3b8;">
                Không có sản phẩm nào khớp bộ lọc hiện tại.
            </td>
        </tr>
    `;

    const pageButtonsHTML = Array.from({ length: totalPages }, (_, i) => i + 1)
        .map(pageNum => {
            const isActive = pageNum === currentStockPage;
            return `<button type="button" class="gt-btn-detail stock-page-btn" data-page="${pageNum}" style="${isActive ? "background:#4f46e5;border-color:#6366f1;color:#fff;" : ""}">${pageNum}</button>`;
        })
        .join("");

    const fieldStyle = `display:flex;flex-direction:column;justify-content:flex-start;gap:5px;min-width:0;`;
    const labelStyle = `font-size:12px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;
    const inputStyle = `width:100%;height:38px;box-sizing:border-box;`;
    const hintStyle = `font-size:11px;line-height:1.2;min-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;
    const pickerRowStyle = `display:grid;grid-template-columns:1.35fr 0.8fr 0.8fr;gap:4px;min-width:0;`;
    const pickerCtrlStyle = `height:38px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:0 6px;font-size:12px;min-width:0;box-sizing:border-box;`;

    return `
        <div class="gt-dark-panel" style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <h3 style="margin:0;">📦 Kho mẫu</h3>
                    <button type="button" class="gt-tool-btn stock-subtab-btn" data-tab="products" style="${activeStockTab === "products" ? "background:#4f46e5;border-color:#6366f1;color:#fff;" : ""}">
                        Danh sách & Thêm/Sửa (${state.products.length})
                    </button>
                    <button type="button" class="gt-tool-btn stock-subtab-btn" data-tab="sale" style="${activeStockTab === "sale" ? "background:#b91c1c;border-color:#ef4444;color:#fff;" : ""}">
                        🔥 Sale & Hẹn giờ (${campaign.active ? "Đang bật" : "Tắt"})
                    </button>
                </div>
                <div style="display:flex;gap:8px;">
                    ${editingItem ? `<button type="button" class="gt-tool-btn" id="btn-cancel-edit-stock" style="border-color:#f59e0b;color:#fcd34d;">Hủy sửa</button>` : ""}
                    <button type="button" class="gt-tool-btn" id="btn-back-orders-from-stock">← Quay lại Quản lý đơn</button>
                </div>
            </div>

            ${activeStockTab === "products" ? `
                <div style="margin-bottom:10px;font-size:13px;font-weight:600;color:#cbd5e1;">
                    ${editingItem ? `✏️ Đang sửa: ${editingItem.sku} — ${editingItem.name}` : "➕ Thêm sản phẩm mới vào kho & đồng bộ Shop"}
                </div>
                <form id="stock-add-form" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px 14px;align-items:start;">
                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Tên sản phẩm *</label>
                        <input type="text" id="st-name" value="${formName.replace(/"/g, "&quot;")}" required style="${inputStyle}" placeholder="VD: Bodysuit nhung đỏ">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Mã SP (Tự động)</label>
                        <input type="text" id="st-sku" value="${formSku}" style="${inputStyle}" placeholder="${formSku}">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Giá bán gốc (nghìn, VD: 450) *</label>
                        <input type="number" step="any" id="st-price" value="${formBasePrice}" required style="${inputStyle}" placeholder="VD: 450 (= 450.000đ)">
                        <div id="st-price-vnd-hint" style="${hintStyle}color:#4ade80;">≈ ${formatVND(parseThousandVND(formBasePrice))}</div>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Giá vốn (¥ CNY)</label>
                        <input type="number" step="0.1" id="st-cost-cny" value="${formCostCny}" style="${inputStyle}" placeholder="VD: 55 (1¥ = ${state.settings.jpyRate}đ)">
                        <div id="st-cost-vnd-hint" style="${hintStyle}color:#38bdf8;">≈ ${formatVND(cnyToVnd(Number(formCostCny || 0)))} (tỷ giá ${formatVND(state.settings.jpyRate)}/¥)</div>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Size (cách nhau dấu cách / phẩy)</label>
                        <input type="text" id="st-size" value="${formSize.replace(/"/g, "&quot;")}" style="${inputStyle}" placeholder="VD: 60 70 80 90 100 110">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Màu (cách nhau dấu phẩy)</label>
                        <input type="text" id="st-color" value="${formColor.replace(/"/g, "&quot;")}" style="${inputStyle}" placeholder="VD: Đỏ nhung, Hồng phấn">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Danh mục chính (Shop)</label>
                        <select id="st-category" style="${inputStyle}">
                            ${catOptionsHTML}
                        </select>
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Nhóm con / Tag lọc</label>
                        <select id="st-subtags" style="${inputStyle}">
                            ${initialSubOptionsHTML}
                        </select>
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Nhãn hiển thị</label>
                        <select id="st-tag" style="${inputStyle}">
                            ${tagOptionsHTML}
                        </select>
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">${editingItem ? "Chọn thêm/đổi nhiều ảnh" : "Ảnh sản phẩm (chọn nhiều ảnh)"}</label>
                        <div style="display:flex;align-items:center;gap:6px;height:38px;min-width:0;">
                            <input type="file" id="st-img-file" accept="image/*" multiple style="font-size:11px;width:100%;min-width:0;">
                        </div>
                        <div id="st-img-preview" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:36px;">
                            ${editingGallery.map((src, idx) => `
                                <div style="position:relative;display:inline-flex;align-items:center;">
                                    <img src="${src}" title="${idx === 0 ? "Ảnh đại diện (Shop)" : `Ảnh chi tiết ${idx + 1}`}" style="width:32px;height:36px;object-fit:cover;border-radius:4px;border:1px solid ${idx === 0 ? "#4ade80" : "#334155"};">
                                    ${idx === 0 ? `<span style="position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);font-size:8px;background:#16a34a;color:#fff;padding:0 3px;border-radius:3px;line-height:1.2;">1st</span>` : ""}
                                </div>
                            `).join("")}
                        </div>
                    </div>

                    <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;gap:10px;margin-top:4px;">
                        <button type="submit" class="gt-tool-btn btn-create-order" style="padding:10px 22px;justify-content:center;">
                            ${editingItem ? "✔ Cập nhật sản phẩm & đồng bộ Shop" : "+ Lưu kho & đồng bộ Shop"}
                        </button>
                    </div>
                </form>
            ` : `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
                    <div style="font-size:13px;font-weight:600;color:#fca5a5;">
                        🔥 Cấu hình Sale theo % & Hẹn giờ tự hoàn giá gốc
                    </div>
                    <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
                        <input type="checkbox" id="sale-active-toggle" ${campaign.active ? "checked" : ""}>
                        <span>Kích hoạt chương trình Sale</span>
                    </label>
                </div>

                <div style="display:grid;grid-template-columns:1.1fr 0.7fr 1.6fr 1.6fr 0.9fr;gap:12px 14px;align-items:end;">
                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Phạm vi áp dụng</label>
                        <select id="sale-scope" style="${inputStyle}">
                            <option value="all" ${campaign.scope === "all" ? "selected" : ""}>Toàn bộ Shop</option>
                            <option value="selected" ${campaign.scope === "selected" ? "selected" : ""}>Chỉ các món tick chọn ở bảng dưới</option>
                        </select>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Mức giảm (%)</label>
                        <input type="number" id="sale-percent" min="1" max="90" value="${campaign.percent || 15}" style="${inputStyle}" placeholder="VD: 10, 15, 20">
                    </div>

                    <div style="${fieldStyle}">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                            <label style="${labelStyle}">Bắt đầu từ</label>
                            <button type="button" id="btn-sale-start-now" style="background:none;border:none;color:#818cf8;cursor:pointer;font-size:11px;padding:0;">Hôm nay</button>
                        </div>
                        <div style="${pickerRowStyle}">
                            <input type="date" id="sale-start-date" value="${startParts.date}" style="${pickerCtrlStyle}">
                            <select id="sale-start-hour" style="${pickerCtrlStyle}">${buildHourOptions(startParts.hour)}</select>
                            <select id="sale-start-min" style="${pickerCtrlStyle}">${buildMinuteOptions(startParts.minute)}</select>
                        </div>
                    </div>

                    <div style="${fieldStyle}">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                            <label style="${labelStyle}">Kết thúc lúc</label>
                            <span style="display:flex;gap:8px;">
                                <button type="button" id="btn-sale-end-3d" style="background:none;border:none;color:#818cf8;cursor:pointer;font-size:11px;padding:0;">+3 ngày</button>
                                <button type="button" id="btn-sale-end-7d" style="background:none;border:none;color:#818cf8;cursor:pointer;font-size:11px;padding:0;">+7 ngày</button>
                            </span>
                        </div>
                        <div style="${pickerRowStyle}">
                            <input type="date" id="sale-end-date" value="${endParts.date}" style="${pickerCtrlStyle}">
                            <select id="sale-end-hour" style="${pickerCtrlStyle}">${buildHourOptions(endParts.hour)}</select>
                            <select id="sale-end-min" style="${pickerCtrlStyle}">${buildMinuteOptions(endParts.minute)}</select>
                        </div>
                    </div>

                    <div style="${fieldStyle}">
                        <button type="button" id="btn-save-sale-campaign" class="gt-tool-btn btn-create-order" style="height:38px;width:100%;justify-content:center;">
                            Lưu lịch Sale
                        </button>
                    </div>
                </div>
                <div style="font-size:11px;color:#94a3b8;margin-top:8px;">
- Giá gốc luôn được bảo toàn. Quá giờ kết thúc, giá trên Admin và trang Shop tự nhảy về giá gốc.
                </div>
            `}
        </div>

        <div class="gt-dark-panel" style="padding:12px 16px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;flex:1;">
                    <input type="text" id="stock-search-input" value="${stockSearchQuery.replace(/"/g, "&quot;")}" placeholder="Tìm theo tên hoặc mã SP (VD: GT01)..." style="height:34px;min-width:220px;">
                    <select id="stock-filter-cat" style="height:34px;min-width:170px;">
                        ${filterCatOptionsHTML}
                    </select>
                </div>
                <div style="font-size:12px;color:#94a3b8;">
                    Hiển thị <strong>${pageItems.length}</strong> / <strong>${filtered.length}</strong> sản phẩm (tối đa ${ITEMS_PER_PAGE} SP / trang)
                </div>
            </div>
        </div>

        <div class="gt-table-card">
            <table class="gt-order-table">
                <thead>
                    <tr>
                        <th style="width:42px;text-align:center;">SALE</th>
                        <th>ẢNH & MÃ SP</th>
                        <th>SẢN PHẨM</th>
                        <th>GIÁ BÁN</th>
                        <th style="text-align:right;">THAO TÁC</th>
                    </tr>
                </thead>
                <tbody>${rows || emptyRowHTML}</tbody>
            </table>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px;">
            <span style="font-size:12px;color:#94a3b8;">Trang ${currentStockPage} / ${totalPages}</span>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <button type="button" class="gt-btn-detail stock-page-btn" data-page="${Math.max(1, currentStockPage - 1)}" ${currentStockPage <= 1 ? "disabled" : ""}>← Trước</button>
                ${pageButtonsHTML}
                <button type="button" class="gt-btn-detail stock-page-btn" data-page="${Math.min(totalPages, currentStockPage + 1)}" ${currentStockPage >= totalPages ? "disabled" : ""}>Sau →</button>
            </div>
        </div>
    `;
}

export function bindStockEvents(onRender, onBackToOrders) {
    document.getElementById("btn-back-orders-from-stock")?.addEventListener("click", () => {
        editingProductId = null;
        state.uploadedStockImgData = "";
        state.uploadedStockImgList = [];
        if (typeof onBackToOrders === "function") {
            onBackToOrders();
        } else if (typeof window.switchAdminSection === "function") {
            window.switchAdminSection("orders");
        }
    });

    document.querySelectorAll(".stock-subtab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const nextTab = btn.getAttribute("data-tab");
            if (nextTab === "products" || nextTab === "sale") {
                activeStockTab = nextTab;
                onRender();
            }
        });
    });

    document.getElementById("stock-search-input")?.addEventListener("input", (e) => {
        stockSearchQuery = e.target.value || "";
        currentStockPage = 1;
        onRender();
    });

    document.getElementById("stock-filter-cat")?.addEventListener("change", (e) => {
        stockFilterCat = e.target.value || "all";
        currentStockPage = 1;
        onRender();
    });

    document.querySelectorAll(".stock-page-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const page = Number(btn.getAttribute("data-page") || 1);
            if (!Number.isNaN(page) && page >= 1) {
                currentStockPage = page;
                onRender();
            }
        });
    });

    document.getElementById("btn-cancel-edit-stock")?.addEventListener("click", () => {
        editingProductId = null;
        state.uploadedStockImgData = "";
        state.uploadedStockImgList = [];
        onRender();
    });

    document.querySelectorAll('[data-action="edit-stock"]').forEach(btn => {
        btn.addEventListener("click", () => {
            editingProductId = btn.getAttribute("data-id");
            activeStockTab = "products";
            state.uploadedStockImgData = "";
            state.uploadedStockImgList = [];
            onRender();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    const catSelect = document.getElementById("st-category");
    const subSelect = document.getElementById("st-subtags");
    catSelect?.addEventListener("change", () => {
        if (subSelect) {
            subSelect.innerHTML = buildSubtagOptionsHTML(catSelect.value);
        }
    });

    const priceInput = document.getElementById("st-price");
    const priceHint = document.getElementById("st-price-vnd-hint");
    const updatePriceHint = () => {
        const vndVal = parseThousandVND(priceInput?.value);
        if (priceHint) {
            priceHint.textContent = `≈ ${formatVND(vndVal)}`;
        }
    };
    priceInput?.addEventListener("input", updatePriceHint);

    const cnyInput = document.getElementById("st-cost-cny");
    const vndHint = document.getElementById("st-cost-vnd-hint");
    const updateVndHint = () => {
        const cnyVal = Number(cnyInput?.value || 0);
        if (vndHint) {
            vndHint.textContent = `≈ ${formatVND(cnyToVnd(cnyVal))} (tỷ giá ${formatVND(state.settings.jpyRate)}/¥)`;
        }
    };
    cnyInput?.addEventListener("input", updateVndHint);

    document.getElementById("st-img-file")?.addEventListener("change", handleStockFileUpload);

    document.getElementById("stock-add-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("st-name").value.trim();
        const rawSku = document.getElementById("st-sku").value.trim();
        const sku = rawSku || getNextGtSku();
        const basePrice = parseThousandVND(document.getElementById("st-price").value);
        const costCNY = Number(document.getElementById("st-cost-cny").value || 0);
        const cost = cnyToVnd(costCNY);
        const colorInput = document.getElementById("st-color").value.trim();
        const sizeInput = document.getElementById("st-size").value.trim();
        const selectedCat = catSelect?.value || "all";
        const selectedSub = subSelect?.value || "";
        const tagRaw = document.getElementById("st-tag")?.value || "Mới tuần này|tag-new";
        const [tag, tagClass] = tagRaw.split("|");

        const variants = buildColorSizeVariants(colorInput, sizeInput);
        const categories = inferCategoriesFromName(name, selectedCat);
        const subTags = selectedSub ? [selectedSub] : [];
        const uploadedList = Array.isArray(state.uploadedStockImgList) && state.uploadedStockImgList.length > 0
            ? state.uploadedStockImgList
            : (state.uploadedStockImgData ? [state.uploadedStockImgData] : []);

        if (editingProductId) {
            const idx = state.products.findIndex(p => String(p.id) === String(editingProductId));
            if (idx !== -1) {
                const prev = state.products[idx];
                const prevGallery = Array.isArray(prev.gallery) && prev.gallery.length > 0
                    ? prev.gallery
                    : (prev.img ? [prev.img] : []);
                const nextGallery = uploadedList.length > 0
                    ? Array.from(new Set([...uploadedList, ...prevGallery]))
                    : prevGallery;
                const finalImg = nextGallery[0] || prev.img;

                state.products[idx] = {
                    ...prev,
                    sku,
                    name,
                    price: basePrice,
                    basePrice,
                    costCNY,
                    cost,
                    tag: tag || "Mới tuần này",
                    tagClass: tagClass || "tag-new",
                    primaryCategory: selectedCat,
                    categories,
                    subTags,
                    colorsRaw: colorInput,
                    sizesRaw: sizeInput,
                    variants,
                    img: finalImg,
                    gallery: nextGallery
                };
            }
            editingProductId = null;
        } else {
            const fallbackImg = `https://placehold.co/400x480/fde8e8/9b1c1c?text=${encodeURIComponent(name.slice(0, 22))}`;
            const nextGallery = uploadedList.length > 0 ? uploadedList : [fallbackImg];
            const finalImg = nextGallery[0];

            state.products.unshift({
                id: Date.now(),
                sku,
                name,
                price: basePrice,
                basePrice,
                costCNY,
                cost,
                oldPrice: null,
                tag: tag || "Mới tuần này",
                tagClass: tagClass || "tag-new",
                primaryCategory: selectedCat,
                categories,
                subTags,
                colorsRaw: colorInput,
                sizesRaw: sizeInput,
                variants,
                img: finalImg,
                gallery: nextGallery
            });
            currentStockPage = 1;
        }

        state.uploadedStockImgData = "";
        state.uploadedStockImgList = [];
        persistProducts();
        onRender();
    });

    const shiftEndByDays = (days) => {
        const startDateStr = document.getElementById("sale-start-date")?.value;
        const base = startDateStr ? new Date(`${startDateStr}T00:00:00`) : new Date();
        const target = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
        const endDateEl = document.getElementById("sale-end-date");
        const endHourEl = document.getElementById("sale-end-hour");
        const endMinEl = document.getElementById("sale-end-min");
        if (endDateEl) endDateEl.value = formatDateInputValue(target);
        if (endHourEl) endHourEl.value = "23";
        if (endMinEl) endMinEl.value = "59";
    };

    document.getElementById("btn-sale-start-now")?.addEventListener("click", () => {
        const now = new Date();
        const startDateEl = document.getElementById("sale-start-date");
        const startHourEl = document.getElementById("sale-start-hour");
        if (startDateEl) startDateEl.value = formatDateInputValue(now);
        if (startHourEl) startHourEl.value = pad2(now.getHours());
    });

    document.getElementById("btn-sale-end-3d")?.addEventListener("click", () => shiftEndByDays(3));
    document.getElementById("btn-sale-end-7d")?.addEventListener("click", () => shiftEndByDays(7));

    document.getElementById("btn-save-sale-campaign")?.addEventListener("click", () => {
        const active = Boolean(document.getElementById("sale-active-toggle")?.checked);
        const scope = document.getElementById("sale-scope")?.value || "all";
        const percent = Number(document.getElementById("sale-percent")?.value || 0);
        const startAt = combineDateTimeInputs("sale-start-date", "sale-start-hour", "sale-start-min");
        const endAt = combineDateTimeInputs("sale-end-date", "sale-end-hour", "sale-end-min");
        const selectedSkus = Array.from(document.querySelectorAll(".sale-sku-checkbox:checked"))
            .map(cb => cb.value)
            .filter(Boolean);

        saveSaleCampaign({ active, scope, percent, startAt, endAt, selectedSkus });
        persistProducts();
        onRender();
    });
}

export function deleteStockItem(idx, onRender) {
    const target = state.products[idx];
    if (target && String(target.id) === String(editingProductId)) {
        editingProductId = null;
    }
    state.products.splice(idx, 1);
    persistProducts();
    onRender();
}