import { state, persistOrders, reloadStoreFromStorage } from "./js/store.js";
import { renderTopDashboardHTML, applySettingsFromInputs } from "./js/kpi.js";
import { renderStockSectionHTML, bindStockEvents, deleteStockItem } from "./js/stock.js";
import {
    renderOrdersSectionHTML,
    renderTrashSectionHTML,
    openCreateOrderModal,
    openOrderDetailModal
} from "./js/orders.js";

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
    if (sEl) sEl.innerText = state.products.length;
    if (tEl) tEl.innerText = state.trashOrders.length;

    document.getElementById("btn-tab-stock")?.classList.toggle("active-tab", state.activeSection === "stock");
    document.getElementById("btn-tab-trash")?.classList.toggle("active-tab", state.activeSection === "trash");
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
}

function reloadAdminData() {
    reloadStoreFromStorage();
    renderAdminApp();
}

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

window.cycleThemeHint = () => renderAdminApp();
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

document.getElementById("filter-month")?.addEventListener("change", renderAdminApp);

renderAdminApp();