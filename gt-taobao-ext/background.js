chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });
  } catch (err) {
    console.error("Lỗi inject content.js:", err);
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "GT_DOWNLOAD_IMAGES" || !Array.isArray(msg.items)) return;

  (async () => {
    let savedCount = 0;

    for (let i = 0; i < msg.items.length; i++) {
      const item = msg.items[i];
      if (!item?.url) continue;

      const idx = String(i + 1).padStart(2, "0");
      const ext = item.ext === "png" ? "png" : "jpg";
      const filename = `gt_taobao_${idx}.${ext}`;

      try {
        await chrome.downloads.download({
          url: item.url,
          filename,
          saveAs: false,
          conflictAction: "overwrite"
        });
        savedCount++;
      } catch (e) {
        console.warn("Bỏ qua ảnh tải lỗi:", filename, e);
      }
    }

    sendResponse({ savedCount });
  })();

  return true;
});