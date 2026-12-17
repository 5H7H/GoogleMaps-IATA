// ==UserScript==
// @name         Google 地图机场三字码
// @namespace    local.maps.airport-iata
// @version      1.2.0
// @description  在 Google 地图机场详情显示三字码，如羽田空港 (HND)。
// MATCH_LIST
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';

  // 在右边添加别名，用 | 隔开。匹配时会忽略大小写和空格。
  const aliases = {
    HND: '羽田空港|東京国際空港|東京羽田空港|羽田机场|羽田機場|东京羽田机场|東京羽田機場|东京国际机场|東京國際機場|东京羽田国际机场|東京羽田國際機場|Haneda Airport|Tokyo International Airport|Tokyo Haneda Airport|Haneda International Airport',
    NRT: '成田空港|成田国際空港|成田国际机场|成田國際機場|东京成田国际机场|東京成田國際機場|Narita Airport',
    KIX: '関西国際空港|関西空港|关西国际机场|關西國際機場|Kansai Airport',
    ITM: '大阪国際空港|伊丹空港|大阪国际机场|大阪國際機場|Osaka International Airport|Itami Airport',
    NGO: '中部国際空港|中部国際空港 セントレア|中部国际机场|中部國際機場',
    CTS: '新千歳空港|新千岁机场|新千歲機場',
    FUK: '福岡空港|福冈机场|福岡機場',
    OKA: '那覇空港|那霸机场|那霸機場|Naha Airport',
    UKB: '神戸空港', SDJ: '仙台空港', HIJ: '広島空港', KOJ: '鹿児島空港',
    HKD: '函館空港', KMJ: '熊本空港|阿蘇くまもと空港', ISG: '新石垣空港|南ぬ島石垣空港',
    PEK: '北京首都国际机场|北京首都國際機場|北京首都国際空港',
    PKX: '北京大兴国际机场|北京大興國際機場|北京大興国際空港',
    PVG: '上海浦东国际机场|上海浦東國際機場|上海浦東国際空港',
    SHA: '上海虹桥国际机场|上海虹橋國際機場|上海虹橋国際空港',
    CAN: '广州白云国际机场|廣州白雲國際機場|広州白雲国際空港',
    SZX: '深圳宝安国际机场|深圳寶安國際機場',
    HKG: '香港国际机场|香港國際機場|香港国際空港',
    TPE: '台湾桃园国际机场|臺灣桃園國際機場|台灣桃園國際機場|台湾桃園国際空港',
    ICN: '仁川国际机场|仁川國際機場|仁川国際空港|인천국제공항',
    SIN: '新加坡樟宜机场|新加坡樟宜機場|シンガポール・チャンギ国際空港|Changi Airport',
    LHR: 'Heathrow Airport|London Heathrow Airport|ロンドン・ヒースロー空港',
    JFK: 'John F. Kennedy International Airport|ジョン・F・ケネディ国際空港',
  };

  const key = s => s.normalize('NFKC').toLowerCase().replace(/[\s\u200b-\u200f]+/g, '');
  const names = new Map();
  const airports = airportData();
  for (const [code, , , , name] of airports) {
    const k = key(name);
    // 同名机场需要用坐标区分，不能直接选第一条。
    if (name.length > 5) names.set(k, names.has(k) ? null : code);
  }
  for (const [code, list] of Object.entries(aliases)) {
    for (const name of list.split('|')) names.set(key(name), code);
  }

  const airportType = /(?:空港|飛行場|机场|機場|飞行场|공항|airport|airfield|aerodrome|airstrip|aéroport|aérodrome|aeropuerto|aeroporto|flughafen|flugplatz|luchthaven|lufthavn|flygplats|lentoasema|lotnisko|letiště|repülőtér|aeroport|αεροδρόμιο|аэропорт|аеропорт|havalimanı|havaalanı|sân bay|bandar udara|bandara|lapangan terbang|ท่าอากาศยาน|สนามบิน|مطار|हवाई अड्डा)/iu;
  const otherPlace = /(?:駅|车站|車站|酒店|飯店|宾馆|ホテル|バス|ターミナル|駐車場|停车场|航站楼|航廈|ラウンジ|レンタカー|博物館|展望|공항역|\b(?:terminal|parking|station|bus|hotel|shuttle|lounge|taxi|rental|museum|transfer|transportation|service|shop|restaurant|cafe|inn|express|resort)\b)/iu;

  function placePoint(url) {
    // @lat,lng 是地图中心，拖动地图就会改变。只使用地点本身的坐标。
    const pairs = [...url.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g)];
    if (!pairs.length) return null;
    const [, lat, lng] = pairs.at(-1);
    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [+lat, +lng] : null;
  }

  function nearby([lat, lng]) {
    const scale = 111.32 * Math.cos(lat * Math.PI / 180);
    let best = Infinity, second = Infinity, code = null;
    for (const row of airports) {
      const dy = (row[1] - lat) * 111.32;
      if (Math.abs(dy) > row[3]) continue;
      const dx = Math.abs(row[2] - lng);
      const dist = Math.hypot(dy, Math.min(dx, 360 - dx) * scale);
      if (dist > row[3]) continue;
      if (dist < best) {
        second = best;
        best = dist;
        code = row[0];
      } else if (dist < second) second = dist;
    }
    return second - best > 0.5 ? code : null;
  }

  function identify(title, category, url) {
    if (!title || /[（(]\s*[A-Z]{3}\s*[)）]/i.test(title)) return null;
    // 有分类时优先核对分类，避免给机场同名的街区、巴士站等添加代码。
    if (category ? !airportType.test(category) || otherPlace.test(category) : !airportType.test(title)) return null;
    const exact = names.get(key(title));
    if (exact) return exact;
    if (otherPlace.test(title)) return null;
    const point = placePoint(url);
    if (!point) return null;
    const code = nearby(point);
    if (!code || title.toUpperCase().endsWith(' ' + code)) return null;
    return code;
  }

  const selector = '[role="main"] h1, h1.DUwDvf, main h1';
  const marker = 'data-gmaps-iata';
  function renderCode(heading, suffix, code) {
    const text = ' (' + code + ')';
    if (suffix?.textContent === text && !suffix.childElementCount) return;
    const span = suffix || document.createElement('span');
    span.setAttribute(marker, '');
    span.dir = 'ltr';
    span.style.whiteSpace = 'nowrap';
    span.textContent = text;
    if (!suffix) {
      const tail = heading.lastElementChild;
      heading.insertBefore(span, tail?.matches('span:empty') ? tail : null);
    }
  }

  const previous = new WeakMap();
  function update() {
    const url = location.href;
    for (const heading of document.querySelectorAll(selector)) {
      const panel = heading.closest('[role="main"],main');
      const category = panel?.querySelector('button[jsaction*=".category"], button.DkEaL')?.textContent.trim() || '';
      const suffix = heading.querySelector('[' + marker + ']');
      let title = Array.from(heading.childNodes, n => n === suffix ? '' : n.textContent).join('').trim();
      const last = previous.get(heading);
      let code;
      if (last && last.title === title && last.category === category && last.url === url) {
        code = last.code;
      } else {
        // 如果原标题自带相同的三字码，只统一空格和括号格式，保留地图的其他节点。
        const existing = title.match(/\s*[（(]\s*([A-Z]{3})\s*[)）]$/i);
        const base = existing ? title.slice(0, existing.index) : title;
        code = identify(base, category, url);
        if (existing) {
          const node = heading.firstChild;
          if (code && existing[1].toUpperCase() === code && node?.nodeType === 3 && node.data.trim() === title) {
            node.data = title = base;
          } else code = null;
        }
        previous.set(heading, {title, category, url, code});
      }
      if (!code) {
        suffix?.remove();
      } else {
        renderCode(heading, suffix, code);
      }
    }
  }

  // 地图是单页应用。合并短时间内的变更，监听前进、后退与只更新网址的切换。
  let timer, lastURL = location.href;
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      lastURL = location.href;
      update();
    }, 120);
  }
  new MutationObserver(schedule).observe(document.body, {
    childList: true, characterData: true, subtree: true,
  });
  window.addEventListener('popstate', schedule);
  window.addEventListener('pageshow', schedule);
  setInterval(() => { if (lastURL !== location.href) schedule(); }, 600);
  update();

  // OurAirports, public domain, https://ourairports.com/data/
  // IATA, latitude, longitude, search radius in km, name
  function airportData() {
    return [
/* AIRPORT_ROWS */
    ];
  }
})();
