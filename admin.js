import { state, persistOrders, reloadStoreFromStorage } from "./js/store.js";
import { renderTopDashboardHTML, applySettingsFromInputs } from "./js/kpi.js";
import { renderStockSectionHTML, bindStockEvents, deleteStockItem } from "./js/stock.js";
import {
    renderOrdersSectionHTML,
    renderTrashSectionHTML,
    openCreateOrderModal,
    openOrderDetailModal
} from "./js/orders.js";

const GT_ADMIN_THEME_KEY = "gt_kid_admin_theme";
const THEME_MODES = ["auto", "light", "dark"];
const systemDarkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function openInfoModal(title, htmlContent) {
    document.getElementById("modal-title").innerHTML = title;
    document.getElementById("modal-body").innerHTML = htmlContent;
    document.getElementById("info-modal").classList.add("show");
}

function closeInfoModal() {
    document.getElementById("info-modal")?.classList.remove("show");
}

function updateTopCounters() {
    const sEl = document.getElementById("count-stock");
    const tEl = document.getElementById("count-trash");
    if (sEl) sEl.innerText = Array.isArray(state.products) ? state.products.length : 0;
    if (tEl) tEl.innerText = Array.isArray(state.trashOrders) ? state.trashOrders.length : 0;

    document.getElementById("btn-tab-stock")?.classList.toggle("active-tab", state.activeSection === "stock");
    document.getElementById("btn-tab-trash")?.classList.toggle("active-tab", state.activeSection === "trash");
}

// --- 1. CHẾ ĐỘ SÁNG / TỐI 3 TRẠNG THÁI: AUTO -> SÁNG -> TỐI ---
function getSavedThemeMode() {
    try {
        const raw = localStorage.getItem(GT_ADMIN_THEME_KEY);
        if (THEME_MODES.includes(raw)) return raw;
    } catch {}
    return "auto";
}

function resolveEffectiveAdminTheme(mode) {
    if (mode === "light") return "light";
    if (mode === "dark") return "dark";
    return systemDarkQuery && !systemDarkQuery.matches ? "light" : "dark";
}

function findThemeButton() {
    return document.querySelector("[data-theme-toggle='1']")
        || Array.from(document.querySelectorAll("button, a")).find(el => {
            const txt = (el.textContent || "").trim();
            return /^(auto|sáng|tối)(\s*\(.*\))?$/i.test(txt) || /auto\s*(sáng|tối)/i.test(txt);
        });
}

function updateThemeButtonUI(mode, effectiveTheme) {
    const btn = findThemeButton();
    if (!btn) return;
    if (mode === "auto") {
        btn.innerHTML = `<i class="fa-solid fa-desktop"></i> Auto (${effectiveTheme === "light" ? "Sáng" : "Tối"})`;
        btn.title = "Tự động theo hệ thống - Bấm để chuyển sang Sáng";
    } else if (mode === "light") {
        btn.innerHTML = `<i class="fa-solid fa-sun"></i> Sáng`;
        btn.title = "Đang ở chế độ Sáng - Bấm để chuyển sang Tối";
    } else {
        btn.innerHTML = `<i class="fa-solid fa-moon"></i> Tối`;
        btn.title = "Đang ở chế độ Tối - Bấm để chuyển sang Auto";
    }
}

function applyAdminTheme(mode = getSavedThemeMode(), save = true) {
    const validMode = THEME_MODES.includes(mode) ? mode : "auto";
    const effective = resolveEffectiveAdminTheme(validMode);
    const isLight = effective === "light";

    document.body.classList.toggle("gt-dark-admin", !isLight);
    document.body.classList.toggle("gt-light-admin", isLight);

    if (save) {
        try {
            localStorage.setItem(GT_ADMIN_THEME_KEY, validMode);
        } catch {}
    }

    updateThemeButtonUI(validMode, effective);
}

function cycleAdminThemeMode() {
    const current = getSavedThemeMode();
    const nextMode = THEME_MODES[(THEME_MODES.indexOf(current) + 1) % THEME_MODES.length];
    applyAdminTheme(nextMode, true);
}

if (systemDarkQuery && typeof systemDarkQuery.addEventListener === "function") {
    systemDarkQuery.addEventListener("change", () => {
        if (getSavedThemeMode() === "auto") {
            applyAdminTheme("auto", false);
        }
    });
}

