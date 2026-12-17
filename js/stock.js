import { state, formatVND, cnyToVnd, persistProducts, parseThousandVND } from "./store.js";

// ============================================================================
// 1. CẤU HÌNH CHUNG & BIẾN TRẠNG THÁI KHO MẪU
// ============================================================================
const SALE_STORAGE_KEY = "gt_kid_sale_campaign";
const ITEMS_PER_PAGE = 10;

let editingProductId = null;
let activeStockTab = "products"; // "products" | "sale"
let currentStockPage = 1;
let stockSearchQuery = "";
let stockFilterCat = "all";
let editableGallery = []; // Danh sách ảnh đang chỉnh sửa (thêm / xóa / kéo thả / lấy từ Taobao)
let draggedImgIndex = null;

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

// ============================================================================
// 2. BỘ TỪ ĐIỂN & DỊCH TỰ ĐỘNG TAOBAO -> TIẾNG VIỆT
// ============================================================================
const COLOR_DICT = {
    "黑色": "Đen",
    "白色": "Trắng",
    "米白色": "Trắng kem",
    "奶白色": "Trắng sữa",
    "米色": "Kem",
    "卡其色": "Kaki",
    "浅卡其": "Kaki nhạt",
    "深卡其": "Kaki đậm",
    "红色": "Đỏ",
    "酒红色": "Đỏ rượu",
    "大红色": "Đỏ tươi",
    "粉色": "Hồng",
    "浅粉色": "Hồng nhạt",
    "皮粉色": "Hồng đất",
    "豆沙粉": "Hồng đậu",
    "蓝色": "Xanh dương",
    "浅蓝色": "Xanh nhạt",
    "深蓝色": "Xanh đậm",
    "藏青色": "Xanh than",
    "天蓝色": "Xanh da trời",
    "牛仔蓝": "Xanh jean",
    "绿色": "Xanh lá",
    "军绿色": "Xanh rêu",
    "牛油果绿": "Xanh bơ",
    "薄荷绿": "Xanh bạc hà",
    "黄色": "Vàng",
    "姜黄色": "Vàng nghệ",
    "奶黄色": "Vàng kem",
    "灰色": "Xám",
    "浅灰色": "Xám nhạt",
    "深灰色": "Xám đậm",
    "花灰色": "Xám tiêu",
    "棕色": "Nâu",
    "咖啡色": "Nâu cà phê",
    "焦糖色": "Nâu caramel",
    "驼色": "Nâu lạc đà",
    "杏色": "Màu mơ nhạt",
    "紫色": "Tím",
    "香芋紫": "Tím khoai môn",
    "橙色": "Cam",
    "橘色": "Cam tươi",
    "均码": "Freesize"
};
const JUNK_COLOR_RE = /[¥￥]|元|月|日|点|分|秒|结束|开始|活动|加购|购买|折|券|满|减|包邮|收藏|旺旺|客服|购物车|立即|下单|退货|物流|海运|海運|直邮|直郵|合单|合單|工作天|隔日|优惠|可再享|有货|无货|缺货|已收|收到|已 nhận|đã nhận/i;

function applyKidsFashionGlossary(text) {
    if (!text) return "";
    let out = String(text);
    const replacements = [
        [/加绒加厚/g, " lót lông dày dặn "],
        [/加绒/g, " lót lông "],
        [/夹棉/g, " chần bông "],
        [/纯棉/g, " cotton 100% "],
        [/连体衣|哈衣|爬服/g, " bodysuit "],
        [/两件套/g, " set 2 món "],
        [/三件套/g, " set 3 món "],
        [/套装/g, " set bộ "],
        [/卫衣/g, " áo nỉ sweater "],
        [/外套/g, " áo khoác "],
        [/马甲/g, " áo gile "],
        [/毛衣|针织衫/g, " áo len "],
        [/连衣裙/g, " váy liền "],
        [/半身裙/g, " chân váy "],
        [/打底裤/g, " quần legging "],
        [/牛仔裤/g, " quần bò "],
        [/女童|女宝宝/g, " bé gái "],
        [/男童|男宝宝/g, " bé trai "],
        [/婴儿|新生儿/g, " sơ sinh "],
        [/韩版/g, " phong cách Hàn Quốc "],
        [/拜年服|新年装/g, " đồ Tết "],
        [/圣诞/g, " Giáng Sinh "]
    ];
    for (const [regex, vi] of replacements) {
        out = out.replace(regex, vi);
    }
    return out.replace(/\s+/g, " ").trim();
}

