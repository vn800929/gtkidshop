import { state, formatVND, persistSettings, cnyToVnd } from "./store.js";
import { getOrderShopFreeShipVND } from "./orders.js";

const DEFAULT_CN_FREIGHT_K = 20;

function findStockProductForOrder(o) {
    if (!o || !Array.isArray(state.products)) return null;
    if (o.productId != null) {
        const byId = state.products.find(p => String(p.id) === String(o.productId));
        if (byId) return byId;
    }
    const cleanOrderName = String(o.productName || "")
        .replace(/^\(Mua kèm\)\s*/i, "")
        .replace(/\s*\(\+\d+\s*món\)$/i, "")
        .trim()
        .toLowerCase();
    if (!cleanOrderName) return null;
    return state.products.find(p => String(p.name || "").trim().toLowerCase() === cleanOrderName) || null;
}

export function getOrderBaseMerchandiseCost(o) {
    if (!o || o.status === "Đã hủy") return 0;

    const qty = Math.max(1, Number(o.qty || 1));
    const cnFreightK = (o.cnFreightK === "" || o.cnFreightK == null)
        ? DEFAULT_CN_FREIGHT_K
        : Math.max(0, Number(o.cnFreightK || 0));

    // Nếu đơn đã lưu sẵn costAmount > 0 thì dùng trực tiếp
    const savedCost = Number(o.costAmount || 0);
    if (savedCost > 0) return savedCost;

    // Nếu có costCNY thì tính theo tỷ giá + cước TQ-VN (mặc định 20k/cái)
    const costCNY = Number(o.costCNY || 0);
    if (costCNY > 0) {
        return (cnyToVnd(costCNY) + cnFreightK * 1000) * qty;
    }

    // Nếu là đơn từ giỏ hàng/kho chưa lưu costAmount: dò sản phẩm trong kho mẫu
    const matchedStock = findStockProductForOrder(o);
    if (matchedStock) {
        if (Number(matchedStock.costCNY || 0) > 0) {
            return (cnyToVnd(Number(matchedStock.costCNY)) + cnFreightK * 1000) * qty;
        }
        if (Number(matchedStock.cost || 0) > 0) {
            return (Number(matchedStock.cost) + cnFreightK * 1000) * qty;
        }
    }

    // Fallback: chỉ có cước TQ-VN mặc định 20k/cái khi chưa có giá vốn gốc
    return cnFreightK * 1000 * qty;
}

export function getOrderRecognizedRevenue(o) {
    if (!o || o.status === "Đã hủy") return 0;
    const shopShipCost = getOrderShopFreeShipVND(o);
    if (o.status === "Hoàn thành") return Math.max(0, Number(o.totalAmount || 0) - shopShipCost);
    if (o.status === "Bom hàng") return Math.max(0, Number(o.deposit || 0) + Number(o.bomRecoverK || 0) * 1000 - shopShipCost);
    return Math.max(0, Number(o.deposit || 0) - shopShipCost);
}

export function getOrderRecognizedCost(o) {
    if (!o || o.status === "Đã hủy") return 0;
    const baseCost = getOrderBaseMerchandiseCost(o);
    const shopShipCost = getOrderShopFreeShipVND(o);
    if (o.status === "Bom hàng") {
        return baseCost + shopShipCost + Number(o.bomReturnShipK || 0) * 1000 + Number(o.bomSecondShipK || 0) * 1000;
    }
    return baseCost + shopShipCost;
}

export function getFilteredOrdersByMonth() {
    const monthVal = document.getElementById("filter-month")?.value || "12/2026";
    if (monthVal === "all") return state.orders;
    return state.orders.filter(o => (o.monthKey || "12/2026") === monthVal);
}

export function computeKPIs(monthOrders) {
    const validOrders = monthOrders.filter(o => o.status !== "Đã hủy");

    const ckSum = validOrders
        .filter(o => (o.paymentMethod || "").includes("Chuyển khoản") || o.paymentMethod === "CK")
        .reduce((sum, o) => sum + getOrderRecognizedRevenue(o), 0);

    const tmSum = validOrders
        .filter(o => (o.paymentMethod || "").includes("Tiền mặt") || o.paymentMethod === "TM")
        .reduce((sum, o) => sum + getOrderRecognizedRevenue(o), 0);

    const revenue = ckSum + tmSum;
    const totalCost = validOrders.reduce((sum, o) => sum + getOrderRecognizedCost(o), 0);
    const netProfit = revenue - totalCost;
    const processingCount = validOrders.filter(o => o.status !== "Hoàn thành" && o.status !== "Bom hàng").length;

    const allYearRevenue = state.orders
        .filter(o => o.status !== "Đã hủy")
        .reduce((sum, o) => sum + getOrderRecognizedRevenue(o), 0);

    const taxFree = Number(state.settings.taxFreeLimit || 0);
    const taxRate = Number(state.settings.taxRate || 0) / 100;
    const taxDue = Math.round(Math.max(0, allYearRevenue - taxFree) * taxRate);
    const remainingTaxFree = Math.max(0, taxFree - allYearRevenue);
    const profitAfterTax = netProfit - taxDue;

    return {
        revenue,
        ckSum,
        tmSum,
        totalCost,
        processingCount,
        netProfit,
        taxDue,
        allYearRevenue,
        remainingTaxFree,
        profitAfterTax
    };
}