// --- 2. NÚT LÀM MỚI DỮ LIỆU ---
function showReloadFeedback() {
    const btn = document.getElementById("btn-reload-data");
    const icon = btn?.querySelector("i");
    if (icon) {
        icon.style.transition = "transform 0.35s ease";
        icon.style.transform = "rotate(360deg)";
        setTimeout(() => {
            icon.style.transition = "none";
            icon.style.transform = "rotate(0deg)";
        }, 380);
    }

    const header = document.querySelector(".gt-admin-header");
    if (!header) return;
    let badge = document.getElementById("gt-reload-toast");
    if (!badge) {
        badge = document.createElement("span");
        badge.id = "gt-reload-toast";
        badge.style.fontSize = "12px";
        badge.style.color = "#34d399";
        badge.style.marginLeft = "8px";
        header.appendChild(badge);
    }
    const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    badge.textContent = `Đã làm mới ${nowStr}`;
}

function reloadAdminData() {
    if (typeof reloadStoreFromStorage === "function") {
        reloadStoreFromStorage();
    }

    try {
        const rawOrders = JSON.parse(localStorage.getItem("gt_kid_orders") || "[]");
        if (Array.isArray(rawOrders) && typeof state === "object" && state) {
            const activeOrders = rawOrders.filter(o => o && !o.deleted && !o.isDeleted);
            const trashedOrders = rawOrders.filter(o => o && (o.deleted || o.isDeleted));

            if (Array.isArray(state.orders)) {
                state.orders.length = 0;
                state.orders.push(...activeOrders);
            } else {
                state.orders = activeOrders;
            }

            if (Array.isArray(state.trashOrders)) {
                state.trashOrders.length = 0;
                state.trashOrders.push(...trashedOrders);
            }
        }
    } catch {}

    renderAdminApp();
    showReloadFeedback();
}

// --- 3. NÚT AUTO TỶ GIÁ ---
function showRateStatusMessage(text, isWarning = false) {
    const rateBar = document.querySelector(".gt-rate-bar") || document.getElementById("set-twd")?.closest("div");
    if (!rateBar) return;

    let statusEl = document.getElementById("gt-rate-auto-status");
    if (!statusEl) {
        statusEl = document.createElement("div");
        statusEl.id = "gt-rate-auto-status";
        statusEl.style.fontSize = "12px";
        statusEl.style.marginTop = "6px";
        rateBar.insertAdjacentElement("afterend", statusEl);
    }

    statusEl.style.color = isWarning ? "#f59e0b" : "#10b981";
    statusEl.textContent = text;
}

async function fetchRatesFromSources() {
    try {
        const resCny = await fetch("https://open.er-api.com/v6/latest/CNY");
        const resTwd = await fetch("https://open.er-api.com/v6/latest/TWD");
        if (resCny.ok && resTwd.ok) {
            const dCny = await resCny.json();
            const dTwd = await resTwd.json();
            const cnyVnd = Number(dCny?.rates?.VND);
            const twdVnd = Number(dTwd?.rates?.VND);
            if (cnyVnd > 0 && twdVnd > 0) {
                return {
                    cnyToVnd: Math.round(cnyVnd),
                    twdToVnd: Math.round(twdVnd),
                    source: "ER-API"
                };
            }
        }
    } catch {}

    try {
        const [r1, r2] = await Promise.all([
            fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/cny.json"),
            fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/twd.json")
        ]);
        if (r1.ok && r2.ok) {
            const j1 = await r1.json();
            const j2 = await r2.json();
            const cnyVnd = Number(j1?.cny?.vnd);
            const twdVnd = Number(j2?.twd?.vnd);
            if (cnyVnd > 0 && twdVnd > 0) {
                return {
                    cnyToVnd: Math.round(cnyVnd),
                    twdToVnd: Math.round(twdVnd),
                    source: "Currency-API"
                };
            }
        }
    } catch {}

    return null;
}

