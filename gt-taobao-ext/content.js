(async () => {
  const clean = (el) => (el ? (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim() : "");

  const title =
    clean(document.querySelector('h1,[class*="mainTitle"],[class*="titleText"],[class*="ItemHeader"]')) ||
    document.title.replace(/-淘宝网|-tmall\.com天猫/g, "").trim();

  let costCNY = 0;
  const priceEls = Array.from(document.querySelectorAll('[class*="price"],[class*="Price"],[class*="rmb"]'));
  for (const el of priceEls) {
    const txt = clean(el);
    if (!txt || txt.length > 35 || !/[¥￥]?\s*\d+(\.\d{1,2})?/.test(txt)) continue;
    const m = txt.match(/(\d+(?:\.\d{1,2})?)/);
    if (m && +m[1] > 0 && +m[1] < 5000) {
      costCNY = +m[1];
      break;
    }
  }

  const sizes = new Set();
  const colors = new Set();
  const bad =
    /^(立即购买|加入购物车|收藏|客服|旺旺|进店|参数|图集|展开|收起|更多|Language|网页无障碍)$/i;
  const badWord =
    /[¥￥]|元|月|日|点|分|秒|结束|开始|活动|加购|购买|折|券|满|减|包邮|收藏|旺旺|客服|购物车|立即|下单|退货|评价|评论|买家|大家|认为|反映|觉得|发货|物流|海运|海運|直邮|直郵|合单|合單|工作天|隔日|优惠|可再享|有货|无货|缺货|推荐|发货地|快递|运费|保障|暂无评分|用户调研|商品码|桌面版/i;
  const szRe =
    /^(?:尺码|码数|身高)?\s*(\d{2,3})\s*(?:cm|码)?(?:\s*[\(（][^\)）]*[\)）])?$|^(均码|XS|S|M|L|XL|XXL|XXXL|2XL|3XL|4XL)$/i;

  const skuRoots = Array.from(
    document.querySelectorAll('[class*="sku"],[class*="Sku"],[class*="prop"],[class*="Prop"],[class*="attr"],[class*="Attr"]')
  ).filter((g) => {
    const gTxt = clean(g);
    if (/评价|评论|推荐|猜你喜欢|看了又看|热卖|排行榜/.test(gTxt)) return false;
    const rect = g.getBoundingClientRect();
    return rect.width > 120 && rect.height > 20;
  });

  for (const g of skuRoots) {
    const gTxt = clean(g);
    const hasS = /尺码|身高|码数|尺寸|体重|年龄|岁/.test(gTxt);

    Array.from(g.querySelectorAll("button,a,li,span,div"))
      .filter((el) => {
        if (el.children.length > 2) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 24 && r.height >= 16 && r.height <= 90;
      })
      .forEach((el) => {
        const txt = clean(el)
          .replace(/^[✓✔]\s*/, "")
          .trim();
        if (!txt || txt.length > 28 || bad.test(txt) || badWord.test(txt)) return;

        const sm = txt.match(szRe);
        if (sm) {
          const val = sm[1] || sm[2];
          if (/^\d{2,3}$/.test(val)) {
            const n = +val;
            if (n >= 60 && n <= 190) sizes.add(String(n));
            return;
          }
          if (val) {
            sizes.add(val.toUpperCase());
            return;
          }
        }

        const codeMatch = txt.match(/\b(70|80|90|100|110|120|130|140|150|160|170|180)\s*(?:码|cm)?\b/i);
        if (codeMatch && hasS) {
          sizes.add(codeMatch[1]);
          return;
        }

        if (!/^\d+(\.\d+)?$/.test(txt) && !/\d{2,3}\s*cm/i.test(txt) && colors.size < 30) {
          colors.add(txt);
        }
      });
  }

  const orderRank = {
    XS: 1,
    S: 2,
    M: 3,
    L: 4,
    XL: 5,
    "2XL": 6,
    XXL: 6,
    "3XL": 7,
    XXXL: 7,
    "4XL": 8
  };

  const sortedSizes = [...sizes].sort((a, b) => {
    const numA = /^\d+$/.test(a);
    const numB = /^\d+$/.test(b);
    if (numA && numB) return +a - +b;
    if (numA && !numB) return -1;
    if (!numA && numB) return 1;
    const rA = orderRank[a.toUpperCase()] || 99;
    const rB = orderRank[b.toUpperCase()] || 99;
    return rA !== rB ? rA - rB : a.localeCompare(b);
  });

  // Giữ cả ảnh .gif, .jpg, .png, .webp lớn của sản phẩm; chuẩn hóa tên đuôi file gọn sạch
  const normalizeUrl = (raw) => {
    let u = (raw || "").trim().replace(/^url\(["']?|["']?\)$/gi, "");
    if (!u || u.startsWith("data:") || u.startsWith("blob:")) return "";
    if (u.startsWith("//")) u = "https:" + u;
    if (!/^https?:\/\//i.test(u)) return "";
    if (/avatar|logo|icon|sprite|1x1|badge|tag|arrow|close|qr|qrcode/i.test(u)) return "";
    return u
      .replace(/_\d+x\d+[^./]*\.(jpg|jpeg|png|webp|gif).*$/i, ".$1")
      .replace(/_(sum|b|m|s)\.(jpg|jpeg|png|webp|gif).*$/i, ".$2")
      .replace(/(\.(jpg|jpeg|png|webp|gif))_[^./]*$/i, "$1");
  };

  const detectExt = (u) => {
    const m = u.match(/\.(jpe?g|png|webp|gif)(?=[?#]|$)/i);
    if (!m) return "jpg";
    const ext = m[1].toLowerCase();
    return ext === "jpeg" ? "jpg" : ext;
  };

  const candidates = Array.from(document.querySelectorAll("img"))
    .filter((img) => {
      if (
        img.closest(
          '[class*="comment"],[class*="rate"],[class*="review"],[class*="recommend"],[class*="guess"],[class*="nav"],[class*="header"],[class*="footer"]'
        )
      ) {
        return false;
      }
      const w = img.naturalWidth || img.width || 0;
      const h = img.naturalHeight || img.height || 0;
      if ((w > 0 && w < 200) || (h > 0 && h < 200)) return false;
      return true;
    })
    .sort((a, b) => {
      const areaA = (a.naturalWidth || a.width || 0) * (a.naturalHeight || a.height || 0);
      const areaB = (b.naturalWidth || b.width || 0) * (b.naturalHeight || b.height || 0);
      return areaB - areaA;
    });

  const images = [];
  const downloadableItems = [];
  const seenUrls = new Set();

  for (const img of candidates) {
    if (images.length >= 8) break;
    const rawUrl =
      img.getAttribute("data-src") || img.getAttribute("data-ks-lazyload") || img.getAttribute("src") || "";
    const cleanUrl = normalizeUrl(rawUrl);
    if (!cleanUrl || seenUrls.has(cleanUrl)) continue;
    seenUrls.add(cleanUrl);
    images.push(cleanUrl);

    // Nếu là .gif thì lưu đuôi .gif đúng thực tế để file mở được trên máy thay vì đổi tên sai đuôi
    downloadableItems.push({
      url: cleanUrl,
      ext: detectExt(cleanUrl)
    });
  }

  

  const payload = JSON.stringify({
    source: "GT_TAOBAO_IMPORT",
    title,
    costCNY,
    colors: [...colors],
    sizes: sortedSizes,
    images,
    url: location.href
  });

  try {
    await navigator.clipboard.writeText(payload);
  } catch {
    prompt("Copy dữ liệu:", payload);
  }

  alert(
    `✅ Đã copy dữ liệu (${colors.size} mẫu/màu, ${sortedSizes.length} size, ${images.length} ảnh, vốn ${costCNY}¥)!`
  );
})();