export function renderTopDashboardHTML() {
    const monthVal = document.getElementById("filter-month")?.value || "12/2026";
    const monthLabel = monthVal === "all" ? "Tất cả kỳ" : `Tháng ${monthVal}`;
    const kpi = computeKPIs(getFilteredOrdersByMonth());

    return `
        <section class="gt-kpi-grid">
            <div class="gt-kpi-card">
                <div class="gt-kpi-top">
                    <span>Doanh thu (${monthLabel})</span>
                    <i class="fa-solid fa-dollar-sign" style="color:#60a5fa;"></i>
                </div>
                <div class="gt-kpi-value">${formatVND(kpi.revenue)}</div>
                <div class="gt-kpi-sub">
                    CK: <span class="blue">${formatVND(kpi.ckSum)}</span> • TM: <span class="amber">${formatVND(kpi.tmSum)}</span>
                </div>
            </div>

            <div class="gt-kpi-card">
                <div class="gt-kpi-top">
                    <span>Tổng vốn</span>
                    <i class="fa-solid fa-cube" style="color:#818cf8;"></i>
                </div>
                <div class="gt-kpi-value">${formatVND(kpi.totalCost)}</div>
                <div class="gt-kpi-sub">
                    Đang xử lý: <strong style="color:#e2e8f0;">${kpi.processingCount}</strong> đơn
                </div>
            </div>

            <div class="gt-kpi-card">
                <div class="gt-kpi-top">
                    <span>Lãi ròng kỳ này</span>
                    <i class="fa-regular fa-circle-check" style="color:#4ade80;"></i>
                </div>
                <div class="gt-kpi-value ${kpi.netProfit < 0 ? "negative" : ""}">${formatVND(kpi.netProfit)}</div>
                <div class="gt-kpi-sub">
                    Lãi sau thuế: <span class="${kpi.profitAfterTax < 0 ? "red" : "green"}">${formatVND(kpi.profitAfterTax)}</span>
                </div>
            </div>

            <div class="gt-kpi-card">
                <div class="gt-kpi-top">
                    <span>Thuế cần đóng (2026)</span>
                    <i class="fa-solid fa-building-columns" style="color:#fbbf24;"></i>
                </div>
                <div class="gt-kpi-value">${formatVND(kpi.taxDue)}</div>
                <div class="gt-kpi-sub">
                    DT 2026: <strong style="color:#e2e8f0;">${formatVND(kpi.allYearRevenue)}</strong> • Dư: <span class="green">${formatVND(kpi.remainingTaxFree)}</span>
                </div>
            </div>
        </section>

        <section class="gt-rate-bar">
            <div class="gt-rate-group">
                <span>1¥ =</span>
                <input type="number" class="gt-dark-input" id="set-jpy" value="${state.settings.jpyRate}">
                <span>đ</span>
                <span style="color:#334155;">|</span>
                <span>1NT$ =</span>
                <input type="number" class="gt-dark-input" id="set-twd" value="${state.settings.twdRate}">
                <span>đ</span>
                <button type="button" class="gt-tool-btn" style="padding:4px 9px;" data-action="update-settings">
                    <i class="fa-solid fa-rotate"></i> Auto
                </button>
            </div>

            <div class="gt-rate-group">
                <span>Miễn thuế/năm:</span>
                <input type="number" class="gt-dark-input wide" id="set-taxfree" value="${state.settings.taxFreeLimit}">
                <span>đ</span>
                <span>Thuế:</span>
                <input type="number" step="0.1" class="gt-dark-input" style="width:58px;" id="set-taxrate" value="${state.settings.taxRate}">
                <span>%</span>
                <span>DT 2026: <strong style="color:#e2e8f0;">${formatVND(kpi.allYearRevenue)}</strong> • Dư: <span class="green">${formatVND(kpi.remainingTaxFree)}</span></span>
            </div>
        </section>
    `;
}

export function applySettingsFromInputs(onDone) {
    state.settings.jpyRate = Number(document.getElementById("set-jpy")?.value || state.settings.jpyRate);
    state.settings.twdRate = Number(document.getElementById("set-twd")?.value || state.settings.twdRate);
    state.settings.taxFreeLimit = Number(document.getElementById("set-taxfree")?.value || state.settings.taxFreeLimit);
    state.settings.taxRate = Number(document.getElementById("set-taxrate")?.value || state.settings.taxRate);
    persistSettings();
    if (onDone) onDone();
}