async function autoFetchExchangeRates(btnEl) {
    const originalHTML = btnEl ? btnEl.innerHTML : "";
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang lấy...`;
    }

    const allInputs = Array.from(document.querySelectorAll("input"));
    const jpyOrCnyInput =
        document.getElementById("set-jpy") ||
        document.getElementById("rate-cny-vnd") ||
        allInputs.find(inp => /jpy|cny|¥/i.test(inp.id + " " + inp.name + " " + inp.placeholder + " " + (inp.parentElement?.textContent || ""))) ||
        allInputs[0];

    const twdInput =
        document.getElementById("set-twd") ||
        document.getElementById("rate-twd-vnd") ||
        allInputs.find(inp => inp !== jpyOrCnyInput && /twd|nt\$/i.test(inp.id + " " + inp.name + " " + inp.placeholder + " " + (inp.parentElement?.textContent || ""))) ||
        allInputs[1];

    const fetched = await fetchRatesFromSources();
    const nowTime = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    if (fetched) {
        if (jpyOrCnyInput) {
            jpyOrCnyInput.value = fetched.cnyToVnd;
            jpyOrCnyInput.dispatchEvent(new Event("input", { bubbles: true }));
            jpyOrCnyInput.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (twdInput) {
            twdInput.value = fetched.twdToVnd;
            twdInput.dispatchEvent(new Event("input", { bubbles: true }));
            twdInput.dispatchEvent(new Event("change", { bubbles: true }));
        }
        showRateStatusMessage(
            `Đã cập nhật lúc ${nowTime} (${fetched.source}): 1¥/CNY ≈ ${fetched.cnyToVnd.toLocaleString("vi-VN")}đ • 1NT$ ≈ ${fetched.twdToVnd.toLocaleString("vi-VN")}đ`,
            false
        );
    } else {
        const fallbackCny = Number(jpyOrCnyInput?.value) || 3890;
        const fallbackTwd = Number(twdInput?.value) || 786;
        if (jpyOrCnyInput) jpyOrCnyInput.value = fallbackCny;
        if (twdInput) twdInput.value = fallbackTwd;
        showRateStatusMessage(
            `Không lấy được tỷ giá tự động lúc ${nowTime} — giữ nguyên (${fallbackCny.toLocaleString("vi-VN")}đ / ${fallbackTwd.toLocaleString("vi-VN")}đ).`,
            true
        );
    }

    if (typeof applySettingsFromInputs === "function") {
        applySettingsFromInputs(renderAdminApp);
    } else {
        renderAdminApp();
    }

    if (btnEl) {
        btnEl.disabled = false;
        btnEl.innerHTML = originalHTML || `<i class="fa-solid fa-rotate"></i> Auto`;
    }
}

// --- GẮN SỰ KIỆN CHO CÁC NÚT TRÊN THANH CÔNG CỤ & TỶ GIÁ ---
function bindAdminQuickActions() {
    const themeBtn = findThemeButton();
    if (themeBtn && !themeBtn.dataset.boundAutoTheme) {
        themeBtn.dataset.boundAutoTheme = "1";
        themeBtn.dataset.themeToggle = "1";
        themeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            cycleAdminThemeMode();
        });
    }
    applyAdminTheme(getSavedThemeMode(), false);

    const allBtns = Array.from(document.querySelectorAll("button, a, [role='button']"));
    const exportBtn = allBtns.find(el => /xuất\s*excel|export/i.test(el.textContent || ""));
    const refreshBtn =
        document.getElementById("btn-reload-data") ||
        allBtns.find(el => {
            if (el === themeBtn) return false;
            const meta = `${el.id || ""} ${el.className || ""} ${el.title || ""} ${el.getAttribute("aria-label") || ""}`;
            const hasIcon = Boolean(el.querySelector("svg, i, img"));
            const txt = (el.textContent || "").trim();
            return /reload|refresh|lam-moi|làm mới/i.test(meta) || (hasIcon && txt === "");
        }) ||
        (exportBtn && exportBtn.nextElementSibling && ["BUTTON", "A"].includes(exportBtn.nextElementSibling.tagName)
            ? exportBtn.nextElementSibling
            : null);

    if (refreshBtn && !refreshBtn.dataset.boundRefresh) {
        refreshBtn.dataset.boundRefresh = "1";
        refreshBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            reloadAdminData();
        });
    }

    const rateAutoBtn = allBtns.find(btn => {
        if (btn === themeBtn || btn === refreshBtn) return false;
        const txt = (btn.textContent || "").trim();
        return /^auto$/i.test(txt);
    });

    if (rateAutoBtn && !rateAutoBtn.dataset.boundRateAuto) {
        rateAutoBtn.dataset.boundRateAuto = "1";
        rateAutoBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            autoFetchExchangeRates(rateAutoBtn);
        });
    }
}

function renderAdminApp() {
    updateTopCounters();
    const container = document.getElementById("gt-admin-content");
    if (!container) return;

    const topDashboardHTML = state.activeSection === "orders" ? renderTopDashboardHTML() : "";

    let bodyHTML = "";
    if (state.activeSection === "orders") {
        bodyHTML = renderOrdersSectionHTML();
    } else if (state.activeSection === "stock") {
        bodyHTML = renderStockSectionHTML();
    } else if (state.activeSection === "trash") {
        bodyHTML = renderTrashSectionHTML();
    }

    container.innerHTML = topDashboardHTML + bodyHTML;

    if (state.activeSection === "stock") {
        bindStockEvents(renderAdminApp, () => {
            state.activeSection = "orders";
            renderAdminApp();
        });
    }

    document.getElementById("filter-payment-select")?.addEventListener("change", (e) => {
        state.selectedPaymentFilter = e.target.value;
        renderAdminApp();
    });

    document.getElementById("search-order-input")?.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderAdminApp();
    });

    document.getElementById("filter-month")?.addEventListener("change", renderAdminApp);

    bindAdminQuickActions();
}

window.renderAdminApp = renderAdminApp;
window.reloadOrdersData = reloadAdminData;

window.switchAdminSection = (sec) => {
    state.activeSection = sec;
    renderAdminApp();
};

window.openCreateOrderModal = () => {
    openCreateOrderModal(openInfoModal, closeInfoModal, renderAdminApp);
};

window.exportOrdersCSV = () => {
    const rows = [
        ["Ma don", "Khach hang", "San pham", "Size", "Mau", "SL", "Tong ban", "Da coc", "Trang thai", "Ma TQ-VN", "Ma VN-VN"],
        ...state.orders.map(o => [o.code, o.customer, o.productName, o.size, o.color, o.qty, o.totalAmount, o.deposit, o.status, o.cnWaybill, o.vnWaybill])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + rows.map(r => r.map(c => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "don_hang_shop_gau_tao.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

window.cycleThemeHint = () => {
    cycleAdminThemeMode();
};

window.closeInfoModal = (event, forceClose) => {
    if (forceClose || (event && event.target.id === "info-modal")) {
        closeInfoModal();
    }
};

document.getElementById("btn-reload-data")?.addEventListener("click", reloadAdminData);

document.getElementById("gt-admin-content")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "update-settings") {
        applySettingsFromInputs(renderAdminApp);
    } else if (action === "filter-status") {
        state.selectedStatusFilter = btn.dataset.status;
        renderAdminApp();
    } else if (action === "view-order") {
        openOrderDetailModal(btn.dataset.id, openInfoModal, closeInfoModal, renderAdminApp);
    } else if (action === "delete-stock") {
        deleteStockItem(Number(btn.dataset.index), renderAdminApp);
    } else if (action === "back-from-trash") {
        state.activeSection = "orders";
        renderAdminApp();
    } else if (action === "reload-data") {
        reloadAdminData();
    } else if (action === "restore-trash") {
        const [item] = state.trashOrders.splice(Number(btn.dataset.index), 1);
        if (item) state.orders.unshift(item);
        persistOrders();
        renderAdminApp();
    } else if (action === "delete-trash") {
        state.trashOrders.splice(Number(btn.dataset.index), 1);
        persistOrders();
        renderAdminApp();
    }
});

document.getElementById("gt-admin-content")?.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-action='row-status']");
    if (sel) {
        const target = state.orders.find(o => o.id === sel.dataset.id);
        if (!target) return;
        target.status = sel.value;
        persistOrders();
        renderAdminApp();
        if (["Đang về kho", "Đang giao", "Bom hàng"].includes(sel.value)) {
            openOrderDetailModal(sel.dataset.id, openInfoModal, closeInfoModal, renderAdminApp);
        }
        return;
    }

    if (["set-jpy", "set-twd", "set-taxfree", "set-taxrate"].includes(e.target.id)) {
        applySettingsFromInputs(renderAdminApp);
    }
});

renderAdminApp();