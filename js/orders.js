import {
    state,
    ORDER_STATUSES,
    formatVND,
    cnyToVnd,
    toMonthKey,
    generateNextOrderCode,
    persistOrders,
    parseThousandVND
} from "./store.js";
import { getFilteredOrdersByMonth, getOrderRecognizedRevenue, getOrderRecognizedCost } from "./kpi.js";

const DEFAULT_CN_FREIGHT_K = 20;

export function getOrderShopFreeShipVND(o) {
    if (!o || o.status === "Đã hủy") return 0;
    if (!o.freeShip) return 0;
    const shipK = Math.max(0, Number(o.shipFeeK || 0));
    return shipK * 1000;
}

function toLocalDatetimeInputValue(dateObj = new Date()) {
    const pad = n => String(n).padStart(2, "0");
    return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
}

function formatOrderDatetimeDisplay(raw) {
    if (!raw) return new Date().toLocaleString("vi-VN");
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleString("vi-VN");
    }
    return String(raw);
}

function splitVariantToColorAndSize(variantText) {
    const raw = String(variantText || "").trim();
    if (!raw) return { color: "", size: "Free size" };
    const parts = raw.split(/\s*-\s*/);
    if (parts.length >= 2) {
        return {
            color: parts[0].trim(),
            size: parts.slice(1).join(" - ").trim() || "Free size"
        };
    }
    if (/^size\b/i.test(raw)) {
        return { color: "", size: raw };
    }
    return { color: raw, size: "Free size" };
}

function buildVariantSelectOptions(variants = [], selectedVal = "") {
    const fallbackSizes = ["Size 66cm", "Size 73cm", "Size 80cm", "Size 90cm", "Size 100cm", "Size 110cm", "Free size"];
    const list = Array.isArray(variants) && variants.length > 0 ? variants : fallbackSizes;
    const options = list.map(v => `<option value="${String(v).replace(/"/g, "&quot;")}" ${v === selectedVal ? "selected" : ""}>${v}</option>`);
    if (selectedVal && !list.includes(selectedVal)) {
        options.unshift(`<option value="${String(selectedVal).replace(/"/g, "&quot;")}" selected>${selectedVal}</option>`);
    }
    return options.join("");
}

export function buildShippingCustomerMessage(o) {
    const waybill = (o.vnWaybill || "").trim() || "(chưa có mã)";
    if (o.freeShip) {
        return `Hàng đang giao tới mom, mã vận ${waybill} đơn đã được shop miễn phí ship, mom thanh toán nốt tiền hàng và để ý điện thoại để shipper gọi, shop cám ơn mom.`;
    }
    return `Hàng đang giao tới mom, mã vận ${waybill} mom thanh toán nốt tiền + phí ship cho shipper và để ý điện thoại để shipper gọi, shop cám ơn mom.`;
}

function getOrderRouteHint(o) {
    if (o.status === "Đang về kho" && o.cnWaybill) {
        return `TQ -> VN: ${o.cnWaybill}`;
    }
    if (o.status === "Đang giao") {
        const shipLabel = o.freeShip
            ? `Free ship (-${Number(o.shipFeeK || 0)}k)`
            : "Khách trả ship";
        return `VN -> VN: ${o.vnWaybill || "Chưa nhập"} • ${shipLabel}`;
    }
    return "";
}

async function copyTextToClipboard(text) {
    const val = String(text || "");
    if (!val) return false;
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(val);
            return true;
        }
    } catch {}

    try {
        const ta = document.createElement("textarea");
        ta.value = val;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        return ok;
    } catch {
        return false;
    }
}

