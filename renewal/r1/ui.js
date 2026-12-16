/* R1 프리미엄 미니멀 — 화면 그리기만 담당. 기능·데이터는 core.js(MG) */
(() => {
  const { $, $$, esc, ic } = MG;
  const T = { home: '오늘', explore: '둘러보기', map: '지도', saved: '보관함', weather: '날씨', status: '리조트 현황', gondola: '곤도라', shuttle: '셔틀버스', webcams: '웹캠', slopes: '슬로프',
    search: '검색', car: '내 차 위치', chat: '현장 채팅', notices: '공식 공지', sos: '긴급 연락', transport: '귀가·교통', kids: '아이와 함께', nearby: '주변 명소', about: '이 시안에 대해' };
  const TABS = ['home', 'explore', 'map', 'saved'];
  const ext = (u, label, cls = 'btn ghost') => `<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;
  const deg = v => v == null ? '–' : Math.round(v) + '°';
  const bar = $('#bar');

  /* ---------- 공통 조각 ---------- */
  function placeRow(p) {
    const k = MG.km(p);
    return `<a class="pl press" data-go="place/${p.i}"><b>${esc(p.n)}</b><small>${esc(p.s || p.k)}${p.h ? ' · ' + esc(p.h.split('\n')[0]).slice(0, 26) : ''}</small>
      <span class="d num">${MG.fmtKm(k)}<small>${k != null ? MG.walk(k) : (p.q === '확인 필요' ? '위치 확인중' : '')}</small></span></a>`;
  }
  function placeList(L, step = 30) {
    const id = 'pl' + Math.random().toString(36).slice(2, 7);
    setTimeout(() => { const box = document.getElementById(id); if (!box) return; let n = step;
      const more = box.nextElementSibling; more && more.addEventListener('click', () => { n += step; box.innerHTML = L.slice(0, n).map(placeRow).join(''); if (n >= L.length) more.remove(); }); });
    return `<div class="places" id="${id}">${L.slice(0, step).map(placeRow).join('')}</div>${L.length > step ? `<button class="more press">${L.length - step}곳 더 보기</button>` : ''}`;
  }
  const baseSeg = () => `<div class="basebar"><span>거리 기준</span><div class="seg" role="group" aria-label="거리 기준">${[['설천하우스', '설천'], ['만선하우스', '만선'], ['me', '내 위치']].map(([k, l]) => `<button data-base="${k}" class="${MG.st.base === k ? 'on' : ''}" aria-pressed="${MG.st.base === k}">${l}</button>`).join('')}</div></div>`;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-base]'); if (!b) return;
    if (b.dataset.base === 'me') { try { MG.toast('위치를 찾는 중…'); await MG.locate(); } catch (er) { MG.toast(er === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); return; } }
    MG.setBase(b.dataset.base); MG.rerender();
  });
  const skel = n => `<div class="places">${Array.from({ length: n }, () => `<div class="pl"><b class="sk">가나다라마바사</b><small class="sk" style="width:60%">가나다라</small></div>`).join('')}</div>`;

  /* ---------- 하늘 사진: 계절·시간·날씨에 맞춰 ---------- */
  function skyImage() {
    const w = MG.WX.base, h = new Date().getHours();
    const night = w && w.sunset ? (Date.now() > new Date(w.sunset).getTime() || Date.now() < new Date(w.sunrise).getTime()) : (h >= 18 || h < 6);
    if (night) return ['../assets/r1_night.webp', true];
    return [MG.SEASON === '겨울' ? '../assets/r1_winter.webp' : '../assets/r1_summer.webp', false];
  }

  /* ========== 화면들 ========== */
  const V = {};

  V.home = el => {
    const [img, night] = skyImage(), w = MG.WX, b = w.base, t = w.top, sh = MG.shuttle(), car = MG.car();
    const cond = b ? MG.WMO(b.code) : null;
    const liveRoute = sh.routes.find(r => r.live);
    const next = sh.town.go || sh.town.back;
    el.innerHTML = `
    <section class="sky ${night ? 'night' : ''}">
      <img src="${img}" alt="" fetchpriority="high">
      <span class="ai-tag">AI 연출 이미지</span>
      <div class="sky-in">
        <p class="sky-place">무주 덕유산 리조트 · ${MG.today()}</p>
        <p class="sky-temp num" aria-label="리조트 베이스 기온">${b ? deg(b.t) : '<span class="sk" style="display:inline-block;width:150px;height:90px"></span>'}</p>
        <p class="sky-cond">${cond ? cond[1] : (w.state === 'fail' ? '날씨를 불러오지 못했어요' : '날씨 불러오는 중')}</p>
        ${b ? `<p class="sky-range num">최저 ${deg(b.lo)} · 최고 ${deg(b.hi)} · 체감 ${deg(b.feel)}</p>` : ''}
      </div>
    </section>
    <a class="alt press" data-go="weather" aria-label="고도별 날씨 자세히">
      ${[['베이스', '780m', b], ['설천봉', '1,520m', t]].map(([n, m, x]) => `<div class="alt-row"><span class="alt-h"><b>${n}</b>${m}</span>
        <span class="alt-c">${x ? ic(MG.WMO(x.code)[0]) + MG.WMO(x.code)[1] + ' · 바람 ' + Math.round(x.w) + 'm/s' : '<span class="sk" style="width:120px">불러오는 중</span>'}</span><span class="alt-t num">${x ? deg(x.t) : ''}</span></div>`).join('')}
      ${t ? `<p class="alt-note ${t.w >= 12 || t.gust >= 15 ? 'warn' : ''}">${MG.windNote(t)}</p>` : ''}
    </a>

    <section class="sec">
      <div class="bento">
        <a class="tile wide ink press" data-go="gondola">
          <span class="tile-k">${ic('cable-car')}관광곤도라</span>
          <span class="tile-v">${MG.GON.hours.split(' (')[0]}</span>
          <span class="tile-s">설천봉 바람 ${t ? Math.round(t.w) + 'm/s, 돌풍 ' + Math.round(t.gust) + 'm/s' : '확인 중'} · 운행 여부는 공식 공지로 확인</span>
          ${ic('arrow-up-right', 'ic arrow')}
        </a>
        <a class="tile tall press" data-go="shuttle">
          <span class="tile-k">${ic('bus')}무주읍 셔틀</span>
          ${next ? `<span class="big-min num">${next.in}<small>분 뒤</small></span><span class="tile-s">${sh.town.go ? '무주읍 출발' : '리조트 출발'} ${next.at}</span>` : `<span class="tile-v">오늘 운행 끝</span>`}
          <span class="tile-s">${liveRoute ? `<span class="live">단지 ${esc(liveRoute.n)}</span>` : sh.winter ? '단지 셔틀 운행 시간 아님' : '단지 셔틀은 겨울에만'}</span>
        </a>
        <a class="tile ice press" data-go="car">
          <span class="tile-k">${ic('car-front')}내 차</span>
          <span class="tile-v" style="font-size:17px">${car ? esc(car.p || '저장한 위치') : '주차 위치 저장'}</span>
          <span class="tile-s">${car ? new Date(car.t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }) + ' 저장' : '휴대폰에만 저장'}</span>
        </a>
        <a class="tile press" data-go="webcams">
          <span class="tile-k">${ic('video')}웹캠</span>
          <span class="tile-v" style="font-size:17px">설천 · 만선</span>
          <span class="tile-s">리조트 공식 화면</span>
        </a>
      </div>
    </section>

    <section class="sec">
      <div class="sec-h"><h2>지금 필요한 곳</h2><a data-go="explore">전체</a></div>
      <div class="hscroll chips" style="padding:0 4px">${MG.ORDER[MG.SEASON].slice(0, 6).map(c => `<a class="chip press" data-go="cat/${c}">${c}</a>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-h"><h2>현장 소식</h2><a data-go="notices">공지 전체</a></div>
      <div class="lines" id="homeNews">${newsLines()}</div>
    </section>

    <section class="sec">
      <div class="lines">
        ${[['chat', 'message-circle', '현장 채팅', '주차·곤도라·셔틀 질문'], ['transport', 'car-taxi-front', '귀가·교통', '택시·대리·버스'], ['kids', 'baby', '아이와 함께', '눈썰매장·스키학교·미아 예방'], ['sos', 'siren', '긴급 연락', '119·의무실·패트롤']]
          .map(([g, i, n, s]) => `<a class="line press" data-go="${g}">${ic(i)}<span class="t"><b>${n}</b><small>${s}</small></span>${ic('chevron-right')}</a>`).join('')}
      </div>
      <p class="note">${MG.TIP[MG.SEASON][0]}. ${MG.TIP[MG.SEASON][1]}<br>리조트와 관계없는 비공식 안내예요. 영업시간·요금은 바뀔 수 있어요. <a data-go="about" style="text-decoration:underline">이 시안에 대해</a></p>
    </section>`;
    // 하늘 사진이 스크롤에 맞춰 천천히 움직인다
    const im = $('.sky img', el);
    if (!MG.reduce.matches) { const f = () => { if (!im.isConnected) return removeEventListener('scroll', f); im.style.transform = `translateY(${scrollY * .35}px) scale(1.04)`; }; addEventListener('scroll', f, { passive: true }); }
  };
  function newsLines() {
    const L = MG.LITE, items = L.notices ? L.notices.items.slice(0, 3) : null, g = (L.settings || {})['곤도라'], n = (L.settings || {})['공지'];
    let h = '';
    if (n) h += `<div class="line">${ic('megaphone')}<span class="t"><b>${esc(n)}</b><small>운영자 공지</small></span></div>`;
    if (items) h += items.map(x => `<a class="line press" href="${x.url}" target="_blank" rel="noopener">${ic('file-text')}<span class="t"><b>${esc(x.title)}</b><small>리조트 공식 공지 · ${x.date}</small></span>${ic('arrow-up-right')}</a>`).join('');
    else if (L.state === 'fail') h += `<a class="line" href="${MG.GON.notices}" target="_blank" rel="noopener">${ic('file-text')}<span class="t"><b>공지를 불러오지 못했어요</b><small>리조트 공식 공지 페이지에서 확인하세요</small></span>${ic('arrow-up-right')}</a>`;
    else h += `<div class="line"><span class="t"><b class="sk">공식 공지 불러오는 중</b><small class="sk" style="width:40%">날짜</small></span></div>`;
    return h;
  }

  V.weather = el => {
    const w = MG.WX;
    if (!w.base) { el.innerHTML = `<div class="page-h"><h2>날씨</h2><p>${w.state === 'fail' ? '날씨를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.' : '불러오는 중…'}</p></div>`; return; }
    const sec = (n, m, x) => `<section class="sec"><div class="sec-h"><h2>${n} <span style="font-weight:400;color:var(--mute);font-size:15px">${m}</span></h2></div>
      <div class="bento">
        <div class="tile wide"><span class="tile-k">${ic(MG.WMO(x.code)[0])}${MG.WMO(x.code)[1]}</span><span class="big-min num" style="font-size:56px">${deg(x.t)}</span><span class="tile-s num">체감 ${deg(x.feel)} · 최저 ${deg(x.lo)} · 최고 ${deg(x.hi)}</span></div>
        <div class="tile"><span class="tile-k">${ic('wind')}바람</span><span class="tile-v num">${Math.round(x.w)} m/s</span><span class="tile-s">돌풍 ${Math.round(x.gust)} m/s</span></div>
        <div class="tile"><span class="tile-k">${ic('sunrise')}해</span><span class="tile-v num" style="font-size:18px">${x.sunrise.slice(11)} – ${x.sunset.slice(11)}</span><span class="tile-s">일출 – 일몰</span></div>
      </div>
      <div class="hscroll hours" style="margin-top:10px;padding:0">${x.hours.map((h, i) => `<div class="hr ${i ? '' : 'now'}"><span>${i ? h.t.slice(11, 13) + '시' : '지금'}</span>${ic(MG.WMO(h.code)[0])}<b class="num">${deg(h.temp)}</b></div>`).join('')}</div></section>`;
    el.innerHTML = `<div class="page-h"><h2>고도별 날씨</h2><p>Open-Meteo 예보 · ${w.base.time.slice(11)} 기준. 산 위는 아래보다 훨씬 춥고 바람이 강해요.</p></div>
      ${sec('리조트 베이스', '780m', w.base)}${sec('설천봉', '1,520m', w.top)}
      <p class="note" style="padding:14px 20px">${MG.windNote(w.top)}</p>`;
  };

  V.status = el => {
    el.innerHTML = `<div class="page-h"><h2>리조트 현황</h2><p>이 앱이 확인할 수 있는 정보와, 리조트 공식 화면에서만 볼 수 있는 정보를 나눠서 보여드려요.</p></div>
    <section class="sec"><div class="sec-h"><h2>여기서 바로 보기</h2></div><div class="lines">
      <a class="line press" data-go="weather">${ic('thermometer')}<span class="t"><b>고도별 날씨·바람</b><small>베이스·설천봉 실시간 예보</small></span>${ic('chevron-right')}</a>
      <a class="line press" data-go="gondola">${ic('cable-car')}<span class="t"><b>곤도라 요금·시간</b><small>공식 안내 ${MG.GON.checked} 확인</small></span>${ic('chevron-right')}</a>
      <a class="line press" data-go="shuttle">${ic('bus')}<span class="t"><b>셔틀 시간표</b><small>2026 시즌 공식 안내 기준</small></span>${ic('chevron-right')}</a>
      <a class="line press" data-go="notices">${ic('file-text')}<span class="t"><b>공식 공지</b><small>리조트 홈페이지 공지 자동 확인</small></span>${ic('chevron-right')}</a>
    </div></section>
    <section class="sec"><div class="sec-h"><h2>공식 화면에서 보기</h2></div><div class="lines">
      <a class="line press" data-go="slopes">${ic('mountain-snow')}<span class="t"><b>슬로프 오픈 현황</b><small>리조트가 직접 갱신</small></span>${ic('chevron-right')}</a>
      <a class="line press" data-go="webcams">${ic('video')}<span class="t"><b>실시간 웹캠</b><small>설천하우스 · 만선하우스 · 설천봉</small></span>${ic('chevron-right')}</a>
    </div><p class="note">슬로프·리프트 운행 현황은 이 앱이 직접 받지 못해요. 정확한 정보는 리조트 공식 화면에서 확인하세요.</p></section>`;
  };

  V.slopes = el => {
    el.innerHTML = `<div class="page-h"><h2>슬로프 현황</h2><p>오픈한 슬로프와 리프트는 리조트가 공식 화면에서 직접 갱신해요. 이 앱은 그 정보를 받아오지 않기 때문에, 잘못된 정보를 보여주지 않도록 공식 화면으로 연결해 드려요.</p></div>
      <div style="padding:0 20px;display:grid;gap:8px">${ext(MG.SLOPE, ic('mountain-snow') + '공식 슬로프 현황 열기', 'btn block')}${ext(MG.GON.notices, '휴장·야간 운영 공지 보기', 'btn ghost block')}</div>
      <section class="sec"><div class="sec-h"><h2>슬로프 근처</h2></div>${placeList(MG.list({ cat: '곤도라·스키' }), 12)}</section>`;
  };

  V.webcams = el => {
    el.innerHTML = `<div class="page-h"><h2>웹캠</h2><p>리조트 공식 웹캠을 새 창으로 열어요. 사람 많은 정도와 눈 상태를 직접 확인할 수 있어요.</p></div>
      <div class="lines" style="margin:0 16px">${MG.CAMS.map(c => `<a class="line press" href="${c.u}" target="_blank" rel="noopener">${ic('video')}<span class="t"><b>${c.n}</b><small>mdysresort.com</small></span>${ic('arrow-up-right')}</a>`).join('')}</div>
      <p class="note" style="padding:14px 20px">일부 웹캠은 휴대폰에서 열리지 않을 수 있어요(리조트 화면 사정).</p>`;
  };

  V.gondola = el => {
    const G = MG.GON, t = MG.WX.top, N = MG.LITE.notices;
    const hot = N && N.items.filter(x => /곤도라|휴장|운휴|중단/.test(x.title)).slice(0, 2);
    el.innerHTML = `<div class="page-h"><h2>관광곤도라</h2><p>${G.season}</p></div>
    <section class="sec" style="margin-top:6px"><div class="bento">
      <div class="tile wide ink"><span class="tile-k">${ic('clock')}이용 시간</span><span class="tile-v num">${G.hours}</span><span class="tile-s">${G.note}</span></div>
      <div class="tile wide ${t && (t.w >= 12 || t.gust >= 15) ? 'ice' : ''}"><span class="tile-k">${ic('wind')}설천봉 바람 (참고)</span><span class="tile-v num">${t ? Math.round(t.w) + ' m/s · 돌풍 ' + Math.round(t.gust) + ' m/s' : '확인 중'}</span><span class="tile-s">${MG.windNote(t) || ''} 예보값이라 실제 운행 여부와 다를 수 있어요.</span></div>
    </div></section>
    <section class="sec"><div class="sec-h"><h2>요금</h2></div><div class="lines" style="padding:14px 16px">
      <div class="fares"><span class="h">일반</span><span class="h">대인</span><span class="h">소인</span>${G.fares.map(([k, a, c]) => `<b>${k}</b><span class="num">${MG.won(a)}</span><span class="num">${MG.won(c)}</span>`).join('')}</div></div>
      <p class="note">공식 안내 ${G.checked} 확인 · 요금은 바뀔 수 있어요.</p></section>
    ${hot && hot.length ? `<section class="sec"><div class="sec-h"><h2>관련 공지</h2></div><div class="lines">${hot.map(x => `<a class="line" href="${x.url}" target="_blank" rel="noopener">${ic('file-text')}<span class="t"><b>${esc(x.title)}</b><small>${x.date}</small></span>${ic('arrow-up-right')}</a>`).join('')}</div></section>` : ''}
    <div style="padding:20px 16px 0;display:grid;gap:8px">${ext(G.reserve, '곤도라 예약 (공식)', 'btn block')}${ext(G.src, '공식 이용 안내', 'btn ghost block')}</div>`;
  };

  V.shuttle = el => {
    const s = MG.shuttle();
    el.innerHTML = `<div class="page-h"><h2>셔틀버스</h2><p>단지 셔틀은 겨울 시즌에만 약 15분 간격으로 무료 운행해요.</p></div>
    <section class="sec" style="margin-top:6px"><div class="bento">
      ${[['무주읍 → 리조트', s.town.go, s.town.all.go, '관광안내소 위 P1 주차장 출발 · 약 55분'], ['리조트 → 무주읍', s.town.back, s.town.all.back, '만선하우스·티롤사거리·설천하우스·웰컴센터 뒤']].map(([n, x, all, d]) => `
        <div class="tile wide"><span class="tile-k">${ic('bus')}${n}</span>
          ${x ? `<span class="big-min num">${x.in}<small>분 뒤 · ${x.at}</small></span>` : '<span class="tile-v">오늘 운행 끝</span>'}
          <span class="tile-s num">${all.join('  ')}<br>${d}</span></div>`).join('')}
    </div></section>
    <section class="sec"><div class="sec-h"><h2>리조트 단지 셔틀</h2></div><div class="lines">
      ${s.routes.map(r => `<div class="line"><span class="t"><b>${r.live ? `<span class="live">${esc(r.n)}</span>` : esc(r.n)}</b><small style="white-space:normal">${esc(r.r)}<br>${r.s} ~ ${r.e} · ${r.status}</small></span></div>`).join('')}
    </div><p class="note">${s.note}</p></section>
    <div style="padding:8px 16px">${ext(MG.tel(s.phone), ic('phone') + '셔틀 문의 ' + s.phone, 'btn ghost block')}</div>`;
  };

  V.explore = el => {
    const cats = MG.ORDER[MG.SEASON];
    el.innerHTML = `<div class="index"><h2 class="index-h">무엇을 찾고 있나요</h2>
      <a class="search-in press" data-go="search" style="margin:0 0 10px">${ic('search')}<span style="color:var(--mute)">가게·시설 이름 (예: 순두부, 약국)</span></a>
      ${cats.map(c => `<a class="idx press" data-go="cat/${c}">${ic(MG.CAT_ICON[c])}<b>${c}</b><span class="num">${MG.count(c)}</span></a>`).join('')}
      <a class="idx press" data-go="nearby">${ic('trees')}<b>주변 명소</b><span>계곡·사찰·산책로</span></a></div>
      <section class="sec"><div class="sec-h"><h2>도구</h2></div><div class="tools" style="padding:0">
        ${[['car', 'car-front', '내 차'], ['shuttle', 'bus', '셔틀'], ['gondola', 'cable-car', '곤도라'], ['transport', 'car-taxi-front', '귀가·교통'], ['chat', 'message-circle', '현장 채팅'], ['kids', 'baby', '아이와'], ['webcams', 'video', '웹캠'], ['status', 'activity', '리조트 현황'], ['sos', 'siren', '긴급']]
          .map(([g, i, n]) => `<a class="tool press" data-go="${g}">${ic(i)}${n}</a>`).join('')}</div></section>`;
  };

  V.cat = (el, c) => {
    const Z = MG.zones(c);
    el.innerHTML = `<div class="page-h"><h2>${esc(c)}</h2><p>${MG.st.base === 'me' ? '내 위치' : MG.st.base}에서 가까운 순</p></div>${baseSeg()}
      ${c === '주차장' ? `<div style="padding:14px 16px 0">${`<a class="line press" data-go="car" style="background:var(--ice);border-radius:16px;padding:14px 16px">${ic('car-front')}<span class="t"><b>${MG.car() ? '저장한 내 차 보기' : '내 차 위치 저장하기'}</b><small>주차하고 차 옆에서 눌러주세요</small></span>${ic('chevron-right')}</a>`}</div>` : ''}
      <div class="hscroll chips" style="margin-top:14px">${Z.map(([z, L]) => `<a class="chip press" href="#z-${encodeURIComponent(z)}" data-zone>${esc(z)} <span class="num" style="opacity:.6">${L.length}</span></a>`).join('')}</div>
      ${Z.map(([z, L]) => `<h3 class="zone" id="z-${encodeURIComponent(z)}">${esc(z)}</h3>${placeList(L, 12)}`).join('')}`;
    $$('[data-zone]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: MG.reduce.matches ? 'auto' : 'smooth' }); }));
  };

  V.nearby = el => {
    const L = MG.list({ cat: '놀거리' });
    const outside = L.filter(p => p.r === '리조트 밖'), inside = L.filter(p => p.r === '리조트 안');
    el.innerHTML = `<div class="page-h"><h2>주변 명소</h2><p>구천동 계곡과 덕유산, 리조트 안 산책로와 시설이에요.</p></div>${baseSeg()}
      <h3 class="zone">리조트 밖 · 계곡과 사찰</h3>${placeList(outside, 12)}<h3 class="zone">리조트 안</h3>${placeList(inside, 12)}`;
  };

  V.place = (el, id) => {
    const p = MG.byId(id); if (!p) { el.innerHTML = '<div class="empty">장소를 찾지 못했어요.</div>'; return; }
    MG.seen(p); const k = MG.km(p), fav = MG.isFav(p);
    el.innerHTML = `<div class="pd-map" id="pdMap" role="img" aria-label="${esc(p.n)} 위치 지도"></div>
    <article class="pd">
      <p class="pd-k">${esc(p.b)} · ${esc(p.s || p.k)}</p><h2>${esc(p.n)}</h2>
      <p class="pd-meta num">${k != null ? MG.fmtKm(k) + ' · ' + MG.walk(k) + ' (' + (MG.st.base === 'me' ? '내 위치' : MG.st.base) + ' 기준)' : '위치 확인중'}</p>
      <div class="acts">
        ${p.la != null ? `<a class="act primary press" href="${MG.navUrl(p)}" target="_blank" rel="noopener">${ic('navigation')}길안내</a>` : `<span class="act" aria-disabled="true">${ic('navigation')}위치 확인중</span>`}
        ${p.t ? `<a class="act press" href="${MG.tel(p.t)}">${ic('phone')}전화</a>` : `<span class="act" style="opacity:.45">${ic('phone')}번호 없음</span>`}
        <button class="act press ${fav ? 'on' : ''}" id="favBtn" aria-pressed="${fav}">${ic('bookmark')}${fav ? '저장됨' : '저장'}</button>
      </div>
      <dl class="facts">
        ${p.h ? `<div class="fact"><dt>영업시간</dt><dd>${esc(p.h).replace(/\n/g, '<br>')}</dd></div>` : ''}
        ${p.t ? `<div class="fact"><dt>전화</dt><dd class="num">${esc(p.t)}</dd></div>` : ''}
        ${p.a ? `<div class="fact"><dt>주소</dt><dd>${esc(p.a)}</dd></div>` : ''}
        <div class="fact"><dt>구역</dt><dd>${esc(p.z)} · ${esc(p.r)}</dd></div>
        ${p.q && p.q !== '정확' ? `<div class="fact"><dt>위치</dt><dd>${esc(p.q)}</dd></div>` : ''}
      </dl>
      <p class="note">영업시간·요금은 바뀔 수 있어요. 방문 전 전화로 확인해 주세요. ${p.la != null ? `<a href="${MG.mapUrl(p)}" target="_blank" rel="noopener" style="text-decoration:underline">카카오맵에서 보기</a>` : ''}</p>
    </article>`;
    $('#favBtn', el).addEventListener('click', e => { const on = MG.toggleFav(p); const b = e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? '저장됨' : '저장'; MG.toast(on ? '보관함에 저장했어요' : '저장을 취소했어요'); });
    if (p.la != null) MG.map($('#pdMap', el), [p], { center: [p.la, p.lo], zoom: 16, color: () => '#2c6ca3' }).then(m => { m.dragging.disable(); m.scrollWheelZoom.disable(); }).catch(() => { $('#pdMap', el).innerHTML = '<p class="empty">지도를 불러오지 못했어요</p>'; });
    else $('#pdMap', el).style.height = '120px';
  };

  let mapCat = null;
  V.map = el => {
    const cats = MG.ORDER[MG.SEASON]; mapCat = mapCat || cats[0];
    el.innerHTML = `<div class="mapbox" id="mapAll"></div>
      <div class="map-top"><div class="hscroll chips">${cats.map(c => `<button class="chip press ${c === mapCat ? 'on' : ''}" data-mc="${c}">${c}</button>`).join('')}</div></div>
      <div class="map-msg" id="mapMsg"></div>`;
    const draw = () => {
      const box = $('#mapAll', el); box.innerHTML = ''; box._leaflet_id = null;
      const box2 = box.cloneNode(); box.replaceWith(box2);
      MG.map(box2, MG.list({ cat: mapCat }), { color: () => '#2c6ca3', onPick: p => pick(p) }).catch(() => { $('#mapMsg').innerHTML = '<div class="lines"><div class="line"><span class="t"><b>지도를 불러오지 못했어요</b><small>인터넷 연결을 확인해 주세요</small></span></div></div>'; });
    };
    const pick = p => { const s = MG.sheet(`<p class="pd-k" style="margin-top:6px">${esc(p.s || p.k)}</p><h2 style="font-size:24px;font-weight:650;letter-spacing:-.03em;margin:2px 0 4px">${esc(p.n)}</h2><p class="pd-meta num">${MG.fmtKm(MG.km(p))} · ${MG.walk(MG.km(p))}</p>
      <div class="acts" style="margin:16px 0 4px"><a class="act primary" href="${MG.navUrl(p)}" target="_blank" rel="noopener">${ic('navigation')}길안내</a>${p.t ? `<a class="act" href="${MG.tel(p.t)}">${ic('phone')}전화</a>` : '<span></span>'}<a class="act" data-go="place/${p.i}" data-close>${ic('info')}자세히</a></div>`); };
    $$('[data-mc]', el).forEach(b => b.addEventListener('click', () => { mapCat = b.dataset.mc; $$('[data-mc]', el).forEach(x => x.classList.toggle('on', x === b)); draw(); }));
    draw();
  };

  V.search = el => {
    el.innerHTML = `<label class="search-in"><span class="sr">검색어</span>${ic('search')}<input id="q" type="search" placeholder="가게·시설 이름 (예: 순두부, 약국, 피자)" autocomplete="off" enterkeyhint="search"></label>
      <div id="sr"></div>`;
    const q = $('#q', el), out = $('#sr', el), last = MG.st.lastQ || '';
    const run = () => { const v = q.value.trim(); MG.st.lastQ = v; MG.save();
      if (!v) { const R = MG.recents(); out.innerHTML = R.length ? `<h3 class="zone">최근 본 곳</h3>${placeList(R, 12)}` : `<div class="empty">${ic('search')}이름이나 종류로 찾아보세요<br><span style="font-size:13px">예: 순두부, 약국, 렌탈, 피자</span></div>`; return; }
      const L = MG.list({ q: v }); out.innerHTML = L.length ? `<h3 class="zone">${L.length}곳</h3>${placeList(L)}` : `<div class="empty">${ic('search-x')}'${esc(v)}'에 맞는 곳이 없어요.<br>다른 단어로 찾아보세요.</div>`; };
    q.value = last; q.addEventListener('input', run); run(); setTimeout(() => q.focus(), 300);
  };

  V.saved = el => {
    const F = MG.favs(), R = MG.recents(), c = MG.car();
    el.innerHTML = `<div class="page-h"><h2>보관함</h2><p>이 휴대폰에만 저장돼요.</p></div>
      <div style="padding:0 16px"><a class="line press" data-go="car" style="background:${c ? 'var(--ink)' : 'var(--paper)'};color:${c ? '#eef3f7' : 'inherit'};border-radius:18px;padding:16px">${ic('car-front')}<span class="t"><b>${c ? esc(c.p || '내 차') : '내 차 위치'}</b><small style="color:inherit;opacity:.7">${c ? new Date(c.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' 저장' : '아직 저장하지 않았어요'}</small></span>${ic('chevron-right')}</a></div>
      <h3 class="zone">저장한 곳 ${F.length ? F.length : ''}</h3>${F.length ? placeList(F) : `<div class="empty" style="padding:20px">${ic('bookmark')}장소 화면에서 저장을 누르면 여기에 모여요.</div>`}
      ${R.length ? `<h3 class="zone">최근 본 곳</h3>${placeList(R, 8)}` : ''}`;
  };

  V.car = el => {
    const c = MG.car();
    el.innerHTML = `<div class="page-h"><h2>내 차 위치</h2><p>주차하고 차 옆에서 저장하세요. 위치는 이 휴대폰에만 저장돼요.</p></div>
      ${c ? `<div class="pd-map" id="carMap" style="margin:0 16px;border-radius:20px;overflow:hidden"></div>
        <div style="padding:16px"><div class="facts"><div class="fact"><dt>가까운 곳</dt><dd>${esc(c.p || '주차장 밖')}</dd></div><div class="fact"><dt>저장</dt><dd>${new Date(c.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</dd></div>${c.m ? `<div class="fact"><dt>메모</dt><dd>${esc(c.m)}</dd></div>` : ''}</div>
        <div style="display:grid;gap:8px;margin-top:14px"><a class="btn block" href="${MG.carNav(c)}" target="_blank" rel="noopener">${ic('navigation')}내 차로 길안내</a><button class="btn ghost block" id="carSave">지금 위치로 다시 저장</button><button class="btn ghost block" id="carDel" style="color:var(--caution)">지우기</button></div></div>`
      : `<div style="padding:0 16px"><label class="search-in" style="margin:0 0 10px"><span class="sr">메모</span>${ic('pencil')}<input id="carMemo" placeholder="메모 (예: B구역 3번째 줄, 기둥 C-12)"></label><button class="btn block" id="carSave">${ic('map-pin')}지금 위치를 내 차로 저장</button></div>
        <div class="empty">${ic('car-front')}아직 저장된 위치가 없어요</div>`}`;
    const sv = $('#carSave', el); sv && sv.addEventListener('click', async () => { sv.disabled = true; sv.textContent = '위치를 찾는 중… (몇 초 걸려요)';
      try { await MG.saveCar(($('#carMemo', el) || {}).value || (c && c.m) || ''); MG.toast('내 차 위치를 저장했어요'); MG.rerender(); } catch (e) { MG.toast(e === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); sv.disabled = false; sv.textContent = '다시 시도'; } });
    const dl = $('#carDel', el); dl && dl.addEventListener('click', () => { MG.delCar(); MG.toast('지웠어요'); MG.rerender(); });
    if (c) MG.map($('#carMap', el), [], { center: [c.la, c.lo], zoom: 17 }).catch(() => {});
  };

  let topic = '전체';
  V.chat = el => {
    const draw = () => {
      const M = MG.chatMsgs(topic), C = MG.CHAT;
      el.innerHTML = `<div class="page-h"><h2>현장 채팅</h2><p>지금 리조트에 있는 사람들과 주차·곤도라·셔틀 상황을 나눠요. 글은 24시간 뒤 사라져요.</p></div>
        <div class="hscroll chips chat-tp">${['전체', ...MG.TOPICS].map(t => `<button class="chip press ${t === topic ? 'on' : ''}" data-tp="${t}">${t}</button>`).join('')}</div>
        <p class="demo-note">시안 화면이에요. 글 목록은 실제 채팅을 읽어오지만, 여기서 쓴 글·신고·차단은 이 휴대폰 안에서만 보여요.</p>
        <div class="msgs" aria-live="polite">${C.state === 'loading' ? '<div class="msg"><div class="bub sk" style="width:220px">불러오는 중</div></div>'.repeat(3)
          : M.length ? M.map(m => `<div class="msg ${m.mine ? 'mine' : ''}"><p class="who">${esc(m.nick || '익명')} · ${esc(m.topic)} · ${MG.ago(m.ts)}</p><div class="bub" data-mid="${esc(m.id)}" data-uid="${esc(m.uid)}" tabindex="0">${esc(m.text)}</div></div>`).join('')
          : `<div class="empty">${ic('message-circle')}${C.state === 'fail' ? '채팅을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.' : '아직 올라온 글이 없어요. 첫 질문을 남겨보세요.'}</div>`}</div>
        <form class="composer" id="cmp"><label class="sr" for="ct">메시지</label><input id="ct" maxlength="200" placeholder="${topic === '전체' ? '기타' : topic} 주제로 묻기" autocomplete="off"><button aria-label="보내기">${ic('send')}</button></form>`;
      $$('[data-tp]', el).forEach(b => b.addEventListener('click', () => { topic = b.dataset.tp; draw(); }));
      $('#cmp', el).addEventListener('submit', e => { e.preventDefault(); const v = $('#ct', el).value.trim(); if (!v) return; MG.chatPost(v, topic === '전체' ? '기타' : topic); });
      $$('.bub[data-mid]', el).forEach(b => b.addEventListener('click', () => {
        const mine = b.closest('.mine'); const s = MG.sheet(`<h2 style="font-size:20px;font-weight:650;margin:8px 0 12px">이 글을</h2><div class="lines" style="padding:0 14px;background:var(--paper)">
          ${mine ? `<button class="line" data-a="del" style="width:100%">${ic('trash-2')}<span class="t"><b>지우기</b></span></button>` : `<button class="line" data-a="hide" style="width:100%">${ic('flag')}<span class="t"><b>신고하고 숨기기</b><small>시안에서는 이 휴대폰에서만 숨겨요</small></span></button><button class="line" data-a="block" style="width:100%">${ic('user-x')}<span class="t"><b>이 사람 글 모두 숨기기</b></span></button>`}</div>`);
        s.body.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; a.dataset.a === 'block' ? MG.chatBlock(b.dataset.uid) : MG.chatHide(b.dataset.mid); s.close(); MG.toast(a.dataset.a === 'del' ? '지웠어요' : '숨겼어요'); });
      }));
      if (C.state === 'ok' || C.state === 'cache') { const last = $('.msgs', el).lastElementChild; last && last.scrollIntoView({ block: 'end' }); }
    };
    MG.chatList(); draw();
  };

  V.notices = el => {
    const L = MG.LITE, s = L.settings || {};
    el.innerHTML = `<div class="page-h"><h2>공식 공지</h2><p>리조트 홈페이지 공지를 자동으로 확인해요${L.notices ? ' · ' + new Date(L.notices.checked).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' 확인' : ''}.</p></div>
      ${s['공지'] ? `<div class="lines" style="margin:0 16px 12px"><div class="line">${ic('megaphone')}<span class="t"><b style="white-space:normal">${esc(s['공지'])}</b><small>운영자 공지</small></span></div></div>` : ''}
      <div class="lines" style="margin:0 16px">${newsLines()}</div>
      <div style="padding:16px">${ext(MG.GON.notices, '리조트 공지 전체 보기', 'btn ghost block')}</div>`;
  };

  V.sos = el => {
    el.innerHTML = `<div class="page-h"><h2>긴급 연락</h2><p>누르면 바로 전화를 걸어요.</p></div>
      ${MG.SOS.map(([i, n, t], k) => `<a class="sos-call press ${k ? '' : 'first'}" href="${MG.tel(t)}">${ic(i)}<span class="t"><b>${n}</b><small class="num">${t}</small></span>${ic('phone')}</a>`).join('')}
      <p class="note" style="padding:6px 20px">아이를 잃어버렸다면 가까운 매표소나 하우스 안내데스크, 패트롤에 바로 알려주세요.</p>
      <h3 class="zone">가까운 약국·병원</h3>${placeList(MG.medNear(8), 8)}`;
  };

  V.transport = el => {
    const t = MG.transport();
    el.innerHTML = `<div class="page-h"><h2>귀가·교통</h2><p>리조트 안은 택시가 적어 오래 걸릴 수 있어요.</p></div>
      ${t.calls.map(c => `<a class="sos-call press" href="${MG.tel(c.t)}">${ic(c.kind === '택시' ? 'car-taxi-front' : 'car-front')}<span class="t"><b>${esc(c.n)}</b><small class="num">${c.kind} · ${c.t}</small></span>${ic('phone')}</a>`).join('')}
      <div class="lines" style="margin:0 16px">
        <a class="line press" href="${t.kakaoT}" target="_blank" rel="noopener">${ic('smartphone')}<span class="t"><b>카카오T로 부르기</b><small>${t.driverInApp ? '택시·대리 모두 앱에서 · ' : ''}위치 설명이 필요 없어요</small></span>${ic('arrow-up-right')}</a>
      </div>
      <h3 class="zone">버스·기차</h3><div class="lines" style="margin:0 16px">${t.stations.map(s => `<a class="line press" href="${s.nav}" target="_blank" rel="noopener">${ic(s.n.includes('역') ? 'train-front' : 'bus')}<span class="t"><b>${esc(s.n)}</b><small>${esc(s.d)}${s.t ? ' · ' + s.t : ''}</small></span>${ic('navigation')}</a>`).join('')}</div>
      <div style="padding:16px;display:grid;gap:8px">${ext(t.bus, '시외버스 시간표·예매', 'btn ghost block')}<a class="btn ghost block" data-go="shuttle">무주읍 무료 셔틀</a></div>`;
  };

  V.kids = el => {
    const K = MG.kids();
    el.innerHTML = `<div class="page-h"><h2>아이와 함께</h2><p>${K.note}</p></div>
      ${K.sections.map(s => `<h3 class="zone">${s.title}</h3><div class="places">${s.items.map(({ p, info }) => `<a class="pl press" data-go="place/${p.i}"><b>${esc(p.n)}</b><small style="white-space:normal">${esc(info)}</small><span class="d num">${MG.fmtKm(MG.km(p))}</span></a>`).join('')}</div>`).join('')}
      <h3 class="zone">미아 예방</h3><div class="lines" style="margin:0 16px">${K.tips.map(t => `<div class="line"><span class="t"><b style="white-space:normal;font-weight:450">${esc(t)}</b></span></div>`).join('')}</div>
      <h3 class="zone">가까운 약국·병원</h3>${placeList(MG.medNear(3), 3)}`;
  };

  V.about = el => {
    el.innerHTML = `<div class="page-h"><h2>이 시안에 대해</h2><p>R1 프리미엄 미니멀 — 무주가이드 디자인 리뉴얼 비교용 시안이에요.</p></div>
      <div class="lines" style="margin:0 16px;padding:6px 16px;font-size:14px">
      <p style="padding:10px 0">• 장소 351곳은 운영 중인 무주가이드와 같은 데이터예요.</p>
      <p style="padding:10px 0">• 날씨는 Open-Meteo 예보, 공지는 리조트 홈페이지에서 자동 확인한 값이에요.</p>
      <p style="padding:10px 0">• 슬로프·리프트 현황은 실시간 데이터가 없어서 공식 화면으로 연결해요.</p>
      <p style="padding:10px 0">• 하늘 사진은 AI로 만든 연출 이미지예요. 실제 리조트 사진이 아니에요.</p>
      <p style="padding:10px 0">• 채팅에서 쓴 글은 운영 서버로 보내지 않아요.</p>
      <p style="padding:10px 0">• 리조트와 관계없는 비공식 안내예요.</p></div>
      <div style="padding:16px"><a class="btn ghost block" href="../">시안 비교 화면으로</a></div>`;
  };

  /* ---------- 시작 ---------- */
  function after(rt, el) {
    const name = rt.name;
    $('#barTitle').textContent = name === 'cat' ? rt.args[0] : name === 'place' ? '' : (T[name] || '');
    $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === name || (!TABS.includes(name) && a.dataset.tab === (name === 'cat' || name === 'place' || name === 'nearby' ? 'explore' : 'home'))));
    $$('.tabs a').forEach(a => a.setAttribute('aria-current', a.classList.contains('on') ? 'page' : 'false'));
    document.title = (rt.name === 'place' && MG.byId(rt.args[0]) ? MG.byId(rt.args[0]).n : (T[name] || rt.args[0] || '무주')) + ' · R1 무주 현장가이드 시안';
    onScroll();
  }
  function onScroll() { const r = MG.route; bar.classList.toggle('solid', !(r && (r.name === 'home' && scrollY < 300 || r.name === 'map'))); bar.classList.toggle('deep', !!r && (r.name === 'place' ? scrollY > 230 : r.name === 'home' ? scrollY > 300 : scrollY > 56)); }
  addEventListener('scroll', onScroll, { passive: true });

  // 데이터가 들어오면 그 데이터를 쓰는 화면만 다시 그림
  const live = { wx: ['home', 'weather', 'gondola'], lite: ['home', 'notices', 'gondola', 'transport'], chat: ['chat'] };
  Object.entries(live).forEach(([ev, views]) => MG.on(ev, () => { const r = MG.route; if (!r || !views.includes(r.name)) return; const y = scrollY; MG.rerender(); requestAnimationFrame(() => scrollTo(0, y)); }));

  MG.ready.then(() => {
    MG.start({ root: '#view', views: V, onAfter: after });
    MG.weather(); MG.lite();
    const sp = $('#splash');
    if (sessionStorage.getItem('r1s') || MG.reduce.matches) sp.remove();
    else { sessionStorage.setItem('r1s', 1); setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 700); }, 1250); }
  }).catch(() => { $('#view').innerHTML = '<div class="empty" style="padding-top:120px">장소 정보를 불러오지 못했어요. 새로고침해 주세요.</div>'; $('#splash') && $('#splash').remove(); });
})();
