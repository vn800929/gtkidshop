export function createDraggableImageList(container, { images = [], onChange } = {}) {
    let items = Array.isArray(images) ? [...images] : [];
    let dragIndex = null;

    function notify() {
        if (typeof onChange === "function") {
            onChange([...items]);
        }
    }

    function reorder(fromIdx, toIdx) {
        if (
            fromIdx === null ||
            toIdx === null ||
            fromIdx === toIdx ||
            fromIdx < 0 ||
            toIdx < 0 ||
            fromIdx >= items.length ||
            toIdx >= items.length
        ) {
            return;
        }
        const next = [...items];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        items = next;
        render();
        notify();
    }

    function moveStep(index, delta) {
        reorder(index, index + delta);
    }

    function removeAt(index) {
        if (index < 0 || index >= items.length) return;
        items = items.filter((_, i) => i !== index);
        render();
        notify();
    }

    function render() {
        if (!container) return;

        if (items.length === 0) {
            container.innerHTML = `<div style="font-size:12px;color:#94a3b8;">Chưa có ảnh nào.</div>`;
            return;
        }

        container.innerHTML = `
            <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">
                Kéo thả ảnh để đổi thứ tự. <strong>Ảnh #1</strong> là ảnh bìa trên shop.
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;">
                ${items
                    .map(
                        (src, idx) => `
                    <div class="gt-drag-img-item" draggable="true" data-idx="${idx}" style="position:relative;width:54px;height:66px;border-radius:6px;cursor:grab;user-select:none;transition:transform 0.12s ease,box-shadow 0.12s ease;">
                        <img src="${src}" alt="Ảnh ${idx + 1}" style="width:54px;height:66px;object-fit:cover;border-radius:6px;border:1.5px solid ${idx === 0 ? "#4ade80" : "#334155"};pointer-events:none;display:block;">
                        <button type="button" class="gt-drag-remove" data-remove-idx="${idx}" draggable="false" title="Xóa ảnh" style="position:absolute;top:-6px;right:-6px;width:16px;height:16px;border-radius:50%;border:1px solid #fca5a5;background:#991b1b;color:#fff;font-size:11px;line-height:14px;padding:0;cursor:pointer;z-index:2;">×</button>
                        <span style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);font-size:9px;font-weight:600;background:${idx === 0 ? "#16a34a" : "#1e293b"};color:${idx === 0 ? "#fff" : "#e2e8f0"};border:1px solid ${idx === 0 ? "#4ade80" : "#475569"};padding:0 4px;border-radius:4px;white-space:nowrap;pointer-events:none;">${idx === 0 ? "BÌA #1" : `#${idx + 1}`}</span>
                    </div>
                `
                    )
                    .join("")}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
                ${items
                    .map(
                        (_, idx) => `
                    <span style="display:inline-flex;align-items:center;gap:2px;font-size:10px;color:#cbd5e1;background:#0f172a;border:1px solid #334155;border-radius:4px;padding:1px 4px;">
                        <span>#${idx + 1}</span>
                        <button type="button" class="gt-move-left" data-move-idx="${idx}" ${idx === 0 ? "disabled" : ""} style="background:none;border:none;color:#93c5fd;cursor:pointer;padding:0 2px;">◀</button>
                        <button type="button" class="gt-move-right" data-move-idx="${idx}" ${idx === items.length - 1 ? "disabled" : ""} style="background:none;border:none;color:#93c5fd;cursor:pointer;padding:0 2px;">▶</button>
                    </span>
                `
                    )
                    .join("")}
            </div>
        `;

        container.querySelectorAll(".gt-drag-remove").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                removeAt(Number(btn.getAttribute("data-remove-idx")));
            });
        });

        container.querySelectorAll(".gt-move-left").forEach((btn) => {
            btn.addEventListener("click", () => {
                moveStep(Number(btn.getAttribute("data-move-idx")), -1);
            });
        });

        container.querySelectorAll(".gt-move-right").forEach((btn) => {
            btn.addEventListener("click", () => {
                moveStep(Number(btn.getAttribute("data-move-idx")), 1);
            });
        });

        container.querySelectorAll(".gt-drag-img-item").forEach((card) => {
            const idx = Number(card.getAttribute("data-idx"));

            card.addEventListener("dragstart", (e) => {
                dragIndex = idx;
                card.style.opacity = "0.45";
                card.style.cursor = "grabbing";
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(idx));
                }
            });

            card.addEventListener("dragover", (e) => {
                e.preventDefault();
                if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                if (dragIndex !== null && dragIndex !== idx) {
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
                let fromIdx = dragIndex;
                if ((fromIdx === null || Number.isNaN(fromIdx)) && e.dataTransfer) {
                    const parsed = Number(e.dataTransfer.getData("text/plain"));
                    if (!Number.isNaN(parsed)) fromIdx = parsed;
                }
                dragIndex = null;
                reorder(fromIdx, idx);
            });

            card.addEventListener("dragend", () => {
                dragIndex = null;
                card.style.opacity = "1";
                card.style.cursor = "grab";
                card.style.transform = "";
                card.style.boxShadow = "";
            });
        });
    }

    render();

    return {
        setImages(nextImages) {
            items = Array.isArray(nextImages) ? [...nextImages] : [];
            render();
        },
        getImages() {
            return [...items];
        }
    };
}