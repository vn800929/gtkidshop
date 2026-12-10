export const BRANDING_STORAGE_KEY = "gt_kid_site_branding_v1";

export const BRANCH_LIST = [
    { key: "new", label: "Hàng mới tuần này" },
    { key: "holiday", label: "Đồ Lễ & Tết" },
    { key: "baby", label: "Sơ sinh" },
    { key: "girls", label: "Bé gái" },
    { key: "boys", label: "Bé trai" },
    { key: "older", label: "Trẻ lớn" },
    { key: "mom-kid", label: "Đồ đôi mẹ & bé" },
    { key: "shoes", label: "Giày dép" },
    { key: "accessories", label: "Phụ kiện - Trang sức" },
    { key: "daily", label: "Đồ dùng sinh hoạt" },
    { key: "sale", label: "Góc SALE" },
    { key: "themes", label: "Bộ sưu tập theo chủ đề" }
];

export const defaultBrandingConfig = {
    brandName: "GT Kid",
    brandSubtitle: "Kids clothing & Goods",
    logoUrl: "",
    autoPlayMs: 4000,
    bannersByBranch: {
        new: [
            {
                id: "bn-new-1",
                badge: "PHONG CÁCH NHÍ XUỐNG PHỐ",
                title: "SOÁI CA NHÍ - THỜI TRANG THU ĐÔNG",
                subtitle: "Phối đồ cực chất - Đón gió đầu mùa",
                promo: "Đơn từ 1.800k giảm ngay 100k • Freeship từ 900k",
                bgColor: "#f59e0b",
                imageUrl: ""
            }
        ],
        holiday: [
            {
                id: "bn-holiday-1",
                badge: "TẾT & LỄ",
                title: "RỰC RỠ ĐỒ LỄ & TẾT CHO BÉ",
                subtitle: "Nhung đỏ, gấm xinh - Sắm diện du xuân",
                promo: "Ưu đãi set lễ cho bé từ 2 món",
                bgColor: "#e11d48",
                imageUrl: ""
            }
        ],
        baby: [
            {
                id: "bn-baby-1",
                badge: "SƠ SINH",
                title: "ÊM ÁI LÀNH TÍNH CHO BÉ SƠ SINH",
                subtitle: "Chất liệu mềm mịn, thoáng khí từng đường may",
                promo: "Tặng kèm khăn/yếm theo đơn đủ điều kiện",
                bgColor: "#0ea5e9",
                imageUrl: ""
            }
        ],
        girls: [],
        boys: [],
        older: [],
        "mom-kid": [],
        shoes: [],
        accessories: [],
        daily: [],
        sale: [
            {
                id: "bn-sale-1",
                badge: "GÓC SALE",
                title: "SĂN DEAL GÓC SALE CỰC HỜI",
                subtitle: "Số lượng có hạn - Chốt đơn sớm giữ size đẹp",
                promo: "Giảm sâu nhiều mẫu hot",
                bgColor: "#ea580c",
                imageUrl: ""
            }
        ],
        themes: []
    }
};

export function loadBrandingConfig() {
    try {
        const raw = localStorage.getItem(BRANDING_STORAGE_KEY);
        if (!raw) return structuredClone(defaultBrandingConfig);
        const parsed = JSON.parse(raw);
        return {
            ...structuredClone(defaultBrandingConfig),
            ...parsed,
            bannersByBranch: {
                ...structuredClone(defaultBrandingConfig.bannersByBranch),
                ...(parsed.bannersByBranch || {})
            }
        };
    } catch {
        return structuredClone(defaultBrandingConfig);
    }
}

export function saveBrandingConfig(config) {
    localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(config));
}

export function resetBrandingConfig() {
    const fresh = structuredClone(defaultBrandingConfig);
    saveBrandingConfig(fresh);
    return fresh;
}

export function getAllBranchesBanners(config = loadBrandingConfig()) {
    const list = [];
    for (const branch of BRANCH_LIST) {
        const items = config.bannersByBranch?.[branch.key] || [];
        items.forEach((b) => {
            list.push({
                ...b,
                branchKey: branch.key,
                branchLabel: branch.label
            });
        });
    }
    return list;
}