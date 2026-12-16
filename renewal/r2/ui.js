/* R2 스마트 라이프 — 화면 그리기만. 기능·데이터는 core.js(MG) */
(() => {
  const { $, $$, esc, ic } = MG;
  const I3 = n => `../assets/r2_icon_${n}.webp`;
  const CAT3 = { '곤도라·스키': 'gondola', '렌탈샵': 'ski', '주차장': 'parking', '먹거리': 'food', '카페': 'coffee', '편의점·마트': 'store', '생활편의': 'aid', '숙소·체크인': 'bed', '놀거리': 'pin', '골프': 'pin' };
  const TITLE = { home: '무주 현장가이드', near: '주변', map: '지도', chat: '현장 채팅', all: '전체', weather: '날씨', status: '리조트 현황', gondola: '곤도라', shuttle: '셔틀버스', webcams: '웹캠', slopes: '슬로프 현황',
    search: '검색', car: '내 차 위치', notices: '공식 공지', sos: '긴급 연락', transport: '귀가·교통', kids: '아이와 함께', saved: '즐겨찾기', about: '이 시안에 대해', place: '' };
  const TABS = ['home', 'near', 'map', 'chat', 'all'];
  const deg = v => v == null ? '–' : Math.round(v) + '°';
  const ext = (u, label, cls = 'b gray block') => `<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;
  const row = ({ go, href, icon, img, t, s, v, vs, vcls = '', chev = true }) => `<${go || !href ? 'a' : 'a'} class="row" ${go ? `data-go="${go}"` : href ? `href="${href}" ${/^tel:/.test(href) ? '' : 'target="_blank" rel="noopener"'}` : ''}>
      <span class="ri">${img ? `<img src="${img}" alt="">` : ic(icon || 'circle')}</span><span class="rt"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>
      ${v != null ? `<span class="rv num ${vcls}">${v}${vs ? `<small>${vs}</small>` : ''}</span>` : ''}${chev ? ic(href && !go ? 'arrow-up-right' : 'chevron-right', 'ic chev') : ''}</a>`;

  function placeRow(p) {
    const k = MG.km(p);
    return row({ go: 'place/' + p.i, img: I3(CAT3[p.b] || 'pin'), t: esc(p.n), s: esc(p.s || p.k) + (p.h ? ' · ' + esc(p.h.split('\n')[0]).slice(0, 22) : ''), v: MG.fmtKm(k) || '–', vs: k != null ? MG.walk(k) : '위치 확인중', chev: false });
  }
  function placeRows(L, step = 25) {
    const id = 'r' + Math.random().toString(36).slice(2, 7);
    setTimeout(() => { const box = document.getElementById(id); if (!box) return; let n = step; const m = box.nextElementSibling;
      m && m.classList.contains('morebtn') && m.addEventListener('click', () => { n += step; box.innerHTML = L.slice(0, n).map(placeRow).join(''); if (n >= L.length) m.remove(); else m.textContent = `${L.length - n}곳 더 보기`; }); });
    return `<div class="rows" id="${id}">${L.slice(0, step).map(placeRow).join('')}</div>${L.length > step ? `<button class="b gray block morebtn" style="margin-top:8px;height:48px;font-size:15px">${L.length - step}곳 더 보기</button>` : ''}`;
  }
  const baseSegs = () => `<div class="segs" role="group" aria-label="거리 기준">${[['설천하우스', '설천하우스 기준'], ['만선하우스', '만선하우스 기준'], ['me', '내 위치 기준']].map(([k, l]) => `<button data-base="${k}" class="${MG.st.base === k ? 'on' : ''}" aria-pressed="${MG.st.base === k}">${l}</button>`).join('')}</div>`;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-base]'); if (!b) return;
    if (b.dataset.base === 'me') { try { MG.toast('위치를 찾는 중…'); await MG.locate(); } catch (er) { MG.toast(er === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); return; } }
    MG.setBase(b.dataset.base); MG.rerender();
  });

  const V = {};

  V.home = el => {
    const w = MG.WX, b = w.base, t = w.top, s = MG.shuttle(), N = MG.LITE.notices, live = s.routes.find(r => r.live), nx = s.town.go || s.town.back;
    const windy = t && (t.w >= 12 || t.gust >= 15);
    el.innerHTML = `
    <section class="hello">
      <p>${MG.today()} · 무주 덕유산 리조트</p>
      <h1>${b ? `지금 리조트는 <span class="num">${deg(b.t)}</span>,<br>${MG.WMO(b.code)[1]}이에요` : w.state === 'fail' ? '날씨를 불러오지 못했어요' : '<span class="sk" style="display:inline-block;width:220px">날씨를 확인하고 있어요</span>'}</h1>
      <div class="wxpair">
        <a class="wxp press" data-go="weather">${b ? ic(MG.WMO(b.code)[0]) : ''}<span><small>베이스 780m</small><b class="num">${b ? deg(b.t) : '–'}</b></span></a>
        <a class="wxp press" data-go="weather">${t ? ic(MG.WMO(t.code)[0]) : ''}<span><small>설천봉 1,520m</small><b class="num">${t ? deg(t.t) : '–'}</b></span></a>
      </div>
    </section>
    <section class="blk">
      <div class="quick">
        ${[['gondola', 'gondola', '곤도라'], ['shuttle', 'bus', '셔틀'], ['car', 'car', '내 차'], ['cat/주차장', 'parking', '주차장'], ['cat/먹거리', 'food', '먹거리'], ['cat/렌탈샵', 'ski', '렌탈'], ['chat', 'chat', '현장 채팅'], ['sos', 'aid', '긴급']]
          .map(([g, i, n]) => `<a class="q" data-go="${g}"><img src="${I3(i)}" alt="" loading="lazy">${n}</a>`).join('')}
      </div>
    </section>
    <section class="blk">
      <div class="blk-h"><h2>지금 알아두면 좋아요</h2></div>
      <div class="rows">
        ${row({ go: 'shuttle', icon: 'bus', t: '무주읍 셔틀 다음 출발', s: nx ? (s.town.go ? '무주읍 → 리조트' : '리조트 → 무주읍') : '오늘 운행이 끝났어요', v: nx ? nx.at : '–', vs: nx ? nx.in + '분 뒤' : '', vcls: 'pt' })}
        ${row({ go: 'shuttle', icon: 'route', t: '리조트 단지 셔틀', s: live ? live.n + ' · ' + live.r.slice(0, 18) + '…' : s.winter ? '지금은 운행 시간이 아니에요' : '겨울 시즌에만 운행', v: live ? '<span class="pill green">운행 시간</span>' : '<span class="pill gray">운행 안 함</span>' })}
        ${row({ go: 'gondola', icon: 'cable-car', t: '관광곤도라', s: '운행 여부는 공식 공지 확인', v: MG.GON.hours.split(' (')[0] })}
        ${row({ go: 'weather', icon: 'wind', t: '설천봉 바람', s: t ? (windy ? '강해요 · 곤도라가 멈출 수 있어요' : '보통 수준 · 예보 기준') : '확인 중', v: t ? Math.round(t.w) + 'm/s' : '–', vcls: windy ? '' : 'pt' })}
        ${N && N.items[0] ? row({ href: N.items[0].url, icon: 'megaphone', t: esc(N.items[0].title), s: '리조트 공식 공지 · ' + N.items[0].date }) : row({ go: 'notices', icon: 'megaphone', t: '리조트 공식 공지', s: MG.LITE.state === 'fail' ? '불러오지 못했어요' : '확인하는 중' })}
      </div>
    </section>
    <section class="blk" id="nearBlk">
      <div class="blk-h"><h2>가까운 곳</h2><a data-go="near">더 보기${ic('chevron-right')}</a></div>
      <div class="segs" style="padding:0 0 6px;margin:0 -20px;padding-left:20px">${MG.ORDER[MG.SEASON].slice(0, 5).map((c, i) => `<button data-hc="${c}" class="${i ? '' : 'on'}">${c}</button>`).join('')}</div>
      <div id="hcList">${placeRows(MG.list({ cat: MG.ORDER[MG.SEASON][0] }).slice(0, 4), 4)}</div>
    </section>
    <section class="blk">
      <div class="rows">
        ${row({ go: 'transport', icon: 'car-taxi-front', t: '귀가·교통', s: '택시·대리운전·버스' })}
        ${row({ go: 'kids', icon: 'baby', t: '아이와 함께', s: '눈썰매장·스키학교·미아 예방' })}
        ${row({ go: 'status', icon: 'activity', t: '리조트 현황', s: '슬로프·웹캠·공지 한곳에' })}
      </div>
      <p class="small" style="margin-top:14px">${MG.TIP[MG.SEASON][1]} 리조트와 관계없는 비공식 안내예요. <a data-go="about" style="text-decoration:underline">이 시안에 대해</a></p>
    </section>`;
    $$('[data-hc]', el).forEach(bn => bn.addEventListener('click', () => { $$('[data-hc]', el).forEach(x => x.classList.toggle('on', x === bn)); $('#hcList', el).innerHTML = placeRows(MG.list({ cat: bn.dataset.hc }).slice(0, 4), 4); }));
  };

  V.weather = el => {
    const w = MG.WX; if (!w.base) { el.innerHTML = `<div class="empty">${w.state === 'fail' ? '날씨를 불러오지 못했어요.' : '불러오는 중…'}</div>`; return; }
    const one = (n, x) => `<section class="blk"><div class="blk-h"><h2>${n}</h2><span class="pill">${MG.WMO(x.code)[1]}</span></div>
      <div style="display:flex;align-items:flex-end;gap:14px"><span class="bigv num" style="font-size:56px">${deg(x.t)}</span><span class="lab num" style="padding-bottom:10px">체감 ${deg(x.feel)}<br>최저 ${deg(x.lo)} / 최고 ${deg(x.hi)}</span></div>
      <div class="rows" style="margin-top:10px">${row({ icon: 'wind', t: '바람', v: Math.round(x.w) + 'm/s', vs: '돌풍 ' + Math.round(x.gust) + 'm/s', chev: false })}${row({ icon: 'sunrise', t: '해 뜨고 지는 시각', v: x.sunrise.slice(11) + ' / ' + x.sunset.slice(11), chev: false })}</div>
      <div class="hscroll" style="gap:6px;margin:10px -20px 0;padding:0 20px">${x.hours.map((h, i) => `<div style="width:56px;padding:10px 0;border-radius:14px;background:${i ? 'var(--band)' : 'var(--pt)'};color:${i ? 'inherit' : '#fff'};text-align:center;display:grid;justify-items:center;gap:4px;font-size:13px;font-weight:650">${i ? h.t.slice(11, 13) + '시' : '지금'}${ic(MG.WMO(h.code)[0])}<b class="num">${deg(h.temp)}</b></div>`).join('')}</div></section>`;
    el.innerHTML = one('리조트 베이스 · 780m', w.base) + one('설천봉 · 1,520m', w.top) + `<section class="blk"><p class="notice">${MG.windNote(w.top)} Open-Meteo 예보 ${w.base.time.slice(11)} 기준이에요.</p></section>`;
  };

  V.status = el => {
    el.innerHTML = `<section class="blk"><div class="blk-h"><h2>여기서 바로 확인</h2></div><div class="rows">
      ${row({ go: 'weather', icon: 'thermometer', t: '고도별 날씨·바람', s: 'Open-Meteo 예보' })}${row({ go: 'gondola', icon: 'cable-car', t: '곤도라 요금·이용 시간', s: '공식 안내 ' + MG.GON.checked + ' 확인' })}
      ${row({ go: 'shuttle', icon: 'bus', t: '셔틀 시간표', s: '2026 시즌 공식 안내' })}${row({ go: 'notices', icon: 'megaphone', t: '공식 공지', s: '리조트 홈페이지 자동 확인' })}</div></section>
      <section class="blk"><div class="blk-h"><h2>공식 화면에서 확인</h2></div><div class="rows">
      ${row({ go: 'slopes', icon: 'mountain-snow', t: '슬로프 오픈 현황', s: '리조트가 직접 갱신' })}${row({ go: 'webcams', icon: 'video', t: '실시간 웹캠', s: '설천·만선·설천봉' })}</div>
      <p class="notice" style="margin-top:12px">슬로프·리프트 운행 현황은 이 앱이 직접 받지 못해요. 잘못된 정보를 보여주지 않도록 공식 화면으로 연결해요.</p></section>`;
  };
  V.slopes = el => {
    el.innerHTML = `<section class="blk"><div class="pd-cat"><img src="${I3('snow')}" alt=""></div><h1 style="font-size:24px;font-weight:800;letter-spacing:-.04em;margin:12px 0 8px">오픈한 슬로프는<br>리조트 공식 화면에서 확인해요</h1>
      <p class="lab">리조트가 직접 갱신하는 정보라 이 앱에서 대신 보여주지 않아요.</p>
      <div style="display:grid;gap:8px;margin-top:20px">${ext(MG.SLOPE, '공식 슬로프 현황 열기', 'b block')}${ext(MG.GON.notices, '휴장·야간 운영 공지', 'b gray block')}</div></section>
      <section class="blk"><div class="blk-h"><h2>슬로프 근처 시설</h2></div>${placeRows(MG.list({ cat: '곤도라·스키' }), 12)}</section>`;
  };
  V.webcams = el => {
    el.innerHTML = `<section class="blk"><div class="rows">${MG.CAMS.map(c => row({ href: c.u, icon: 'video', t: c.n, s: '리조트 공식 웹캠' })).join('')}</div><p class="small" style="margin-top:12px">새 창으로 열려요. 일부 웹캠은 휴대폰에서 열리지 않을 수 있어요.</p></section>`;
  };

  V.gondola = el => {
    const G = MG.GON, t = MG.WX.top, N = MG.LITE.notices, hot = N ? N.items.filter(x => /곤도라|휴장|운휴|중단/.test(x.title)).slice(0, 3) : [];
    el.innerHTML = `<section class="blk"><span class="lab">${G.season}</span><div class="bigv num" style="margin-top:6px">${G.hours.split(' (')[0]}</div><p class="lab" style="margin-top:4px">하행은 16:30까지 · ${G.note}</p></section>
      <section class="blk"><div class="blk-h"><h2>요금</h2><span class="small">${G.checked} 확인</span></div>
        <div class="fare"><span class="h">일반</span><span class="h">대인</span><span class="h">소인</span>${G.fares.map(([k, a, c]) => `<b>${k}</b><span class="num">${MG.won(a)}</span><span class="num">${MG.won(c)}</span>`).join('')}</div></section>
      <section class="blk"><div class="blk-h"><h2>설천봉 바람 (참고)</h2></div>
        <div class="rows">${row({ icon: 'wind', t: '평균 바람', v: t ? Math.round(t.w) + 'm/s' : '–', chev: false })}${row({ icon: 'tornado', t: '돌풍', v: t ? Math.round(t.gust) + 'm/s' : '–', chev: false })}</div>
        <p class="notice ${t && (t.w >= 12 || t.gust >= 15) ? '' : 'pt'}" style="margin-top:10px">${t ? MG.windNote(t) : '바람 예보를 확인하고 있어요.'} 예보값이라 실제 운행과 다를 수 있어요.</p></section>
      ${hot.length ? `<section class="blk"><div class="blk-h"><h2>관련 공지</h2></div><div class="rows">${hot.map(x => row({ href: x.url, icon: 'megaphone', t: esc(x.title), s: x.date })).join('')}</div></section>` : ''}
      <section class="blk" style="display:grid;gap:8px">${ext(G.reserve, '곤도라 예약하기 (공식)', 'b block')}${ext(G.src, '공식 이용 안내', 'b gray block')}</section>`;
  };

  V.shuttle = el => {
    const s = MG.shuttle(), now = MG.nowMin();
    const times = L => `<div class="times num">${L.map(x => `<span class="${MG.mins(x) <= now ? 'past' : (L.find(y => MG.mins(y) > now) === x ? 'next' : '')}">${x}</span>`).join('')}</div>`;
    el.innerHTML = `<div class="utabs" role="tablist"><button class="on" data-st="town" role="tab" aria-selected="true">무주읍 ↔ 리조트</button><button data-st="resort" role="tab" aria-selected="false">리조트 단지</button></div>
      <div id="stTown"><section class="blk"><span class="lab">무주읍 → 리조트 · 약 55분</span>
          <div class="bigv num" style="margin-top:4px">${s.town.go ? `${s.town.go.at}<small>${s.town.go.in}분 뒤</small>` : '오늘 운행 끝'}</div>${times(s.town.all.go)}<p class="small" style="margin-top:10px">관광안내소 위 P1 주차장 출발</p></section>
        <section class="blk"><span class="lab">리조트 → 무주읍</span><div class="bigv num" style="margin-top:4px">${s.town.back ? `${s.town.back.at}<small>${s.town.back.in}분 뒤</small>` : '오늘 운행 끝'}</div>${times(s.town.all.back)}<p class="small" style="margin-top:10px">만선하우스·티롤사거리·설천하우스·웰컴센터 뒤</p></section></div>
      <div id="stResort" hidden><section class="blk"><p class="notice" style="margin-bottom:6px">겨울 시즌에만 약 15분 간격으로 무료 운행해요.</p><div class="rows">
        ${s.routes.map(r => `<div class="row" style="align-items:flex-start"><span class="rt"><b>${esc(r.n)}</b><small style="white-space:normal">${esc(r.r)}</small><small class="num">${r.s} ~ ${r.e}</small></span><span class="pill ${r.live ? 'green' : 'gray'}">${r.live ? '운행 시간' : esc(r.status)}</span></div>`).join('')}</div></section></div>
      <section class="blk"><p class="small">${s.note}</p><a class="b sub block" href="${MG.tel(s.phone)}" style="margin-top:12px">${ic('phone')}셔틀 문의 ${s.phone}</a></section>`;
    $$('[data-st]', el).forEach(b => b.addEventListener('click', () => { $$('[data-st]', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); $('#stTown', el).hidden = b.dataset.st !== 'town'; $('#stResort', el).hidden = b.dataset.st === 'town'; MG.haptic(); }));
  };

  let nearCat = null;
  V.near = el => {
    const cats = MG.ORDER[MG.SEASON].concat(['명소']); nearCat = nearCat || cats[0];
    const L = nearCat === '명소' ? MG.list({ cat: '놀거리' }) : MG.list({ cat: nearCat });
    el.innerHTML = `<div class="utabs" role="tablist">${cats.map(c => `<button role="tab" aria-selected="${c === nearCat}" class="${c === nearCat ? 'on' : ''}" data-nc="${c}">${c === '명소' ? '주변 명소' : c}</button>`).join('')}</div>
      ${baseSegs()}
      ${nearCat === '주차장' ? `<section class="blk" style="padding-bottom:4px"><div class="rows">${row({ go: 'car', img: I3('car'), t: MG.car() ? '저장한 내 차 위치' : '내 차 위치 저장', s: '주차하고 차 옆에서 눌러주세요' })}</div></section>` : ''}
      <section class="blk" style="padding-top:8px"><p class="grp" style="padding:4px 0 2px">${L.length}곳 · 가까운 순</p>${placeRows(L)}</section>`;
    $$('[data-nc]', el).forEach(b => b.addEventListener('click', () => { nearCat = b.dataset.nc; MG.rerender(); scrollTo(0, 0); }));
    const on = $('.utabs .on', el); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  };
  V.cat = (el, c) => { nearCat = c; MG.go('near', { replace: true }); };
  V.nearby = el => { nearCat = '명소'; MG.go('near', { replace: true }); };

  V.place = (el, id) => {
    const p = MG.byId(id); if (!p) { el.innerHTML = '<div class="empty">장소를 찾지 못했어요.</div>'; return; }
    MG.seen(p); const k = MG.km(p);
    const draw = () => { const fav = MG.isFav(p);
      el.innerHTML = `<article class="pd"><div class="pd-cat"><img src="${I3(CAT3[p.b] || 'pin')}" alt=""><span class="pill">${esc(p.b)}</span><span class="pill gray">${esc(p.s || p.k)}</span></div>
        <h1>${esc(p.n)}</h1><p class="meta num">${k != null ? `${MG.st.base === 'me' ? '내 위치' : MG.st.base}에서 ${MG.fmtKm(k)} · ${MG.walk(k)}` : '위치 확인중'}</p></article>
        <section class="blk" style="padding-top:6px"><dl class="dl">
          ${p.h ? `<div><dt>영업시간</dt><dd>${esc(p.h).replace(/\n/g, '<br>')}</dd></div>` : ''}${p.t ? `<div><dt>전화</dt><dd class="num">${esc(p.t)}</dd></div>` : ''}
          ${p.a ? `<div><dt>주소</dt><dd>${esc(p.a)}</dd></div>` : ''}<div><dt>위치</dt><dd>${esc(p.z)}${p.q && p.q !== '정확' ? ' · ' + esc(p.q) : ''}</dd></div></dl>
          ${p.la != null ? `<div class="pd-map" id="pm"></div>` : ''}
          <p class="small" style="margin-top:12px">영업시간·요금은 바뀔 수 있어요. 방문 전 전화로 확인해 주세요.</p></section>
        <div class="cta"><button class="b gray sq ${fav ? 'on' : ''}" id="fv" aria-pressed="${fav}" aria-label="즐겨찾기">${ic('heart')}</button>
          ${p.t ? `<a class="b sub" href="${MG.tel(p.t)}">${ic('phone')}전화</a>` : ''}
          ${p.la != null ? `<a class="b" href="${MG.navUrl(p)}" target="_blank" rel="noopener">${ic('navigation')}길안내</a>` : '<span class="b gray">위치 확인중</span>'}</div>`;
      $('#fv', el).addEventListener('click', () => { const on = MG.toggleFav(p); MG.toast(on ? '즐겨찾기에 담았어요' : '즐겨찾기에서 뺐어요'); draw(); });
      if (p.la != null) MG.map($('#pm', el), [p], { center: [p.la, p.lo], zoom: 16, color: () => '#2f5bff' }).then(m => { m.dragging.disable(); m.scrollWheelZoom.disable(); }).catch(() => {});
    };
    draw();
  };

  let mapCat = null;
  V.map = el => {
    const cats = MG.ORDER[MG.SEASON]; mapCat = mapCat || cats[0];
    el.innerHTML = `<div class="mapw" id="mw"></div><div class="map-segs"><div class="segs">${cats.map(c => `<button data-mc="${c}" class="${c === mapCat ? 'on' : ''}">${c}</button>`).join('')}</div></div>`;
    const draw = () => { const old = $('#mw', el), box = old.cloneNode(); old.replaceWith(box);
      MG.map(box, MG.list({ cat: mapCat }), { color: () => '#2f5bff', onPick: p => {
        const k = MG.km(p), s = MG.sheet(`<div style="display:flex;gap:12px;align-items:center;margin:6px 0 4px"><img src="${I3(CAT3[p.b] || 'pin')}" alt="" style="width:48px"><div><b style="font-size:19px;font-weight:800;display:block;letter-spacing:-.03em">${esc(p.n)}</b><span class="lab num">${esc(p.s || p.k)} · ${MG.fmtKm(k)}</span></div></div>
          <div style="display:flex;gap:8px;margin-top:16px"><a class="b gray" data-go="place/${p.i}" data-close>자세히</a>${p.t ? `<a class="b sub" href="${MG.tel(p.t)}">전화</a>` : ''}<a class="b" href="${MG.navUrl(p)}" target="_blank" rel="noopener">길안내</a></div>`); } })
        .catch(() => { box.innerHTML = '<div class="empty">지도를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</div>'; }); };
    $$('[data-mc]', el).forEach(b => b.addEventListener('click', () => { mapCat = b.dataset.mc; $$('[data-mc]', el).forEach(x => x.classList.toggle('on', x === b)); draw(); }));
    draw();
  };

  V.search = el => {
    el.innerHTML = `<label class="searchbox">${ic('search')}<span class="sr">검색어</span><input id="q" type="search" placeholder="가게·시설 이름 (예: 순두부, 약국)" autocomplete="off" enterkeyhint="search"></label>
      <div class="segs" style="padding-top:4px">${['순두부', '약국', '렌탈', '피자', '편의점', '사우나'].map(w => `<button data-w="${w}">${w}</button>`).join('')}</div><div id="sr"></div>`;
    const q = $('#q', el), out = $('#sr', el);
    const run = () => { const v = q.value.trim(); MG.st.lastQ = v; MG.save();
      if (!v) { const R = MG.recents(); out.innerHTML = R.length ? `<section class="blk"><div class="blk-h"><h2>최근 본 곳</h2></div>${placeRows(R, 10)}</section>` : `<div class="empty"><img src="${I3('pin')}" alt="">찾는 곳의 이름이나 종류를 입력해 보세요</div>`; return; }
      const L = MG.list({ q: v }); out.innerHTML = L.length ? `<section class="blk"><p class="grp" style="padding:0 0 4px">${L.length}곳</p>${placeRows(L)}</section>` : `<div class="empty">'${esc(v)}'에 맞는 곳이 없어요<br><span class="small">다른 단어로 찾아보세요</span></div>`; };
    q.value = MG.st.lastQ || ''; q.addEventListener('input', run); $$('[data-w]', el).forEach(b => b.addEventListener('click', () => { q.value = b.dataset.w; run(); })); run(); setTimeout(() => q.focus(), 250);
  };

  V.saved = el => {
    const F = MG.favs(), R = MG.recents();
    el.innerHTML = `<section class="blk"><div class="blk-h"><h2>즐겨찾기 ${F.length || ''}</h2></div>${F.length ? placeRows(F) : `<div class="empty" style="padding:24px"><img src="${I3('pin')}" alt="">장소 화면의 하트를 누르면 여기에 모여요</div>`}</section>
      ${R.length ? `<section class="blk"><div class="blk-h"><h2>최근 본 곳</h2></div>${placeRows(R, 8)}</section>` : ''}`;
  };

  V.car = el => {
    const c = MG.car();
    el.innerHTML = c ? `<section class="blk"><div class="pd-cat"><img src="${I3('car')}" alt=""></div><h1 style="font-size:24px;font-weight:800;letter-spacing:-.04em;margin:12px 0 4px">${esc(c.p || '저장한 위치')}</h1>
        <p class="lab">${new Date(c.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })} 저장${c.m ? ' · ' + esc(c.m) : ''}</p><div class="pd-map" id="cm" style="margin-top:16px"></div></section>
        <section class="blk" style="display:grid;gap:8px"><button class="b gray block" id="cs">지금 위치로 다시 저장</button><button class="b gray block" id="cd" style="color:var(--red)">지우기</button></section>
        <div class="cta"><a class="b" href="${MG.carNav(c)}" target="_blank" rel="noopener">${ic('navigation')}내 차로 길안내</a></div>`
      : `<section class="blk"><div class="pd-cat"><img src="${I3('car')}" alt=""></div><h1 style="font-size:24px;font-weight:800;letter-spacing:-.04em;margin:12px 0 6px">주차한 곳을<br>저장해 둘까요?</h1><p class="lab">차 옆에서 저장하면 돌아올 때 길안내를 받을 수 있어요. 위치는 이 휴대폰에만 저장돼요.</p>
        <label class="searchbox" style="margin:20px 0 0">${ic('pencil')}<span class="sr">메모</span><input id="cmemo" placeholder="메모 (예: B구역 3번째 줄)"></label></section>
        <div class="cta"><button class="b" id="cs">${ic('map-pin')}지금 위치를 내 차로 저장</button></div>`;
    const cs = $('#cs', el); cs.addEventListener('click', async () => { cs.disabled = true; cs.textContent = '위치를 찾는 중…';
      try { await MG.saveCar(($('#cmemo', el) || {}).value || (c && c.m) || ''); MG.toast('저장했어요'); MG.rerender(); } catch (e) { MG.toast(e === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); cs.disabled = false; cs.textContent = '다시 시도'; } });
    const cd = $('#cd', el); cd && cd.addEventListener('click', () => { MG.delCar(); MG.toast('지웠어요'); MG.rerender(); });
    if (c) MG.map($('#cm', el), [], { center: [c.la, c.lo], zoom: 17 }).catch(() => {});
  };

  let topic = '전체';
  V.chat = el => {
    MG.chatList();
    const M = MG.chatMsgs(topic), C = MG.CHAT;
    el.innerHTML = `<div class="utabs" role="tablist">${['전체', ...MG.TOPICS].map(t => `<button role="tab" aria-selected="${t === topic}" class="${t === topic ? 'on' : ''}" data-tp="${t}">${t}</button>`).join('')}</div>
      <div style="padding:12px 20px 0"><p class="notice pt">시안 화면이에요. 목록은 실제 채팅을 읽어오지만, 여기서 쓴 글·신고·차단은 이 휴대폰에서만 보여요.</p></div>
      <div class="msgs" aria-live="polite">${C.state === 'loading' ? '<div class="m"><span class="av sk"></span><span class="mb"><span class="sk" style="display:block;width:70%;height:40px"></span></span></div>'.repeat(4)
        : M.length ? M.map(m => `<div class="m ${m.mine ? 'mine' : ''}"><span class="av">${esc((m.nick || '익').slice(0, 1))}</span><div class="mb"><p class="mh">${esc(m.nick || '익명')}<span class="pill gray">${esc(m.topic)}</span>${MG.ago(m.ts)}</p><p class="mt">${esc(m.text)}</p></div><button class="more" data-mid="${esc(m.id)}" data-uid="${esc(m.uid)}" data-mine="${m.mine ? 1 : ''}" aria-label="글 메뉴">${ic('ellipsis-vertical')}</button></div>`).join('')
        : `<div class="empty"><img src="${I3('chat')}" alt="">${C.state === 'fail' ? '채팅을 불러오지 못했어요' : '아직 올라온 글이 없어요'}</div>`}</div>
      <form class="cmp" id="cmp"><label class="sr" for="tp">주제</label><select id="tp">${MG.TOPICS.map(t => `<option ${t === (topic === '전체' ? '기타' : topic) ? 'selected' : ''}>${t}</option>`).join('')}</select><label class="sr" for="ct">메시지</label><input id="ct" maxlength="200" placeholder="현장 상황을 물어보세요" autocomplete="off"><button>보내기</button></form>`;
    $$('[data-tp]', el).forEach(b => b.addEventListener('click', () => { topic = b.dataset.tp; MG.rerender(); }));
    $('#cmp', el).addEventListener('submit', e => { e.preventDefault(); const v = $('#ct', el).value.trim(); if (v) MG.chatPost(v, $('#tp', el).value); });
    $$('[data-mid]', el).forEach(b => b.addEventListener('click', () => {
      const s = MG.sheet(`<div class="rows" style="margin:6px -20px 0">${b.dataset.mine ? `<button class="row" data-a="del">${ic('trash-2')}<span class="rt"><b>내 글 지우기</b></span></button>` : `<button class="row" data-a="hide">${ic('flag')}<span class="rt"><b>신고하고 숨기기</b><small>시안에서는 이 휴대폰에서만 숨겨요</small></span></button><button class="row" data-a="block">${ic('user-x')}<span class="rt"><b>이 사람 글 모두 숨기기</b></span></button>`}</div><button class="b gray block" data-close style="margin-top:8px">닫기</button>`);
      s.body.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; a.dataset.a === 'block' ? MG.chatBlock(b.dataset.uid) : MG.chatHide(b.dataset.mid); s.close(); MG.toast('처리했어요'); });
    }));
  };

  V.all = el => {
    const g = (h, items) => `<div class="allg"><h3>${h}</h3><div class="rows" style="margin:0">${items.map(([go, img, t, s]) => row({ go, img: I3(img), t, s })).join('')}</div></div>`;
    el.innerHTML = `<section class="blk" style="padding:4px 0">
      ${g('리조트', [['weather', 'snow', '날씨', '베이스·설천봉 고도별'], ['status', 'gondola', '리조트 현황', '슬로프·웹캠·공지'], ['gondola', 'gondola', '곤도라', '요금·시간·바람'], ['shuttle', 'bus', '셔틀버스', '다음 출발 시각'], ['notices', 'phone', '공식 공지', '휴장·운영 안내']])}
      ${g('찾기', [['search', 'pin', '검색', '351곳'], ['near', 'food', '주변 장소', '먹거리·카페·렌탈·숙소'], ['nearby', 'pin', '주변 명소', '구천동 계곡·산책로'], ['map', 'map', '지도', '분류별로 보기'], ['saved', 'pin', '즐겨찾기·최근 본 곳', '이 휴대폰에 저장']])}
      ${g('도움', [['car', 'car', '내 차 위치', '주차 위치 저장'], ['transport', 'bus', '귀가·교통', '택시·대리·버스'], ['kids', 'kids', '아이와 함께', '눈썰매장·스키학교'], ['chat', 'chat', '현장 채팅', '주차·곤도라·셔틀'], ['sos', 'aid', '긴급 연락', '119·의무실·패트롤']])}
      ${g('정보', [['about', 'phone', '이 시안에 대해', '데이터 출처·AI 이미지 안내']])}</section>`;
  };

  V.notices = el => {
    const L = MG.LITE, s = L.settings || {};
    el.innerHTML = `${s['공지'] ? `<section class="blk"><p class="notice pt">${esc(s['공지'])}</p></section>` : ''}
      <section class="blk"><div class="blk-h"><h2>리조트 공식 공지</h2>${L.notices ? `<span class="small">${new Date(L.notices.checked).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })} 확인</span>` : ''}</div>
      <div class="rows">${L.notices ? L.notices.items.map(x => row({ href: x.url, icon: 'megaphone', t: esc(x.title), s: x.date })).join('') : L.state === 'fail' ? row({ href: MG.GON.notices, icon: 'megaphone', t: '공지를 불러오지 못했어요', s: '공식 홈페이지에서 확인' }) : '<div class="row"><span class="rt"><b class="sk">불러오는 중</b></span></div>'}</div>
      <div style="margin-top:12px">${ext(MG.GON.notices, '리조트 공지 전체 보기')}</div></section>`;
  };

  V.sos = el => {
    const [first, ...rest] = MG.SOS;
    el.innerHTML = `<div style="padding-top:12px"></div><a class="sosbig press" href="${MG.tel(first[2])}">${ic(first[0])}<span class="t"><b>${first[1]}</b><small>누르면 바로 전화해요</small></span>${ic('phone')}</a>
      <section class="blk" style="padding-top:8px"><div class="rows">${rest.map(([i, n, t]) => row({ href: MG.tel(t), icon: i, t: n, s: t, v: '<span class="mini-btn">전화</span>', chev: false })).join('')}</div>
      <p class="notice" style="margin-top:12px">아이를 잃어버렸다면 가까운 매표소나 하우스 안내데스크, 패트롤에 바로 알려주세요.</p></section>
      <section class="blk"><div class="blk-h"><h2>가까운 약국·병원</h2></div>${placeRows(MG.medNear(8), 8)}</section>`;
  };

  V.transport = el => {
    const t = MG.transport();
    el.innerHTML = `<section class="blk"><div class="blk-h"><h2>부르기</h2></div><div class="rows">
      ${t.calls.map(c => row({ href: MG.tel(c.t), icon: c.kind === '택시' ? 'car-taxi-front' : 'car-front', t: esc(c.n), s: c.kind + ' · ' + c.t, v: '<span class="mini-btn">전화</span>', chev: false })).join('')}
      ${row({ href: t.kakaoT, icon: 'smartphone', t: '카카오T', s: t.driverInApp ? '택시·대리운전 모두 앱에서' : '위치 설명이 필요 없어요' })}</div>
      <p class="notice" style="margin-top:10px">리조트 안은 택시가 적어 오래 걸릴 수 있어요. 늦은 밤에는 미리 부르세요.</p></section>
      <section class="blk"><div class="blk-h"><h2>버스·기차</h2></div><div class="rows">${t.stations.map(s => row({ href: s.nav, icon: s.n.includes('역') ? 'train-front' : 'bus', t: esc(s.n), s: esc(s.d) + (s.t ? ' · ' + s.t : '') })).join('')}</div>
      <div style="display:grid;gap:8px;margin-top:12px">${ext(t.bus, '시외버스 시간표·예매')}<a class="b sub block" data-go="shuttle">무주읍 무료 셔틀</a></div></section>`;
  };

  V.kids = el => {
    const K = MG.kids();
    el.innerHTML = `<section class="blk"><div class="pd-cat"><img src="${I3('kids')}" alt=""></div><p class="notice" style="margin-top:12px">${K.note}</p></section>
      ${K.sections.map(s => `<section class="blk"><div class="blk-h"><h2>${s.title}</h2></div><div class="rows">${s.items.map(({ p, info }) => `<a class="row" data-go="place/${p.i}"><span class="ri"><img src="${I3(CAT3[p.b] || 'pin')}" alt=""></span><span class="rt"><b>${esc(p.n)}</b><small style="white-space:normal">${esc(info)}</small></span></a>`).join('')}</div></section>`).join('')}
      <section class="blk"><div class="blk-h"><h2>미아 예방</h2></div>${K.tips.map((t, i) => `<p style="padding:8px 0;display:flex;gap:10px"><span class="pill">${i + 1}</span>${esc(t)}</p>`).join('')}</section>`;
  };

  V.about = el => {
    el.innerHTML = `<section class="blk"><h1 style="font-size:24px;font-weight:800;letter-spacing:-.04em">R2 스마트 라이프</h1><p class="lab" style="margin-top:6px">무주가이드 디자인 리뉴얼 비교용 시안이에요.</p>
      <div class="rows" style="margin-top:12px">${['장소 351곳은 운영 중인 무주가이드와 같은 데이터예요.', '날씨는 Open-Meteo 예보, 공지는 리조트 홈페이지 자동 확인 값이에요.', '슬로프·리프트 현황은 실시간 데이터가 없어서 공식 화면으로 연결해요.', '3D 아이콘은 AI로 만든 그래픽이에요.', '채팅에서 쓴 글은 운영 서버로 보내지 않아요.', '리조트와 관계없는 비공식 안내예요.'].map(t => `<div class="row" style="min-height:0"><span class="rt"><small style="white-space:normal;font-size:14.5px;color:var(--ink)">${t}</small></span></div>`).join('')}</div>
      <a class="b gray block" href="../" style="margin-top:14px">시안 비교 화면으로</a></section>`;
  };

  function after(rt) {
    const n = rt.name;
    $('#topTitle').textContent = n === 'cat' ? rt.args[0] : TITLE[n] ?? '';
    $$('.tab a').forEach(a => { const on = a.dataset.tab === n || (!TABS.includes(n) && a.dataset.tab === ({ place: 'near', saved: 'all', search: 'home' }[n] || 'all')); a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    document.title = (rt.name === 'place' && MG.byId(rt.args[0]) ? MG.byId(rt.args[0]).n : (TITLE[n] || '무주')) + ' · R2 무주 현장가이드 시안';
    onScroll();
  }
  const top = $('#top'); function onScroll() { top.classList.toggle('line', scrollY > 4 || !['home'].includes((MG.route || {}).name)); }
  addEventListener('scroll', onScroll, { passive: true });
  const live = { wx: ['home', 'weather', 'gondola'], lite: ['home', 'notices', 'gondola', 'transport'], chat: ['chat'] };
  Object.entries(live).forEach(([ev, views]) => MG.on(ev, () => { const r = MG.route; if (!r || !views.includes(r.name)) return; const y = scrollY; MG.rerender(); requestAnimationFrame(() => scrollTo(0, y)); }));

  MG.ready.then(() => {
    MG.start({ root: '#view', views: V, onAfter: after });
    MG.weather(); MG.lite();
    const sp = $('#splash'); if (sessionStorage.getItem('r2s') || MG.reduce.matches) sp.remove(); else { sessionStorage.setItem('r2s', 1); setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 400); }, 800); }
  }).catch(() => { $('#view').innerHTML = '<div class="empty">장소 정보를 불러오지 못했어요. 새로고침해 주세요.</div>'; $('#splash') && $('#splash').remove(); });
})();