export function renderOrdersSectionHTML() {
    const monthOrders = getFilteredOrdersByMonth();

    const statusCounts = { "Tất cả": monthOrders.length };
    ORDER_STATUSES.forEach(st => {
        statusCounts[st] = monthOrders.filter(o => o.status === st).length;
    });

    const pillsHTML = ["Tất cả", ...ORDER_STATUSES].map(st => {
        const cnt = statusCounts[st] || 0;
        const label = st === "Tất cả" ? `Tất cả (${cnt})` : (cnt > 0 ? `${st} (${cnt})` : st);
        const isAct = state.selectedStatusFilter === st ? "active" : "";
        return `<button type="button" class="gt-status-pill ${isAct}" data-action="filter-status" data-status="${st}">${label}</button>`;
    }).join("");

    const filteredRows = monthOrders.filter(o => {
        const matchStatus = state.selectedStatusFilter === "Tất cả" || o.status === state.selectedStatusFilter;
        const matchPay = state.selectedPaymentFilter === "ALL" ||
            (state.selectedPaymentFilter === "CK" && (o.paymentMethod || "").includes("Chuyển khoản")) ||
            (state.selectedPaymentFilter === "TM" && (o.paymentMethod || "").includes("Tiền mặt")) ||
            o.paymentMethod === state.selectedPaymentFilter;
        const q = state.searchQuery.trim().toLowerCase();
        const matchSearch = !q ||
            (o.code || "").toLowerCase().includes(q) ||
            (o.customer || "").toLowerCase().includes(q) ||
            (o.phone || "").toLowerCase().includes(q) ||
            (o.productName || "").toLowerCase().includes(q) ||
            (o.cnWaybill || "").toLowerCase().includes(q) ||
            (o.vnWaybill || "").toLowerCase().includes(q);
        return matchStatus && matchPay && matchSearch;
    });

    const tableRowsHTML = filteredRows.length > 0
        ? filteredRows.map(o => {
            const statusClass = o.status === "Đang giao" ? "status-shipping" : "";
            const statusOptions = ORDER_STATUSES.map(st =>
                `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`
            ).join("");
            const routeLine = getOrderRouteHint(o);
            const depositText = formatVND(parseThousandVND(o.deposit));
            const completedBadge = o.status === "Hoàn thành"
                ? ` <span style="color:#4ade80;font-weight:600;">• Hoàn thành</span>`
                : "";

            return `
                <tr>
                    <td>
                        <div class="gt-order-code">${o.code}</div>
                        ${routeLine ? `<div class="gt-order-route">${routeLine}</div>` : ""}
                    </td>
                    <td><div class="gt-customer-name">${o.customer}</div></td>
                    <td><span class="gt-deposit-amount">${depositText}${completedBadge}</span></td>
                    <td>
                        <div class="gt-action-cell">
                            <select class="gt-status-dropdown ${statusClass}" data-action="row-status" data-id="${o.id}">
                                ${statusOptions}
                            </select>
                            <button type="button" class="gt-btn-detail" data-action="view-order" data-id="${o.id}">Chi tiết</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="4" style="text-align:center;padding:34px;color:#94a3b8;">Chưa có đơn hàng nào. Bấm <strong>+ Lên đơn</strong> để tạo đơn mới.</td></tr>`;

    return `
        <section class="gt-filter-panel">
            <div class="gt-status-pills">${pillsHTML}</div>
            <div class="gt-search-row">
                <select class="gt-dark-select" id="filter-payment-select">
                    <option value="ALL" ${state.selectedPaymentFilter === "ALL" ? "selected" : ""}>Mọi TT</option>
                    <option value="CK" ${state.selectedPaymentFilter === "CK" ? "selected" : ""}>Chuyển khoản</option>
                    <option value="TM" ${state.selectedPaymentFilter === "TM" ? "selected" : ""}>Tiền mặt</option>
                </select>
                <input type="text" class="gt-dark-input search-wide" id="search-order-input" placeholder="Tìm mã, khách, SĐT, SP..." value="${state.searchQuery}">
            </div>
        </section>

        <section class="gt-table-card">
            <table class="gt-order-table">
                <thead>
                    <tr>
                        <th>MÃ ĐƠN</th>
                        <th>KHÁCH HÀNG</th>
                        <th>ĐÃ CỌC</th>
                        <th style="text-align:right;">TRẠNG THÁI</th>
                    </tr>
                </thead>
                <tbody>${tableRowsHTML}</tbody>
            </table>
        </section>
    `;
}

export function renderTrashSectionHTML() {
    const rows = state.trashOrders.length > 0
        ? state.trashOrders.map((o, idx) => `
            <tr>
                <td><div class="gt-order-code">${o.code}</div></td>
                <td>${o.customer}</td>
                <td>${formatVND(o.totalAmount)}</td>
                <td style="text-align:right;">
                    <button type="button" class="gt-btn-detail" data-action="restore-trash" data-index="${idx}">Khôi phục</button>
                    <button type="button" class="gt-btn-detail" style="border-color:#7f1d1d;color:#fca5a5;margin-left:6px;" data-action="delete-trash" data-index="${idx}">Xóa vĩnh viễn</button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="4" style="text-align:center;padding:30px;color:#94a3b8;">Thùng rác đang trống.</td></tr>`;

    return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <button type="button" class="gt-tool-btn" data-action="back-from-trash">
                <i class="fa-solid fa-arrow-left"></i> Quay lại đơn hàng
            </button>
            <span style="font-size:12px;color:#94a3b8;">Thùng rác (${state.trashOrders.length} đơn)</span>
        </div>

        <div class="gt-table-card">
            <table class="gt-order-table">
                <thead>
                    <tr>
                        <th>MÃ ĐƠN</th>
                        <th>KHÁCH HÀNG</th>
                        <th>TỔNG TIỀN</th>
                        <th style="text-align:right;">THAO TÁC</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderShippingRowHTML({ waybillId, waybillVal = "", freeShipId, isFreeShip = false, shipId, shipVal = "" }) {
    const isEnabled = Boolean(isFreeShip);
    return `
        <div style="display:grid;grid-template-columns:1.6fr auto 1fr;gap:8px;align-items:end;">
            <div>
                <label style="display:block;margin-bottom:4px;color:#c4b5fd;">Mã vận Việt -> Việt</label>
                <input type="text" id="${waybillId}" value="${waybillVal}" placeholder="Nhập mã vận đơn VN-VN..." style="width:100%;">
            </div>
            <label style="display:flex;align-items:center;gap:5px;height:36px;padding:0 6px;cursor:pointer;white-space:nowrap;color:#e2e8f0;font-size:12px;">
                <input type="checkbox" id="${freeShipId}" ${isEnabled ? "checked" : ""}>
                <span>Free ship</span>
            </label>
            <div>
                <label style="display:block;margin-bottom:4px;color:${isEnabled ? "#c4b5fd" : "#64748b"};">Phí ship (k đ)</label>
                <input type="number" step="any" id="${shipId}" value="${isEnabled ? (shipVal || "") : ""}" ${isEnabled ? "" : "disabled"} placeholder="${isEnabled ? "VD: 25" : "Khách trả"}" style="width:100%;opacity:${isEnabled ? "1" : "0.5"};cursor:${isEnabled ? "text" : "not-allowed"};">
            </div>
        </div>
    `;
}

function renderDetailDynamicFields(o) {
    if (o.status === "Đang về kho") {
        return `
            <div class="gt-dynamic-box">
                <label style="display:block;margin-bottom:4px;color:#93c5fd;">Mã vận Trung -> Việt (TQ-VN)</label>
                <input type="text" id="det-cn-waybill" value="${o.cnWaybill || ""}" placeholder="Nhập mã vận đơn TQ-VN..." style="width:100%;">
            </div>
        `;
    }
    if (o.status === "Đang giao") {
        const msgVal = o.customerMessage || buildShippingCustomerMessage(o);
        return `
            <div class="gt-dynamic-box">
                ${renderShippingRowHTML({
                    waybillId: "det-vn-waybill",
                    waybillVal: o.vnWaybill || "",
                    freeShipId: "det-free-ship",
                    isFreeShip: Boolean(o.freeShip),
                    shipId: "det-ship-k",
                    shipVal: o.freeShip ? (o.shipFeeK ?? "") : ""
                })}
                <div style="margin-top:8px;">
                    <label style="display:block;margin-bottom:4px;color:#94a3b8;font-size:11px;">Tin nhắn báo khách tự động:</label>
                    <textarea id="det-customer-msg" rows="2" style="width:100%;font-size:12px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:6px;">${msgVal}</textarea>
                </div>
            </div>
        `;
    }
    return "";
}

export function openOrderDetailModal(orderId, openModalFn, closeModalFn, onRender) {
    const o = state.orders.find(item => item.id === orderId);
    if (!o) return;

    const totalSell = Number(o.totalAmount || 0);
    const depositPaid = parseThousandVND(o.deposit);
    const recognizedRev = getOrderRecognizedRevenue(o);
    const recognizedCost = getOrderRecognizedCost(o);
    const pnl = recognizedRev - recognizedCost;

    let remainingDue = Math.max(0, totalSell - depositPaid);
    if (o.status === "Hoàn thành" || o.status === "Đã hủy") {
        remainingDue = 0;
    } else if (o.status === "Bom hàng") {
        remainingDue = Math.max(0, totalSell - depositPaid - Number(o.bomRecoverK || 0) * 1000);
    }

    const statusOpts = ORDER_STATUSES.map(st =>
        `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`
    ).join("");

    const bomSectionHTML = o.status === "Bom hàng"
        ? `
        <div class="gt-bom-box">
            <div class="gt-bom-header">
                <span><i class="fa-solid fa-rotate-left"></i> Xử lý bom hàng (nhập k đ):</span>
                <button type="button" class="gt-btn-liquidation" id="btn-create-liq">
                    <i class="fa-solid fa-tag"></i> Tạo đơn thanh lý
                </button>
            </div>
            <div class="gt-bom-grid">
                <input type="number" step="0.1" id="bom-recover-k" placeholder="Thu hồi (k đ)" value="${o.bomRecoverK || ""}">
                <input type="number" step="0.1" id="bom-return-k" placeholder="Ship về (k đ)" value="${o.bomReturnShipK || ""}">
                <input type="number" step="0.1" id="bom-second-k" placeholder="Ship lần 2 (k đ)" value="${o.bomSecondShipK || ""}">
            </div>
            <div style="text-align:right;">
                <button type="button" class="gt-btn-save-bom" id="btn-save-bom">Lưu bom hàng</button>
            </div>
        </div>
        `
        : "";

    const variantSummary = [o.color, o.size].filter(Boolean).join(" - ") || "Free size";

    openModalFn(
        `<span style="background:#312e81;color:#e0e7ff;padding:2px 8px;border-radius:5px;font-size:12px;">${o.code}</span> <strong style="margin-left:6px;">${o.customer}</strong> <span style="font-size:12px;color:#94a3b8;font-weight:400;">(${formatOrderDatetimeDisplay(o.createdAt)})</span>`,
        `
        <div style="margin-bottom:10px;">
            <div style="font-size:15px;font-weight:700;color:#f8fafc;">
                ${o.productName || "Sản phẩm"} <span style="color:#60a5fa;">x${o.qty || 1}</span>
            </div>
            <div style="font-size:12px;color:#94a3b8;margin-top:3px;">
                Phân loại: <strong style="color:#e2e8f0;">${variantSummary}</strong>
            </div>
        </div>

        <div style="margin-bottom:10px;">
            <label style="font-size:12px;color:#94a3b8;">Trạng thái đơn:</label>
            <select id="det-status" style="margin-left:8px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px 8px;">
                ${statusOpts}
            </select>
        </div>

        <div id="det-dynamic-fields">${renderDetailDynamicFields(o)}</div>
        ${bomSectionHTML}

        <div class="gt-detail-stats">
            <div class="gt-detail-stat-box">
                <div style="font-size:11px;color:#94a3b8;">Tổng vốn${o.freeShip && Number(o.shipFeeK || 0) > 0 ? ` (+ship ${o.shipFeeK}k)` : ""}</div>
                <div style="font-size:14px;font-weight:700;color:#f8fafc;margin-top:4px;">${formatVND(recognizedCost)}</div>
            </div>
            <div class="gt-detail-stat-box">
                <div style="font-size:11px;color:#94a3b8;">Tổng bán / Cọc</div>
                <div style="font-size:13px;font-weight:700;color:#f8fafc;margin-top:4px;">${formatVND(totalSell)} / ${formatVND(depositPaid)}</div>
            </div>
            <div class="gt-detail-stat-box highlight-green">
                <div style="font-size:11px;color:#6ee7b7;">Còn cần thu</div>
                <div style="font-size:14px;font-weight:700;color:#34d399;margin-top:4px;">${formatVND(remainingDue)}</div>
            </div>
            <div class="gt-detail-stat-box">
                <div style="font-size:11px;color:#94a3b8;">${o.status === "Hoàn thành" ? "Lãi đơn" : "Lãi theo cọc"}</div>
                <div style="font-size:14px;font-weight:700;color:${pnl < 0 ? "#f87171" : "#4ade80"};margin-top:4px;">${formatVND(pnl)}</div>
            </div>
        </div>

        <div class="gt-info-card">
            <div><span style="background:#312e81;color:#c7d2fe;padding:2px 7px;border-radius:4px;font-size:11px;">Trung -> Việt: ${o.cnWaybill || "Chưa nhập"}</span></div>
            <div style="margin-top:6px;">SĐT: <strong>${o.phone || "-"}</strong></div>
            <div>Địa chỉ: <strong>${o.address || "-"}</strong></div>
            <div>Ghi chú: <strong>${o.note || "-"}</strong></div>
        </div>

        <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;gap:14px;font-size:12px;color:#94a3b8;align-items:center;">
                <span style="cursor:pointer;color:#e2e8f0;" id="btn-copy-summary"><i class="fa-regular fa-copy"></i> Báo khách</span>
                <span id="copy-feedback-label" style="color:#4ade80;font-size:11px;"></span>
                <span style="cursor:pointer;" id="btn-print-order"><i class="fa-solid fa-print"></i> In đơn</span>
            </div>
            <button type="button" class="gt-tool-btn btn-trash" id="btn-move-trash">
                <i class="fa-regular fa-trash-can"></i> Xóa đơn
            </button>
        </div>
        `
    );

    document.getElementById("det-status")?.addEventListener("change", (e) => {
        o.status = e.target.value;
        if (o.status === "Đang giao") {
            const msg = buildShippingCustomerMessage(o);
            o.customerMessage = msg;
            copyTextToClipboard(msg);
        }
        persistOrders();
        onRender();
        openOrderDetailModal(orderId, openModalFn, closeModalFn, onRender);
    });

    const syncDetailShipping = (shouldReopenModal = false) => {
        o.cnWaybill = document.getElementById("det-cn-waybill")?.value.trim() ?? o.cnWaybill;
        o.vnWaybill = document.getElementById("det-vn-waybill")?.value.trim() ?? o.vnWaybill;

        const freeCb = document.getElementById("det-free-ship");
        const shipInp = document.getElementById("det-ship-k");
        if (freeCb) {
            const checked = Boolean(freeCb.checked);
            o.freeShip = checked;
            if (!checked) {
                o.shipFeeK = 0;
            } else if (shipInp) {
                o.shipFeeK = Math.max(0, Number(shipInp.value || 0));
            }
        }

        o.customerMessage = buildShippingCustomerMessage(o);
        persistOrders();
        onRender();

        if (shouldReopenModal) {
            openOrderDetailModal(orderId, openModalFn, closeModalFn, onRender);
        } else {
            const msgBox = document.getElementById("det-customer-msg");
            if (msgBox) msgBox.value = o.customerMessage;
        }
    };

    document.getElementById("det-cn-waybill")?.addEventListener("input", () => syncDetailShipping(false));
    document.getElementById("det-vn-waybill")?.addEventListener("input", () => {
        o.vnWaybill = document.getElementById("det-vn-waybill")?.value.trim() || "";
        o.customerMessage = buildShippingCustomerMessage(o);
        const msgBox = document.getElementById("det-customer-msg");
        if (msgBox) msgBox.value = o.customerMessage;
        persistOrders();
        onRender();
    });
    document.getElementById("det-customer-msg")?.addEventListener("input", (e) => {
        o.customerMessage = e.target.value;
        persistOrders();
    });
    document.getElementById("det-free-ship")?.addEventListener("change", () => syncDetailShipping(true));
    document.getElementById("det-ship-k")?.addEventListener("input", () => syncDetailShipping(true));

    document.getElementById("btn-save-bom")?.addEventListener("click", () => {
        o.status = "Bom hàng";
        o.bomRecoverK = Number(document.getElementById("bom-recover-k")?.value || 0);
        o.bomReturnShipK = Number(document.getElementById("bom-return-k")?.value || 0);
        o.bomSecondShipK = Number(document.getElementById("bom-second-k")?.value || 0);
        persistOrders();
        onRender();
        openOrderDetailModal(orderId, openModalFn, closeModalFn, onRender);
    });

    document.getElementById("btn-create-liq")?.addEventListener("click", () => {
        const monthYM = o.monthYM || "2026-12";
        const liqPrice = Math.max(0, Number(o.totalAmount || 0) - Number(o.deposit || 0));
        state.orders.unshift({
            ...o,
            id: "ord-" + Date.now(),
            code: generateNextOrderCode(monthYM),
            customer: `${o.customer} (Thanh lý)`,
            status: "Chờ đặt",
            deposit: 0,
            depositK: 0,
            freeShip: false,
            shipFeeK: 0,
            totalAmount: liqPrice,
            unitPriceK: liqPrice / 1000,
            note: `Hàng thanh lý từ đơn bom ${o.code}`
        });
        persistOrders();
        closeModalFn();
        onRender();
    });

    document.getElementById("btn-copy-summary")?.addEventListener("click", async () => {
        const customBoxVal = document.getElementById("det-customer-msg")?.value?.trim();
        const txt = o.status === "Đang giao"
            ? (customBoxVal || o.customerMessage || buildShippingCustomerMessage(o))
            : `Mã đơn ${o.code} - ${o.productName} (${variantSummary}) x${o.qty || 1} | Tổng: ${formatVND(o.totalAmount)} | Đã cọc: ${formatVND(o.deposit)} | Trạng thái: ${o.status}`;

        const copied = await copyTextToClipboard(txt);
        const fbEl = document.getElementById("copy-feedback-label");
        if (fbEl) {
            fbEl.innerText = copied ? "Đã copy tin nhắn!" : "Không copy được";
            setTimeout(() => {
                if (fbEl) fbEl.innerText = "";
            }, 2000);
        }
    });

    document.getElementById("btn-print-order")?.addEventListener("click", () => window.print());

    document.getElementById("btn-move-trash")?.addEventListener("click", () => {
        const idx = state.orders.findIndex(item => item.id === orderId);
        if (idx !== -1) {
            const [removed] = state.orders.splice(idx, 1);
            state.trashOrders.unshift(removed);
            persistOrders();
        }
        closeModalFn();
        onRender();
    });
}

export function openCreateOrderModal(openModalFn, closeModalFn, onRender) {
    const now = new Date();
    const fallbackMonthYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const defaultDatetime = toLocalDatetimeInputValue(now);
    const autoCode = generateNextOrderCode(fallbackMonthYM);

    const stockOptions = state.products.map((p, i) =>
        `<option value="${i}">${p.name} — Vốn CNY: ${p.costCNY || 0}¥ | Bán: ${Math.round((p.price || 0) / 1000)}k</option>`
    ).join("");

    const statusOptions = ORDER_STATUSES.map(st => `<option value="${st}">${st}</option>`).join("");

    const lblStyle = `display:flex;align-items:center;gap:4px;font-size:12px;line-height:1.25;white-space:nowrap;`;
    const inpStyle = `width:100%;height:36px;margin-top:4px;box-sizing:border-box;`;

    openModalFn(
        "Lên đơn mới",
        `
        <form id="create-order-form" style="display:flex;flex-direction:column;gap:10px;">
            <div style="display:grid;grid-template-columns:1fr 1.35fr 1.35fr;gap:8px;align-items:end;">
                <div>
                    <label style="${lblStyle}">Mã đơn</label>
                    <input type="text" id="f-code" value="${autoCode}" style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Ngày giờ lên đơn</label>
                    <input type="datetime-local" id="f-datetime" value="${defaultDatetime}" style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Khách hàng *</label>
                    <input type="text" id="f-customer" required style="${inpStyle}">
                </div>
            </div>

            <div>
                <label style="${lblStyle}">Chọn nhanh từ Kho mẫu (tự điền tên, phân loại, giá vốn ¥, giá bán)</label>
                <select id="f-stock-pick" style="${inpStyle}">
                    <option value="">-- Chọn mẫu trong kho (tùy chọn) --</option>
                    ${stockOptions}
                </select>
            </div>

            <div style="display:grid;grid-template-columns:2fr 1.5fr 0.7fr;gap:8px;align-items:end;">
                <div>
                    <label style="${lblStyle}">Sản phẩm *</label>
                    <input type="text" id="f-product" required placeholder="Tên / mã SP..." style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Phân loại (Màu - Size)</label>
                    <select id="f-variant" style="${inpStyle}">
                        ${buildVariantSelectOptions([])}
                    </select>
                </div>
                <div>
                    <label style="${lblStyle}">SL</label>
                    <input type="number" id="f-qty" min="1" value="1" style="${inpStyle}">
                </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:end;">
                <div>
                    <label style="${lblStyle}">Giá vốn/cái (¥) <span style="background:#312e81;color:#c7d2fe;padding:1px 5px;border-radius:4px;font-size:10px;">${state.settings.jpyRate}đ</span></label>
                    <input type="number" step="0.1" id="f-cost-cny" placeholder="VD: 55" style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Cước TQ/cái (k) <span style="background:#312e81;color:#c7d2fe;padding:1px 5px;border-radius:4px;font-size:10px;">mặc định 20</span></label>
                    <input type="number" step="0.1" id="f-cn-freight-k" value="${DEFAULT_CN_FREIGHT_K}" style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Giá bán/cái (k) <span style="background:#451a03;color:#fbbf24;padding:1px 5px;border-radius:4px;font-size:10px;">Sale</span></label>
                    <input type="number" step="any" id="f-price-k" placeholder="VD: 450" style="${inpStyle}">
                </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;align-items:end;">
                <div>
                    <label style="${lblStyle}">Đã cọc (k đ) <span style="background:#064e3b;color:#6ee7b7;padding:1px 5px;border-radius:4px;font-size:10px;">50% bán</span></label>
                    <input type="number" step="any" id="f-deposit-k" placeholder="Tự tính 50% tổng bán" style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Thu hồi bom (k đ)</label>
                    <input type="number" step="any" id="f-bom-recover-k" style="${inpStyle}">
                </div>
            </div>

            <div id="f-live-summary" style="background:#1e1b4b;border:1px solid #3730a3;border-radius:7px;padding:8px 12px;font-size:12px;display:flex;justify-content:space-between;color:#e0e7ff;">
                <span>Tổng vốn: <strong>0đ</strong></span>
                <span>Tổng bán: <strong>0đ</strong> • Cọc: <strong>0đ</strong></span>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:end;">
                <div>
                    <label style="${lblStyle}">Trạng thái</label>
                    <select id="f-status" style="${inpStyle}">${statusOptions}</select>
                </div>
                <div>
                    <label style="${lblStyle}">Thanh toán</label>
                    <select id="f-payment" style="${inpStyle}">
                        <option value="Chuyển khoản">Chuyển khoản</option>
                        <option value="Tiền mặt">Tiền mặt</option>
                    </select>
                </div>
            </div>

            <div id="f-status-extra"></div>

            <div>
                <label style="${lblStyle}">Mã vận Trung -> Việt</label>
                <input type="text" id="f-cn-waybill" style="${inpStyle}">
            </div>

            <div>
                <label style="${lblStyle}">Link Facebook khách</label>
                <input type="text" id="f-fb" placeholder="https://facebook.com/... hoặc fb.com/..." style="${inpStyle}">
            </div>

            <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;align-items:end;">
                <div>
                    <label style="${lblStyle}">SĐT</label>
                    <input type="text" id="f-phone" placeholder="09..." style="${inpStyle}">
                </div>
                <div>
                    <label style="${lblStyle}">Địa chỉ</label>
                    <input type="text" id="f-address" placeholder="Số nhà, đường, xã/phường, tỉnh/TP..." style="${inpStyle}">
                </div>
            </div>

            <div>
                <label style="${lblStyle}">Ghi chú</label>
                <input type="text" id="f-note" placeholder="Ghi chú riêng cho đơn..." style="${inpStyle}">
            </div>

            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
                <button type="button" class="gt-tool-btn" id="btn-cancel-order">Hủy</button>
                <button type="submit" class="gt-tool-btn btn-create-order">Lưu đơn</button>
            </div>
        </form>
        `
    );

    let isDepositManuallyEdited = false;

    const formatCompactK = (vndAmount) => {
        const kVal = vndAmount / 1000;
        if (!Number.isFinite(kVal) || kVal <= 0) return "";
        return Number.isInteger(kVal) ? String(kVal) : kVal.toFixed(1).replace(/\.0$/, "");
    };

    const getMonthFromDatetimeInput = () => {
        const dtRaw = document.getElementById("f-datetime")?.value || defaultDatetime;
        const dtObj = new Date(dtRaw);
        if (!Number.isNaN(dtObj.getTime())) {
            return `${dtObj.getFullYear()}-${String(dtObj.getMonth() + 1).padStart(2, "0")}`;
        }
        return fallbackMonthYM;
    };

    const recalc = () => {
        const qty = Math.max(1, Number(document.getElementById("f-qty")?.value || 1));
        const costCNY = Number(document.getElementById("f-cost-cny")?.value || 0);
        const costVndPerUnit = cnyToVnd(costCNY);
        const cnFreightRaw = document.getElementById("f-cn-freight-k")?.value;
        const cnFreightK = cnFreightRaw === "" ? DEFAULT_CN_FREIGHT_K : Number(cnFreightRaw || 0);
        const priceVndPerUnit = parseThousandVND(document.getElementById("f-price-k")?.value);

        const totalCostVND = (costVndPerUnit + cnFreightK * 1000) * qty;
        const totalSellVND = priceVndPerUnit * qty;

        const depositInput = document.getElementById("f-deposit-k");
        if (depositInput && !isDepositManuallyEdited) {
            const halfSellVND = Math.round((totalSellVND * 0.5) / 1000) * 1000;
            depositInput.value = formatCompactK(halfSellVND);
        }

        const depositVnd = parseThousandVND(depositInput?.value);

        const sumEl = document.getElementById("f-live-summary");
        if (sumEl) {
            sumEl.innerHTML = `
                <span>Tổng vốn: <strong>${formatVND(totalCostVND)}</strong> (${costCNY}¥ + ${cnFreightK}k/cái)</span>
                <span>Tổng bán: <strong>${formatVND(totalSellVND)}</strong> • Cọc: <strong>${formatVND(depositVnd)}</strong></span>
            `;
        }
    };

    recalc();

    ["f-qty", "f-cost-cny", "f-cn-freight-k", "f-price-k"].forEach(id => {
        document.getElementById(id)?.addEventListener("input", recalc);
    });

    document.getElementById("f-deposit-k")?.addEventListener("input", (e) => {
        const val = String(e.target.value || "").trim();
        isDepositManuallyEdited = val !== "";
        const qty = Math.max(1, Number(document.getElementById("f-qty")?.value || 1));
        const costCNY = Number(document.getElementById("f-cost-cny")?.value || 0);
        const cnFreightRaw = document.getElementById("f-cn-freight-k")?.value;
        const cnFreightK = cnFreightRaw === "" ? DEFAULT_CN_FREIGHT_K : Number(cnFreightRaw || 0);
        const priceVndPerUnit = parseThousandVND(document.getElementById("f-price-k")?.value);
        const totalCostVND = (cnyToVnd(costCNY) + cnFreightK * 1000) * qty;
        const totalSellVND = priceVndPerUnit * qty;
        const depositVnd = parseThousandVND(val);

        const sumEl = document.getElementById("f-live-summary");
        if (sumEl) {
            sumEl.innerHTML = `
                <span>Tổng vốn: <strong>${formatVND(totalCostVND)}</strong> (${costCNY}¥ + ${cnFreightK}k/cái)</span>
                <span>Tổng bán: <strong>${formatVND(totalSellVND)}</strong> • Cọc: <strong>${formatVND(depositVnd)}</strong></span>
            `;
        }
    });

    document.getElementById("f-datetime")?.addEventListener("change", () => {
        const m = getMonthFromDatetimeInput();
        const c = document.getElementById("f-code");
        if (c && /^\d{4}-\d{2}$/.test(m)) {
            c.value = generateNextOrderCode(m);
        }
    });

    document.getElementById("f-stock-pick")?.addEventListener("change", (e) => {
        if (e.target.value === "") return;
        const p = state.products[Number(e.target.value)];
        if (!p) return;
        isDepositManuallyEdited = false;
        document.getElementById("f-product").value = p.name || "";
        document.getElementById("f-cost-cny").value = p.costCNY || (p.cost ? Number((p.cost / Number(state.settings.jpyRate || 3890)).toFixed(1)) : "");
        document.getElementById("f-price-k").value = ((p.price || 0) / 1000) || "";

        const varSelect = document.getElementById("f-variant");
        if (varSelect) {
            varSelect.innerHTML = buildVariantSelectOptions(p.variants, (p.variants || [])[0] || "");
        }
        recalc();
    });

    const bindCreateShippingEvents = () => {
        const freeCb = document.getElementById("f-extra-free-ship");
        const shipInp = document.getElementById("f-extra-ship-k");
        const waybillInp = document.getElementById("f-extra-vn-waybill");
        const msgBox = document.getElementById("f-shipping-msg");

        const updateMsgAndState = () => {
            const isFree = Boolean(freeCb?.checked);
            if (shipInp) {
                shipInp.disabled = !isFree;
                shipInp.style.opacity = isFree ? "1" : "0.5";
                shipInp.style.cursor = isFree ? "text" : "not-allowed";
                shipInp.placeholder = isFree ? "VD: 25" : "Khách trả";
                if (!isFree) shipInp.value = "";
            }
            if (msgBox) {
                msgBox.value = buildShippingCustomerMessage({
                    vnWaybill: waybillInp?.value || "",
                    freeShip: isFree
                });
            }
        };

        waybillInp?.addEventListener("input", updateMsgAndState);
        freeCb?.addEventListener("change", updateMsgAndState);
        shipInp?.addEventListener("input", updateMsgAndState);
        updateMsgAndState();
    };

    document.getElementById("f-status")?.addEventListener("change", () => {
        const st = document.getElementById("f-status")?.value;
        const extraEl = document.getElementById("f-status-extra");
        if (!extraEl) return;
        if (st === "Đang về kho") {
            extraEl.innerHTML = `
                <div class="gt-dynamic-box">
                    <label style="display:block;margin-bottom:4px;color:#93c5fd;">Đang về kho — Mã vận TQ-VN</label>
                    <input type="text" id="f-extra-tq-vn" style="width:100%;">
                </div>
            `;
            document.getElementById("f-extra-tq-vn")?.addEventListener("input", (ev) => {
                document.getElementById("f-cn-waybill").value = ev.target.value;
            });
        } else if (st === "Đang giao") {
            extraEl.innerHTML = `
                <div class="gt-dynamic-box">
                    ${renderShippingRowHTML({
                        waybillId: "f-extra-vn-waybill",
                        waybillVal: "",
                        freeShipId: "f-extra-free-ship",
                        isFreeShip: false,
                        shipId: "f-extra-ship-k",
                        shipVal: ""
                    })}
                    <div style="margin-top:8px;">
                        <label style="display:block;margin-bottom:4px;color:#94a3b8;font-size:11px;">Tin nhắn báo khách:</label>
                        <textarea id="f-shipping-msg" rows="2" style="width:100%;font-size:12px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:6px;"></textarea>
                    </div>
                </div>
            `;
            bindCreateShippingEvents();
        } else {
            extraEl.innerHTML = "";
        }
    });

    document.getElementById("btn-cancel-order")?.addEventListener("click", closeModalFn);

    document.getElementById("create-order-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const dtRaw = document.getElementById("f-datetime")?.value || defaultDatetime;
        const monthYM = getMonthFromDatetimeInput();

        const qty = Math.max(1, Number(document.getElementById("f-qty").value || 1));
        const costCNY = Number(document.getElementById("f-cost-cny").value || 0);
        const cnFreightRaw = document.getElementById("f-cn-freight-k").value;
        const cnFreightK = cnFreightRaw === "" ? DEFAULT_CN_FREIGHT_K : Number(cnFreightRaw || 0);

        const unitPriceVND = parseThousandVND(document.getElementById("f-price-k").value);
        const depositVND = parseThousandVND(document.getElementById("f-deposit-k").value);
        const bomRecoverVND = parseThousandVND(document.getElementById("f-bom-recover-k").value);

        const chosenVariant = document.getElementById("f-variant")?.value || "";
        const { color: parsedColor, size: parsedSize } = splitVariantToColorAndSize(chosenVariant);

        const statusVal = document.getElementById("f-status").value;
        const vnWaybillVal = document.getElementById("f-extra-vn-waybill")?.value.trim() || "";
        const freeShipVal = Boolean(document.getElementById("f-extra-free-ship")?.checked);
        const shipFeeKVal = freeShipVal ? Math.max(0, Number(document.getElementById("f-extra-ship-k")?.value || 0)) : 0;

        const totalAmount = unitPriceVND * qty;
        const costAmount = (cnyToVnd(costCNY) + cnFreightK * 1000) * qty;

        const newOrder = {
            id: "ord-" + Date.now(),
            code: (document.getElementById("f-code").value || "").trim() || generateNextOrderCode(monthYM),
            monthYM,
            monthKey: toMonthKey(monthYM),
            customer: document.getElementById("f-customer").value.trim(),
            productName: document.getElementById("f-product").value.trim(),
            size: parsedSize,
            color: parsedColor,
            qty,
            costCNY,
            cnFreightK,
            shipFeeK: shipFeeKVal,
            freeShip: freeShipVal,
            unitPriceK: unitPriceVND / 1000,
            depositK: depositVND / 1000,
            bomRecoverK: bomRecoverVND / 1000,
            bomReturnShipK: 0,
            bomSecondShipK: 0,
            totalAmount,
            costAmount,
            deposit: depositVND,
            paymentMethod: document.getElementById("f-payment").value,
            cnWaybill: document.getElementById("f-cn-waybill").value.trim(),
            vnWaybill: vnWaybillVal,
            fbLink: document.getElementById("f-fb").value.trim(),
            phone: document.getElementById("f-phone").value.trim(),
            address: document.getElementById("f-address").value.trim(),
            note: document.getElementById("f-note").value.trim(),
            status: statusVal,
            createdAt: dtRaw,
            customerMessage: buildShippingCustomerMessage({ vnWaybill: vnWaybillVal, freeShip: freeShipVal })
        };

        state.orders.unshift(newOrder);
        if (statusVal === "Đang giao") {
            copyTextToClipboard(newOrder.customerMessage);
        }

        persistOrders();
        closeModalFn();
        state.activeSection = "orders";
        onRender();
    });
    const productRef = (state.products || []).find(p => p.sku === item.sku);
const taobaoHref = item.taobaoUrl || productRef?.taobaoUrl || "";
const taobaoBtnHTML = taobaoHref
    ? `<a href="${taobaoHref}" target="_blank" rel="noopener noreferrer" style="margin-left:8px;font-size:11px;color:#38bdf8;text-decoration:underline;">Mở Taobao ↗</a>`
    : "";
}