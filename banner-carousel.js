import { loadBrandingConfig, getAllBranchesBanners } from "./branding-store.js";

let activeBannerTimer = null;

export function applySiteLogo(logoAreaEl = document.querySelector(".logo-area")) {
    if (!logoAreaEl) return;
    const cfg = loadBrandingConfig();
    if (cfg.logoUrl) {
        logoAreaEl.innerHTML = `<img src="${cfg.logoUrl}" alt="${cfg.brandName || "GT Kid"}" class="brand-logo-img" style="max-height:60px;max-width:240px;object-fit:contain;margin:0 auto;display:block;" />`;
    } else {
        logoAreaEl.innerHTML = `
            <h1 class="brand-logo">${cfg.brandName || "GT Kid"}</h1>
            <p class="brand-slogan">${cfg.brandSubtitle || "Kids clothing & Goods"}</p>
        `;
    }
}

export function mountCategoryBanner(containerEl = document.getElementById("category-banner"), activeCategory = "all") {
    if (!containerEl) return;
    if (activeBannerTimer) {
        clearInterval(activeBannerTimer);
        activeBannerTimer = null;
    }

    const cfg = loadBrandingConfig();
    const slides = activeCategory === "all"
        ? getAllBranchesBanners(cfg)
        : (cfg.bannersByBranch?.[activeCategory] || []);

    if (!slides.length) {
        containerEl.innerHTML = "";
        return;
    }

    let index = 0;

    function renderSlide() {
        const s = slides[index % slides.length];
        const hasImg = Boolean(s.imageUrl);

        containerEl.innerHTML = `
            <div style="position:relative;width:100%;height:100%;min-height:100%;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;background:${s.bgColor || "#f59e0b"};${hasImg ? `background-image:url('${s.imageUrl.replace(/'/g, "%27")}');background-size:cover;background-position:center;` : ""}">
                ${hasImg ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,0.22);"></div>` : ""}
                <div style="position:relative;z-index:1;padding:28px 56px;max-width:780px;width:100%;">
                    ${s.branchLabel && activeCategory === "all" ? `<div style="font-size:12px;opacity:0.92;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.6px;">Nhánh: ${s.branchLabel}</div>` : ""}
                    ${s.badge ? `<span style="display:inline-block;background:rgba(0,0,0,0.28);padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;margin-bottom:10px;">${s.badge}</span>` : ""}
                    ${!hasImg && s.title ? `<div style="font-size:32px;font-weight:900;line-height:1.2;">${s.title}</div>` : ""}
                    ${!hasImg && s.subtitle ? `<div style="font-size:16px;margin-top:8px;opacity:0.95;">${s.subtitle}</div>` : ""}
                    ${!hasImg && s.promo ? `<div style="display:inline-block;margin-top:14px;background:#fff;color:#1e293b;padding:8px 16px;border-radius:8px;font-weight:700;font-size:14px;">${s.promo}</div>` : ""}
                </div>

                ${slides.length > 1 ? `
                    <button type="button" data-bn-prev style="position:absolute;left:12px;top:50%;transform:translateY(-50%);z-index:2;width:36px;height:36px;border-radius:50%;border:none;background:rgba(15,23,42,0.55);color:#fff;cursor:pointer;font-size:18px;">‹</button>
                    <button type="button" data-bn-next style="position:absolute;right:12px;top:50%;transform:translateY(-50%);z-index:2;width:36px;height:36px;border-radius:50%;border:none;background:rgba(15,23,42,0.55);color:#fff;cursor:pointer;font-size:18px;">›</button>
                    <div style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:2;display:flex;gap:7px;">
                        ${slides.map((_, i) => `<button type="button" data-bn-dot="${i}" style="width:10px;height:10px;border-radius:50%;border:none;cursor:pointer;background:${i === index ? "#fff" : "rgba(255,255,255,0.45)"};"></button>`).join("")}
                    </div>
                ` : ""}
            </div>
        `;

        containerEl.querySelector("[data-bn-prev]")?.addEventListener("click", () => {
            index = (index - 1 + slides.length) % slides.length;
            renderSlide();
            restartTimer();
        });
        containerEl.querySelector("[data-bn-next]")?.addEventListener("click", () => {
            index = (index + 1) % slides.length;
            renderSlide();
            restartTimer();
        });
        containerEl.querySelectorAll("[data-bn-dot]").forEach((dot) => {
            dot.addEventListener("click", () => {
                index = Number(dot.dataset.bnDot);
                renderSlide();
                restartTimer();
            });
        });
    }

    function restartTimer() {
        if (activeBannerTimer) clearInterval(activeBannerTimer);
        if (slides.length > 1) {
            activeBannerTimer = setInterval(() => {
                index = (index + 1) % slides.length;
                renderSlide();
            }, cfg.autoPlayMs || 4000);
        }
    }

    renderSlide();
    restartTimer();
}

window.GTBranding = {
    applySiteLogo,
    mountCategoryBanner
};

document.addEventListener("DOMContentLoaded", () => {
    applySiteLogo();
    mountCategoryBanner(document.getElementById("category-banner"), "all");
});