async function translateZhToVi(rawText) {
    const clean = String(rawText || "").trim();
    if (!clean) return "";
    if (COLOR_DICT[clean]) return COLOR_DICT[clean];

    const preProcessed = applyKidsFashionGlossary(clean);
    if (!/[\u4e00-\u9fa5]/.test(preProcessed)) {
        return preProcessed.charAt(0).toUpperCase() + preProcessed.slice(1);
    }

    try {
        const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=vi&dt=t&q=${encodeURIComponent(preProcessed)}`;
        const gRes = await fetch(gUrl);
        if (gRes.ok) {
            const gData = await gRes.json();
            const vi = Array.isArray(gData?.[0]) ? gData[0].map(p => p?.[0] || "").join("").trim() : "";
            if (vi && /[^\u4e00-\u9fa5]/.test(vi)) return vi.charAt(0).toUpperCase() + vi.slice(1);
        }
    } catch {}

    try {
        const mUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(preProcessed)}&langpair=zh-CN|vi`;
        const mRes = await fetch(mUrl);
        if (mRes.ok) {
            const mData = await mRes.json();
            const vi = String(mData?.responseData?.translatedText || "").trim();
            if (vi) return vi.charAt(0).toUpperCase() + vi.slice(1);
        }
    } catch {}

    return preProcessed;
}

// ============================================================================
// 3. HÀM XỬ LÝ SỐ LẺ, SIZE, GIÁ THEO SIZE & THỜI GIAN SALE
// ============================================================================
function parseDecimalNumber(raw) {
    if (raw === null || raw === undefined) return 0;
    const normalized = String(raw).trim().replace(/,/g, ".");
    const num = parseFloat(normalized);
    return Number.isFinite(num) ? num : 0;
}

function normalizeTaobaoSize(rawSize) {
    const s = String(rawSize || "").trim();
    const numMatch = s.match(/(\d{2,3})\s*(cm|码)?/i);
    if (numMatch) return numMatch[1];
    if (/均码/i.test(s)) return "Freesize";
    return s.replace(/\s+/g, "");
}

function parseSizePriceMap(rawText) {
    const map = {};
    if (!rawText || !String(rawText).trim()) return map;
    const chunks = String(rawText).split(/[\n,;]+/);
    for (const chunk of chunks) {
        const part = chunk.trim();
        if (!part) continue;
        const m = part.match(/^(.+?)\s*[:=]\s*(\d+(?:\.\d+)?)$/);
        if (m) {
            const key = m[1].replace(/^size\s+/i, "").trim();
            const vnd = parseThousandVND(m[2]);
            if (key && vnd > 0) {
                map[key] = vnd;
            }
        }
    }
    return map;
}

function formatSizePriceMapForInput(sizePrices = {}) {
    const entries = Object.entries(sizePrices || {});
    if (entries.length === 0) return "";
    return entries
        .map(([sizeKey, vnd]) => `${sizeKey}:${Math.round(Number(vnd || 0) / 1000)}`)
        .join(", ");
}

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

