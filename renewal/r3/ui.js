/* R3 프리미엄 여행 플랫폼 — 화면 그리기만. 기능·데이터는 core.js(MG) */
(() => {
  const { $, $$, esc, ic } = MG;
  const CATS = [['home', '추천', 'sparkles'], ['곤도라·스키', '곤도라·스키', 'cable-car'], ['먹거리', '먹거리', 'utensils'], ['카페', '카페', 'coffee'], ['렌탈샵', '렌탈', 'snowflake'], ['숙소·체크인', '숙소', 'bed-double'],
    ['놀거리', '명소·놀거리', 'trees'], ['주차장', '주차장', 'square-parking'], ['편의점·마트', '편의점', 'store'], ['생활편의', '생활편의', 'pill'], ['골프', '골프', 'flag']];
  const SUBR = ['place', 'weather', 'gondola', 'shuttle', 'webcams', 'slopes', 'notices', 'car', 'sos', 'transport', 'kids', 'about', 'col', 'search', 'map'];
  const TITLE = { home: '둘러보기', saved: '저장', live: '현장', chat: '현장 채팅', more: '더보기', weather: '날씨', gondola: '곤도라', shuttle: '셔틀버스', webcams: '웹캠', slopes: '슬로프', notices: '공식 공지', car: '내 차', sos: '긴급 연락', transport: '귀가·교통', kids: '아이와 함께', about: '이 시안에 대해', search: '검색', map: '지도' };
  const deg = v => v == null ? '–' : Math.round(v) + '°';
  const ext = (u, label, cls = 'btn line block') => `<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;

  /* 실제 위치를 보여주는 지도 조각(OpenStreetMap 타일). 사진이 없는 장소의 "대표 이미지" 자리 */
  function mt(p, z = 16, cls = '') {
    if (!p || p.la == null) return `<div class="mt noloc ${cls}">${ic('map-pin-off')}</div>`;
    const n = 2 ** z, X = (p.lo + 180) / 360 * n * 256, r = p.la * Math.PI / 180, Y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n * 256;
    const tx = Math.floor(X / 256), ty = Math.floor(Y / 256), ox = X - tx * 256, oy = Y - ty * 256;
    let t = ''; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t += `<img loading="lazy" decoding="async" alt="" src="https://tile.openstreetmap.org/${z}/${tx + i}/${ty + j}.png" style="left:${(i + 1) * 256}px;top:${(j + 1) * 256}px">`;
    return `<div class="mt ${cls}" role="img" aria-label="${esc(p.n)} 위치 지도"><div class="tiles" style="transform:translate(${-(256 + ox).toFixed(1)}px,${-(256 + oy).toFixed(1)}px)">${t}</div><span class="pin">${ic('map-pin')}</span><span class="osm">© OpenStreetMap</span></div>`;
  }
  const dist = p => { const k = MG.km(p); return k != null ? MG.fmtKm(k) : ''; };
  const hrs = p => (p.h || '').split('\n')[0].slice(0, 28);
  function card(p) {
    const fav = MG.isFav(p);
    return `<a class="pc" data-go="place/${p.i}">${mt(p)}<button class="heart ${fav ? 'on' : ''}" data-fav="${p.i}" aria-label="${esc(p.n)} 저장" aria-pressed="${fav}">${ic('heart')}</button>
      <div class="pc-t"><b>${esc(p.n)}</b><span class="num">${dist(p)}</span></div><small>${esc(p.s || p.k)} · ${esc(p.z)}</small>${p.h ? `<small class="hrs">${esc(hrs(p))}</small>` : ''}</a>`;
  }
  const li = p => `<a class="li" data-go="place/${p.i}">${mt(p, 16)}<span class="t"><b>${esc(p.n)}</b><small>${esc(p.s || p.k)}${p.h ? ' · ' + esc(hrs(p)) : ''}</small></span><span class="d num">${dist(p)}</span></a>`;
  function cards(L, step = 10) {
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    setTimeout(() => { const g = document.getElementById(id); if (!g) return; let n = step; const m = g.nextElementSibling;
      m && m.classList.contains('morebtn') && m.addEventListener('click', () => { g.insertAdjacentHTML('beforeend', L.slice(n, n + step).map(card).join('')); n += step; if (n >= L.length) m.remove(); else m.textContent = `${L.length - n}곳 더 보기`; }); });
    return `<div class="grid" id="${id}">${L.slice(0, step).map(card).join('')}</div>${L.length > step ? `<div style="padding:24px 20px 0"><button class="btn line block morebtn">${L.length - step}곳 더 보기</button></div>` : ''}`;
  }
  document.addEventListener('click', e => { const h = e.target.closest('[data-fav]'); if (!h) return; e.preventDefault(); e.stopPropagation();
    const p = MG.byId(h.dataset.fav), on = MG.toggleFav(p); h.classList.toggle('on', on); h.setAttribute('aria-pressed', on); MG.toast(on ? '저장 목록에 담았어요' : '저장을 취소했어요');
    if (!MG.reduce.matches) h.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, true);

  /* 큐레이션: 운영 데이터에서 조건으로 고른 묶음 (사진은 AI 연출 이미지) */
  const COLS = [
    { id: 'soup', img: 'r3_food', t: '눈 오는 날, 뜨끈한 한 그릇', s: '국밥·찌개·칼국수·순두부', w: 1, f: p => p.b === '먹거리' && /국밥|설렁탕|찌개|칼국수|해장국|순대|두부|매운탕/.test(p.s + p.n) || /어죽/.test(p.n) },
    { id: 'cafe', img: 'r3_cafe', t: '리조트 안에서 커피 한 잔', s: '걸어서 갈 수 있는 카페', w: 1, f: p => p.b === '카페' && p.r === '리조트 안' },
    { id: 'gondola', img: 'r3_gondola', t: '곤도라 타고 설천봉으로', s: '매표소·탑승장·정상', w: 1, f: p => p.b === '곤도라·스키' },
    { id: 'rental', img: 'r3_ski', t: '장비는 가까운 곳에서', s: '스키·보드 렌탈샵', w: 1, f: p => p.b === '렌탈샵' },
    { id: 'kids', img: 'r3_sled', t: '아이와 눈놀이', s: '눈썰매장·스키학교·어린이나라', w: 1, go: 'kids' },
    { id: 'stay', img: 'r3_stay', t: '오늘 밤 머무는 곳', s: '체크인·호텔·콘도', w: 1, f: p => p.b === '숙소·체크인' },
    { id: 'valley', img: 'r3_valley', t: '구천동 계곡 따라', s: '계곡·폭포·백련사', w: 0, f: p => p.b === '놀거리' && /계곡|관광|폭포|사찰/.test(p.k + p.s) },
    { id: 'trail', img: 'r3_trail', t: '덕유산 능선 산책', s: '산책로·설천봉·향적봉', w: 0, f: p => /산책로/.test(p.s) || p.z === '설천봉·향적봉' },
  ];
  const winter = MG.SEASON === '겨울';
  const colOrder = () => [...COLS].sort((a, b) => winter ? b.w - a.w : a.w - b.w);
  const colList = c => MG.P.filter(p => c.f(p)).sort((a, b) => (MG.km(a) ?? 99) - (MG.km(b) ?? 99));

  const V = {};
  V.home = el => {
    const near = MG.list({ cat: '먹거리' }).filter(p => p.r === '리조트 안').slice(0, 8), cafes = MG.list({ cat: '카페' }).slice(0, 8), stay = MG.list({ cat: '숙소·체크인' }).slice(0, 6);
    el.innerHTML = `
      <section class="sec" style="margin-top:20px"><div class="sec-h"><div><h2>${winter ? '겨울 무주에서' : '이번 계절 무주에서'}</h2><p>운영 중인 장소 데이터로 고른 묶음이에요</p></div></div>
        <div class="hscroll rail">${colOrder().map(c => `<a class="col" data-go="${c.go || 'col/' + c.id}"><img src="../assets/${c.img}.webp" alt="" loading="lazy"><span class="ai">AI 연출 이미지</span><b>${c.t}</b><small>${c.s}${c.f ? ' · ' + colList(c).length + '곳' : ''}</small></a>`).join('')}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>리조트 안 식당</h2><p>${MG.st.base === 'me' ? '내 위치' : MG.st.base}에서 가까운 순</p></div><a data-go="cat/먹거리">모두 보기</a></div><div class="hscroll rail">${near.map(card).join('')}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>가까운 카페</h2></div><a data-go="cat/카페">모두 보기</a></div><div class="hscroll rail">${cafes.map(card).join('')}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>체크인·숙소</h2></div><a data-go="cat/숙소·체크인">모두 보기</a></div>${stay.map(li).join('')}</section>
      <p class="note">지도 조각은 각 장소의 실제 위치(OpenStreetMap)예요. 큰 사진은 분위기를 위한 AI 연출 이미지이며 실제 장소 사진이 아니에요. 리조트와 관계없는 비공식 안내예요.</p>`;
  };

  V.col = (el, id) => {
    const c = COLS.find(x => x.id === id); if (!c) return MG.go('home', { replace: true });
    const L = colList(c);
    el.innerHTML = `<div class="col" style="width:auto;max-width:none;aspect-ratio:auto;height:280px;border-radius:0 0 22px 22px;margin-top:-1px"><img src="../assets/${c.img}.webp" alt=""><span class="ai">AI 연출 이미지</span><b style="font-size:28px">${c.t}</b><small>${c.s} · ${L.length}곳</small></div>${cards(L)}`;
  };

  V.cat = (el, cat) => {
    const L = MG.list({ cat });
    const z = [...new Set(L.map(p => p.r))];
    el.innerHTML = `<div class="chips">${[['설천하우스', '설천하우스에서'], ['만선하우스', '만선하우스에서'], ['me', '내 위치에서']].map(([k, l]) => `<button class="chip ${MG.st.base === k ? 'on' : ''}" data-base="${k}" aria-pressed="${MG.st.base === k}">${l}</button>`).join('')}</div>
      ${cat === '주차장' ? `<div class="box"><a data-go="car" style="display:flex;align-items:center;gap:10px;font-weight:600">${ic('car-front')}${MG.car() ? '저장한 내 차 위치 보기' : '주차하고 내 차 위치를 저장해 두세요'}${ic('chevron-right')}</a></div>` : ''}
      <p class="note" style="padding:12px 20px 0">${L.length}곳${z.length > 1 ? ` · 리조트 안 ${L.filter(p => p.r === '리조트 안').length}곳` : ''}</p>${cards(L)}`;
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-base]'); if (!b) return;
    if (b.dataset.base === 'me') { try { MG.toast('위치를 찾는 중…'); await MG.locate(); } catch (er) { MG.toast(er === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); return; } }
    MG.setBase(b.dataset.base); MG.rerender();
  });
  V.nearby = el => MG.go('cat/놀거리', { replace: true });

  V.place = (el, id) => {
    const p = MG.byId(id); if (!p) { el.innerHTML = '<div class="empty">장소를 찾지 못했어요.</div>'; return; }
    MG.seen(p); const k = MG.km(p), fav = MG.isFav(p);
    const around = p.la != null ? MG.P.filter(q => q !== p && q.la != null && q.y).map(q => [q, MG.kmTo(q.la, q.lo, [p.la, p.lo])]).sort((a, b) => a[1] - b[1]).slice(0, 8) : [];
    el.innerHTML = `<div class="pd-hero">${mt(p, 17)}<div class="top-btns"><button class="circ" data-back="home" aria-label="뒤로">${ic('chevron-left')}</button><span style="display:flex;gap:8px">${navigator.share ? `<button class="circ" id="share" aria-label="공유">${ic('share')}</button>` : ''}<button class="circ ${fav ? 'on' : ''}" data-fav="${p.i}" aria-pressed="${fav}" aria-label="저장">${ic('heart')}</button></span></div></div>
      <article class="pd"><h1>${esc(p.n)}</h1><p class="sub">${esc(p.s || p.k)} · ${esc(p.z)}</p>
        <hr>
        ${p.h ? `<div class="feat">${ic('clock')}<span><b>영업시간</b><small>${esc(p.h)}</small></span></div>` : ''}
        <div class="feat">${ic('map-pin')}<span><b>${k != null ? MG.fmtKm(k) + ' · ' + MG.walk(k) : '위치 확인중'}</b><small>${MG.st.base === 'me' ? '내 위치' : MG.st.base} 기준${p.q && p.q !== '정확' ? ' · 위치 ' + esc(p.q) : ''}</small></span></div>
        ${p.a ? `<div class="feat">${ic('building')}<span><b>주소</b><small>${esc(p.a)}</small></span></div>` : ''}
        ${p.t ? `<div class="feat">${ic('phone')}<span><b>전화</b><small class="num">${esc(p.t)}</small></span></div>` : ''}
        <p class="note" style="padding:12px 0 0">영업시간·요금은 바뀔 수 있어요. 방문 전 전화로 확인해 주세요.</p>
        ${around.length ? `<hr><h2 style="font-size:20px;font-weight:700;letter-spacing:-.03em;margin-bottom:12px">이 근처</h2><div class="hscroll rail" style="margin:0 -20px">${around.map(([q, d]) => `<a class="pc" data-go="place/${q.i}" style="width:44%">${mt(q)}<div class="pc-t"><b style="font-size:14.5px">${esc(q.n)}</b></div><small>${esc(q.s || q.k)} · ${MG.fmtKm(d)}</small></a>`).join('')}</div>` : ''}
      </article>
      <div class="bookbar"><span class="t"><b>${esc(p.b)}</b>${p.t ? '전화로 확인 가능' : '전화번호 없음'}</span>${p.t ? `<a class="btn line" href="${MG.tel(p.t)}" aria-label="전화">${ic('phone')}</a>` : ''}${p.la != null ? `<a class="btn" href="${MG.navUrl(p)}" target="_blank" rel="noopener">길안내</a>` : ''}</div>`;
    const sh = $('#share', el); sh && sh.addEventListener('click', () => navigator.share({ title: p.n, text: p.n + ' · 무주', url: MG.mapUrl(p) }).catch(() => {}));
  };

  let mapCat = '먹거리';
  V.map = (el, c) => {
    if (c) mapCat = c;
    el.innerHTML = `<div class="mapfull" id="mf"></div><div class="hscroll mapcards" id="mc"></div>`;
    const L = MG.list({ cat: mapCat }).filter(p => p.la != null);
    $('#mc', el).innerHTML = L.slice(0, 40).map(p => `<a class="mapcard" data-go="place/${p.i}" data-id="${p.i}">${mt(p, 16)}<span><b>${esc(p.n)}</b><small>${esc(p.s || p.k)}</small><small class="num">${dist(p)}${p.h ? ' · ' + esc(hrs(p)).slice(0, 14) : ''}</small></span></a>`).join('');
    MG.map($('#mf', el), L, { color: () => '#1e6a50', onPick: p => { const c2 = $(`[data-id="${p.i}"]`, el); c2 && c2.scrollIntoView({ inline: 'start', behavior: MG.reduce.matches ? 'auto' : 'smooth', block: 'nearest' }); } })
      .catch(() => { $('#mf', el).innerHTML = '<div class="empty" style="padding-top:200px">지도를 불러오지 못했어요.</div>'; });
    drawCats(mapCat);
  };

  V.search = el => {
    el.innerHTML = `<label class="searchfield">${ic('search')}<span class="sr">검색어</span><input id="q" type="search" placeholder="순두부, 약국, 렌탈, 피자…" autocomplete="off" enterkeyhint="search"></label><div id="sr"></div>`;
    const q = $('#q', el), out = $('#sr', el);
    const run = () => { const v = q.value.trim(); MG.st.lastQ = v; MG.save();
      if (!v) { const R = MG.recents(); out.innerHTML = `<div class="chips">${['순두부', '약국', '렌탈', '피자', '사우나', '편의점'].map(w => `<button class="chip" data-w="${w}">${w}</button>`).join('')}</div>` + (R.length ? `<div class="sec-h" style="margin-top:20px"><h2>최근 본 곳</h2></div>${R.slice(0, 8).map(li).join('')}` : ''); $$('[data-w]', out).forEach(b => b.addEventListener('click', () => { q.value = b.dataset.w; run(); })); return; }
      const L = MG.list({ q: v }); out.innerHTML = L.length ? `<p class="note" style="padding:8px 20px 0">${L.length}곳</p>${L.slice(0, 60).map(li).join('')}` : `<div class="empty">${ic('search-x')}'${esc(v)}'에 맞는 곳이 없어요.<br>다른 단어로 찾아보세요.</div>`; };
    q.value = MG.st.lastQ || ''; q.addEventListener('input', run); run(); setTimeout(() => q.focus(), 250);
  };

  V.saved = el => {
    const F = MG.favs(), R = MG.recents();
    el.innerHTML = `<div class="page-h"><h1>저장</h1><p>하트를 누른 곳이 이 휴대폰에 모여요.</p></div>
      ${F.length ? cards(F) : `<div class="empty">${ic('heart')}마음에 드는 곳의 하트를 눌러보세요.<div style="margin-top:16px"><a class="btn" data-go="home">둘러보기</a></div></div>`}
      ${R.length ? `<section class="sec"><div class="sec-h"><h2>최근 본 곳</h2></div><div class="hscroll rail">${R.slice(0, 10).map(card).join('')}</div></section>` : ''}`;
  };

  V.live = el => {
    const w = MG.WX, b = w.base, t = w.top, s = MG.shuttle(), nx = s.town.go || s.town.back, N = MG.LITE.notices, live = s.routes.find(r => r.live), car = MG.car();
    el.innerHTML = `<div class="live-h"><h1>지금 무주 현장</h1><p>${MG.today()} · 날씨는 Open-Meteo 예보</p></div>
      <div class="tiles2">
        <a class="lt press" data-go="weather">${b ? ic(MG.WMO(b.code)[0]) : ic('thermometer')}<small>베이스 780m</small><b class="num">${b ? deg(b.t) : '<span class="sk">–</span>'}</b><small>${b ? MG.WMO(b.code)[1] : '불러오는 중'}</small></a>
        <a class="lt press" data-go="weather">${t ? ic(MG.WMO(t.code)[0]) : ic('thermometer')}<small>설천봉 1,520m</small><b class="num">${t ? deg(t.t) : '<span class="sk">–</span>'}</b><small>${t ? '바람 ' + Math.round(t.w) + 'm/s' : '불러오는 중'}</small></a>
        <a class="lt dark press" data-go="gondola">${ic('cable-car')}<small>관광곤도라</small><b class="num" style="font-size:19px">${MG.GON.hours.split(' (')[0]}</b><small>운행 여부는 공식 공지</small></a>
        <a class="lt press" data-go="shuttle">${ic('bus')}<small>무주읍 셔틀</small><b class="num">${nx ? nx.at : '종료'}</b><small>${nx ? nx.in + '분 뒤 · ' + (s.town.go ? '무주읍 출발' : '리조트 출발') : '오늘 운행 끝'}</small></a>
        <a class="lt wide press" data-go="shuttle">${ic('route')}<span class="t"><b>리조트 단지 셔틀</b><small>${live ? esc(live.n) + ' 운행 시간 · 약 15분 간격' : s.winter ? '지금은 운행 시간이 아니에요' : '겨울 시즌에만'}</small></span>${ic('chevron-right')}</a>
        <a class="lt wide press" data-go="car">${ic('car-front')}<span class="t"><b>${car ? esc(car.p || '내 차') : '내 차 위치'}</b><small>${car ? '저장됨 · 길안내 받기' : '주차하고 저장해 두세요'}</small></span>${ic('chevron-right')}</a>
      </div>
      <section class="sec"><div class="sec-h"><h2>리조트 공지</h2><a data-go="notices">전체</a></div><div class="list-plain">
        ${N ? N.items.slice(0, 3).map(x => `<a class="lp" href="${x.url}" target="_blank" rel="noopener">${ic('megaphone')}<span class="t"><b>${esc(x.title)}</b><small>${x.date}</small></span>${ic('arrow-up-right', 'ic chev')}</a>`).join('') : `<div class="lp"><span class="t"><b class="sk">${MG.LITE.state === 'fail' ? '불러오지 못했어요' : '불러오는 중'}</b></span></div>`}</div></section>
      <section class="sec"><div class="sec-h"><h2>공식 화면</h2></div><div class="list-plain">
        <a class="lp" data-go="slopes">${ic('mountain-snow')}<span class="t"><b>슬로프 오픈 현황</b><small>리조트가 직접 갱신</small></span>${ic('chevron-right', 'ic chev')}</a>
        <a class="lp" data-go="webcams">${ic('video')}<span class="t"><b>실시간 웹캠</b><small>설천·만선·설천봉</small></span>${ic('chevron-right', 'ic chev')}</a></div></section>
      <section class="sec"><div class="list-plain">
        <a class="lp" data-go="sos" style="color:#b3261e">${ic('siren')}<span class="t"><b>긴급 연락</b><small>119·의무실·패트롤</small></span>${ic('chevron-right', 'ic chev')}</a></div></section>`;
  };
  V.status = el => MG.go('live', { replace: true });

  V.weather = el => {
    const w = MG.WX; if (!w.base) { el.innerHTML = `<div class="empty">${w.state === 'fail' ? '날씨를 불러오지 못했어요.' : '불러오는 중…'}</div>`; return; }
    const one = (n, x) => `<section class="sec"><div class="sec-h"><div><h2>${n}</h2><p>${MG.WMO(x.code)[1]} · 체감 ${deg(x.feel)}</p></div><span style="font-size:44px;font-weight:300;letter-spacing:-.04em" class="num">${deg(x.t)}</span></div>
      <div class="hscroll rail" style="gap:8px">${x.hours.map((h, i) => `<div style="width:60px;padding:12px 0;border-radius:14px;background:${i ? 'var(--soft)' : 'var(--pine)'};color:${i ? 'inherit' : '#fff'};display:grid;justify-items:center;gap:6px;font-size:13px">${i ? h.t.slice(11, 13) + '시' : '지금'}${ic(MG.WMO(h.code)[0])}<b class="num">${deg(h.temp)}</b></div>`).join('')}</div>
      <div class="list-plain" style="margin-top:8px"><div class="lp">${ic('wind')}<span class="t"><b>바람 ${Math.round(x.w)}m/s</b><small>돌풍 ${Math.round(x.gust)}m/s</small></span></div><div class="lp">${ic('sunrise')}<span class="t"><b class="num">${x.sunrise.slice(11)} – ${x.sunset.slice(11)}</b><small>일출 – 일몰 · 최저 ${deg(x.lo)} / 최고 ${deg(x.hi)}</small></span></div></div></section>`;
    el.innerHTML = `<div class="page-h"><h1>고도별 날씨</h1><p>${w.base.time.slice(11)} 기준 예보</p></div>${one('리조트 베이스 780m', w.base)}${one('설천봉 1,520m', w.top)}<p class="box">${MG.windNote(w.top)}</p>`;
  };

  V.gondola = el => {
    const G = MG.GON, t = MG.WX.top, N = MG.LITE.notices, hot = N ? N.items.filter(x => /곤도라|휴장|운휴|중단/.test(x.title)) : [];
    el.innerHTML = `<div class="col" style="width:auto;max-width:none;aspect-ratio:auto;height:240px;border-radius:0;margin-top:-1px"><img src="../assets/r3_gondola.webp" alt=""><span class="ai">AI 연출 이미지</span><b style="font-size:28px">관광곤도라</b><small>${G.season}</small></div>
      <div class="pd" style="margin-top:-22px">
        <div class="feat">${ic('clock')}<span><b class="num">${G.hours}</b><small>${G.note}</small></span></div>
        <div class="feat">${ic('ticket')}<span><b>요금 (일반)</b><small class="num">${G.fares.map(([k, a, c]) => `${k} 대인 ${MG.won(a)} · 소인 ${MG.won(c)}`).join('\n')}</small></span></div>
        <div class="feat">${ic('wind')}<span><b>설천봉 바람 ${t ? Math.round(t.w) + 'm/s · 돌풍 ' + Math.round(t.gust) + 'm/s' : '확인 중'}</b><small>${t ? MG.windNote(t) : ''} 예보값이라 실제 운행과 다를 수 있어요.</small></span></div>
        <p class="note" style="padding:8px 0">공식 안내 ${G.checked} 확인 · 요금은 바뀔 수 있어요.</p>
        ${hot.length ? `<hr><h2 style="font-size:20px;font-weight:700;margin-bottom:6px">관련 공지</h2>${hot.map(x => `<a class="lp" href="${x.url}" target="_blank" rel="noopener">${ic('megaphone')}<span class="t"><b>${esc(x.title)}</b><small>${x.date}</small></span>${ic('arrow-up-right', 'ic chev')}</a>`).join('')}` : ''}
        <div style="display:grid;gap:8px;margin-top:20px">${ext(G.reserve, '곤도라 예약 (공식)', 'btn block')}${ext(G.src, '공식 이용 안내')}</div></div>`;
  };

  V.shuttle = el => {
    const s = MG.shuttle(), now = MG.nowMin();
    const tl = L => `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${L.map(x => `<span class="chip num" style="${MG.mins(x) <= now ? 'opacity:.4' : L.find(y => MG.mins(y) > now) === x ? 'background:var(--pine);color:#fff;box-shadow:none' : ''}">${x}</span>`).join('')}</div>`;
    el.innerHTML = `<div class="page-h"><h1>셔틀버스</h1><p>${s.note}</p></div>
      <section class="sec"><div class="sec-h"><div><h2>무주읍 → 리조트</h2><p>관광안내소 위 P1 주차장 출발 · 약 55분</p></div></div><div style="padding:0 20px">${tl(s.town.all.go)}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>리조트 → 무주읍</h2><p>만선하우스·티롤사거리·설천하우스·웰컴센터 뒤</p></div></div><div style="padding:0 20px">${tl(s.town.all.back)}</div></section>
      <section class="sec"><div class="sec-h"><div><h2>리조트 단지 셔틀</h2><p>겨울 시즌 · 약 15분 간격 · 무료</p></div></div><div class="list-plain">
        ${s.routes.map(r => `<div class="lp">${ic(r.live ? 'circle-dot' : 'circle')}<span class="t"><b>${esc(r.n)}</b><small>${esc(r.r)}</small><small class="num">${r.s} ~ ${r.e} · ${esc(r.status)}</small></span></div>`).join('')}</div></section>
      <div style="padding:20px">${ext(MG.tel(s.phone), '셔틀 문의 ' + s.phone)}</div>`;
  };

  V.slopes = el => {
    el.innerHTML = `<div class="col" style="width:auto;max-width:none;aspect-ratio:auto;height:220px;border-radius:0;margin-top:-1px"><img src="../assets/r3_ski.webp" alt=""><span class="ai">AI 연출 이미지</span><b style="font-size:26px">슬로프 현황</b></div>
      <div class="page-h" style="padding-top:20px"><p>오픈한 슬로프와 리프트는 리조트가 공식 화면에서 직접 갱신해요. 이 앱은 그 정보를 받아오지 않아서, 공식 화면으로 연결해 드려요.</p></div>
      <div style="padding:12px 20px;display:grid;gap:8px">${ext(MG.SLOPE, '공식 슬로프 현황 열기', 'btn block')}${ext(MG.GON.notices, '휴장·야간 운영 공지')}</div>
      <section class="sec"><div class="sec-h"><h2>슬로프 가까운 곳</h2></div>${MG.list({ cat: '곤도라·스키' }).map(li).join('')}</section>`;
  };
  V.webcams = el => {
    el.innerHTML = `<div class="page-h"><h1>웹캠</h1><p>리조트 공식 웹캠을 새 창으로 열어요.</p></div><div class="list-plain">${MG.CAMS.map(c => `<a class="lp" href="${c.u}" target="_blank" rel="noopener">${ic('video')}<span class="t"><b>${c.n}</b><small>mdysresort.com</small></span>${ic('arrow-up-right', 'ic chev')}</a>`).join('')}</div><p class="note">일부 웹캠은 휴대폰에서 열리지 않을 수 있어요.</p>`;
  };
  V.notices = el => {
    const L = MG.LITE, s = L.settings || {};
    el.innerHTML = `<div class="page-h"><h1>공식 공지</h1><p>리조트 홈페이지 공지를 자동으로 확인해요.</p></div>${s['공지'] ? `<p class="box">${esc(s['공지'])}</p>` : ''}
      <div class="list-plain">${L.notices ? L.notices.items.map(x => `<a class="lp" href="${x.url}" target="_blank" rel="noopener">${ic('megaphone')}<span class="t"><b>${esc(x.title)}</b><small>${x.date}</small></span>${ic('arrow-up-right', 'ic chev')}</a>`).join('') : `<div class="lp"><span class="t"><b>${L.state === 'fail' ? '공지를 불러오지 못했어요' : '불러오는 중…'}</b></span></div>`}</div>
      <div style="padding:20px">${ext(MG.GON.notices, '리조트 공지 전체 보기')}</div>`;
  };

  V.car = el => {
    const c = MG.car();
    el.innerHTML = c ? `<div class="pd-hero">${mt({ n: '내 차', la: c.la, lo: c.lo }, 17)}</div><div class="pd"><h1>${esc(c.p || '저장한 위치')}</h1><p class="sub">${new Date(c.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })} 저장${c.m ? ' · ' + esc(c.m) : ''}</p>
        <div style="display:grid;gap:8px;margin-top:20px"><a class="btn block" href="${MG.carNav(c)}" target="_blank" rel="noopener">${ic('navigation')}내 차로 길안내</a><button class="btn line block" id="cs">지금 위치로 다시 저장</button><button class="btn soft block" id="cd">지우기</button></div></div>`
      : `<div class="page-h"><h1>내 차 위치</h1><p>주차하고 차 옆에서 저장하면, 돌아올 때 길안내를 받을 수 있어요. 이 휴대폰에만 저장돼요.</p></div>
        <label class="searchfield" style="box-shadow:0 0 0 1px var(--line)">${ic('pencil')}<span class="sr">메모</span><input id="cm" placeholder="메모 (예: B구역 3번째 줄)"></label><div style="padding:8px 20px"><button class="btn block" id="cs">${ic('map-pin')}지금 위치를 내 차로 저장</button></div>`;
    const cs = $('#cs', el); cs.addEventListener('click', async () => { cs.disabled = true; cs.textContent = '위치를 찾는 중…'; try { await MG.saveCar(($('#cm', el) || {}).value || (c && c.m) || ''); MG.toast('저장했어요'); MG.rerender(); } catch (e) { MG.toast(e === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); cs.disabled = false; cs.textContent = '다시 시도'; } });
    const cd = $('#cd', el); cd && cd.addEventListener('click', () => { MG.delCar(); MG.rerender(); });
  };

  V.sos = el => {
    el.innerHTML = `<div class="page-h"><h1>긴급 연락</h1><p>누르면 바로 전화를 걸어요.</p></div><div class="list-plain">
      ${MG.SOS.map(([i, n, t], k) => `<a class="lp" href="${MG.tel(t)}" style="${k ? '' : 'color:#b3261e'}">${ic(i)}<span class="t"><b>${n}</b><small class="num">${t}</small></span>${ic('phone', 'ic chev')}</a>`).join('')}</div>
      <p class="box">아이를 잃어버렸다면 가까운 매표소나 하우스 안내데스크, 패트롤에 바로 알려주세요.</p>
      <section class="sec"><div class="sec-h"><h2>가까운 약국·병원</h2></div>${MG.medNear(8).map(li).join('')}</section>`;
  };
  V.transport = el => {
    const t = MG.transport();
    el.innerHTML = `<div class="page-h"><h1>귀가·교통</h1><p>리조트 안은 택시가 적어 오래 걸릴 수 있어요.</p></div><div class="list-plain">
      ${t.calls.map(c => `<a class="lp" href="${MG.tel(c.t)}">${ic(c.kind === '택시' ? 'car-taxi-front' : 'car-front')}<span class="t"><b>${esc(c.n)}</b><small class="num">${c.kind} · ${c.t}</small></span>${ic('phone', 'ic chev')}</a>`).join('')}
      <a class="lp" href="${t.kakaoT}" target="_blank" rel="noopener">${ic('smartphone')}<span class="t"><b>카카오T</b><small>앱으로 부르면 위치 설명이 필요 없어요</small></span>${ic('arrow-up-right', 'ic chev')}</a></div>
      <section class="sec"><div class="sec-h"><h2>버스·기차</h2></div><div class="list-plain">${t.stations.map(s => `<a class="lp" href="${s.nav}" target="_blank" rel="noopener">${ic(s.n.includes('역') ? 'train-front' : 'bus')}<span class="t"><b>${esc(s.n)}</b><small>${esc(s.d)}${s.t ? ' · ' + s.t : ''}</small></span>${ic('navigation', 'ic chev')}</a>`).join('')}</div>
      <div style="padding:16px 20px;display:grid;gap:8px">${ext(t.bus, '시외버스 시간표·예매')}<a class="btn soft block" data-go="shuttle">무주읍 무료 셔틀</a></div></section>`;
  };
  V.kids = el => {
    const K = MG.kids();
    el.innerHTML = `<div class="col" style="width:auto;max-width:none;aspect-ratio:auto;height:240px;border-radius:0;margin-top:-1px"><img src="../assets/r3_sled.webp" alt=""><span class="ai">AI 연출 이미지</span><b style="font-size:28px">아이와 함께</b><small>눈썰매장·스키학교·어린이나라</small></div>
      <p class="box">${K.note}</p>${K.sections.map(s => `<section class="sec"><div class="sec-h"><h2>${s.title}</h2></div>${s.items.map(({ p, info }) => `<a class="li" data-go="place/${p.i}">${mt(p)}<span class="t"><b>${esc(p.n)}</b><small style="white-space:normal">${esc(info)}</small></span></a>`).join('')}</section>`).join('')}
      <section class="sec"><div class="sec-h"><h2>미아 예방</h2></div><div class="list-plain">${K.tips.map(t => `<div class="lp">${ic('check')}<span class="t"><small style="color:var(--ink);font-size:15px">${esc(t)}</small></span></div>`).join('')}</div></section>`;
  };

  let topic = '전체';
  V.chat = el => {
    MG.chatList(); const M = MG.chatMsgs(topic), C = MG.CHAT;
    el.innerHTML = `<div class="page-h"><h1>현장 채팅</h1><p>지금 리조트에 있는 사람들과 상황을 나눠요. 글은 24시간 뒤 사라져요.</p></div>
      <div class="chips">${['전체', ...MG.TOPICS].map(t => `<button class="chip ${t === topic ? 'on' : ''}" data-tp="${t}" aria-pressed="${t === topic}">${t}</button>`).join('')}</div>
      <p class="box">시안 화면이에요. 목록은 실제 채팅을 읽어오지만, 여기서 쓴 글·신고·차단은 이 휴대폰에서만 보여요.</p>
      <div class="thread" aria-live="polite">${C.state === 'loading' ? '<div class="post"><span class="av sk"></span><div class="b"><p class="sk" style="height:46px"></p></div></div>'.repeat(4)
        : M.length ? M.map(m => `<div class="post"><span class="av">${esc((m.nick || '익').slice(0, 1))}</span><div class="b"><p class="h"><b>${esc(m.nick || '익명')}</b>${MG.ago(m.ts)}<span class="tag">${esc(m.topic)}</span></p><p class="x">${esc(m.text)}</p></div><button class="opt" data-mid="${esc(m.id)}" data-uid="${esc(m.uid)}" data-mine="${m.mine ? 1 : ''}" aria-label="글 메뉴">${ic('ellipsis')}</button></div>`).join('')
        : `<div class="empty">${ic('message-circle')}${C.state === 'fail' ? '채팅을 불러오지 못했어요.' : '아직 올라온 글이 없어요.'}</div>`}</div>
      <form class="composer" id="cmp"><label class="sr" for="ct">메시지</label><input id="ct" maxlength="200" placeholder="${topic === '전체' ? '기타' : topic} 주제로 물어보기" autocomplete="off"><button aria-label="보내기">${ic('arrow-up')}</button></form>`;
    $$('[data-tp]', el).forEach(b => b.addEventListener('click', () => { topic = b.dataset.tp; MG.rerender(); }));
    $('#cmp', el).addEventListener('submit', e => { e.preventDefault(); const v = $('#ct', el).value.trim(); if (v) MG.chatPost(v, topic === '전체' ? '기타' : topic); });
    $$('[data-mid]', el).forEach(b => b.addEventListener('click', () => {
      const s = MG.sheet(`<div class="list-plain" style="padding:0">${b.dataset.mine ? `<button class="lp" data-a="del">${ic('trash-2')}<span class="t"><b>내 글 지우기</b></span></button>` : `<button class="lp" data-a="hide">${ic('flag')}<span class="t"><b>신고하고 숨기기</b><small>시안에서는 이 휴대폰에서만 숨겨요</small></span></button><button class="lp" data-a="block">${ic('user-x')}<span class="t"><b>이 사람 글 모두 숨기기</b></span></button>`}</div>`);
      s.body.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; a.dataset.a === 'block' ? MG.chatBlock(b.dataset.uid) : MG.chatHide(b.dataset.mid); s.close(); MG.toast('처리했어요'); });
    }));
  };

  V.more = el => {
    const g = items => `<div class="list-plain">${items.map(([go, i, t, s]) => `<a class="lp" data-go="${go}">${ic(i)}<span class="t"><b>${t}</b><small>${s}</small></span>${ic('chevron-right', 'ic chev')}</a>`).join('')}</div>`;
    el.innerHTML = `<div class="page-h"><h1>더보기</h1></div>${g([['car', 'car-front', '내 차 위치', '주차 위치 저장·길안내'], ['transport', 'car-taxi-front', '귀가·교통', '택시·대리·버스·기차'], ['kids', 'baby', '아이와 함께', '눈썰매장·스키학교·미아 예방'], ['shuttle', 'bus', '셔틀버스', '시간표·다음 출발'], ['gondola', 'cable-car', '곤도라', '요금·시간·바람'], ['map', 'map', '지도', '분류별 지도'], ['notices', 'megaphone', '공식 공지', '휴장·운영 안내'], ['sos', 'siren', '긴급 연락', '119·의무실·패트롤'], ['about', 'info', '이 시안에 대해', '데이터 출처·AI 이미지 안내']])}`;
  };
  V.about = el => {
    el.innerHTML = `<div class="page-h"><h1>R3 프리미엄 여행 플랫폼</h1><p>무주가이드 디자인 리뉴얼 비교용 시안이에요.</p></div><div class="list-plain">${['장소 351곳은 운영 중인 무주가이드와 같은 데이터예요.', '장소 카드의 지도 조각은 실제 위치(OpenStreetMap)예요.', '큰 사진은 AI로 만든 연출 이미지예요. 실제 장소 사진이 아니에요.', '날씨는 Open-Meteo 예보, 공지는 리조트 홈페이지 자동 확인 값이에요.', '슬로프 현황은 실시간 데이터가 없어서 공식 화면으로 연결해요.', '채팅에서 쓴 글은 운영 서버로 보내지 않아요.', '리조트와 관계없는 비공식 안내예요.'].map(t => `<div class="lp"><span class="t"><small style="color:var(--ink);font-size:15px">${t}</small></span></div>`).join('')}</div><div style="padding:20px"><a class="btn line block" href="../">시안 비교 화면으로</a></div>`;
  };

  /* 분류 줄·지도 버튼 */
  function drawCats(active) {
    $('#cats').innerHTML = CATS.map(([k, l, i]) => `<button role="tab" aria-selected="${k === active}" class="${k === active ? 'on' : ''}" data-cat="${k}">${ic(i)}${l}</button>`).join('');
    const on = $('#cats .on'); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  $('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; const r = MG.route;
    if (r && r.name === 'map') { if (b.dataset.cat !== 'home') MG.go('map/' + b.dataset.cat, { replace: true }); return; }
    MG.go(b.dataset.cat === 'home' ? 'home' : 'cat/' + b.dataset.cat); });
  const fab = $('#fab');
  fab.addEventListener('click', () => { const r = MG.route; if (r.name === 'map') MG.back(); else MG.go('map/' + (r.name === 'cat' ? r.args[0] : '먹거리')); });

  function after(rt) {
    const n = rt.name;
    document.body.classList.toggle('sub', SUBR.includes(n) && n !== 'map' || n === 'map');
    if (n === 'home' || n === 'cat') drawCats(n === 'home' ? 'home' : rt.args[0]);
    $('#pillSub').textContent = n === 'cat' ? rt.args[0] + ' · ' + MG.list({ cat: rt.args[0] }).length + '곳' : '무주 덕유산 리조트 · ' + MG.P.length + '곳';
    fab.hidden = !['home', 'cat', 'map', 'col'].includes(n);
    fab.innerHTML = n === 'map' ? `${ic('list')}<span>목록</span>` : `${ic('map')}<span>지도</span>`;
    $$('.nav a').forEach(a => { const on = a.dataset.tab === n || (a.dataset.tab === 'home' && ['cat', 'col', 'place', 'map', 'search'].includes(n)) || (a.dataset.tab === 'live' && ['weather', 'gondola', 'shuttle', 'webcams', 'slopes', 'notices', 'car', 'sos'].includes(n)) || (a.dataset.tab === 'more' && ['transport', 'kids', 'about'].includes(n)); a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    document.title = (rt.name === 'place' && MG.byId(rt.args[0]) ? MG.byId(rt.args[0]).n : (TITLE[n] || rt.args[0] || '무주')) + ' · R3 무주 현장가이드 시안';
  }
  // 아래로 스크롤하면 탭바를 숨기고, 올리면 다시 보여준다
  let ly = 0; addEventListener('scroll', () => { const y = scrollY; document.body.classList.toggle('hide-nav', y > ly + 6 && y > 300 && (MG.route || {}).name !== 'chat'); if (y < ly - 6) document.body.classList.remove('hide-nav'); ly = y; }, { passive: true });

  const live = { wx: ['live', 'weather', 'gondola'], lite: ['live', 'notices', 'gondola', 'transport'], chat: ['chat'] };
  Object.entries(live).forEach(([ev, views]) => MG.on(ev, () => { const r = MG.route; if (!r || !views.includes(r.name)) return; const y = scrollY; MG.rerender(); requestAnimationFrame(() => scrollTo(0, y)); }));

  MG.ready.then(() => {
    drawCats('home');
    MG.start({ root: '#view', views: V, onAfter: after });
    MG.weather(); MG.lite();
    const sp = $('#splash'); if (sessionStorage.getItem('r3s') || MG.reduce.matches) sp.remove(); else { sessionStorage.setItem('r3s', 1); setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 450); }, 1000); }
  }).catch(() => { $('#view').innerHTML = '<div class="empty">장소 정보를 불러오지 못했어요. 새로고침해 주세요.</div>'; $('#splash') && $('#splash').remove(); });
})();
