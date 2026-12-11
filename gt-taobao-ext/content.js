(async () => {
  const clean = (el) => (el ? (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim() : "");

  const title =
    clean(document.querySelector('h1,[class*="mainTitle"],[class*="titleText"]')) ||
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
  const bad = /[¥￥]|元|月|日|点|分|秒|结束|开始|活动|加购|购买|折|券|满|减|包邮|收藏|旺旺|客服|购物车|立即|下单|退货|评价|评论|买家|大家|认为|反映|觉得|发货|物流|海运|海運|直邮|直郵|合单|合單|工作天|隔日|优惠|可再享|有货|无货|缺货|推荐|身高|尺码|颜色|分类|款式|库存|件|已收|收到/i;
  const szRe = /^(?:尺码|码数)?\s*(\d{2,3})\s*(?:cm|码)?$|^(均码|S|M|L|XL|XXL|XXXL)$/i;

  document.querySelectorAll('[class*="sku"],[class*="Sku"],[class*="prop"],[class*="Prop"]').forEach((g) => {
    const gTxt = clean(g);
    if (/评价|评论|推荐|猜你喜欢|看了又看/.test(gTxt)) return;
    const hasC = /颜色|花色|色系|款式|分类/.test(gTxt);
    const hasS = /尺码|身高|码数|尺寸/.test(gTxt);
    if (!hasC && !hasS) return;

    Array.from(g.querySelectorAll("button,a,li,span,div"))
      .filter((el) => el.children.length <= 1)
      .forEach((el) => {
        const txt = clean(el).replace(/^[✓✔]\s*/, "").trim();
        if (!txt || txt.length > 14 || bad.test(txt) || /^\d+(\.\d+)?$/.test(txt)) return;
        const sm = txt.match(szRe);
        if (sm && hasS) sizes.add(sm[1] || sm[2]);
        else if (hasC && !/\d{2,3}\s*cm/i.test(txt) && colors.size < 12) colors.add(txt);
      });
  });

  const sortedSizes = [...sizes].sort((a, b) =>
    /^\d+$/.test(a) && /^\d+$/.test(b) ? +a - +b : a.localeCompare(b)
  );

  const payload = JSON.stringify({
    source: "GT_TAOBAO_IMPORT",
    title,
    costCNY,
    colors: [...colors],
    sizes: sortedSizes,
    images: [],
    url: location.href
  });

  try {
    await navigator.clipboard.writeText(payload);
  } catch {
    prompt("Copy dữ liệu:", payload);
  }

  alert(`✅ Đã copy (${colors.size} màu, ${sortedSizes.length} size, vốn ${costCNY}¥)!`);
})();