/* R4 럭셔리 스키 리조트 — 화면 그리기만. 기능·데이터는 core.js(MG) */
(() => {
  const { $, $$, esc, ic } = MG;
  const EN = { '곤도라·스키': 'Gondola & Slopes', '렌탈샵': 'Ski Rental', '주차장': 'Parking', '먹거리': 'Dining', '카페': 'Cafés', '편의점·마트': 'Stores', '생활편의': 'Pharmacy & Care', '숙소·체크인': 'Stay', '놀거리': 'Leisure & Nature', '골프': 'Golf' };
  const PAGE = { weather: ['The Weather', '고도별 날씨'], gondola: ['The Gondola', '관광곤도라'], shuttle: ['Shuttle', '셔틀버스'], webcams: ['Live Cameras', '웹캠'], slopes: ['Slopes', '슬로프 현황'], notices: ['Notices', '공식 공지'],
    car: ['Your Car', '내 차 위치'], sos: ['Emergency', '긴급 연락'], transport: ['Getting Home', '귀가·교통'], kids: ['With Children', '아이와 함께'], chat: ['Live Chat', '현장 채팅'], saved: ['Saved', '저장한 곳'], search: ['Search', '검색'], about: ['About', '이 시안에 대해'], status: ['Resort Status', '리조트 현황'], nearby: ['Nature', '주변 명소'] };
  const MAIN = ['home', 'explore', 'concierge', 'map'];
  const deg = v => v == null ? '–' : Math.round(v) + '°';
  const gext = (u, label, cls = 'gbtn full') => `<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;
  const head = (en, ko, d = '') => `<div class="page-h"><p class="en">${en}</p><p class="ko">${ko}</p>${d ? `<p class="d">${d}</p>` : ''}</div>`;
  const sh = (en, ko, more = '') => `<div class="sh"><h2>${en}<small>${ko}</small></h2>${more}</div>`;
  const row = p => { const k = MG.km(p); return `<a data-go="place/${p.i}"><b>${esc(p.n)}</b><small>${esc(p.s || p.k)}${p.h ? ' · ' + esc(p.h.split('\n')[0]).slice(0, 22) : ''}</small><span class="r num">${MG.fmtKm(k) || '—'}<small>${k != null ? MG.walk(k) : '위치 확인중'}</small></span></a>`; };
  function rows(L, step = 20) {
    const id = 'l' + Math.random().toString(36).slice(2, 7);
    setTimeout(() => { const b = document.getElementById(id); if (!b) return; let n = step; const m = b.nextElementSibling;
      m && m.classList.contains('morebtn') && m.addEventListener('click', () => { n += step; b.innerHTML = L.slice(0, n).map(row).join(''); if (n >= L.length) m.remove(); else m.textContent = `${L.length - n}곳 더 보기`; }); });
    return `<div class="ls" id="${id}">${L.slice(0, step).map(row).join('')}</div>${L.length > step ? `<button class="gbtn morebtn" style="width:100%;margin-top:18px">${L.length - step}곳 더 보기</button>` : ''}`;
  }
  const link = (go, t, s, r = ic('arrow-right')) => `<a ${/^(https?:|tel:)/.test(go) ? `href="${go}" ${go.startsWith('tel:') ? '' : 'target="_blank" rel="noopener"'}` : `data-go="${go}"`}><b>${t}</b><small>${s}</small><span class="r">${r}</span></a>`;

  function heroImage() {
    const w = MG.WX.base, now = Date.now();
    const night = w && w.sunset ? (now > new Date(w.sunset).getTime() || now < new Date(w.sunrise).getTime()) : (new Date().getHours() >= 17 || new Date().getHours() < 7);
    if (MG.SEASON !== '겨울') return ['r4_summer', 'Under the summer stars', '여름 밤의 덕유산'];
    return night ? ['r4_night', 'Tonight on Deogyusan', '오늘 밤 덕유산'] : ['r4_gondola', 'Above the snowline', '설선 위로'];
  }

  const V = {};
  V.home = el => {
    const [img, en, ko] = heroImage(), w = MG.WX, b = w.base, t = w.top, s = MG.shuttle(), nx = s.town.go || s.town.back, N = MG.LITE.notices;
    const dine = MG.list({ cat: '먹거리' }).filter(p => p.r === '리조트 안').slice(0, 5);
    el.innerHTML = `
      <section class="hero"><img src="../assets/${img}.webp" alt="" fetchpriority="high"><span class="ai-tag">AI 연출 이미지</span>
        <div class="hero-in"><p class="en" id="heroEn">${en}</p><p class="ko">${ko}</p>
          <div class="hero-temp"><b class="num">${b ? deg(b.t) : '—'}</b><span>${b ? MG.WMO(b.code)[1] + ' · 리조트 베이스<br>설천봉 ' + deg(t.t) + ' · 바람 ' + Math.round(t.w) + 'm/s' : w.state === 'fail' ? '날씨를 불러오지 못했어요' : '날씨를 확인하고 있어요'}</span></div></div>
        <span class="scroll-cue" aria-hidden="true"></span></section>
      <section class="sec" style="margin-top:8px">${sh('Conditions', '오늘의 상황', '<a data-go="weather">자세히</a>')}
        <div class="ledger">
          <div><small>베이스 780m</small><b class="num">${b ? deg(b.t) : '—'}<i>체감 ${b ? deg(b.feel) : '—'}</i></b></div>
          <div><small>설천봉 1,520m</small><b class="num">${t ? deg(t.t) : '—'}<i>체감 ${t ? deg(t.feel) : '—'}</i></b></div>
          <div><small>산 위 바람</small><b class="num">${t ? Math.round(t.w) : '—'}<i>m/s</i></b></div>
          <div><small>일몰</small><b class="num">${b ? b.sunset.slice(11) : '—'}</b></div>
        </div>
        ${t ? `<p class="note">${MG.windNote(t)}</p>` : ''}</section>
      <section class="sec">${sh('Today', '오늘 이용하기')}
        <div class="ls">
          ${link('gondola', '관광곤도라', MG.GON.hours + ' · 운행 여부는 공식 공지', '<em>Gondola</em>')}
          ${link('shuttle', '무주읍 셔틀', nx ? `다음 ${s.town.go ? '무주읍 출발' : '리조트 출발'} ${nx.at}` : '오늘 운행이 끝났어요', nx ? `<span class="num">${nx.in}′</span><small>뒤</small>` : '—')}
          ${link('slopes', '슬로프 현황', '리조트 공식 화면', '<em>Slopes</em>')}
          ${link('webcams', '실시간 웹캠', '설천·만선·설천봉', '<em>Live</em>')}
        </div></section>
      <section class="sec"><div class="plate"><img src="../assets/r4_gondola.webp" alt="" loading="lazy"><span class="ai-tag">AI 연출 이미지</span><div class="cap"><p class="en">Dining at the resort</p><p>리조트 안에서 걸어서 갈 수 있는 식당</p></div></div>
        <div class="ls">${dine.map(row).join('')}</div><a class="gbtn" data-go="cat/먹거리" style="margin-top:18px">모든 식당 보기</a></section>
      <section class="sec">${sh('Notices', '리조트 공식 공지', '<a data-go="notices">전체</a>')}
        <div class="ls">${N ? N.items.slice(0, 3).map(x => link(x.url, esc(x.title), x.date, ic('arrow-up-right'))).join('') : `<div class="it"><b class="sk">${MG.LITE.state === 'fail' ? '불러오지 못했어요' : '불러오는 중'}</b></div>`}</div>
        <p class="note">리조트와 관계없는 비공식 안내예요. 영업시간·요금은 바뀔 수 있어요. <a data-go="about" style="border-bottom:1px solid var(--rule)">이 시안에 대해</a></p></section>`;
    if (window.Motion && !MG.reduce.matches && !V._heroShown) { V._heroShown = 1; Motion.animate('.hero-in > *', { opacity: [0, 1], y: [18, 0] }, { delay: Motion.stagger(0.14, { startDelay: 0.2 }), duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }); }
  };

  V.explore = el => {
    const cats = MG.ORDER[MG.SEASON];
    el.innerHTML = head('Explore', '둘러보기', '리조트 안팎 351곳. 가까운 순으로 보여드려요.') + `<section class="sec" style="margin-top:24px">
      <a class="searchline" data-go="search" style="margin:0 0 26px">${ic('search')}<span style="color:var(--mist);font-family:var(--ko)">이름으로 찾기</span></a>
      <div class="cats">${cats.map(c => `<a data-go="cat/${c}"><em>${EN[c]}</em><span>${c}</span><span class="n num">${MG.count(c)}</span></a>`).join('')}</div>
      <div class="ls" style="margin-top:28px">${link('nearby', '주변 명소', '구천동 계곡·백련사·산책로', '<em>Nature</em>')}${link('map', '지도로 보기', '분류별 야간 지도', '<em>Map</em>')}${link('saved', '저장한 곳', '이 휴대폰에만 저장', `<span class="num">${MG.favs().length}</span>`)}</div></section>`;
  };

  const baseSeg = () => `<div class="seg" role="group" aria-label="거리 기준">${[['설천하우스', '설천하우스'], ['만선하우스', '만선하우스'], ['me', '내 위치']].map(([k, l]) => `<button data-base="${k}" class="${MG.st.base === k ? 'on' : ''}" aria-pressed="${MG.st.base === k}">${l}</button>`).join('')}</div>`;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-base]'); if (!b) return;
    if (b.dataset.base === 'me') { try { MG.toast('위치를 찾는 중…'); await MG.locate(); } catch (er) { MG.toast(er === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); return; } }
    MG.setBase(b.dataset.base); MG.rerender();
  });

  V.cat = (el, c) => {
    const Z = MG.zones(c);
    el.innerHTML = head(EN[c] || c, c, `${MG.list({ cat: c }).length}곳 · 가까운 순`) + baseSeg() + `<section class="sec" style="margin-top:6px">
      ${c === '주차장' ? `<div class="ls" style="margin-top:20px">${link('car', MG.car() ? '저장한 내 차 위치' : '내 차 위치 저장', '주차하고 차 옆에서 저장해 두세요', '<em>Car</em>')}</div>` : ''}
      ${Z.map(([z, L]) => `<p class="zone">${esc(z)}</p>${rows(L, 8)}`).join('')}</section>`;
  };
  V.nearby = el => {
    const L = MG.list({ cat: '놀거리' });
    el.innerHTML = head('Nature', '주변 명소', '구천동 계곡과 덕유산, 리조트 안 산책로와 시설.') + baseSeg() + `<section class="sec" style="margin-top:6px"><p class="zone">리조트 밖</p>${rows(L.filter(p => p.r === '리조트 밖'), 10)}<p class="zone">리조트 안</p>${rows(L.filter(p => p.r === '리조트 안'), 10)}</section>`;
  };

  V.place = (el, id) => {
    const p = MG.byId(id); if (!p) { el.innerHTML = '<div class="empty"><em>Not found</em>장소를 찾지 못했어요.</div>'; return; }
    MG.seen(p); const k = MG.km(p);
    const draw = () => { const fav = MG.isFav(p);
      el.innerHTML = `<article class="pd"><p class="cat">${EN[p.b] || ''}</p><h1>${esc(p.n)}</h1><p class="d num">${esc(p.s || p.k)} · ${k != null ? MG.fmtKm(k) + ', ' + MG.walk(k) : '위치 확인중'}</p>
        <div class="btns">${p.la != null ? `<a class="gbtn fill" href="${MG.navUrl(p)}" target="_blank" rel="noopener">${ic('navigation')}길안내</a>` : '<span class="gbtn" style="opacity:.5">위치 확인중</span>'}${p.t ? `<a class="gbtn" href="${MG.tel(p.t)}">${ic('phone')}전화</a>` : '<span class="gbtn" style="opacity:.4">번호 없음</span>'}
          <button class="gbtn full ${fav ? 'on' : ''}" id="fv" aria-pressed="${fav}">${ic('bookmark')}${fav ? '저장됨' : '저장하기'}</button></div>
        <dl class="facts">${p.h ? `<div><dt>영업시간</dt><dd>${esc(p.h)}</dd></div>` : ''}${p.t ? `<div><dt>전화</dt><dd class="num">${esc(p.t)}</dd></div>` : ''}${p.a ? `<div><dt>주소</dt><dd>${esc(p.a)}</dd></div>` : ''}<div><dt>구역</dt><dd>${esc(p.z)} · ${esc(p.r)}${p.q && p.q !== '정확' ? ' · ' + esc(p.q) : ''}</dd></div></dl>
        ${p.la != null ? '<div class="pd-map" id="pm"></div>' : ''}<p class="note">영업시간·요금은 바뀔 수 있어요. 방문 전 전화로 확인해 주세요.</p></article>`;
      $('#fv', el).addEventListener('click', () => { const on = MG.toggleFav(p); MG.toast(on ? '저장했어요' : '저장을 취소했어요'); draw(); });
      if (p.la != null) MG.map($('#pm', el), [p], { center: [p.la, p.lo], zoom: 16, color: () => '#cbb48a' }).then(m => { m.dragging.disable(); m.scrollWheelZoom.disable(); }).catch(() => {});
    };
    draw();
  };

  let mapCat = null;
  V.map = el => {
    const cats = MG.ORDER[MG.SEASON]; mapCat = mapCat || cats[0];
    el.innerHTML = `<div class="mapnight" id="mn"></div><div class="hscroll map-cats">${cats.map(c => `<button data-mc="${c}" class="${c === mapCat ? 'on' : ''}">${c}</button>`).join('')}</div>`;
    const draw = () => { const o = $('#mn', el), b = o.cloneNode(); o.replaceWith(b);
      MG.map(b, MG.list({ cat: mapCat }), { color: () => '#cbb48a', onPick: p => { MG.sheet(`<p class="en" style="font-size:16px;color:var(--gold);font-style:italic;margin-top:8px">${EN[p.b] || ''}</p><p class="ko" style="font-size:22px;font-weight:500;margin:4px 0">${esc(p.n)}</p><p style="color:var(--mist);font-size:13.5px" class="num">${esc(p.s || p.k)} · ${MG.fmtKm(MG.km(p))}</p>
          <div class="btns"><a class="gbtn fill" href="${MG.navUrl(p)}" target="_blank" rel="noopener">길안내</a><a class="gbtn" data-go="place/${p.i}" data-close>자세히</a></div>`); } })
        .catch(() => { b.innerHTML = '<div class="empty" style="padding-top:200px">지도를 불러오지 못했어요.</div>'; }); };
    $$('[data-mc]', el).forEach(b => b.addEventListener('click', () => { mapCat = b.dataset.mc; $$('[data-mc]', el).forEach(x => x.classList.toggle('on', x === b)); draw(); }));
    draw();
  };

  V.concierge = el => {
    const car = MG.car(), F = MG.favs();
    el.innerHTML = head('Concierge', '컨시어지', '이동·안전·소식을 한곳에.') + `<section class="sec" style="margin-top:24px">
      <div class="ls">${link('car', '내 차 위치', car ? esc(car.p || '저장됨') + ' · 길안내 받기' : '주차 위치 저장', '<em>Car</em>')}
        ${link('transport', '귀가·교통', '택시·대리운전·버스·기차', '<em>Taxi</em>')}
        ${link('shuttle', '셔틀버스', '시간표·다음 출발', '<em>Shuttle</em>')}
        ${link('chat', '현장 채팅', '주차·곤도라·셔틀 질문', '<em>Chat</em>')}
        ${link('kids', '아이와 함께', '눈썰매장·스키학교·미아 예방', '<em>Family</em>')}
        ${link('notices', '공식 공지', '휴장·운영 안내', '<em>News</em>')}
        ${link('saved', '저장한 곳', `${F.length}곳`, '<em>Saved</em>')}</div>
      <a class="gbtn full" data-go="sos" style="margin-top:28px;border-color:#d08a74;color:#f0b7a6">${ic('siren')}긴급 연락 · 119·의무실·패트롤</a></section>`;
  };

  V.weather = el => {
    const w = MG.WX; if (!w.base) { el.innerHTML = head('The Weather', '고도별 날씨', w.state === 'fail' ? '날씨를 불러오지 못했어요.' : '불러오는 중…'); return; }
    const one = (en, ko, x) => `<section class="sec">${sh(en, ko)}<div class="ledger"><div><small>지금</small><b class="num">${deg(x.t)}<i>${MG.WMO(x.code)[1]}</i></b></div><div><small>체감</small><b class="num">${deg(x.feel)}</b></div>
      <div><small>최저 / 최고</small><b class="num" style="font-size:26px">${deg(x.lo)} / ${deg(x.hi)}</b></div><div><small>바람 / 돌풍</small><b class="num" style="font-size:26px">${Math.round(x.w)} / ${Math.round(x.gust)}<i>m/s</i></b></div></div>
      <div class="hscroll hours">${x.hours.map((h, i) => `<div><span>${i ? h.t.slice(11, 13) + '시' : '지금'}</span>${ic(MG.WMO(h.code)[0])}<b class="num">${deg(h.temp)}</b></div>`).join('')}</div></section>`;
    el.innerHTML = head('The Weather', '고도별 날씨', `Open-Meteo 예보 · ${w.base.time.slice(11)} 기준`) + one('At the base', '리조트 베이스 780m', w.base) + one('At the summit', '설천봉 1,520m', w.top) + `<section class="sec"><p class="box">${MG.windNote(w.top)}</p></section>`;
  };

  V.status = el => {
    el.innerHTML = head('Resort Status', '리조트 현황', '이 앱이 확인할 수 있는 정보와 공식 화면에서만 볼 수 있는 정보를 나눴어요.') + `<section class="sec" style="margin-top:24px"><div class="ls">
      ${link('weather', '고도별 날씨', 'Open-Meteo 예보')}${link('gondola', '곤도라', '요금·시간·바람')}${link('shuttle', '셔틀', '2026 시즌 시간표')}${link('notices', '공식 공지', '홈페이지 자동 확인')}${link('slopes', '슬로프 현황', '공식 화면')}${link('webcams', '웹캠', '공식 화면')}</div></section>`;
  };

  V.gondola = el => {
    const G = MG.GON, t = MG.WX.top, N = MG.LITE.notices, hot = N ? N.items.filter(x => /곤도라|휴장|운휴|중단/.test(x.title)) : [];
    el.innerHTML = `<section class="sec" style="margin-top:0"><div class="plate"><img src="../assets/r4_gondola.webp" alt=""><span class="ai-tag">AI 연출 이미지</span><div class="cap"><p class="en">The Gondola</p><p>${G.season}</p></div></div>
      <div class="ledger"><div><small>운행</small><b class="num" style="font-size:24px">09:00–16:00</b></div><div><small>하행 마감</small><b class="num" style="font-size:24px">16:30</b></div>
        ${G.fares.map(([k, a, c]) => `<div><small>${k} 대인 / 소인</small><b class="num" style="font-size:22px">${(a / 1000).toFixed(0)}<i>천원</i> / ${(c / 1000).toFixed(0)}<i>천원</i></b></div>`).join('')}</div>
      <p class="note">${G.note} 공식 안내 ${G.checked} 확인 · 요금은 바뀔 수 있어요.</p>
      <p class="box">설천봉 바람 ${t ? Math.round(t.w) + 'm/s, 돌풍 ' + Math.round(t.gust) + 'm/s. ' + MG.windNote(t) : '확인 중.'} 예보값이라 실제 운행과 다를 수 있어요.</p>
      ${hot.length ? `<div class="ls" style="margin-top:22px">${hot.map(x => link(x.url, esc(x.title), x.date, ic('arrow-up-right'))).join('')}</div>` : ''}
      <div class="btns">${gext(G.reserve, '예약하기 (공식)', 'gbtn fill')}${gext(G.src, '공식 안내', 'gbtn')}</div></section>`;
  };

  V.shuttle = el => {
    const s = MG.shuttle(), now = MG.nowMin();
    const tl = L => `<div class="hscroll hours">${L.map(x => `<div style="${MG.mins(x) <= now ? 'opacity:.35' : ''}"><span>${MG.mins(x) <= now ? '지남' : L.find(y => MG.mins(y) > now) === x ? '다음' : ''}</span><b class="num">${x}</b></div>`).join('')}</div>`;
    el.innerHTML = head('Shuttle', '셔틀버스', s.note) + `
      <section class="sec">${sh('From Muju town', '무주읍 → 리조트 · 약 55분')}${tl(s.town.all.go)}<p class="note">관광안내소 위 P1 주차장 출발</p></section>
      <section class="sec">${sh('To Muju town', '리조트 → 무주읍')}${tl(s.town.all.back)}<p class="note">만선하우스·티롤사거리·설천하우스·웰컴센터 뒤</p></section>
      <section class="sec">${sh('Resort loop', '리조트 단지 셔틀 · 겨울 시즌')}<div class="ls">${s.routes.map(r => `<div class="it"><b>${esc(r.n)}</b><small>${esc(r.r)}</small><span class="r num" style="font-size:14px">${r.s}–${r.e}<small>${esc(r.status)}</small></span></div>`).join('')}</div>
        <div class="btns">${gext(MG.tel(s.phone), '셔틀 문의 ' + s.phone)}</div></section>`;
  };

  V.slopes = el => {
    el.innerHTML = head('Slopes', '슬로프 현황', '오픈한 슬로프와 리프트는 리조트가 공식 화면에서 직접 갱신해요. 이 앱은 그 정보를 받아오지 않아, 정확한 확인을 위해 공식 화면으로 연결해요.') +
      `<section class="sec" style="margin-top:20px"><div class="btns" style="margin-top:0">${gext(MG.SLOPE, '공식 슬로프 현황', 'gbtn fill full')}${gext(MG.GON.notices, '휴장·야간 운영 공지')}</div>
      <p class="zone">슬로프 가까이</p>${rows(MG.list({ cat: '곤도라·스키' }), 12)}</section>`;
  };
  V.webcams = el => {
    el.innerHTML = head('Live Cameras', '웹캠', '리조트 공식 웹캠을 새 창으로 열어요.') + `<section class="sec" style="margin-top:20px"><div class="ls">${MG.CAMS.map(c => link(c.u, c.n, 'mdysresort.com', ic('arrow-up-right'))).join('')}</div><p class="note">일부 웹캠은 휴대폰에서 열리지 않을 수 있어요.</p></section>`;
  };
  V.notices = el => {
    const L = MG.LITE, s = L.settings || {};
    el.innerHTML = head('Notices', '공식 공지', '리조트 홈페이지 공지를 자동으로 확인해요.') + `<section class="sec" style="margin-top:20px">${s['공지'] ? `<p class="box" style="margin:0 0 20px;color:var(--ivory)">${esc(s['공지'])}</p>` : ''}
      <div class="ls">${L.notices ? L.notices.items.map(x => link(x.url, esc(x.title), x.date, ic('arrow-up-right'))).join('') : `<div class="it"><b>${L.state === 'fail' ? '공지를 불러오지 못했어요' : '불러오는 중…'}</b></div>`}</div>
      <div class="btns">${gext(MG.GON.notices, '리조트 공지 전체 보기')}</div></section>`;
  };

  V.search = el => {
    el.innerHTML = head('Search', '검색') + `<label class="searchline">${ic('search')}<span class="sr">검색어</span><input id="q" type="search" placeholder="순두부, 약국, 렌탈…" autocomplete="off" enterkeyhint="search"></label><section class="sec" style="margin-top:20px" id="sr"></section>`;
    const q = $('#q', el), out = $('#sr', el);
    const run = () => { const v = q.value.trim(); MG.st.lastQ = v; MG.save();
      if (!v) { const R = MG.recents(); out.innerHTML = R.length ? `<p class="zone" style="margin-top:0">최근 본 곳</p>${rows(R, 10)}` : '<div class="empty"><em>What are you looking for?</em>가게나 시설 이름으로 찾아보세요.</div>'; return; }
      const L = MG.list({ q: v }); out.innerHTML = L.length ? `<p class="zone" style="margin-top:0">${L.length}곳</p>${rows(L)}` : `<div class="empty"><em>No results</em>'${esc(v)}'에 맞는 곳이 없어요. 다른 단어로 찾아보세요.</div>`; };
    q.value = MG.st.lastQ || ''; q.addEventListener('input', run); run(); setTimeout(() => q.focus(), 300);
  };

  V.saved = el => {
    const F = MG.favs(), R = MG.recents();
    el.innerHTML = head('Saved', '저장한 곳', '이 휴대폰에만 저장돼요.') + `<section class="sec" style="margin-top:20px">${F.length ? rows(F) : '<div class="empty"><em>Nothing saved yet</em>장소 화면에서 저장하기를 눌러보세요.</div>'}${R.length ? `<p class="zone">최근 본 곳</p>${rows(R, 8)}` : ''}</section>`;
  };

  V.car = el => {
    const c = MG.car();
    el.innerHTML = head('Your Car', '내 차 위치', '주차하고 차 옆에서 저장하세요. 위치는 이 휴대폰에만 저장돼요.') + `<section class="sec" style="margin-top:20px">` + (c
      ? `<dl class="facts"><div><dt>가까운 곳</dt><dd>${esc(c.p || '주차장 밖')}</dd></div><div><dt>저장</dt><dd>${new Date(c.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</dd></div>${c.m ? `<div><dt>메모</dt><dd>${esc(c.m)}</dd></div>` : ''}</dl>
         <div class="pd-map" id="cm"></div><div class="btns"><a class="gbtn fill full" href="${MG.carNav(c)}" target="_blank" rel="noopener">${ic('navigation')}내 차로 길안내</a><button class="gbtn" id="cs">다시 저장</button><button class="gbtn" id="cd">지우기</button></div>`
      : `<label class="searchline" style="margin:0">${ic('pencil')}<span class="sr">메모</span><input id="cmemo" placeholder="메모 (예: B구역 3번째 줄)"></label><div class="btns"><button class="gbtn fill full" id="cs">${ic('map-pin')}지금 위치를 내 차로 저장</button></div>`) + '</section>';
    const cs = $('#cs', el); cs.addEventListener('click', async () => { cs.disabled = true; cs.textContent = '위치를 찾는 중…'; try { await MG.saveCar(($('#cmemo', el) || {}).value || (c && c.m) || ''); MG.toast('저장했어요'); MG.rerender(); } catch (e) { MG.toast(e === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); cs.disabled = false; cs.textContent = '다시 시도'; } });
    const cd = $('#cd', el); cd && cd.addEventListener('click', () => { MG.delCar(); MG.rerender(); });
    if (c) MG.map($('#cm', el), [], { center: [c.la, c.lo], zoom: 17 }).catch(() => {});
  };

  V.sos = el => {
    el.innerHTML = head('Emergency', '긴급 연락', '누르면 바로 전화를 걸어요.') + `<section class="sec" style="margin-top:20px"><div class="ls">${MG.SOS.map(([i, n, t], k) => link('tel:' + t.replace(/-/g, ''), n, t, ic('phone'))).join('')}</div>
      <p class="box">아이를 잃어버렸다면 가까운 매표소나 하우스 안내데스크, 패트롤에 바로 알려주세요.</p><p class="zone">가까운 약국·병원</p>${rows(MG.medNear(8), 8)}</section>`;
  };
  V.transport = el => {
    const t = MG.transport();
    el.innerHTML = head('Getting Home', '귀가·교통', '리조트 안은 택시가 적어 오래 걸릴 수 있어요. 늦은 밤에는 미리 부르세요.') + `<section class="sec" style="margin-top:20px"><div class="ls">
      ${t.calls.map(c => link(MG.tel(c.t), esc(c.n), c.kind + ' · ' + c.t, ic('phone'))).join('')}${link(t.kakaoT, '카카오T', '택시·대리운전 앱 호출', ic('arrow-up-right'))}</div>
      <p class="zone">버스·기차</p><div class="ls">${t.stations.map(s => link(s.nav, esc(s.n), esc(s.d) + (s.t ? ' · ' + s.t : ''), ic('navigation'))).join('')}</div>
      <div class="btns">${gext(t.bus, '시외버스 예매', 'gbtn')}<a class="gbtn" data-go="shuttle">무주읍 셔틀</a></div></section>`;
  };
  V.kids = el => {
    const K = MG.kids();
    el.innerHTML = head('With Children', '아이와 함께', K.note) + `<section class="sec" style="margin-top:6px">${K.sections.map(s => `<p class="zone">${s.title}</p><div class="ls">${s.items.map(({ p, info }) => `<a data-go="place/${p.i}"><b>${esc(p.n)}</b><small>${esc(info)}</small><span class="r">${ic('arrow-right')}</span></a>`).join('')}</div>`).join('')}
      <p class="zone">미아 예방</p><div class="ls">${K.tips.map(t => `<div class="it"><small style="color:var(--ivory);font-size:14.5px">${esc(t)}</small></div>`).join('')}</div></section>`;
  };

  let topic = '전체';
  V.chat = el => {
    MG.chatList(); const M = MG.chatMsgs(topic), C = MG.CHAT;
    el.innerHTML = head('Live Chat', '현장 채팅', '지금 리조트에 있는 사람들과 주차·곤도라·셔틀 상황을 나눠요. 글은 24시간 뒤 사라져요.') +
      `<div class="chips">${['전체', ...MG.TOPICS].map(t => `<button class="${t === topic ? 'on' : ''}" data-tp="${t}" aria-pressed="${t === topic}">${t}</button>`).join('')}</div>
      <div class="thread"><p class="box" style="margin-top:4px">시안 화면이에요. 목록은 실제 채팅을 읽어오지만, 여기서 쓴 글·신고·차단은 이 휴대폰에서만 보여요.</p>
      ${C.state === 'loading' ? '<div class="post"><p class="x sk" style="height:44px"></p></div>'.repeat(3) : M.length ? M.map(m => `<div class="post ${m.mine ? 'mine' : ''}"><p class="h"><b>${esc(m.nick || '익명')}</b>${esc(m.topic)} · ${MG.ago(m.ts)}</p><button data-mid="${esc(m.id)}" data-uid="${esc(m.uid)}" data-mine="${m.mine ? 1 : ''}" aria-label="글 메뉴">${ic('ellipsis')}</button><p class="x">${esc(m.text)}</p></div>`).join('') : `<div class="empty"><em>${C.state === 'fail' ? 'Unavailable' : 'Quiet for now'}</em>${C.state === 'fail' ? '채팅을 불러오지 못했어요.' : '아직 올라온 글이 없어요.'}</div>`}</div>
      <form class="composer" id="cmp"><label class="sr" for="ct">메시지</label><input id="ct" maxlength="200" placeholder="${topic === '전체' ? '기타' : topic} 주제로 묻기" autocomplete="off"><button aria-label="보내기">${ic('arrow-up')}</button></form>`;
    $$('[data-tp]', el).forEach(b => b.addEventListener('click', () => { topic = b.dataset.tp; MG.rerender(); }));
    $('#cmp', el).addEventListener('submit', e => { e.preventDefault(); const v = $('#ct', el).value.trim(); if (v) MG.chatPost(v, topic === '전체' ? '기타' : topic); });
    $$('[data-mid]', el).forEach(b => b.addEventListener('click', () => {
      const s = MG.sheet(`<div class="ls" style="margin-top:8px">${b.dataset.mine ? `<a href="#" data-a="del"><b>내 글 지우기</b></a>` : `<a href="#" data-a="hide"><b>신고하고 숨기기</b><small>시안에서는 이 휴대폰에서만 숨겨요</small></a><a href="#" data-a="block"><b>이 사람 글 모두 숨기기</b><small></small></a>`}</div>`);
      s.body.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; e.preventDefault(); a.dataset.a === 'block' ? MG.chatBlock(b.dataset.uid) : MG.chatHide(b.dataset.mid); s.close(); MG.toast('처리했어요'); });
    }));
  };

  V.about = el => {
    el.innerHTML = head('About', 'R4 럭셔리 스키 리조트', '무주가이드 디자인 리뉴얼 비교용 시안이에요.') + `<section class="sec" style="margin-top:20px"><div class="ls">${['장소 351곳은 운영 중인 무주가이드와 같은 데이터예요.', '날씨는 Open-Meteo 예보, 공지는 리조트 홈페이지 자동 확인 값이에요.', '슬로프 현황은 실시간 데이터가 없어서 공식 화면으로 연결해요.', '배경 사진은 AI로 만든 연출 이미지예요. 실제 리조트 사진이 아니에요.', '채팅에서 쓴 글은 운영 서버로 보내지 않아요.', '리조트와 관계없는 비공식 안내예요.'].map(t => `<div class="it"><small style="color:var(--ivory);font-size:14.5px">${t}</small></div>`).join('')}</div><div class="btns"><a class="gbtn full" href="../">시안 비교 화면으로</a></div></section>`;
  };

  /* 서랍 메뉴 */
  const drawer = $('#drawer'), mb = $('#menuBtn');
  const DL = [['home', 'Resort', '리조트'], ['weather', 'Weather', '날씨'], ['gondola', 'Gondola', '곤도라'], ['shuttle', 'Shuttle', '셔틀'], ['status', 'Status', '리조트 현황'], ['explore', 'Explore', '둘러보기'], ['map', 'Map', '지도'], ['concierge', 'Concierge', '컨시어지'], ['chat', 'Live chat', '현장 채팅'], ['sos', 'Emergency', '긴급 연락']];
  $('#drawerList').innerHTML = DL.map(([g, en, ko]) => `<li><a data-go="${g}" data-dclose><em>${en}</em><span>${ko}</span></a></li>`).join('');
  function openDrawer() {
    drawer.hidden = false; mb.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
    if (window.Motion && !MG.reduce.matches) { Motion.animate(drawer, { opacity: [0, 1] }, { duration: .35 }); Motion.animate('#drawerList li', { opacity: [0, 1], x: [-14, 0] }, { delay: Motion.stagger(0.04, { startDelay: 0.1 }), duration: .5, ease: [0.2, 0.7, 0.2, 1] }); }
    $('#drawerX').focus();
  }
  function closeDrawer() { drawer.hidden = true; mb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; mb.focus({ preventScroll: true }); }
  mb.addEventListener('click', openDrawer); $('#drawerX').addEventListener('click', closeDrawer);
  drawer.addEventListener('click', e => { if (e.target.closest('[data-dclose]')) { drawer.hidden = true; mb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });

  const hdr = $('#hdr');
  function after(rt) {
    const n = rt.name, sub = !MAIN.includes(n);
    document.body.classList.toggle('sub', sub);
    const P = PAGE[n];
    $('#hdrT').innerHTML = n === 'home' ? '' : n === 'cat' ? `<em>${EN[rt.args[0]] || ''}</em>` : P ? `<em>${P[0]}</em>` : n === 'place' ? '' : `<em>${{ explore: 'Explore', concierge: 'Concierge', map: 'Map' }[n] || 'Muju'}</em>`;
    $$('.dock a').forEach(a => { const on = a.dataset.tab === n || (a.dataset.tab === 'explore' && ['cat', 'place', 'map', 'search', 'saved', 'nearby'].includes(n)) || (a.dataset.tab === 'concierge' && ['car', 'transport', 'chat', 'kids', 'sos', 'notices'].includes(n)) || (a.dataset.tab === 'home' && ['weather', 'gondola', 'shuttle', 'slopes', 'webcams', 'status', 'about'].includes(n)); a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    document.title = (rt.name === 'place' && MG.byId(rt.args[0]) ? MG.byId(rt.args[0]).n : ((P && P[1]) || { home: '리조트', explore: '둘러보기', concierge: '컨시어지', map: '지도' }[n] || rt.args[0] || '무주')) + ' · R4 무주 현장가이드 시안';
    onScroll();
  }
  function onScroll() { const r = MG.route || {}; hdr.classList.toggle('solid', !(r.name === 'home' && scrollY < innerHeight * .6) && r.name !== 'map'); hdr.classList.toggle('deep', r.name === 'map' || r.name === 'place' || scrollY > 70); }
  addEventListener('scroll', onScroll, { passive: true });
  const live = { wx: ['home', 'weather', 'gondola'], lite: ['home', 'notices', 'gondola', 'transport'], chat: ['chat'] };
  Object.entries(live).forEach(([ev, views]) => MG.on(ev, () => { const r = MG.route; if (!r || !views.includes(r.name)) return; const y = scrollY; MG.rerender(); requestAnimationFrame(() => scrollTo(0, y)); }));

  MG.ready.then(() => {
    MG.start({ root: '#view', views: V, onAfter: after });
    MG.weather(); MG.lite();
    const sp = $('#splash'); if (sessionStorage.getItem('r4s') || MG.reduce.matches) sp.remove(); else { sessionStorage.setItem('r4s', 1); setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 900); }, 2000); }
  }).catch(() => { $('#view').innerHTML = '<div class="empty"><em>Unavailable</em>장소 정보를 불러오지 못했어요. 새로고침해 주세요.</div>'; $('#splash') && $('#splash').remove(); });
})();