export function computeEffectiveProductPrice(product, campaign = loadSaleCampaign(), sizeKey = "") {
    let basePrice = Number(product.basePrice || product.price || 0);
    const cleanSize = String(sizeKey || "").replace(/^size\s+/i, "").trim();
    if (cleanSize && product.sizePrices && Number(product.sizePrices[cleanSize]) > 0) {
        basePrice = Number(product.sizePrices[cleanSize]);
    }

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

// ============================================================================
// 4. HÀM PHÂN LOẠI, MÃ SKU & DANH MỤC
// ============================================================================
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

// ============================================================================
// 5. QUẢN LÝ, KÉO THẢ, NÉN & XÓA TỪNG ẢNH TRONG KHO MẪU
// ============================================================================
function syncGalleryState(nextImages = []) {
    editableGallery = Array.from(new Set((nextImages || []).filter(Boolean)));
    state.uploadedStockImgList = [...editableGallery];
    state.uploadedStockImgData = editableGallery[0] || "";
}

function reorderGallery(fromIndex, toIndex) {
    if (
        fromIndex === null ||
        toIndex === null ||
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= editableGallery.length ||
        toIndex >= editableGallery.length
    ) {
        return;
    }
    const next = [...editableGallery];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    syncGalleryState(next);
    renderStockImagePreviewList(editableGallery);
}

function renderStockImagePreviewList(images = editableGallery) {
    const previewEl = document.getElementById("st-img-preview");
    if (!previewEl) return;
    if (!Array.isArray(images) || images.length === 0) {
        previewEl.innerHTML = `<span style="font-size:11px;color:#64748b;">Chưa có ảnh nào</span>`;
        return;
    }
    previewEl.innerHTML = images
        .map((src, idx) => `
            <div class="stock-img-card" draggable="true" data-drag-idx="${idx}" title="Kéo thả để đổi thứ tự ảnh (Ảnh #1 là ảnh bìa)" style="position:relative;display:inline-flex;align-items:center;margin-top:6px;margin-right:6px;cursor:grab;user-select:none;border-radius:5px;transition:transform 0.12s ease,box-shadow 0.12s ease;">
                <img src="${src}" alt="Ảnh ${idx + 1}" style="width:42px;height:50px;object-fit:cover;border-radius:4px;border:1.5px solid ${idx === 0 ? "#4ade80" : "#334155"};pointer-events:none;display:block;">
                <button type="button" class="btn-remove-stock-img" data-img-idx="${idx}" draggable="false" title="Xóa ảnh này" style="position:absolute;top:-6px;right:-6px;width:16px;height:16px;border-radius:50%;border:1px solid #fca5a5;background:#991b1b;color:#fff;font-size:11px;line-height:14px;text-align:center;padding:0;cursor:pointer;z-index:2;">×</button>
                <span style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);font-size:8px;font-weight:600;background:${idx === 0 ? "#16a34a" : "#1e293b"};color:${idx === 0 ? "#fff" : "#cbd5e1"};border:1px solid ${idx === 0 ? "#4ade80" : "#475569"};padding:0 4px;border-radius:3px;line-height:1.25;white-space:nowrap;pointer-events:none;">${idx === 0 ? "BÌA #1" : `#${idx + 1}`}</span>
            </div>
        `)
        .join("");

    previewEl.querySelectorAll(".btn-remove-stock-img").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const removeIdx = Number(btn.getAttribute("data-img-idx"));
            if (Number.isNaN(removeIdx)) return;
            const updated = editableGallery.filter((_, i) => i !== removeIdx);
            syncGalleryState(updated);
            renderStockImagePreviewList(editableGallery);
        });
    });

    previewEl.querySelectorAll(".stock-img-card").forEach(card => {
        const idx = Number(card.getAttribute("data-drag-idx"));

        card.addEventListener("dragstart", (e) => {
            draggedImgIndex = idx;
            card.style.opacity = "0.45";
            card.style.cursor = "grabbing";
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(idx));
            }
        });

        card.addEventListener("dragenter", (e) => {
            e.preventDefault();
            if (draggedImgIndex !== null && draggedImgIndex !== idx) {
                card.style.transform = "scale(1.06)";
                card.style.boxShadow = "0 0 0 2px #38bdf8";
            }
        });

        card.addEventListener("dragover", (e) => {
            e.preventDefault();
            if (e.dataTransfer) {
                e.dataTransfer.dropEffect = "move";
            }
            if (draggedImgIndex !== null && draggedImgIndex !== idx) {
                card.style.transform = "scale(1.06)";
                card.style.boxShadow = "0 0 0 2px #38bdf8";
            }
        });

        card.addEventListener("dragleave", () => {
            card.style.transform = "";
            card.style.boxShadow = "";
        });

        card.addEventListener("drop", (e) => {
            e.preventDefault();
            e.stopPropagation();
            card.style.transform = "";
            card.style.boxShadow = "";

            let fromIdx = draggedImgIndex;
            if ((fromIdx === null || Number.isNaN(fromIdx)) && e.dataTransfer) {
                const rawIdx = Number(e.dataTransfer.getData("text/plain"));
                if (!Number.isNaN(rawIdx)) fromIdx = rawIdx;
            }
            draggedImgIndex = null;
            reorderGallery(fromIdx, idx);
        });

        card.addEventListener("dragend", () => {
            draggedImgIndex = null;
            card.style.opacity = "1";
            card.style.cursor = "grab";
            card.style.transform = "";
            card.style.boxShadow = "";
        });
    });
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
        syncGalleryState([...editableGallery, ...validImages]);
        renderStockImagePreviewList(editableGallery);
        event.target.value = "";
    });
}

// ============================================================================
// 6. GIAO DIỆN KHO MẪU (FORM THÊM/SỬA + SALE + BẢNG SẢN PHẨM)
// ============================================================================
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
    const formSizePrices = editingItem ? formatSizePriceMapForInput(editingItem.sizePrices) : "";
    const formTaobaoUrl = editingItem ? (editingItem.taobaoUrl || "") : "";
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
    syncGalleryState(editingGallery);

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

        const sizePriceEntries = Object.entries(p.sizePrices || {});
        const sizePriceBadge = sizePriceEntries.length > 0
            ? `<div style="font-size:11px;color:#fbbf24;margin-top:2px;">Giá theo size: ${sizePriceEntries.map(([s, v]) => `${s}=${Math.round(v / 1000)}k`).join(", ")}</div>`
            : "";

        const taobaoLinkBadge = p.taobaoUrl
            ? `<a href="${p.taobaoUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:3px;font-size:11px;color:#38bdf8;text-decoration:underline;">🔗 Link Taobao</a>`
            : "";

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
                            ${taobaoLinkBadge}
                        </div>
                    </div>
                </td>
                <td>
                    ${p.name}
                    ${sizePriceBadge}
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
                <!-- Khối nhập nhanh từ Taobao + dịch tiếng Việt -->
                <div style="background:rgba(16,185,129,0.08);border:1px dashed #10b981;border-radius:8px;padding:10px 14px;margin-bottom:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                    <div style="flex:1;min-width:240px;">
                        <div style="font-size:12.5px;font-weight:600;color:#6ee7b7;margin-bottom:4px;">
                            ⚡ Nhập nhanh từ Taobao (Tự động dịch tiếng Việt tên, màu, size & lấy dàn ảnh)
                        </div>
                        <input type="text" id="st-taobao-paste" placeholder="Bấm vào đây rồi nhấn Ctrl+V (hoặc Cmd+V) mã vừa lấy từ trang Taobao..." style="width:100%;height:34px;background:#0f172a;border:1px solid #059669;border-radius:6px;padding:0 10px;color:#ecfdf5;font-size:12px;box-sizing:border-box;">
                    </div>
                    <div id="st-taobao-status" style="font-size:12px;color:#a7f3d0;min-width:180px;">
                        Sẵn sàng nhận dữ liệu Taobao
                    </div>
                </div>

                <div style="margin-bottom:10px;font-size:13px;font-weight:600;color:#cbd5e1;">
                    ${editingItem ? `✏️ Đang sửa: ${editingItem.sku} — ${editingItem.name}` : "➕ Thêm sản phẩm mới vào kho & đồng bộ Shop"}
                </div>

                <!-- Form thêm/sửa sản phẩm -->
                <form id="stock-add-form" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px 14px;align-items:start;">
                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Tên sản phẩm *</label>
                        <input type="text" id="st-name" value="${formName.replace(/"/g, "&quot;")}" required style="${inputStyle}" placeholder="VD: Bodysuit nhung đỏ">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>
                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Hàng sẵn kho (khách bom)</label>
                        <div style="display:flex;align-items:center;gap:8px;height:38px;">
                            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;color:#e2e8f0;font-size:12.5px;">
                                <input type="checkbox" id="st-ready-stock" ${(editingItem?.isReadyStock || Number(editingItem?.readyStockQty || 0) > 0) ? "checked" : ""}>
                                <span>Sẵn kho</span>
                            </label>
                            <input type="number" id="st-ready-qty" min="1" value="${(editingItem?.isReadyStock || Number(editingItem?.readyStockQty || 0) > 0) ? (Number(editingItem?.readyStockQty) || 1) : ""}" placeholder="SL" style="width:74px;height:34px;display:${(editingItem?.isReadyStock || Number(editingItem?.readyStockQty || 0) > 0) ? "inline-block" : "none"};">
                        </div>
                        <span style="${hintStyle}color:#5eead4;">Tích mới hiện tag Sẵn kho &amp; SL</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Mã SP (Tự động)</label>
                        <input type="text" id="st-sku" value="${formSku}" style="${inputStyle}" placeholder="${formSku}">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Giá bán mặc định (nghìn) *</label>
                        <input type="number" step="any" id="st-price" value="${formBasePrice}" required style="${inputStyle}" placeholder="VD: 450 (= 450.000đ)">
                        <div id="st-price-vnd-hint" style="${hintStyle}color:#4ade80;">≈ ${formatVND(parseThousandVND(formBasePrice))}</div>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Giá vốn (¥ CNY)</label>
                        <input type="text" inputmode="decimal" id="st-cost-cny" value="${formCostCny}" style="${inputStyle}" placeholder="VD: 67.98 hoặc 67,98">
                        <div id="st-cost-vnd-hint" style="${hintStyle}color:#38bdf8;">≈ ${formatVND(cnyToVnd(parseDecimalNumber(formCostCny)))} (tỷ giá ${formatVND(state.settings.jpyRate)}/¥)</div>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Size (cách nhau dấu cách / phẩy)</label>
                        <input type="text" id="st-size" value="${formSize.replace(/"/g, "&quot;")}" style="${inputStyle}" placeholder="VD: 90 100 110 120 130 140">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Màu (cách nhau dấu phẩy)</label>
                        <input type="text" id="st-color" value="${formColor.replace(/"/g, "&quot;")}" style="${inputStyle}" placeholder="VD: Đỏ nhung, Hồng phấn">
                        <span style="${hintStyle}visibility:hidden;">.</span>
                    </div>

                    <div style="${fieldStyle}">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                            <label style="${labelStyle}">Giá riêng theo size (nghìn)</label>
                            <button type="button" id="btn-fill-size-prices" style="background:none;border:none;color:#818cf8;cursor:pointer;font-size:11px;padding:0;white-space:nowrap;">Điền từ Size</button>
                        </div>
                        <input type="text" id="st-size-prices" value="${formSizePrices.replace(/"/g, "&quot;")}" style="${inputStyle}" placeholder="VD: 130:480, 140:500">
                        <span style="${hintStyle}color:#fbbf24;">Size nào không ghi sẽ lấy giá mặc định</span>
                    </div>

                    <div style="${fieldStyle}">
                        <label style="${labelStyle}">Link sản phẩm Taobao</label>
                        <input type="url" id="st-taobao-url" value="${formTaobaoUrl.replace(/"/g, "&quot;")}" style="${inputStyle}" placeholder="https://item.taobao.com/...">
                        <span style="${hintStyle}color:#38bdf8;">Lưu để mở nhanh khi có đơn</span>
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

                    <!-- Khối thêm, kéo thả & xóa từng ảnh sản phẩm -->
                    <div style="${fieldStyle};grid-column:span 2;">
                        <label style="${labelStyle}">${editingItem ? "Kéo thả đổi thứ tự, thêm ảnh mới hoặc bấm × xóa" : "Ảnh sản phẩm (chọn nhiều ảnh, kéo thả đổi thứ tự, bấm × xóa)"}</label>
                        <div style="display:flex;align-items:center;gap:6px;height:38px;min-width:0;">
                            <input type="file" id="st-img-file" accept="image/*" multiple style="font-size:11px;width:100%;min-width:0;">
                        </div>
                        <div id="st-img-preview" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:46px;"></div>
                    </div>

                    <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;gap:10px;margin-top:4px;">
                        <button type="submit" class="gt-tool-btn btn-create-order" style="padding:10px 22px;justify-content:center;">
                            ${editingItem ? "✔ Cập nhật sản phẩm & đồng bộ Shop" : "+ Lưu kho & đồng bộ Shop"}
                        </button>
                    </div>
                </form>
            ` : `
                <!-- Tab cấu hình chương trình Sale & hẹn giờ -->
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

        <!-- Thanh tìm kiếm & lọc danh mục -->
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

        <!-- Bảng danh sách sản phẩm trong kho -->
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

        <!-- Phân trang -->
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

// ============================================================================
// 7. GẮN SỰ KIỆN TƯƠNG TÁC, IMPORT TAOBAO & LƯU DỮ LIỆU
// ============================================================================
export function bindStockEvents(onRender, onBackToOrders) {
    renderStockImagePreviewList(editableGallery);

    // Điều hướng tab & nút quay lại
    document.getElementById("btn-back-orders-from-stock")?.addEventListener("click", () => {
        editingProductId = null;
        syncGalleryState([]);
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

    // Tìm kiếm & lọc danh mục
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

    // Chế độ sửa sản phẩm
    document.getElementById("btn-cancel-edit-stock")?.addEventListener("click", () => {
        editingProductId = null;
        syncGalleryState([]);
        onRender();
    });

    document.querySelectorAll('[data-action="edit-stock"]').forEach(btn => {
        btn.addEventListener("click", () => {
            editingProductId = btn.getAttribute("data-id");
            activeStockTab = "products";
            const target = state.products.find(p => String(p.id) === String(editingProductId));
            const initialImgs = target
                ? (Array.isArray(target.gallery) && target.gallery.length > 0
                    ? target.gallery
                    : (target.img ? [target.img] : []))
                : [];
            syncGalleryState(initialImgs);
            onRender();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    // Danh mục chính -> nhóm con
    const catSelect = document.getElementById("st-category");
    const subSelect = document.getElementById("st-subtags");
    catSelect?.addEventListener("change", () => {
        if (subSelect) {
            subSelect.innerHTML = buildSubtagOptionsHTML(catSelect.value);
        }
    });

    // Quy đổi giá bán & giá vốn tệ (hỗ trợ số lẻ dấu chấm / dấu phẩy)
    const priceInput = document.getElementById("st-price");
    const priceHint = document.getElementById("st-price-vnd-hint");
    const updatePriceHint = () => {
        const vndVal = parseThousandVND(priceInput?.value);
        if (priceHint) {
            priceHint.textContent = `≈ ${formatVND(vndVal)}`;
        }
    };
    priceInput?.addEventListener("input", updatePriceHint);

    document.getElementById("btn-fill-size-prices")?.addEventListener("click", () => {
        const sizeRaw = document.getElementById("st-size")?.value || "";
        const priceRaw = document.getElementById("st-price")?.value || "0";
        const spInput = document.getElementById("st-size-prices");
        if (!spInput) return;

        const sizes = sizeRaw.trim().split(/[\s,;]+/).map(s => s.replace(/^size\s+/i, "").trim()).filter(Boolean);
        if (sizes.length === 0) return;

        const existingMap = parseSizePriceMap(spInput.value);
        const defaultThousand = Math.round(parseThousandVND(priceRaw) / 1000);
        spInput.value = sizes
            .map(sz => `${sz}:${existingMap[sz] ? Math.round(existingMap[sz] / 1000) : defaultThousand}`)
            .join(", ");
    });

    const cnyInput = document.getElementById("st-cost-cny");
    const vndHint = document.getElementById("st-cost-vnd-hint");
    const updateVndHint = () => {
        const cnyVal = parseDecimalNumber(cnyInput?.value);
        if (vndHint) {
            vndHint.textContent = `≈ ${formatVND(cnyToVnd(cnyVal))} (tỷ giá ${formatVND(state.settings.jpyRate)}/¥)`;
        }
    };
    cnyInput?.addEventListener("input", updateVndHint);

    document.getElementById("st-img-file")?.addEventListener("change", handleStockFileUpload);
    const readyChk = document.getElementById("st-ready-stock");
    const readyQtyEl = document.getElementById("st-ready-qty");
    readyChk?.addEventListener("change", () => {
        if (readyQtyEl) {
            readyQtyEl.style.display = readyChk.checked ? "inline-block" : "none";
            if (readyChk.checked && !readyQtyEl.value) readyQtyEl.value = "1";
        }
    });

    // Dán dữ liệu Taobao & tự dịch tiếng Việt
    const taobaoPasteInput = document.getElementById("st-taobao-paste");
    const taobaoStatus = document.getElementById("st-taobao-status");
    const applyTaobaoImport = async (rawStr) => {
        if (!rawStr) return;
        let parsed = null;
        try {
            parsed = JSON.parse(rawStr.trim());
        } catch {
            if (taobaoStatus) taobaoStatus.textContent = "⚠️ Mã dán chưa đúng định dạng từ nút Lấy SP Taobao.";
            return;
        }
        if (!parsed || parsed.source !== "GT_TAOBAO_IMPORT") {
            if (taobaoStatus) taobaoStatus.textContent = "⚠️ Dữ liệu không phải từ nút Lấy SP Taobao.";
            return;
        }

        if (taobaoStatus) taobaoStatus.textContent = "⏳ Đang dịch tên & màu sang tiếng Việt...";
        const cleanColors = (Array.isArray(parsed.colors) ? parsed.colors : [])
            .map(c => String(c || "").trim())
            .filter(c => c && c.length <= 14 && !JUNK_COLOR_RE.test(c) && !/["“”„]/.test(c));

        const [viTitle, viColors] = await Promise.all([
            translateZhToVi(parsed.title || ""),
            Promise.all(cleanColors.map(c => translateZhToVi(c)))
        ]);

        const finalColors = Array.from(new Set(
            viColors
                .map(c => String(c || "").trim())
                .filter(c => c && c.length <= 24 && !JUNK_COLOR_RE.test(c) && !/nhiều người nhận xét|đã thưởng thức|thanh toán/i.test(c))
        ));

        const cleanSizes = Array.from(new Set((parsed.sizes || []).map(normalizeTaobaoSize).filter(Boolean)))
            .sort((a, b) => (/^\d+$/.test(a) && /^\d+$/.test(b)) ? (+a - +b) : a.localeCompare(b));

        const cleanImages = Array.isArray(parsed.images) ? parsed.images.filter(Boolean) : [];
        const nameEl = document.getElementById("st-name");
        const cnyEl = document.getElementById("st-cost-cny");
        const colorEl = document.getElementById("st-color");
        const sizeEl = document.getElementById("st-size");
        const urlEl = document.getElementById("st-taobao-url");

        if (nameEl && viTitle) nameEl.value = viTitle;
        if (cnyEl && parsed.costCNY) {
            cnyEl.value = parsed.costCNY;
            updateVndHint();
        }
        if (colorEl) colorEl.value = finalColors.join(", ");
        if (sizeEl && cleanSizes.length > 0) sizeEl.value = cleanSizes.join(" ");
        if (urlEl && parsed.url) urlEl.value = parsed.url;

        if (cleanImages.length > 0) {
            syncGalleryState([...editableGallery, ...cleanImages]);
            renderStockImagePreviewList(editableGallery);
        }

        if (taobaoPasteInput) taobaoPasteInput.value = "";
        if (taobaoStatus) {
            taobaoStatus.textContent = `✅ Đã dịch & điền xong (${cleanImages.length} ảnh, ${viColors.length} màu, ${cleanSizes.length} size)!`;
        }
    };

    taobaoPasteInput?.addEventListener("paste", (e) => {
        const pastedText = e.clipboardData?.getData("text") || "";
        if (pastedText) {
            e.preventDefault();
            applyTaobaoImport(pastedText);
        }
    });

    taobaoPasteInput?.addEventListener("change", (e) => {
        if (e.target.value) applyTaobaoImport(e.target.value);
    });

    // Lưu thêm mới / cập nhật sản phẩm
    document.getElementById("stock-add-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("st-name").value.trim();
        const rawSku = document.getElementById("st-sku").value.trim();
        const sku = rawSku || getNextGtSku();
        const basePrice = parseThousandVND(document.getElementById("st-price").value);
        const costCNY = parseDecimalNumber(document.getElementById("st-cost-cny").value);
        const cost = cnyToVnd(costCNY);
        const colorInput = document.getElementById("st-color").value.trim();
        const sizeInput = document.getElementById("st-size").value.trim();
        const sizePrices = parseSizePriceMap(document.getElementById("st-size-prices")?.value || "");
        const taobaoUrl = (document.getElementById("st-taobao-url")?.value || "").trim();
        const isReadyStock = Boolean(document.getElementById("st-ready-stock")?.checked);
        const readyStockQty = isReadyStock ? Math.max(1, parseInt(document.getElementById("st-ready-qty")?.value, 10) || 1) : 0;
        const selectedCat = catSelect?.value || "all";
        const selectedSub = subSelect?.value || "";
        const tagRaw = document.getElementById("st-tag")?.value || "Mới tuần này|tag-new";
        const [tag, tagClass] = tagRaw.split("|");

        const variants = buildColorSizeVariants(colorInput, sizeInput);
        const categories = inferCategoriesFromName(name, selectedCat);
        const subTags = selectedSub ? [selectedSub] : [];

        if (editingProductId) {
            const idx = state.products.findIndex(p => String(p.id) === String(editingProductId));
            if (idx !== -1) {
                const prev = state.products[idx];
                const nextGallery = editableGallery.length > 0
                    ? [...editableGallery]
                    : [prev.img || `https://placehold.co/400x480/fde8e8/9b1c1c?text=${encodeURIComponent(name.slice(0, 22))}`];
                const finalImg = nextGallery[0];

                state.products[idx] = {
                    ...prev,
                    sku,
                    name,
                    price: basePrice,
                    basePrice,
                    costCNY,
                    cost,
                    sizePrices,
                    taobaoUrl, isReadyStock, readyStockQty,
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
            const nextGallery = editableGallery.length > 0 ? [...editableGallery] : [fallbackImg];
            const finalImg = nextGallery[0];

            state.products.unshift({
                id: Date.now(),
                sku,
                name,
                price: basePrice,
                basePrice,
                costCNY,
                cost,
                sizePrices,
                taobaoUrl, isReadyStock, readyStockQty,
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

        syncGalleryState([]);
        persistProducts();
        onRender();
    });

    // Lưu cấu hình Sale & hẹn giờ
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

// ============================================================================
// 8. XÓA SẢN PHẨM KHỎI KHO
// ============================================================================
export function deleteStockItem(idx, onRender) {
    const target = state.products[idx];
    if (target && String(target.id) === String(editingProductId)) {
        editingProductId = null;
    }
    state.products.splice(idx, 1);
    persistProducts();
    onRender();
}