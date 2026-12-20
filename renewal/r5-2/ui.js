/* R5.2 — R5 화면 + 낮·밤 전체 테마. 화면 그리기. 기능·데이터는 core5.js(MG) */
(() => {
  const { $, $$, esc, ic } = MG;
  const I3 = n => `i3/${n}.svg`;
  const img3 = (n, cls = '', alt = '') => `<img class="${cls}" src="${I3(n)}" alt="${alt}" width="96" height="96" decoding="async">`;
  const CAT3 = { '곤도라·스키': 'slope', '렌탈샵': 'rental', '주차장': 'parking', '먹거리': 'food', '카페': 'cafe', '편의점·마트': 'store', '생활편의': 'aid', '숙소·체크인': 'stay', '놀거리': 'play', '골프': 'golf', '명소': 'sight' };
  const iconOf = p => /곤도라/.test(p.n + p.s) && p.b === '곤도라·스키' ? 'gondola' : ['약국', '병원'].includes(p.k) ? 'aid' : p.b === '놀거리' && /계곡|폭포|사찰|관광|산책|전망|등산/.test(p.k + p.s + p.n) ? 'sight' : CAT3[p.b] || 'map';
  const SHORT = { '곤도라·스키': '곤도라·스키', '렌탈샵': '렌탈', '주차장': '주차장', '먹거리': '먹거리', '카페': '카페', '편의점·마트': '편의점', '생활편의': '생활편의', '숙소·체크인': '숙소', '놀거리': '놀거리', '골프': '골프' };
  const TITLE = { home: '', near: '주변 탐색', cat: '주변 탐색', map: '지도', chat: '현장 채팅', all: '전체', weather: '날씨', status: '현장 상황', gondola: '관광곤도라', fares: '리프트·렌탈 요금', shuttle: '셔틀버스', webcams: '실시간 웹캠', slopes: '슬로프 현황',
    search: '검색', car: '내 차 위치', parking: '주차장', notices: '공지사항', sos: '긴급 연락', transport: '귀가·교통', kids: '아이와 함께', saved: '즐겨찾기', about: MG.PROD ? '앱 정보' : '이 시안에 대해', settings: '언어·계절·테마', place: '', col: '추천', nearby: '주변 명소' };
  const TABS = ['home', 'near', 'map', 'chat', 'all'];
  const TABOF = { cat: 'near', nearby: 'near', col: 'near', place: 'near', search: 'near', saved: 'all', parking: 'home', car: 'home', shuttle: 'home', gondola: 'home', fares: 'home', weather: 'home', webcams: 'home', status: 'home', slopes: 'home', notices: 'home', sos: 'all', transport: 'all', kids: 'all', settings: 'all', about: 'all' };
  const deg = v => v == null ? '–' : Math.round(v) + '°';
  const ext = (u, label, cls = 'btn gray block') => `<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;
  const BASE_LABEL = () => MG.st.base === 'me' ? (MG.me ? '내 위치' : '설천하우스') : MG.st.base;
  const tag = k => ({ tt: '<span class="src tt">시간표</span>', live: '<span class="src live">예보</span>', off: '<span class="src off">공식 안내</span>', op: '<span class="src op">운영자 안내</span>', cam: '<span class="src live">실시간</span>', user: '<span class="src user">이용자 글</span>' }[k] || '');

  /* ---------- 배경: 운영 사진 원본 그대로 사용 ---------- */
  const BG_DAY = { 겨울: 'p-winter', 봄: 'c-spring', 여름: 'c-summer', 가을: 'c-autumn' };
  const BG_NIGHT = { 겨울: 'p-night', 봄: 'n-spring', 여름: 'n-summer', 가을: 'n-autumn' }; // 겨울 낮·밤 = 실제 덕유산 사진(2026-12-19, PHOTO 참고). 봄·여름·가을 밤 = 운영 낮 사진과 같은 구도로 새로 만든 AI 이미지(R5)
  // R5.2: 세로 화면에서 각 사진의 주인공(겨울 밤 건물, 봄 철쭉, 가을 단풍)이 보이도록 사진마다 보이는 위치를 정한다
  /* 실제 사진 (위키미디어 커먼즈, 출처 표시 조건). [찍은 사람, 라이선스, 라이선스 주소, 원본 파일, 설명] */
  const CC = 'https://creativecommons.org/licenses/';
  const PHOTO = {
    'p-winter': ['Jung-Ho Um', 'CC BY-SA 3.0', CC + 'by-sa/3.0/', 'Deogyusan -hard rime in South Korea.jpg', '덕유산 상고대'],
    'p-night': ['Mg shin', 'CC BY-SA 3.0', CC + 'by-sa/3.0/', '덕유산의 밤.jpg', '덕유산의 겨울밤'],
    'p-summit': ['Mg shin', 'CC BY-SA 4.0', CC + 'by-sa/4.0/', '덕유산 설천봉.jpg', '향적봉에서 본 설천봉'],
    'p-slope': ['Republic of Korea', 'CC BY-SA 2.0', CC + 'by-sa/2.0/', 'Mujugun County 33 (16834249346).jpg', '리조트 슬로프와 덕유산'],
    'p-trail': ['Byungjoon Kim', 'CC BY 2.0', CC + 'by/2.0/', 'Korea-Snow in Mt. Deogyu-Stairway-01.jpg', '덕유산 눈길'],
    'p-valley': ['Dittwjfsdgkvkdjg', 'CC BY-SA 4.0', CC + 'by-sa/4.0/', 'MJGeopark-Pahoe.jpg', '구천동 파회'],
  };
  const credit = k => PHOTO[k] ? `<span class="pn">사진 ${esc(PHOTO[k][0])} · ${PHOTO[k][1]}</span>` : '';
  const BG_POS = { 'p-winter': '22% 50%', 'p-night': '62% 40%', 'c-winter': '30% 62%', 'a-winter': '66% 46%', 'c-spring': '74% 62%', 'n-spring': '78% 60%', 'c-summer': '50% 72%', 'n-summer': '46% 70%', 'c-autumn': '24% 48%', 'n-autumn': '22% 52%' };
  function bgFor(season = MG.SEASON, night = MG.isNight()) {
    const k = night && BG_NIGHT[season] ? BG_NIGHT[season] : BG_DAY[season];
    return { k, src: `img/${k}.webp`, pos: BG_POS[k] || '50% 58%', tone: false, label: night ? '야간' : '낮' };
  }

  const bgNote = b => PHOTO[b.k] ? `<a data-go="about" title="실제 덕유산 사진 · 출처 보기">${ic('camera')}<span class="pn">${esc(PHOTO[b.k][0])}</span></a>` : `${ic('sparkles')}AI 연출 배경`;

  /* ---------- 장소 줄 ---------- */
  const where = p => p.r === '리조트 밖' ? (p.a || p.z) : (p.z || p.a);
  const qBadge = p => p.q === '확인 필요' ? '<span class="bd">위치 확인중</span>' : p.q === '건물 기준' ? '<span class="bd gray">건물 기준</span>' : '';
  function placeRow(p) {
    const k = MG.km(p), on = MG.isFav(p);
    return `<div class="pl"><a class="pla" data-go="place/${p.i}"><span class="th">${img3(iconOf(p))}</span><span class="pt"><b><span class="pn">${esc(p.n)}</span>${qBadge(p)}</b><small>${esc(p.s || p.k)}${where(p) ? ' · ' + esc(where(p)) : ''}</small>${p.h ? `<small>${esc(p.h.split('\n')[0])}</small>` : ''}</span>
      <span class="pd num">${k != null ? MG.fmtKm(k) : '–'}<small>${k != null ? MG.walk(k) : '위치 확인중'}</small></span></a>
      <button class="fv ${on ? 'on' : ''}" data-fav="${p.i}" aria-pressed="${on}" aria-label="${esc(p.n)} 즐겨찾기">${ic('heart')}</button>
      <span class="pmini">${p.la != null ? `<a href="${MG.navUrl(p)}" target="_blank" rel="noopener">${ic('navigation')}길찾기</a>` : ''}${p.t ? `<a href="${MG.tel(MG.telOf(p.t) || p.t)}">${ic('phone')}전화</a>` : ''}</span></div>`;
  }
  const OPENED = {}; // 「더 보기」로 펼친 만큼 기억(가게를 보고 돌아와도 그대로)
  function placeList(L, step = 10) {
    if (!L.length) return `<div class="empty">${img3('map')}<b>여기에 맞는 곳이 없어요</b>다른 분류나 검색어로 찾아보세요</div>`;
    const id = 'L' + Math.random().toString(36).slice(2, 7), key = location.hash + '|' + L.length + '|' + L[0].i, n0 = Math.max(step, OPENED[key] || 0);
    setTimeout(() => { const box = document.getElementById(id); if (!box) return; let n = n0; const m = box.nextElementSibling;
      m && m.classList.contains('morebtn') && m.addEventListener('click', () => { n += step; OPENED[key] = n; box.insertAdjacentHTML('beforeend', L.slice(n - step, n).map(placeRow).join('')); if (n >= L.length) m.remove(); else m.textContent = `${L.length - n}곳 더 보기`; MG.haptic(); }); });
    return `<div class="plist" id="${id}">${L.slice(0, n0).map(placeRow).join('')}</div>${L.length > n0 ? `<button class="morebtn">${L.length - n0}곳 더 보기</button>` : ''}`;
  }
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]'); if (!f) return; e.preventDefault(); e.stopPropagation();
    const p = MG.byId(f.dataset.fav); if (!p) return; const on = MG.toggleFav(p);
    $$(`[data-fav="${p.i}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    MG.toast(on ? '즐겨찾기에 담았어요' : '즐겨찾기에서 뺐어요');
  }, true);

  /* 거리 기준 선택 (바텀시트) */
  const baseBtn = () => `<button class="chp" data-basepick>${ic('locate-fixed')}${esc(BASE_LABEL())} 기준</button>`;
  function pickBase() {
    const s = MG.sheet(`<h3>거리 기준</h3><div class="rows">${[['설천하우스', '설천하우스', '곤도라·스키하우스 쪽'], ['만선하우스', '만선하우스', '만선 베이스 쪽'], ['me', '내 위치', '휴대폰 위치 사용 (권한 필요)']].map(([k, l, d]) => `<button class="mrow" data-b="${k}" style="width:100%;text-align:left">${ic(k === 'me' ? 'locate-fixed' : 'map-pin')}<span class="rt"><b>${l}</b><small>${d}</small></span>${MG.st.base === k ? ic('check') : ''}</button>`).join('')}</div>`);
    s.body.addEventListener('click', async e => { const b = e.target.closest('[data-b]'); if (!b) return;
      if (b.dataset.b === 'me') { try { MG.toast('위치를 찾는 중…'); await MG.locate(); } catch (er) { MG.toast(er === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); return; } }
      MG.setBase(b.dataset.b); s.close(); setTimeout(() => MG.rerender(), 300); });
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-basepick]')) { e.preventDefault(); pickBase(); } });

  /* 사진 추천 묶음 (사진은 AI 연출, 목록은 운영 데이터) */
  const COLS = [
    { id: 'soup', img: 'r3_food', t: '눈 오는 날, 뜨끈한 한 그릇', s: '국밥·찌개·칼국수·순두부', w: 1, f: p => p.b === '먹거리' && /국밥|설렁탕|찌개|칼국수|해장국|순대|두부|매운탕/.test(p.s + p.n) || /어죽/.test(p.n) },
    { id: 'gondola', img: 'p-summit', t: '곤도라 타고 설천봉으로', s: '매표소·탑승장·정상', w: 1, f: p => p.b === '곤도라·스키' },
    { id: 'rental', img: 'p-slope', t: '장비는 가까운 곳에서', s: '스키·보드 렌탈샵', w: 1, f: p => p.b === '렌탈샵' },
    { id: 'cafe', img: 'r3_cafe', t: '리조트 안에서 커피 한 잔', s: '걸어서 갈 수 있는 카페', w: 1, f: p => p.b === '카페' && p.r === '리조트 안' },
    { id: 'kids', img: 'r3_sled', t: '아이와 눈놀이', s: '눈썰매장·스키학교·어린이나라', w: 1, go: 'kids' },
    { id: 'stay', img: 'r3_stay', t: '오늘 밤 머무는 곳', s: '체크인·호텔·콘도', w: 1, f: p => p.b === '숙소·체크인' },
    { id: 'valley', img: 'p-valley', t: '구천동 계곡 따라', s: '계곡·폭포·백련사', w: 0, f: p => p.b === '놀거리' && /계곡|관광|폭포|사찰/.test(p.k + p.s) },
    { id: 'trail', img: 'p-trail', t: '덕유산 능선 산책', s: '산책로·설천봉·향적봉', w: 0, f: p => /산책로/.test(p.s) || p.z === '설천봉·향적봉' },
  ];
  const colOrder = () => [...COLS].sort((a, b) => MG.SEASON === '겨울' ? b.w - a.w : a.w - b.w);
  const colList = c => MG.P.filter(p => c.f(p)).sort((a, b) => (MG.km(a) ?? 99) - (MG.km(b) ?? 99));
  const pcard = (c, sm = '') => `<a class="pcard ${sm}" data-go="${c.go || 'col/' + c.id}"><img src="img/${c.img}.webp" alt="" loading="lazy" decoding="async"><span class="ai">${credit(c.img) || 'AI 연출 이미지'}</span><span class="tx"><b>${c.t}</b><small>${c.s}${c.f ? ' · ' + colList(c).length + '곳' : ''}</small></span></a>`;
  function railDots(el) { // 이미지 슬라이드 위치 점
    $$('.rail[data-dots]', el).forEach(r => { const d = r.nextElementSibling; if (!d) return; const n = r.children.length; d.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
      r.addEventListener('scroll', () => { const w = r.children[0].getBoundingClientRect().width + 12, i = Math.round(r.scrollLeft / w); $$('i', d).forEach((x, j) => x.classList.toggle('on', j === Math.min(i, n - 1))); }, { passive: true }); });
  }

  const V = {};

  /* ================= 홈 ================= */
  V.home = el => {
    const w = MG.WX, b = w.base, t = w.top, S = MG.SEASON, bg = bgFor(), sh = MG.shuttle(), C = MG.LITE.settings || {}, N = MG.LITE.notices;
    const gon = (C['곤도라'] || '').trim(), gonBad = /중지|멈춤|운휴|중단/.test(gon), appN = (C['공지'] || '').trim();
    const nx = sh.town.go, nb = sh.town.back, live = sh.routes.find(r => r.live);
    const windy = t && (t.w >= 12 || t.gust >= 15), night = MG.isNight();
    const F = MG.favs().slice(0, 8), RC = MG.recents().filter(p => !MG.isFav(p)).slice(0, 4);
    el.innerHTML = `
    <section class="hero" aria-label="오늘의 리조트">
      <img class="bg" id="heroBg" src="${bg.src}" style="object-position:${bg.pos}" alt="" fetchpriority="high" decoding="async">
      <div class="hero-chips">
        <div class="gseg" role="group" aria-label="언어·계절·화면 테마">
          <button data-sheet="lang" title="언어 선택">${ic('globe')}<span>${{ ko: '한국어', en: 'EN', zh: '中文' }[MG.LANG]}</span></button>
          <button data-sheet="season" title="계절 선택">${ic(S === '겨울' ? 'snowflake' : S === '여름' ? 'sun' : S === '가을' ? 'leaf' : 'flower')}<span>${S}</span>${MG.prefs.season === 'auto' ? '' : '<i class="man" aria-label="직접 선택"></i>'}</button>
          <button data-themetoggle title="낮·밤 화면 바꾸기" aria-label="${night ? '낮 화면으로 바꾸기' : '밤 화면으로 바꾸기'}">${ic(night ? 'moon' : 'sun')}<span>${night ? '밤' : '낮'}</span>${MG.prefs.bg === 'auto' && !MG.QS.get('theme') ? '' : '<i class="man" aria-label="직접 선택"></i>'}</button>
        </div>
        <span class="ai-note" id="aiNote">${bgNote(bg)}</span>
      </div>
      <div class="hero-in" id="heroIn">
        <p class="hero-meta"><span>${MG.today()}</span><span class="dot"></span><span>리조트 베이스 780m</span></p>
        <div class="hero-temp">${b ? `<b class="num">${deg(b.t)}</b><span class="wx">${ic(MG.WMO(b.code)[0])}<span>${MG.WMO(b.code)[1]}</span><small class="num">체감 ${deg(b.feel)} · 최저 ${deg(b.lo)} / 최고 ${deg(b.hi)}</small></span>`
          : w.state === 'fail' ? `<span class="wx"><span>날씨를 불러오지 못했어요</span><small>잠시 뒤 다시 확인해 주세요</small></span>` : `<b class="sk" style="width:120px;height:64px;display:block;--sk:rgba(255,255,255,.25)"></b>`}</div>
      </div>
    </section>
    <div class="sheet5">
      <div class="alt" role="group" aria-label="고도별 날씨">
        <a data-go="weather" class="press al1">${ic('mountain-snow')}<span><small>설천봉 1,520m</small><b class="num">${t ? deg(t.t) : '–'}${t ? `<em>${ic(MG.WMO(t.code)[0])}</em>` : ''}</b>${b && t ? `<small class="num dif">베이스보다 ${Math.abs(Math.round(b.t - t.t))}° ${b.t >= t.t ? '낮아요' : '높아요'}</small>` : ''}</span></a>
        <a data-go="weather" class="press al2 ${windy ? 'bad' : ''}" title="설천봉 바람">${ic('wind')}<span><small>정상 바람</small><b class="num">${t ? Math.round(t.w) + '<i>m/s</i>' : '–'}</b>${t ? `<small class="num dif">돌풍 ${Math.round(t.gust)}m/s</small>` : ''}</span></a>
        <a data-go="weather" class="press al3" aria-label="시간별 날씨 자세히">${ic('chevron-right')}<small>시간별</small></a>
      </div>
      <nav class="quick" aria-label="주요 기능">
        ${[['gondola', 'gondola', '곤도라'], ['shuttle', 'shuttle', '셔틀'], ['car', 'car', '내 차'], ['parking', 'parking', '주차장'], ['webcams', 'webcam', '웹캠'], ['cat/먹거리', 'food', '먹거리'], ['cat/렌탈샵', 'rental', '렌탈'], ['chat', 'chat', '현장 채팅']]
          .map(([g, i, n], k) => `<a data-go="${g}" style="--i:${k}"><span class="qi">${img3(i)}</span><span>${n}</span></a>`).join('')}
      </nav>
      <section class="sec">
        <div class="sec-h"><div><h2>지금 무주</h2><p>${MG.today()} 기준 · 중요한 것부터</p></div><a data-go="status">현장 상황${ic('chevron-right')}</a></div>
        ${appN ? `<a class="nalert" data-go="notices">${ic('megaphone')}<span><b>${esc(appN)}</b><small>${tag('op')}앱 공지</small></span>${ic('chevron-right', 'ic chev')}</a>` : ''}
        ${gonBad ? `<a class="nalert" data-go="gondola">${ic('triangle-alert')}<span><b>관광곤도라 · ${esc(gon)}</b><small>${tag('op')}운영자가 입력한 안내</small></span>${ic('chevron-right', 'ic chev')}</a>` : ''}
        <a class="spot ${nx || nb ? '' : 'end'}" data-go="shuttle">
          <span class="sp-t"><span class="sp-k">${tag('tt')}무주읍 셔틀 · ${nx ? '무주읍 → 리조트' : nb ? '리조트 → 무주읍' : '오늘'}</span>
            ${nx || nb ? `<b class="num">${(nx || nb).at}<em>출발 예정</em></b><small class="num">${(nx || nb).in >= 90 ? `${Math.floor((nx || nb).in / 60)}시간 ${(nx || nb).in % 60}분 뒤` : `${(nx || nb).in}분 뒤`} · 시간표 기준 (실시간 위치 아님)</small>`
              : `<b>오늘 운행 끝</b><small class="num">내일 첫차 ${sh.town.all.go[0]} (시간표 기준)</small>`}</span>
          ${img3('shuttle', 'sp-i')}
        </a>
        ${S === '겨울' ? demoBar() : ''}
        <div class="nlist">
          ${S === '겨울' ? slopeRow() : ''}
          ${gon && !gonBad ? `<a class="nrow" data-go="gondola">${img3('gondola', 'nic')}<span class="nt"><b>관광곤도라 · ${esc(gon)}</b><small>${tag('op')}운영자가 입력한 안내</small></span></a>` : ''}
          <a class="nrow" data-go="gondola">${img3('gondola', 'nic')}<span class="nt"><b>관광곤도라 운영시간</b><small>${tag('off')}운행 여부는 공식 공지 확인</small></span><span class="nv num"><b class="hl">${esc(MG.GON.hours)}</b><small>하행 ${MG.GON.down}</small></span></a>
          <a class="nrow" data-go="shuttle">${img3('bus-stop', 'nic')}<span class="nt"><b>리조트 단지 셔틀</b><small>${tag('tt')}${live ? esc(live.n) + ' · 약 15분 간격' : sh.winter ? '지금은 운행 시간이 아니에요' : '겨울 시즌에만 운행'}</small></span><span class="nv"><span class="st ${live ? 'ok' : 'no'}">${live ? '운행 시간' : '운행 안 함'}</span></span></a>
          <a class="nrow" data-go="weather">${img3('weather', 'nic')}<span class="nt"><b>설천봉 날씨·바람</b><small>${tag('live')}${t ? `${MG.WMO(t.code)[1]} · 돌풍 ${Math.round(t.gust)}m/s` : w.state === 'fail' ? '예보를 불러오지 못했어요' : '예보 확인 중'}</small></span><span class="nv"><span class="st ${!t ? 'no' : windy ? 'bad' : 'ok'}">${!t ? '확인 중' : windy ? '바람 강함' : '바람 보통'}</span></span></a>
          ${N && N.items[0] ? `<a class="nrow" href="${N.items[0].url}" target="_blank" rel="noopener">${img3('notice', 'nic')}<span class="nt"><b>${esc(N.items[0].title)}</b><small>${tag('off')}리조트 공지 · ${N.items[0].date}</small></span>${ic('external-link', 'ic chev')}</a>`
            : `<a class="nrow" data-go="notices">${img3('notice', 'nic')}<span class="nt"><b>${MG.LITE.state === 'fail' ? '공지를 불러오지 못했어요' : '리조트 공지 확인 중'}</b><small>${tag('off')}리조트 홈페이지</small></span></a>`}
          <a class="nrow" data-go="chat">${img3('chat', 'nic')}<span class="nt"><b>현장 채팅</b><small>${tag('user')}${MG.CHAT.msgs.length ? `최근 24시간 글 ${MG.CHAT.msgs.length}개` : '주차·곤도라·셔틀 상황을 물어보세요'}</small></span>${ic('chevron-right', 'ic chev')}</a>
        </div>
        <p class="legend">${tag('tt')}정해진 시간표 ${tag('live')}날씨 예보 ${tag('off')}리조트 공식 ${tag('op')}앱 운영자 입력 ${tag('user')}이용자 글 — 슬로프는 운영자가 확인한 시각 기준이에요.</p>
      </section>
      <section class="sec">
        <div class="sec-h"><div><h2>${S === '겨울' ? '겨울 무주 추천' : '이번 계절 무주 추천'}</h2><p>운영 중인 장소 데이터로 고른 묶음</p></div><a data-go="near">주변 탐색${ic('chevron-right')}</a></div>
        <div class="hscroll rail" data-dots>${colOrder().map(c => pcard(c)).join('')}</div><div class="dots" aria-hidden="true"></div>
      </section>
      ${F.length || RC.length ? `<section class="sec"><div class="sec-h"><div><h2>즐겨찾기${RC.length ? '·최근' : ''}</h2></div><a data-go="saved">모두${ic('chevron-right')}</a></div>
        <div class="chips scroll">${F.map(p => `<a class="chp" data-go="place/${p.i}">${ic('heart')}<span class="pn" style="font-size:14px;color:inherit">${esc(p.n)}</span></a>`).join('')}${RC.map(p => `<a class="chp" data-go="place/${p.i}">${ic('history')}<span class="pn" style="font-size:14px;color:inherit">${esc(p.n)}</span></a>`).join('')}</div></section>` : ''}
      <section class="sec">
        <div class="sec-h"><div><h2>현장 도구</h2></div></div>
        <div class="allgrid">${[['transport', 'taxi', '귀가·교통'], ['kids', 'kids', '아이와 함께'], ['weather', 'weather', '날씨'], ['slopes', 'slope', '슬로프'], ['map', 'map', '지도'], ['sos', 'sos', '긴급 연락']].map(([g, i, n]) => `<a data-go="${g}">${img3(i)}${n}</a>`).join('')}</div>
      </section>
      <section class="sec">
        <div class="box"><b>${MG.TIP[S][0]}</b> · ${MG.TIP[S][1]}</div>
        <p class="note" style="margin-top:14px">리조트와 관계없는 비공식 안내예요. 영업시간·요금은 바뀔 수 있으니 방문 전 전화로 확인해 주세요. 「AI 연출」 표시가 있는 사진은 실제 모습이 아니에요. 장소 ${MG.P.length}곳 · ${MG.DATA.source === 'sheet' ? '시트 최신 정보' : '기본 데이터'} · <a data-go="about" style="text-decoration:underline">${MG.PROD ? '앱 정보' : '이 시안에 대해'}</a></p>
      </section>
    </div>`;
    railDots(el);
  };

  /* 언어·계절 시트 (홈 첫 화면에서 바로) */
  function sheetLang() {
    const s = MG.sheet(`<h3>언어</h3><div class="opt">${[['ko', '한국어'], ['en', 'English'], ['zh', '中文']].map(([k, l]) => `<button data-l="${k}" class="${MG.LANG === k ? 'on' : ''}" aria-pressed="${MG.LANG === k}">${l}</button>`).join('')}</div><p class="note" style="margin-top:12px">가게 이름은 한국어 그대로 보여요. 운영 앱과 같은 번역 문구를 써요.</p>`);
    s.body.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) MG.setLang(b.dataset.l); });
  }
  function seasonPanel() {
    const S = ['auto', '봄', '여름', '가을', '겨울'], B = [['auto', '자동'], ['day', '낮 화면'], ['night', '밤 화면']];
    const prevs = ['봄', '여름', '가을', '겨울'].map(x => { const d = bgFor(x, false), n = bgFor(x, true); return [x, d, n]; });
    return `<div class="blk-h"><h2>계절</h2><small>버튼 순서·추천·배경 사진이 바뀌어요</small></div>
      <div class="opt" style="--n:5">${S.map(k => `<button data-season="${k}" class="${MG.prefs.season === k ? 'on' : ''}" aria-pressed="${MG.prefs.season === k}">${k === 'auto' ? '자동' : k}</button>`).join('')}</div>
      <p class="note" style="margin-top:6px">자동: 한국 시간 기준 지금은 <b>${MG.autoSeason()}</b>이에요.</p>
      <div class="blk-h" style="margin-top:16px"><h2>화면 테마</h2><small>앱 전체 색과 배경이 함께 바뀌어요</small></div>
      <div class="opt">${B.map(([k, l]) => `<button data-bgm="${k}" class="${MG.prefs.bg === k ? 'on' : ''}" aria-pressed="${MG.prefs.bg === k}">${ic(k === 'auto' ? 'clock' : k === 'day' ? 'sun' : 'moon')}${l}</button>`).join('')}</div>
      <p class="note" style="margin-top:6px">자동: 한국 시간으로 해 뜨고 지는 시각에 맞춰 바뀌어요. 지금은 <b>${MG.isNight() ? '밤' : '낮'}</b> 화면이에요.${MG.QS.get('theme') ? ' (비교 화면 주소로 열어서 테마가 고정돼 있어요. 위 버튼을 누르면 풀려요.)' : ''}</p>
      <div class="blk-h" style="margin-top:16px"><h2>배경 사진 고르기</h2></div>
      <div class="bgprev">${prevs.flatMap(([x, d, n]) => [[x, 'day', d], [x, 'night', n]]).map(([x, m, v]) => `<button data-pick="${x}|${m}" class="${MG.SEASON === x && (MG.isNight() ? 'night' : 'day') === m ? 'on' : ''}" aria-label="${x} ${m === 'night' ? '밤' : '낮'} 배경"><img src="${v.src}" alt="" loading="lazy" style="object-position:${v.pos}"><span>${x} ${m === 'night' ? '밤' : '낮'}</span></button>`).join('')}</div>
      <p class="note" style="margin-top:8px">낮 배경과 겨울 밤 배경은 운영 앱 원본 그대로예요. 봄·여름·가을 밤 배경은 원본과 같은 구도로 새로 만든 AI 이미지예요.</p>
      ${MG.prefs.season !== 'auto' || MG.prefs.bg !== 'auto' ? `<button class="btn sub block" data-autoall style="margin-top:12px">${ic('rotate-ccw')}모두 자동으로 되돌리기</button>` : ''}`;
  }
  function bindSeason(root, after) {
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-season]'), b = e.target.closest('[data-bgm]'), c = e.target.closest('[data-pick]'), d = e.target.closest('[data-autoall]');
      if (a) MG.setSeason(a.dataset.season); else if (b) MG.setBg(b.dataset.bgm); else if (c) { const [x, m] = c.dataset.pick.split('|'); MG.prefs.season = x; MG.setBg(m); } else if (d) { MG.prefs.season = 'auto'; MG.setBg('auto'); } else return;
      MG.haptic(); after();
    });
  }
  function sheetSeason() {
    const s = MG.sheet(`<h3>계절·화면 테마</h3><div id="spn">${seasonPanel()}</div>`);
    bindSeason(s.body, () => { $('#spn', s.body).innerHTML = seasonPanel(); });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-themetoggle]'); if (!b) return; e.preventDefault(); MG.haptic();
    const to = !MG.isNight(), au = to === MG.autoNight(); MG.setBg(au ? 'auto' : to ? 'night' : 'day'); // 지금 시간대와 같은 화면으로 돌아오면 다시 자동
    MG.toast(au ? (to ? '밤 화면 · 시간에 맞춰 자동으로 바뀌어요' : '낮 화면 · 시간에 맞춰 자동으로 바뀌어요') : (to ? '밤 화면으로 고정했어요 · 한 번 더 누르면 자동' : '낮 화면으로 고정했어요 · 한 번 더 누르면 자동')); });
  MG.on('theme', () => { const r = MG.route; if (!r) return; if (r.name === 'home') swapHero(); else if (r.name === 'settings') MG.rerender(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-sheet]'); if (!b) return; e.preventDefault(); ({ lang: sheetLang, season: sheetSeason })[b.dataset.sheet](); });
  MG.on('season', () => { const r = MG.route; if (r && ['home', 'near', 'settings', 'kids'].includes(r.name)) swapHero(); });
  let swapNo = 0;
  function swapHero() { // 배경 자연스럽게 바꾸기
    const old = $('#heroBg'); if (!old) return MG.rerender(); const bg = bgFor(), my = ++swapNo; // 빠르게 여러 번 눌러도 마지막 것만 적용
    const redo = () => { if (my !== swapNo) return; const y = scrollY; MG.rerender(); scrollTo(0, y); };
    if (old.getAttribute('src') === bg.src) return redo();
    const tb = $('[data-themetoggle]'); if (tb) tb.innerHTML = `${ic(MG.isNight() ? 'moon' : 'sun')}<span>${MG.isNight() ? '밤' : '낮'}</span>`;
    const n = new Image(); n.className = 'bg next'; n.style.objectPosition = bg.pos; n.alt = ''; n.src = bg.src;
    n.onerror = redo; // 사진을 못 받아도 버튼·색은 바뀌게
    n.onload = () => { if (my !== swapNo || !old.isConnected) return; old.after(n); requestAnimationFrame(() => { n.classList.remove('next'); old.style.opacity = 0; }); setTimeout(redo, MG.reduce.matches ? 0 : 620); };
  }

  /* ================= 날씨 ================= */
  let wxSide = 'base';
  V.weather = el => {
    const w = MG.WX;
    if (!w.base) { el.innerHTML = w.state === 'fail' ? `<div class="empty">${img3('weather')}<b>날씨를 불러오지 못했어요</b>인터넷 연결을 확인하고 다시 시도해 주세요<br><button class="btn" data-retry="wx">${ic('rotate-ccw')}다시 시도</button></div>`
      : `<div class="page"><div class="wxcmp"><div class="wxc sk" style="height:150px"></div><div class="wxc sk" style="height:150px"></div></div><div class="sk" style="height:120px;margin-top:12px;border-radius:20px"></div></div>`; return; }
    const card = (x, n, cls) => `<div class="wxc ${cls}"><small>${n}</small><div class="t num">${deg(x.t)}</div><div class="s">${ic(MG.WMO(x.code)[0])}${MG.WMO(x.code)[1]}</div><div class="m num">체감 ${deg(x.feel)}<br>최저 ${deg(x.lo)} / 최고 ${deg(x.hi)}</div></div>`;
    const x = w[wxSide], top = w.top, windy = top.w >= 12 || top.gust >= 15;
    el.innerHTML = `<div class="page-h"><h1>고도별 날씨</h1><p>베이스와 설천봉은 기온과 바람이 크게 달라요.</p></div>
      <div class="page"><div class="wxcmp">${card(w.base, '리조트 베이스 · 780m', '')}${card(w.top, '설천봉 · 1,520m', 'top')}</div>
      <p class="note num" style="margin-top:8px">${tag('live')}Open-Meteo 예보 ${w.base.time.slice(11)} 기준 · 고도 차이 약 ${Math.round(w.base.t - w.top.t)}°</p></div>
      <section class="blk"><div class="blk-h"><h2>시간별</h2></div><div class="seg" role="tablist" style="margin-bottom:10px"><button role="tab" data-ws="base" class="${wxSide === 'base' ? 'on' : ''}" aria-selected="${wxSide === 'base'}">베이스</button><button role="tab" data-ws="top" class="${wxSide === 'top' ? 'on' : ''}" aria-selected="${wxSide === 'top'}">설천봉</button></div>
        <div class="hscroll hours">${x.hours.map((h, i) => `<div class="hr ${i ? '' : 'now'}"><span>${i ? h.t.slice(11, 13) + '시' : '지금'}</span>${ic(MG.WMO(h.code)[0])}<b class="num">${deg(h.temp)}</b></div>`).join('')}</div></section>
      <section class="blk"><div class="blk-h"><h2>설천봉 바람</h2>${windy ? '<span class="pill red">강함</span>' : '<span class="pill green">보통</span>'}</div>
        <div class="rows"><div class="row">${ic('wind')}<span class="rt"><b>평균 바람</b><small>곤도라 운행에 영향</small></span><span class="rv num">${Math.round(top.w)}m/s</span></div>
        <div class="row">${ic('tornado')}<span class="rt"><b>돌풍</b></span><span class="rv num">${Math.round(top.gust)}m/s</span></div>
        <div class="row">${ic('sunrise')}<span class="rt"><b>해 뜨고 지는 시각</b></span><span class="rv num">${w.base.sunrise.slice(11)} / ${w.base.sunset.slice(11)}</span></div></div>
        <div class="box ${windy ? 'red' : 'blue'}" style="margin-top:10px">${MG.windNote(top)} 예보값이라 실제 운행과 다를 수 있어요.</div></section>`;
    $$('[data-ws]', el).forEach(b => b.addEventListener('click', () => { wxSide = b.dataset.ws; MG.rerender(); }));
  };
  document.addEventListener('click', e => { const r = e.target.closest('[data-retry]'); if (!r) return; ({ wx: () => { MG.WX.state = 'idle'; MG.WX.p = null; MG.weather(); }, lite: () => MG.lite(), chat: () => MG.chatList() })[r.dataset.retry](); MG.toast('다시 불러오는 중…'); });

  /* ================= 현장 상황 · 슬로프 · 웹캠 ================= */
  const mrow = ({ go, href, icon, i3, t, s, v }) => `<a class="mrow" ${go ? `data-go="${go}"` : `href="${href}" ${/^tel:/.test(href) ? '' : 'target="_blank" rel="noopener"'}`}>${i3 ? img3(i3, '', '').replace('<img', '<img style="width:40px;height:40px"') : ic(icon)}<span class="rt"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${v ? `<span class="val">${v}</span>` : ''}${ic(href && !go ? (/^tel:/.test(href) ? 'phone' : 'arrow-up-right') : 'chevron-right', 'ic chev')}</a>`;
  V.status = el => {
    el.innerHTML = `<div class="page-h"><h1>현장 상황</h1><p>이 앱이 직접 확인하는 정보와 공식 화면으로 연결하는 정보를 나눠 보여줘요.</p></div>
      <section class="blk"><div class="blk-h"><h2>여기서 바로</h2></div>
        ${mrow({ go: 'weather', i3: 'weather', t: '고도별 날씨·바람', s: '예보 · Open-Meteo' })}${mrow({ go: 'gondola', i3: 'gondola', t: '관광곤도라', s: '운영시간·요금 (공식 안내 ' + MG.GON.checked + ')' })}${mrow({ go: 'fares', i3: 'rental', t: '리프트·렌탈 요금', s: '리프트권·장비·의류 (공식 안내 ' + MG.SKI.checked + ')' })}
        ${mrow({ go: 'shuttle', i3: 'shuttle', t: '셔틀버스', s: '시간표 · 2026 시즌' })}${mrow({ go: 'notices', i3: 'notice', t: '공지사항', s: '리조트 공지 자동 확인' })}</section>
      <section class="blk"><div class="blk-h"><h2>공식 화면에서</h2></div>
        ${mrow({ go: 'slopes', i3: 'slope', t: '슬로프 오픈 현황', s: '운영자 확인 + 공식 화면' })}${mrow({ go: 'webcams', i3: 'webcam', t: '실시간 웹캠', s: '설천·만선·설천봉' })}
        <div class="box warn" style="margin-top:10px">슬로프·리프트 운행 현황은 이 앱이 직접 받지 못해요. 잘못된 정보를 보여주지 않도록 공식 화면으로 연결해요.</div></section>`;
  };
  const slCls = s => !s || s.old ? 'no' : s.st === '운영' ? 'ok' : s.st === '휴장' ? 'bad' : 'part';
  const demoBar = () => `<div class="demo"><p><b>시안 예시</b> 실제 정보가 아니에요. 눌러서 바꿔 보세요</p><div class="chips scroll">${MG.DEMO_KEYS.map(k => `<button class="chp ${k === MG.demoNow ? 'on' : ''}" data-demo="${k}">${k}</button>`).join('')}</div></div>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-demo]'); if (!b) return; MG.setDemo(b.dataset.demo); const y = scrollY; MG.rerender(); scrollTo(0, y); });
  const slopeRow = () => { const s = MG.slopeNow();
    return `<a class="nrow" data-go="slopes">${img3('slope', 'nic')}<span class="nt"><b>스키장 슬로프</b><small>${s ? `${tag('op')}${s.old ? '확인한 지 오래됐어요' : `${s.open.length ? s.open.length + '곳 열림 · ' : ''}${s.hm} 확인`}` : `${tag('off')}공식 화면에서 확인`}</small></span>${s ? `<span class="nv"><span class="st ${slCls(s)}">${s.old ? '확인 필요' : s.st}</span></span>` : ic('chevron-right', 'ic chev')}</a>`; };
  const slopeCard = () => { const s = MG.slopeNow();
    if (!s) return `<div class="slc no"><small>${tag('op')}앱 운영자 확인</small><b>아직 확인 전이에요</b><p>아래 공식 화면에서 오늘 상황을 확인해 주세요.</p></div>`;
    if (s.old) return `<div class="slc no"><small>${tag('op')}마지막 확인 ${s.at}</small><b>다시 확인이 필요해요</b><p>확인한 지 오래돼서 이전 정보를 숨겼어요. 공식 화면에서 확인해 주세요.</p></div>`;
    return `<div class="slc ${slCls(s)}"><small>${tag('op')}${s.at} 확인</small><b>${s.st === '휴장' ? '오늘은 쉬어요' : s.st === '운영' ? '운영 중이에요' : '일부만 열었어요'}</b>${s.time ? `<p class="num">${ic('clock')}${esc(s.time)}</p>` : ''}${s.note ? `<p>${ic('info')}${esc(s.note)}</p>` : ''}
      ${s.open.length ? `<h3>열린 슬로프 ${s.open.length}곳</h3><ul>${s.open.map(x => `<li>${ic('check')}${esc(x)}</li>`).join('')}</ul>` : ''}</div>`; };
  V.slopes = el => {
    el.innerHTML = `<div class="page-h">${img3('slope', 'lead-ic')}<h1>스키장 슬로프</h1><p>앱 운영자가 확인해 적은 정보예요. 가기 전에 공식 화면도 확인해 주세요.</p></div>${demoBar()}<div class="page" style="padding-top:0">${slopeCard()}</div>
      <div class="page" style="display:grid;gap:8px">${ext(MG.SLOPE, `${ic('mountain-snow')}공식 슬로프 현황 열기`, 'btn block')}${ext(MG.GON.notices, `${ic('megaphone')}휴장·야간 운영 공지`, 'btn gray block')}<a class="btn sub block" data-go="webcams">${ic('video')}웹캠으로 눈 상태 보기</a></div>
      <section class="blk"><div class="blk-h"><h2>슬로프 근처 시설</h2><small>${BASE_LABEL()}에서 가까운 순</small></div>${placeList(MG.list({ cat: '곤도라·스키' }))}</section>`;
  };
  V.webcams = el => {
    const [a, b, all] = MG.CAMS;
    el.innerHTML = `<div class="page-h"><h1>실시간 웹캠</h1><p>리조트 공식 웹캠으로 연결해요. 새 창으로 열려요.</p></div>
      <div class="page"><div class="cams">
        ${[a, b].map(c => `<a class="camc press" href="${c.u}" target="_blank" rel="noopener"><span class="lv">LIVE</span>${img3('webcam').replace('<img', '<img style="position:static;width:52px;height:52px;opacity:1;margin-bottom:auto"')}<b>${c.n}</b><small>공식 카메라</small></a>`).join('')}
        <a class="camc wide press" href="${all.u}" target="_blank" rel="noopener"><b>${ic('video')} 웹캠 전체 보기</b><small>설천봉 포함 · 리조트 공식</small></a>
        <a class="camc wide press" href="${MG.SLOPE}" target="_blank" rel="noopener" style="background:linear-gradient(135deg,#0f2443,#1d5fe8)"><b>${ic('mountain-snow')} 슬로프 현황</b><small>리프트·슬로프 운영 · 리조트 공식</small></a>
      </div><p class="note" style="margin-top:10px">일부 웹캠은 휴대폰에서 열리지 않을 수 있어요(리조트 홈페이지 사정).</p></div>`;
  };

  /* ================= 곤도라 ================= */
  V.gondola = el => {
    const G = MG.GON, t = MG.WX.top, N = MG.LITE.notices, C = MG.LITE.settings || {}, gon = (C['곤도라'] || '').trim(), bad = /중지|멈춤|운휴|중단/.test(gon);
    const hot = N ? N.items.filter(x => /곤도라|휴장|운휴|중단/.test(x.title)).slice(0, 3) : [];
    const windy = t && (t.w >= 12 || t.gust >= 15);
    el.innerHTML = `<div class="page-h">${img3('gondola', 'lead-ic')}<h1>관광곤도라</h1><p>${esc(G.season)}</p></div>
      ${gon ? `<section class="blk" style="background:${bad ? 'var(--red-soft)' : 'var(--amber-soft)'}"><p>${tag('op')}<b>${esc(gon)}</b></p><p class="note" style="margin-top:4px">앱 운영자가 시트에 입력한 안내예요.</p></section>` : ''}
      <section class="blk"><div class="blk-h"><h2>이용 시간</h2>${tag('off')}</div>
        <p class="num" style="font-size:34px;font-weight:780;letter-spacing:-.04em">${esc(G.hours)}</p><p class="note">하행은 ${G.down}까지 · ${esc(G.note)}</p>${G.book ? `<div class="box blue" style="margin-top:10px"><b>예약</b> · <span>${esc(G.book)}</span></div>` : ''}</section>
      <section class="blk"><div class="blk-h"><h2>요금</h2><small>공식 안내 ${G.checked} 확인</small></div>
        <div class="rows">${G.fares.map(([k, a, c]) => `<div class="row"><span class="rt"><b>${k}</b></span><span class="rv num">대인 ${MG.won(a)}<br><small style="font-weight:500;color:var(--sub)">소인 ${MG.won(c)}</small></span></div>`).join('')}</div></section>
      <section class="blk"><div class="blk-h"><h2>설천봉 바람</h2>${tag('live')}</div>
        <div class="rows"><div class="row">${ic('wind')}<span class="rt"><b>평균 바람</b></span><span class="rv num">${t ? Math.round(t.w) + 'm/s' : '–'}</span></div><div class="row">${ic('tornado')}<span class="rt"><b>돌풍</b></span><span class="rv num">${t ? Math.round(t.gust) + 'm/s' : '–'}</span></div></div>
        <div class="box ${windy ? 'red' : 'blue'}" style="margin-top:10px">${t ? MG.windNote(t) : '바람 예보를 확인하고 있어요.'} 예보값이라 실제 운행과 다를 수 있어요.</div></section>
      <section class="blk">${mrow({ go: 'fares', i3: 'rental', t: '스키 리프트권·렌탈 요금', s: '26/27 시즌 공식 요금' })}</section>
      ${hot.length ? `<section class="blk"><div class="blk-h"><h2>관련 공지</h2></div>${hot.map(x => mrow({ href: x.url, icon: 'megaphone', t: esc(x.title), s: x.date })).join('')}</section>` : ''}
      <div class="cta">${ext(G.src, `${ic('info')}공식 안내`, 'btn gray')}${ext(G.reserve, `${ic('ticket')}예약하기 (공식)`, 'btn')}</div>`;
  };

  /* ================= 리프트권·렌탈 요금 (공식 요금안내 · 시트 「설정」 탭에서 바꿀 수 있음) ================= */
  let fTab = 'lift', fDay = null;
  V.fares = el => {
    const S = MG.SKI, w = (n => n === 0 || n === 6)(new Date(Date.now() + 9 * 3600e3).getUTCDay());
    if (!fDay) fDay = w ? 'we' : 'wk';
    const n = v => v ? v.toLocaleString('ko-KR') : '–';
    const tbl = (head, rows, cls = '') => `<table class="ftab ${cls}"><thead><tr>${head.map((h, i) => `<th${i ? ' class="num"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="num">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
    const seg = (key, cur, items) => `<div class="seg" role="tablist" style="margin:2px 0 14px">${items.map(([k, l]) => `<button role="tab" data-${key}="${k}" class="${cur === k ? 'on' : ''}" aria-selected="${cur === k}">${l}</button>`).join('')}</div>`;
    let body = '';
    if (fTab === 'lift') {
      const L = S.lift[fDay];
      body = `<section class="blk"><div class="blk-h"><h2>리프트권</h2>${tag('off')}</div>
        ${seg('fd', fDay, [['wk', '주중'], ['we', '주말']])}
        <p class="flab">리프트만</p>${tbl(['권종', '대인', '소인'], [...L.map(([k, a]) => [k, n(a[0]), n(a[1])]), ['일회권 (1회 탑승)', n(S.lift.once[0][0]), n(S.lift.once[0][1])]])}
        <p class="flab">스키곤도라 포함</p>${tbl(['권종', '대인', '소인'], [...L.map(([k, , b]) => [k, n(b[0]), n(b[1])]), ['일회권 (1회 탑승)', n(S.lift.once[1][0]), n(S.lift.once[1][1])]])}
        <p class="note" style="margin-top:8px">오늘은 ${w ? '주말' : '주중'}이에요. 공휴일 요금은 공식 안내를 확인하세요. (단위: 원)</p>
        <details class="fmore"><summary>콘도 회원 요금 보기</summary>
          <p class="flab">${fDay === 'we' ? '주말' : '주중'} · 리프트만 (대인 / 소인)</p>${tbl(['권종', '정회원', '창립회원'], L.map(([k, a]) => [k, n(a[2]) + ' / ' + n(a[3]), n(a[4]) + ' / ' + n(a[5])]), 'sm')}
          <p class="flab">${fDay === 'we' ? '주말' : '주중'} · 스키곤도라 포함 (대인 / 소인)</p>${tbl(['권종', '정회원', '창립회원'], L.map(([k, , b]) => [k, n(b[2]) + ' / ' + n(b[3]), n(b[4]) + ' / ' + n(b[5])]), 'sm')}
        </details></section>
        <section class="blk"><div class="blk-h"><h2>알아두세요</h2></div><ul class="fnotes">${S.liftNotes.map(x => `<li>${x}</li>`).join('')}</ul></section>`;
    } else if (fTab === 'rent') {
      body = `<section class="blk"><div class="blk-h"><h2>장비 세트</h2>${tag('off')}</div>
        <p class="note" style="margin:-4px 0 10px">스키: 부츠·폴·플레이트 / 보드: 부츠·데크</p>
        ${tbl(['권종', '대인', '소인'], S.set.map(([k, a, b]) => [k, n(a), n(b)]))}
        <p class="flab">단품 (대인 / 소인)</p>${tbl(['권종', '부츠', '폴', '보드 데크'], S.single.map(([k, b, p, d]) => [k, `${n(b[0])}<br><small>${n(b[1])}</small>`, `${n(p[0])}<br><small>${n(p[1])}</small>`, `${n(d[0])}<br><small>${n(d[1])}</small>`]), 'sm')}
        <p class="note" style="margin-top:8px">2일권은 다음 날 영업 종료까지, 3일권은 그다음 날 영업 종료까지. (단위: 원)</p>
        <div class="box blue" style="margin-top:12px"><b>할인</b> · 리조트 회원·리조트 호텔 투숙객 50% · 보훈대상자·병역명문가(본인) 50% · 군인·경찰·소방관(본인·가족) 50% · 중복 할인 안 돼요.</div></section>
        <section class="blk"><div class="blk-h"><h2>리조트 렌탈 문의</h2></div>${S.rentalPhones.map(([k, t]) => mrow({ href: 'tel:' + t.replace(/-/g, ''), icon: 'phone', t: k, s: t })).join('')}</section>`;
    } else {
      body = `<section class="blk"><div class="blk-h"><h2>의류·헬멧</h2>${tag('off')}</div>
        ${tbl(['구분', '일반 요금'], S.wear.map(([k, a]) => [k, n(a)]))}
        <p class="note" style="margin-top:8px">대인·소인 같은 요금이에요. 만선하우스·설천하우스 모두 같아요. (단위: 원)</p>
        <div class="box blue" style="margin-top:12px"><b>할인</b> · 리조트 회원 30% · 리조트 호텔 투숙객 20% · 제휴카드 10% · 보훈·병역명문가(본인)·군인·경찰·소방관(본인·가족) 30% · 중복 할인 안 돼요.</div></section>`;
    }
    el.innerHTML = `<div class="page-h">${img3('rental', 'lead-ic')}<h1>리프트·렌탈 요금</h1><p>${esc(S.season)} · 리조트 공식 요금 (${S.checked} 확인)</p></div>
      <div class="page" style="padding-top:0">${seg('ft', fTab, [['lift', '리프트권'], ['rent', '장비 렌탈'], ['wear', '의류·헬멧']])}</div>
      ${body}
      <section class="blk">${mrow({ go: 'cat/렌탈샵', i3: 'rental', t: '주변 렌탈샵 보기', s: '리조트 밖 렌탈샵은 가게마다 요금이 달라요' })}${mrow({ go: 'gondola', i3: 'gondola', t: '관광곤도라 요금·시간', s: '걸어서 타는 관광용 (스키 리프트권과 별도)' })}</section>
      <p class="note" style="padding:12px 80px 4px var(--pad)">요금은 리조트 사정에 따라 바뀔 수 있어요. 매표소·렌탈 창구 안내가 우선이에요.</p>
      <div class="cta">${ext(S.src, `${ic('info')}공식 요금 안내`, 'btn gray block')}</div>`;
    $$('[data-ft]', el).forEach(b => b.addEventListener('click', () => { fTab = b.dataset.ft; MG.haptic(); MG.rerender(); }));
    $$('[data-fd]', el).forEach(b => b.addEventListener('click', () => { fDay = b.dataset.fd; MG.haptic(); const y = scrollY; MG.rerender(); scrollTo(0, y); }));
  };

  /* ================= 셔틀 ================= */
  let stTab = 'town', stDir = 'go';
  V.shuttle = el => {
    const s = MG.shuttle(), now = MG.nowMin();
    const dirInfo = { go: { t: '무주읍 → 리조트', from: '관광안내소 위 P1 주차장에서 출발해요', L: s.town.all.go, nx: s.town.go }, back: { t: '리조트 → 무주읍', from: '만선하우스 · 티롤사거리 · 설천하우스 · 웰컴센터 뒤에서 타요', L: s.town.all.back, nx: s.town.back } }[stDir];
    const nextAt = dirInfo.nx && dirInfo.nx.at;
    const stopsOf = x => { const a = s.town.stops[stDir][x]; return a ? `<small class="stp num">${a.map(([n, h]) => `<span><em>${n}</em> ${h}</span>`).join('')}</small>` : ''; };
    const town = `<div class="seg" role="tablist" aria-label="방향" style="margin:4px 0 12px">${[['go', '무주읍 → 리조트'], ['back', '리조트 → 무주읍']].map(([k, l]) => `<button role="tab" data-dir="${k}" class="${stDir === k ? 'on' : ''}" aria-selected="${stDir === k}">${l}</button>`).join('')}</div>
      <div class="shero ${dirInfo.nx ? '' : 'end'}">
        <p class="lab">${tag('tt')}${dirInfo.t} · 다음 출발</p>
        <div class="big num">${dirInfo.nx ? `<b>${dirInfo.nx.at}</b><span>${dirInfo.nx.in >= 90 ? `${Math.floor(dirInfo.nx.in / 60)}시간 ${dirInfo.nx.in % 60}분 뒤` : `${dirInfo.nx.in}분 뒤`}</span>` : '<b>오늘 운행이 끝났어요</b>'}</div>${dirInfo.nx ? '' : `<p class="from" style="color:var(--blue)">내일 첫차 ${dirInfo.L[0]} (시간표 기준)</p>`}
        <p class="from">${dirInfo.from}</p>
        <img src="${I3('shuttle-wide')}" alt="파란색 셔틀버스" width="240" height="120">
      </div>
      <section class="blk" style="margin:12px 0 0"><div class="blk-h"><h2>오늘 시간표</h2><small>공식 시간표 기준</small></div>
        <ol class="tl" style="list-style:none;margin:0">${dirInfo.L.map(x => { const past = MG.mins(x) <= now, nx = x === nextAt; return `<li class="${past ? 'past' : nx ? 'next' : ''}"><b class="num">${x}</b><span>${past ? '출발함' : nx ? '다음 차' : '예정'}</span>${nx && dirInfo.nx.in <= 20 ? '<span class="pill">곧 출발</span>' : ''}${stopsOf(x)}</li>`; }).join('')}</ol>
        <ul class="fnotes" style="margin-top:10px"><li>${stDir === 'go' ? '중간 정류장에서는 타기만 할 수 있고 내릴 수 없어요.' : '중간 정류장에서는 내리기만 할 수 있고 탈 수 없어요.'}</li><li>15인승이라 자리가 없으면 못 탈 수 있어요. 예고 없이 늦거나 쉬는 날도 있어요.</li></ul></section>`;
    const resort = `<div class="box blue" style="margin:4px 0 12px">${s.winter ? '겨울 시즌에 약 15분 간격으로 무료 운행해요.' : '리조트 단지 셔틀은 겨울 시즌에만 운행해요.'}</div>
      <section class="blk" style="margin:0">${s.routes.map(r => `<div class="route"><div class="rh"><b>${esc(r.n)}</b><span class="pill ${r.live ? 'green' : 'gray'}">${r.live ? '운행 시간' : esc(r.status)}</span></div>
        <div class="stops">${r.r.split(/\s*(→|↔)\s*/).map(x => x === '→' || x === '↔' ? `<i>${x}</i>` : `<span>${esc(x)}</span>`).join('')}</div>
        <p class="rm num">${r.s} ~ ${r.e}${r.we ? ' · 주말·공휴일만' : ''}${r.jan ? ' · 1월만' : ''} · 약 15분 간격</p></div>`).join('')}</section>`;
    el.innerHTML = `<div class="page-h"><h1>셔틀버스</h1><p>${tag('tt')}2026 시즌 공식 안내 기준 시간표예요.</p></div>
      <div class="page"><div class="seg" role="tablist" aria-label="노선">${[['town', '무주읍 ↔ 리조트'], ['resort', '리조트 단지 셔틀']].map(([k, l]) => `<button role="tab" data-st="${k}" class="${stTab === k ? 'on' : ''}" aria-selected="${stTab === k}">${l}</button>`).join('')}</div>
      <div style="margin-top:8px">${stTab === 'town' ? town : resort}</div>
      <p class="note" style="margin-top:12px">${s.note}</p></div>
      <div class="cta"><a class="btn" href="${MG.tel(s.phone)}">${ic('phone')}셔틀 문의 ${s.phone}</a></div>`;
    $$('[data-st]', el).forEach(b => b.addEventListener('click', () => { stTab = b.dataset.st; MG.haptic(); MG.rerender(); }));
    $$('[data-dir]', el).forEach(b => b.addEventListener('click', () => { stDir = b.dataset.dir; MG.haptic(); MG.rerender(); }));
  };

  /* ================= 주변 탐색 ================= */
  const NEAR_CATS = () => ['추천', ...MG.ORDER[MG.SEASON], '명소'];
  let nearCat = '추천', zsel = '전체';
  V.near = (el, c) => {
    if (c) { nearCat = c; }
    const cats = NEAR_CATS(); if (!cats.includes(nearCat)) nearCat = '추천';
    const head = `<div class="page-h" style="padding-bottom:0"><h1>주변 탐색</h1></div>
      <div class="page" style="padding-bottom:0"><button class="search" data-go="search">${ic('search')}<span>가게·시설 이름, 종류로 찾기</span></button>
      <div class="hscroll cats" role="tablist" aria-label="분류">${cats.map(k => `<button role="tab" class="cat ${k === nearCat ? 'on' : ''}" aria-selected="${k === nearCat}" data-nc="${k}">${k === '추천' ? `<img src="${I3('sight')}" alt="" width="44" height="44">` : img3(CAT3[k])}${k === '추천' ? '추천' : k === '명소' ? '주변 명소' : SHORT[k]}${k !== '추천' && k !== '명소' ? `<small class="num">${MG.count(k)}</small>` : ''}</button>`).join('')}</div></div>`;
    let body = '';
    if (nearCat === '추천') {
      const F = MG.favs(), pri = MG.ORDER[MG.SEASON].slice(0, 4), L = MG.list().filter(p => pri.includes(p.b)).slice(0, 8);
      body = `<section class="sec" style="margin:0;padding-left:var(--pad);padding-right:var(--pad);border:0"><div class="sec-h"><div><h2>${MG.SEASON} 추천</h2><p>「AI 연출」 표시 사진은 분위기용이에요</p></div></div>
          <div class="hscroll rail" data-dots>${colOrder().map(c => pcard(c)).join('')}</div><div class="dots" aria-hidden="true"></div></section>
        <section class="blk"><div class="blk-h"><h2>즐겨찾기</h2><a class="pill gray" data-go="saved">모두 ${F.length}</a></div>${F.length ? `<div class="hscroll rail" style="margin:0 -16px;padding:0 16px">${F.slice(0, 10).map(p => `<a class="chp" data-go="place/${p.i}">${img3(iconOf(p)).replace('<img', '<img style="width:24px;height:24px"')}<span class="pn" style="color:inherit;font-size:14px">${esc(p.n)}</span></a>`).join('')}</div>` : '<p class="note">장소의 하트를 누르면 여기에 모여요.</p>'}</section>
        <section class="blk"><div class="blk-h"><h2>가까운 곳</h2>${baseBtn()}</div>${placeList(L, 8)}</section>`;
    } else if (nearCat === '명소') {
      const L = MG.list({ cat: '놀거리' }), out = L.filter(p => p.r === '리조트 밖'), ins = L.filter(p => p.r === '리조트 안');
      body = `<div class="page" style="padding-top:0"><div class="hscroll rail">${COLS.filter(c => ['valley', 'trail'].includes(c.id)).map(c => pcard(c, 'sm')).join('')}</div></div>
        <section class="blk"><div class="blk-h"><h2>리조트 밖 · 계곡과 사찰</h2>${baseBtn()}</div>${placeList(out, 8)}</section>
        <section class="blk"><div class="blk-h"><h2>리조트 안</h2></div>${placeList(ins, 8)}</section>`;
    } else {
      const all = MG.list({ cat: nearCat }), cnt = {}; all.forEach(p => { const z = p.z || '기타'; cnt[z] = (cnt[z] || 0) + 1; });
      const zr = z => { const i = MG.ZORDER.indexOf(z); return i < 0 ? 99 : i; }, zs = Object.keys(cnt).sort((a, b) => zr(a) - zr(b));
      if (zsel !== '전체' && !cnt[zsel]) zsel = '전체';
      const inR = zs.filter(z => zr(z) < 8), outR = zs.filter(z => zr(z) >= 8);
      const chip = z => `<button class="chp ${zsel === z ? 'on' : ''}" data-z="${esc(z)}">${esc(z)}<span class="num">${cnt[z]}</span></button>`;
      const L = zsel === '전체' ? all : all.filter(p => (p.z || '기타') === zsel);
      body = `${nearCat === '주차장' ? `<section class="blk" style="padding:12px 16px">${carMini()}</section>` : ''}${nearCat === '렌탈샵' ? `<div class="page" style="padding-top:4px;padding-bottom:6px"><a class="fpromo press" data-go="fares">
          <span class="fp-ic">${img3('rental')}</span>
          <span class="fp-tx"><span class="fp-k">${tag('off')}<span>26/27 시즌</span></span><b>리조트 리프트권·렌탈 요금</b>
            <span class="fp-chips"><span>리프트 3시간권 <em class="num">${MG.SKI.lift.wk[0][1][0].toLocaleString('ko-KR')}원~</em></span><span>장비 세트 <em class="num">${MG.SKI.set[0][1].toLocaleString('ko-KR')}원~</em></span></span></span>
          ${ic('chevron-right', 'ic chev')}</a>
          <p class="note" style="margin:8px 4px 0">아래 렌탈샵은 리조트 밖 가게라 요금이 가게마다 달라요.</p></div>` : ''}
        <section class="blk"><div class="blk-h"><h2>${esc(nearCat)} <span class="num" style="color:var(--sub);font-weight:600">${all.length}곳</span></h2><a class="chp" data-go="map/${encodeURIComponent(nearCat)}">${ic('map')}지도로 보기</a></div>
          <div class="chips scroll" style="margin:0 -16px;padding:2px 16px 6px"><button class="chp ${zsel === '전체' ? 'on' : ''}" data-z="전체">가까운 순<span class="num">${all.length}</span></button>${baseBtn()}</div>
          ${inR.length ? `<p class="zlab">리조트 안</p><div class="chips">${inR.map(chip).join('')}</div>` : ''}${outR.length ? `<p class="zlab">리조트 밖 · 인근</p><div class="chips">${outR.map(chip).join('')}</div>` : ''}
          <p class="zlab" style="margin-top:14px">${zsel === '전체' ? esc(BASE_LABEL()) + '에서 가까운 순' : esc(zsel) + ' · ' + L.length + '곳'}</p>${placeList(L)}</section>`;
    }
    el.innerHTML = head + body;
    railDots(el);
    $$('[data-nc]', el).forEach(b => b.addEventListener('click', () => { nearCat = b.dataset.nc; zsel = '전체'; MG.haptic(); MG.go('near/' + encodeURIComponent(nearCat), { replace: true }); }));
    $$('[data-z]', el).forEach(b => b.addEventListener('click', () => { zsel = b.dataset.z; MG.haptic(); const y = scrollY; MG.rerender(); scrollTo(0, y); }));
    const on = $('.cat.on', el); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  };
  V.cat = (el, c) => V.near(el, c);
  V.nearby = el => V.near(el, '명소');
  V.col = (el, id) => {
    const c = COLS.find(x => x.id === id); if (!c) { el.innerHTML = `<div class="empty"><b>묶음을 찾지 못했어요</b></div>`; return; }
    const L = colList(c);
    el.innerHTML = `<div class="page"><div class="pcard" style="width:100%;aspect-ratio:16/11"><img src="img/${c.img}.webp" alt=""><span class="ai">${credit(c.img) || 'AI 연출 이미지'}</span><span class="tx"><b style="font-size:24px">${c.t}</b><small>${c.s} · ${L.length}곳</small></span></div></div>
      <section class="blk"><div class="blk-h"><h2>${L.length}곳</h2>${baseBtn()}</div>${placeList(L)}</section>`;
  };

  /* ================= 장소 상세 ================= */
  V.place = (el, id) => {
    const p = MG.byId(id); if (!p) { el.innerHTML = `<div class="empty">${img3('map')}<b>장소를 찾지 못했어요</b>데이터가 바뀌었을 수 있어요<br><a class="btn" data-go="search">검색하기</a></div>`; return; }
    MG.seen(p); const k = MG.km(p), on = MG.isFav(p);
    const near = p.la != null ? MG.P.filter(x => x !== p && x.la != null && x.y).map(x => [x, MG.kmTo(x.la, x.lo, [p.la, p.lo])]).filter(([, d]) => d < 0.6).sort((a, b) => a[1] - b[1]).slice(0, 6) : [];
    el.innerHTML = `${p.la != null ? `<div class="pmap" id="pm" aria-label="지도"></div>` : `<div style="height:24px"></div>`}
      <article class="phead"><p class="cat5">${img3(iconOf(p))}${esc(p.b)} · ${esc(p.s || p.k)}</p>
        <h1 class="pn">${esc(p.n)}</h1>
        <p class="dist num">${k != null ? `${esc(BASE_LABEL())}에서 ${MG.fmtKm(k)} · ${MG.walk(k)}` : '정확한 위치를 확인하고 있어요'}</p>
        <div class="pacts">
          ${p.la != null ? `<a class="pri" href="${MG.navUrl(p)}" target="_blank" rel="noopener">${ic('navigation')}길찾기</a>` : `<span style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:68px;border-radius:18px;background:var(--band);font-size:12px;color:var(--sub)">${ic('map-pin-off')}위치 확인중</span>`}
          ${p.t ? `<a href="${MG.tel(MG.telOf(p.t) || p.t)}">${ic('phone')}전화</a>` : `<span style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:68px;border-radius:18px;background:var(--band);font-size:12px;color:var(--sub)">${ic('phone-off')}번호 없음</span>`}
          <button class="${on ? 'on' : ''}" data-fav="${p.i}" aria-pressed="${on}">${ic('heart')}저장</button>
          ${p.la != null ? `<a href="${MG.mapUrl(p)}" target="_blank" rel="noopener">${ic('map')}카카오맵</a>` : `<button data-share>${ic('share-2')}공유</button>`}
        </div></article>
      <section class="blk" style="margin-top:0;border-radius:0;box-shadow:none;padding-top:4px"><dl class="dl">
        ${p.h ? `<div><dt>영업시간</dt><dd>${esc(p.h).replace(/\n/g, '<br>')}</dd></div>` : ''}${p.t ? `<div><dt>전화</dt><dd class="num">${esc(p.t)}</dd></div>` : ''}
        ${p.a ? `<div><dt>주소</dt><dd>${esc(p.a)}</dd></div>` : ''}<div><dt>위치</dt><dd>${esc(p.r)}${p.z ? ' · ' + esc(p.z) : ''}</dd></div>
        ${p.q && p.q !== '정확' ? `<div><dt>위치 정보</dt><dd>${p.q === '확인 필요' ? '위치 확인중' : p.q === '건물 기준' ? '건물 기준 위치' : esc(p.q)}</dd></div>` : ''}</dl>
        <p class="note" style="margin-top:10px">영업시간·요금은 바뀔 수 있어요. 방문 전 전화로 확인해 주세요.</p></section>
      ${near.length ? `<section class="blk"><div class="blk-h"><h2>이 근처</h2><small>600m 안</small></div><div class="plist">${near.map(([x]) => placeRow(x)).join('')}</div></section>` : ''}
      <div style="height:8px"></div>`;
    if (p.la != null) MG.map($('#pm', el), [p], { center: [p.la, p.lo], zoom: 16, pin: () => pinSvg(p, true) }).catch(() => { const m = $('#pm', el); if (m) m.innerHTML = `<div class="empty" style="padding:60px 20px">지도를 불러오지 못했어요</div>`; });
    const sh = $('[data-share]', el); sh && sh.addEventListener('click', () => { const d = { title: p.n, text: p.n + (p.a ? ' · ' + p.a : ''), url: location.href }; navigator.share ? navigator.share(d).catch(() => {}) : (navigator.clipboard && navigator.clipboard.writeText(location.href), MG.toast('주소를 복사했어요')); });
  };
  const pinSvg = (p, on) => `<svg class="p ${on ? 'on' : ''}" viewBox="0 0 34 42" aria-hidden="true"><path d="M17 41C9 31 2 25 2 16.5A15 15 0 0 1 32 16.5C32 25 25 31 17 41Z" class="pf" stroke-width="2.5"/><circle class="pc" cx="17" cy="16" r="6"/></svg>`;

  /* ================= 지도 ================= */
  let mapCat = null, mapList = false;
  V.map = (el, c) => {
    const cats = MG.ORDER[MG.SEASON]; if (c && cats.includes(c)) mapCat = c; mapCat = mapCat || cats[0];
    const L = MG.list({ cat: mapCat }).filter(p => p.la != null);
    el.innerHTML = `<div class="mapv"><div id="mapEl" role="region" aria-label="${esc(mapCat)} 지도"></div>
      <div class="mapbar"><div class="chips scroll">${cats.map(k => `<button class="chp ${k === mapCat ? 'on' : ''}" data-mc="${k}">${img3(CAT3[k]).replace('<img', '<img style="width:22px;height:22px"')}${SHORT[k]}</button>`).join('')}</div></div>
      <div class="mapfab"><button data-me aria-label="내 위치">${ic('locate-fixed')}</button><button data-ml aria-label="${mapList ? '지도 보기' : '목록 보기'}">${ic(mapList ? 'map' : 'list')}</button></div>
      <div class="hscroll mapcards" id="mcs">${L.map((p, i) => `<a class="mcard ${i ? '' : 'on'}" data-go="place/${p.i}" data-mi="${p.i}"><span class="th">${img3(iconOf(p))}</span><span class="mt"><b class="pn">${esc(p.n)}</b><small>${esc(p.s || p.k)}</small><small class="num" style="color:var(--blue);font-weight:650">${MG.fmtKm(MG.km(p))} · ${MG.walk(MG.km(p))}</small></span></a>`).join('')}</div>
      ${mapList ? `<div class="maplist"><p class="zlab">${esc(mapCat)} · ${L.length}곳 · ${esc(BASE_LABEL())}에서 가까운 순</p>${placeList(MG.list({ cat: mapCat }))}</div>` : ''}</div>`;
    let M = null, cur = L[0] && L[0].i;
    const mark = id => { if (!M) return; Object.entries(M._marks).forEach(([k, mk]) => { const p = MG.byId(k); mk.setIcon(window.L.divIcon({ className: 'pin5', html: pinSvg(p, k === id), iconSize: [34, 42], iconAnchor: [17, 40] })); mk.setZIndexOffset(k === id ? 1000 : 0); }); };
    MG.map($('#mapEl', el), L, { pin: p => pinSvg(p, p.i === cur), onPick: p => { cur = p.i; mark(cur); const c = $(`[data-mi="${p.i}"]`, el); if (c) { c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: MG.reduce.matches ? 'auto' : 'smooth' }); $$('.mcard', el).forEach(x => x.classList.toggle('on', x === c)); } } })
      .then(m => { M = m; }).catch(() => { $('#mapEl', el).innerHTML = `<div class="empty" style="padding-top:120px">${img3('map')}<b>지도를 불러오지 못했어요</b>인터넷 연결을 확인해 주세요</div>`; });
    const mcs = $('#mcs', el); let tm = 0;
    mcs.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => { const r = mcs.getBoundingClientRect(), mid = r.left + r.width / 2; let best = null, bd = 1e9; $$('.mcard', mcs).forEach(c => { const b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = c; } });
      if (best && best.dataset.mi !== cur) { cur = best.dataset.mi; $$('.mcard', mcs).forEach(x => x.classList.toggle('on', x === best)); mark(cur); const p = MG.byId(cur); M && M.panTo([p.la, p.lo], { animate: !MG.reduce.matches }); } }, 120); }, { passive: true });
    $$('[data-mc]', el).forEach(b => b.addEventListener('click', () => { mapCat = b.dataset.mc; MG.haptic(); MG.go('map/' + encodeURIComponent(mapCat), { replace: true }); }));
    $('[data-ml]', el).addEventListener('click', () => { mapList = !mapList; MG.rerender(); });
    $('[data-me]', el).addEventListener('click', async () => { try { MG.toast('위치를 찾는 중…'); const me = await MG.locate(); M && M.setView(me, 15); window.L && M && window.L.circleMarker(me, { radius: 8, weight: 3, color: '#fff', fillColor: '#1a73e8', fillOpacity: 1 }).addTo(M); } catch (e) { MG.toast(e === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); } });
  };

  /* ================= 검색 ================= */
  V.search = el => {
    const hist = MG.LS.get(MG.KP + 'qh', []);
    el.innerHTML = `<div class="page"><label class="search">${ic('search')}<span class="sr">검색어</span><input id="q" type="search" placeholder="가게·시설 이름 (예: 순두부, 약국)" autocomplete="off" enterkeyhint="search"></label>
      <div class="chips" style="margin-top:12px" id="qw">${(hist.length ? hist : ['순두부', '약국', '렌탈', '피자', '편의점', '사우나']).map(w => `<button class="chp" data-w="${esc(w)}">${hist.length ? ic('history') : ''}${esc(w)}</button>`).join('')}</div></div><div id="sr"></div>`;
    const q = $('#q', el), out = $('#sr', el); let tm = 0;
    const norm = t => String(t).toLowerCase().replace(/\s+/g, '');
    const run = () => { const v = q.value.trim(); MG.st.lastQ = v; MG.save();
      if (!v) { const R = MG.recents(); out.innerHTML = R.length ? `<section class="blk"><div class="blk-h"><h2>최근 본 곳</h2></div>${placeList(R, 8)}</section>` : `<div class="empty">${img3('map')}<b>무엇을 찾으세요?</b>장소 ${MG.P.length}곳 전체에서 찾아요</div>`; return; }
      const w = norm(v), L = MG.P.filter(p => norm(p.n + p.s + p.k + p.b + p.z + p.a).includes(w)).sort((a, b) => (MG.km(a) ?? 99) - (MG.km(b) ?? 99));
      out.innerHTML = L.length ? `<section class="blk"><div class="blk-h"><h2>'${esc(v)}' <span class="num" style="color:var(--sub);font-weight:600">${L.length}곳</span></h2></div>${placeList(L, 20)}</section>` : `<div class="empty">${img3('map')}<b>'${esc(v)}'에 맞는 곳이 없어요</b>다른 단어로 찾아보세요</div>`;
      clearTimeout(tm); tm = setTimeout(() => { if (L.length) MG.LS.set(MG.KP + 'qh', [v, ...hist.filter(x => x !== v)].slice(0, 6)); }, 1500); };
    q.value = MG.st.lastQ || ''; q.addEventListener('input', run); $$('[data-w]', el).forEach(b => b.addEventListener('click', () => { q.value = b.dataset.w; run(); })); run(); setTimeout(() => q.focus({ preventScroll: true }), 300);
  };

  /* ================= 즐겨찾기 ================= */
  V.saved = el => {
    const F = MG.favs(), R = MG.recents();
    el.innerHTML = `<div class="page-h"><h1>즐겨찾기</h1><p>이 휴대폰에만 저장돼요.</p></div>
      <section class="blk"><div class="blk-h"><h2>저장한 곳 <span class="num" style="color:var(--sub)">${F.length}</span></h2></div>${F.length ? placeList(F) : `<div class="empty" style="padding:20px">${img3('map')}<b>아직 저장한 곳이 없어요</b>장소의 하트를 눌러 보세요<br><a class="btn sub" data-go="near">주변 탐색하기</a></div>`}</section>
      ${R.length ? `<section class="blk"><div class="blk-h"><h2>최근 본 곳</h2></div>${placeList(R, 8)}</section>` : ''}`;
  };

  /* ================= 내 차 · 주차장 ================= */
  function carMini() {
    const c = MG.car();
    return c ? `<a class="mrow" data-go="car" style="border:0">${img3('car').replace('<img', '<img style="width:48px;height:48px"')}<span class="rt"><b>${esc(c.p || '저장한 내 차 위치')}</b><small>${new Date(c.t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })} 저장${c.m ? ' · ' + esc(c.m) : ''}</small></span><span class="val">찾기</span>${ic('chevron-right', 'ic chev')}</a>`
      : `<a class="mrow" data-go="car" style="border:0">${img3('car').replace('<img', '<img style="width:48px;height:48px"')}<span class="rt"><b>주차했다면 위치를 저장하세요</b><small>돌아올 때 길안내를 받을 수 있어요</small></span><span class="val">저장</span>${ic('chevron-right', 'ic chev')}</a>`;
  }
  V.parking = el => V.near(el, '주차장');
  V.car = el => {
    const c = MG.car();
    el.innerHTML = c ? `<div class="page-h">${img3('car', 'lead-ic')}<h1>${esc(c.p || '저장한 위치')}</h1><p class="num">${new Date(c.t).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })} 저장${c.acc ? ` · 오차 약 ${c.acc}m` : ''}</p>${c.m ? `<div class="box" style="margin-top:10px">${ic('notebook-pen')} ${esc(c.m)}</div>` : ''}</div>
        <div class="page"><div class="pmap" id="cm" style="border-radius:22px;overflow:hidden"></div></div>
        <div class="page" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn gray" id="cs">${ic('locate-fixed')}다시 저장</button><button class="btn gray" id="cd" style="color:var(--red)">${ic('trash-2')}지우기</button></div>
        <section class="blk"><div class="blk-h"><h2>가까운 주차장</h2></div>${placeList(MG.list({ cat: '주차장' }).sort((a, b) => MG.kmTo(a.la, a.lo, [c.la, c.lo]) - MG.kmTo(b.la, b.lo, [c.la, c.lo])).slice(0, 4), 4)}</section>
        <div class="cta"><a class="btn" href="${MG.carNav(c)}" target="_blank" rel="noopener">${ic('navigation')}내 차로 길안내</a></div>`
      : `<div class="page-h">${img3('car', 'lead-ic')}<h1>주차한 곳을<br>저장해 둘까요?</h1><p>차 옆에서 저장하면 돌아올 때 길안내를 받을 수 있어요. 위치는 이 휴대폰에만 저장돼요.</p></div>
        <div class="page"><label class="search">${ic('notebook-pen')}<span class="sr">메모</span><input id="cmemo" placeholder="메모 (예: B구역 3번째 줄)" maxlength="60"></label></div>
        <section class="blk"><div class="blk-h"><h2>주차장</h2><a class="chp" data-go="parking">전체 ${MG.count('주차장')}곳</a></div>${placeList(MG.list({ cat: '주차장' }).slice(0, 4), 4)}</section>
        <div class="cta"><button class="btn" id="cs">${ic('map-pin')}지금 위치를 내 차로 저장</button></div>`;
    const cs = $('#cs', el); cs.addEventListener('click', async () => { cs.disabled = true; const t0 = cs.innerHTML; cs.textContent = '위치를 찾는 중…';
      try { await MG.saveCar(($('#cmemo', el) || {}).value || (c && c.m) || ''); MG.toast('저장했어요'); MG.rerender(); } catch (e) { MG.toast(e === 'denied' ? '위치 권한을 허용해 주세요' : '위치를 찾지 못했어요'); cs.disabled = false; cs.innerHTML = t0; } });
    const cd = $('#cd', el); cd && cd.addEventListener('click', () => { const s = MG.sheet(`<h3>저장한 위치를 지울까요?</h3><p class="note">지우면 되돌릴 수 없어요.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px"><button class="btn gray" data-close>취소</button><button class="btn red" id="cdy">지우기</button></div>`); $('#cdy', s.body).addEventListener('click', () => { MG.delCar(); s.close(); MG.toast('지웠어요'); setTimeout(() => MG.rerender(), 300); }); });
    if (c) MG.map($('#cm', el), [], { center: [c.la, c.lo], zoom: 17 }).catch(() => {});
  };

  /* ================= 현장 채팅 (읽기 실제 · 쓰기 이 기기만) ================= */
  let topic = '전체', chatReply = null, chatBusy = false, chatDraft = '';
  /* 운영 채팅 이용 규칙 (운영 site_src/chat.js 와 같은 내용) */
  const RULES = () => `<div class="rules"><p class="flab">공개 범위</p><ul class="fnotes"><li><b>앱을 쓰는 모든 방문객</b>이 내 글을 볼 수 있어요.</li><li>화면에는 <b>닉네임과 작성 시각</b>만 보여요. 이름·전화번호·위치는 공개되지 않아요.</li><li>메시지는 <b>24시간 뒤 자동으로 지워져요.</b> 내 글은 ⋮ 메뉴에서 바로 지울 수 있어요.</li><li>신고된 메시지는 <b>운영자가 확인</b>하고 가리거나 이용을 제한해요. 서로 다른 3명이 신고하면 자동으로 가려져요.</li></ul>
    <p class="flab">이용 규칙</p><ul class="fnotes"><li>전화번호·차량번호·얼굴 사진 등 <b>개인정보를 올리지 마세요.</b></li><li>욕설·비방·광고·홍보 글은 가려지고 이용이 제한돼요.</li><li>방문객이 남긴 정보라 <b>틀릴 수 있어요.</b> 리조트 공식 안내가 아니에요.</li><li>다치거나 위급하면 채팅 말고 <b>119·패트롤</b>에 바로 연락하세요.</li></ul></div>`;
  const ASK = { 주차: ['주차 자리 있나요?', '어느 주차장이 비었나요?'], 곤도라: ['곤도라 줄이 긴가요?', '산 위에 눈꽃 피었나요?'], 셔틀: ['셔틀 제시간에 왔나요?'], 기타: ['지금 눈 오나요?'] };
  const askBtns = () => Object.entries(ASK).filter(([k]) => topic === '전체' || k === topic).flatMap(([k, L]) => (topic === '전체' ? L.slice(0, 1) : L).map(q => `<button type="button" class="chp" data-ask="${k}">${q}</button>`)).join('');
  V.chat = el => {
    MG.chatList(); MG.chatSeen();
    const all = MG.chatMsgs(topic), C = MG.CHAT, ids = new Set(all.map(m => m.id));
    const M = all.filter(m => !m.replyTo || !ids.has(m.replyTo)), REP = id => all.filter(r => r.replyTo === id);
    el.innerHTML = `<div class="topics"><div class="chips scroll" role="tablist" aria-label="주제" style="margin:0;padding:0">${['전체', ...MG.TOPICS].map(t => `<button role="tab" aria-selected="${t === topic}" class="chp ${t === topic ? 'on' : ''}" data-tp="${t}">${t}</button>`).join('')}</div></div>
      <div class="page" style="padding-top:4px">${MG.PROD ? `<button class="box blue" data-rules style="font-size:13.5px;width:100%;text-align:left">${ic('users')} 모든 방문객이 보는 공개방이에요 · 글은 24시간 뒤 사라져요 · <u>이용 규칙</u></button>` : `<div class="box blue" style="font-size:13.5px">${ic('info')} 시안 화면이에요. 글 목록은 실제 현장 채팅을 읽어 오지만, 여기서 쓴 글·신고·차단은 <b>이 휴대폰에서만</b> 보여요. 글은 24시간 뒤 사라져요.</div>`}</div>
      <div class="msgs" aria-live="polite">${C.state === 'loading' ? Array.from({ length: 4 }, () => '<div class="msg"><span class="av sk"></span><div class="mb" style="width:70%"><div class="sk" style="height:16px;width:40%;margin-bottom:6px"></div><div class="sk" style="height:44px"></div></div></div>').join('')
        : M.length ? M.map(m => [m, ...REP(m.id)].map((m, k) => `<div class="msg ${m.mine ? 'mine' : ''} ${k ? 'rep' : ''}"><span class="av" aria-hidden="true">${esc((m.nick || '익').slice(0, 1))}</span><div class="mb"><p class="mh"><b>${esc(m.nick || '익명')}</b><span class="pill gray">${esc(m.topic)}</span><span class="num">${MG.ago(m.ts)}</span>${m.demo ? '<span class="pill">이 기기만</span>' : ''}</p>${m.to ? `<p class="mto">${ic('reply')}${esc(m.to)} 님에게</p>` : ''}<div class="bub">${esc(m.text)}</div>${k ? '' : `<button class="rpb" data-reply="${esc(m.id)}" data-rnick="${esc(m.nick || '익명')}">${ic('reply')}답글${REP(m.id).length ? ' ' + REP(m.id).length : ''}</button>`}</div><button class="more" data-mid="${esc(m.id)}" data-uid="${esc(m.uid)}" data-mine="${m.mine ? 1 : ''}" aria-label="글 메뉴">${ic('ellipsis-vertical')}</button></div>`).join('')).join('')
        : C.state === 'fail' ? `<div class="empty">${img3('chat')}<b>채팅을 불러오지 못했어요</b>인터넷 연결을 확인해 주세요<br><button class="btn" data-retry="chat">${ic('rotate-ccw')}다시 시도</button></div>` : `<div class="empty">${img3('chat')}<b>${topic === '전체' ? '아직 올라온 글이 없어요' : topic + ' 이야기가 아직 없어요'}</b>눌러서 물어보세요. 보내기 전에 고칠 수 있어요<div class="asks">${askBtns()}</div></div>`}</div>
      ${chatReply ? `<div class="rbar">${ic('reply')}<span><b>${esc(chatReply.nick)}</b> 님에게 답글</span><button type="button" id="rcx" aria-label="답글 취소">${ic('x')}</button></div>` : ''}<form class="cmp" id="cmp"><label class="sr" for="tp">주제</label><select id="tp">${MG.TOPICS.map(t => `<option ${t === (topic === '전체' ? '기타' : topic) ? 'selected' : ''}>${t}</option>`).join('')}</select><label class="sr" for="ct">메시지</label><input id="ct" maxlength="200" placeholder="현장 상황을 물어보세요" autocomplete="off" enterkeyhint="send"><button aria-label="보내기">${ic('send')}</button></form>`;
    $$('[data-tp]', el).forEach(b => b.addEventListener('click', () => { topic = b.dataset.tp; MG.haptic(); MG.rerender(); }));
    $('#cmp', el).addEventListener('submit', e => { e.preventDefault(); const v = $('#ct', el).value.trim(); if (chatBusy) return; if (!v) { MG.toast('내용을 먼저 써 주세요'); $('#ct', el).focus(); return; }
      const ME = MG.chatMe, L = MG.PROD ? ME : MG.LS.get(MG.KP + 'chat', {}), tp = $('#tp', el).value;
      const post = async () => { const r = chatReply;
        if (!MG.PROD) { chatReply = null; MG.chatPost(v, tp, undefined, r); setTimeout(() => scrollTo(0, document.body.scrollHeight), 60); return; }
        chatBusy = true; const btn = $('#cmp button', el); if (btn) btn.disabled = true; MG.toast('보내는 중…');
        const res = await MG.chatSend(v, tp, '', r); chatBusy = false;
        if (res.ok) { chatReply = null; chatDraft = ''; MG.toast(r ? '답글을 올렸어요' : '글을 올렸어요'); if (MG.route && MG.route.name === 'chat') { MG.rerender(); setTimeout(() => scrollTo(0, document.body.scrollHeight), 60); } }
        else { chatDraft = v; if (btn) btn.disabled = false; MG.toast(res.msg); } };
      if (L.nick && L.agreed) return post();
      const s = MG.sheet(`<h3>처음 글을 쓰기 전에</h3>${MG.PROD ? RULES() : `<div class="box" style="font-size:14px">· 현장 상황(주차·곤도라·셔틀 등)을 나눠요<br>· 개인정보·욕설·광고는 올리지 않아요<br>· 글은 24시간 뒤 사라지고, 신고가 쌓이면 숨겨져요</div>`}
        <label class="search" style="margin-top:12px">${ic('user')}<span class="sr">닉네임</span><input id="nk" maxlength="12" placeholder="닉네임 (2~12자)" value="${esc(L.nick || '')}"></label>
        <label style="display:flex;gap:10px;align-items:center;margin-top:12px;min-height:44px"><input type="checkbox" id="ag" style="width:22px;height:22px"> 위 약속에 동의해요</label>
        <button class="btn block" id="okc" style="margin-top:12px">동의하고 올리기</button>${MG.PROD ? '' : '<p class="note" style="margin-top:8px">시안이라 운영 서버로 보내지 않아요.</p>'}`);
      $('#okc', s.body).addEventListener('click', () => { const nk = $('#nk', s.body).value.trim(); if (nk.length < 2) return MG.toast('닉네임을 2자 이상 써 주세요'); if (!$('#ag', s.body).checked) return MG.toast('약속에 동의해 주세요');
        if (MG.PROD) { ME.nick = nk.slice(0, 12); ME.agreed = true; MG.saveChatMe(); s.close(); setTimeout(post, 320); return; }
        const L2 = MG.LS.get(MG.KP + 'chat', {}); L2.nick = nk; L2.agreed = true; MG.LS.set(MG.KP + 'chat', Object.assign({ mine: [], hidden: [], blocked: [] }, L2)); s.close(); setTimeout(post, 320); });
    });
    const ru = $('[data-rules]', el); ru && ru.addEventListener('click', () => MG.sheet(`<h3>이용 규칙</h3>${RULES()}<button class="btn gray block" data-close style="margin-top:12px">닫기</button>`));
    $$('[data-ask]', el).forEach(b => b.addEventListener('click', () => { const ct = $('#ct', el); ct.value = b.textContent; $('#tp', el).value = b.dataset.ask; MG.haptic(); ct.focus(); }));
    if (chatDraft) { const ct = $('#ct', el); if (ct && !ct.value) ct.value = chatDraft; }
    $$('[data-reply]', el).forEach(b => b.addEventListener('click', () => { chatReply = { id: b.dataset.reply, nick: b.dataset.rnick }; MG.rerender(); setTimeout(() => { const i = $('#ct'); i && i.focus(); }, 50); }));
    const rcx = $('#rcx', el); rcx && rcx.addEventListener('click', () => { chatReply = null; MG.rerender(); });
    $$('[data-mid]', el).forEach(b => b.addEventListener('click', () => {
      const s = MG.sheet(`<h3>글 메뉴</h3><div class="rows">${b.dataset.mine ? `<button class="mrow" data-a="del" style="width:100%;text-align:left">${ic('trash-2')}<span class="rt"><b>내 글 지우기</b></span></button>`
        : `<button class="mrow" data-a="hide" style="width:100%;text-align:left">${ic('flag')}<span class="rt"><b>신고하고 숨기기</b><small>욕설·광고·개인정보·거짓 정보</small></span></button><button class="mrow" data-a="block" style="width:100%;text-align:left">${ic('user-x')}<span class="rt"><b>이 사람 글 모두 숨기기</b><small>이 휴대폰에서만 · 상대는 몰라요</small></span></button>`}</div><button class="btn gray block" data-close style="margin-top:8px">닫기</button>`);
      s.body.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'hide') { // 신고 사유 고르기(운영과 같은 6가지) — 시안이라 서버로 보내지 않고 이 기기에서 숨김
          $('.rows', s.body).innerHTML = `<p class="note" style="margin-bottom:6px">신고 사유를 골라 주세요</p>${MG.REASONS.map(r => `<button class="mrow" data-rs="${r}" style="width:100%;text-align:left">${ic('flag')}<span class="rt"><b>${r}</b></span></button>`).join('')}`; return; }
        if (a.dataset.a === 'del' && MG.PROD) { a.disabled = true; MG.chatDel(b.dataset.mid).then(r => { s.close(); MG.toast(r.ok ? '삭제했어요' : r.msg); }); return; }
        a.dataset.a === 'block' ? MG.chatBlock(b.dataset.uid) : MG.chatHide(b.dataset.mid); s.close(); MG.toast(a.dataset.a === 'block' ? '이 사람 글을 숨겼어요' : '처리했어요'); });
      s.body.addEventListener('click', e => { const r = e.target.closest('[data-rs]'); if (!r) return;
        if (MG.PROD) { r.disabled = true; MG.chatReport(b.dataset.mid, r.dataset.rs).then(x => { s.close(); MG.toast(x.ok ? '신고가 접수됐어요 · 서로 다른 3명이 신고하면 바로 가려져요' : x.msg); }); return; }
        MG.chatHide(b.dataset.mid); s.close(); MG.toast(`'${r.dataset.rs}'(으)로 신고하고 숨겼어요`); });
    }));
  };

  /* ================= 공지 ================= */
  V.notices = el => {
    const L = MG.LITE, s = L.settings || {};
    el.innerHTML = `<div class="page-h"><h1>공지사항</h1><p>리조트 홈페이지 공지를 자동으로 확인해요.</p></div>
      ${s['공지'] ? `<section class="blk" style="background:var(--amber-soft)">${tag('op')}<p style="margin-top:6px;font-weight:650">${esc(s['공지'])}</p></section>` : ''}
      <section class="blk"><div class="blk-h"><h2>리조트 공식 공지</h2>${L.notices ? `<small class="num">${new Date(L.notices.checked).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })} 확인</small>` : ''}</div>
        ${L.notices ? L.notices.items.map(x => mrow({ href: x.url, icon: 'megaphone', t: esc(x.title), s: x.date })).join('') : L.state === 'fail' ? `<div class="empty" style="padding:20px">${img3('notice')}<b>공지를 불러오지 못했어요</b><button class="btn" data-retry="lite">${ic('rotate-ccw')}다시 시도</button></div>` : Array.from({ length: 4 }, () => '<div class="sk" style="height:52px;margin:8px 0"></div>').join('')}
        <div style="margin-top:12px">${ext(MG.GON.notices, `${ic('arrow-up-right')}리조트 공지 전체 보기`)}</div></section>`;
  };

  /* ================= 긴급 ================= */
  V.sos = el => {
    const [first, ...rest] = MG.SOS;
    el.innerHTML = `<a class="sos1 press" href="${MG.tel(first[2])}">${img3('sos')}<span><b>119 응급</b><small>누르면 바로 전화해요</small></span>${ic('phone')}</a>
      <section class="blk"><div class="rows">${rest.map(([i, n, t]) => `<a class="row" href="${MG.tel(t)}">${ic(i)}<span class="rt"><b>${n}</b><small class="num">${t}</small></span><span class="callbtn ${i === 'heart-pulse' || i === 'shield-plus' ? 'red' : ''}">전화</span></a>`).join('')}</div></section>
      <section class="blk" style="background:var(--amber-soft)"><b>아이를 잃어버렸다면</b><p style="margin-top:4px;font-size:14.5px">가까운 매표소나 하우스 안내데스크, 패트롤에 바로 알려주세요.</p><a class="btn sub block" data-go="kids" style="margin-top:10px">미아 예방 안내 보기</a></section>
      <section class="blk"><div class="blk-h"><h2>가까운 약국·병원</h2><small>${esc(BASE_LABEL())} 기준</small></div>${placeList(MG.medNear(8), 8)}</section>`;
  };

  /* ================= 귀가·교통 ================= */
  V.transport = el => {
    const t = MG.transport();
    el.innerHTML = `<div class="page-h">${img3('taxi', 'lead-ic')}<h1>귀가·교통</h1><p>택시·대리운전·버스·기차를 한곳에.</p></div>
      <section class="blk"><div class="blk-h"><h2>부르기</h2>${t.calls.length ? tag('op') : ''}</div><div class="rows">
        ${t.calls.map(c => `<a class="row" href="${MG.tel(c.t)}">${ic(c.kind === '택시' ? 'car-taxi-front' : 'car-front')}<span class="rt"><b>${esc(c.n)}</b><small class="num">${c.kind} · ${c.t}</small></span><span class="callbtn">전화</span></a>`).join('')}
        <a class="row" href="${t.kakaoT}" target="_blank" rel="noopener">${ic('smartphone')}<span class="rt"><b>카카오T</b><small>${t.driverInApp ? '택시·대리운전 모두 앱에서' : '위치 설명이 필요 없어요'}</small></span>${ic('arrow-up-right', 'ic chev')}</a></div>
        <div class="box warn" style="margin-top:10px">리조트 안은 택시가 적어 오래 걸릴 수 있어요. 늦은 밤에는 미리 부르세요.</div></section>
      <section class="blk"><div class="blk-h"><h2>버스·기차</h2></div><div class="rows">${t.stations.map(s => `<a class="row" href="${s.nav}" target="_blank" rel="noopener">${ic(s.n.includes('역') ? 'train-front' : 'bus')}<span class="rt"><b>${esc(s.n)}</b><small>${esc(s.d)}${s.t ? ' · ' + s.t : ''}</small></span><span class="callbtn">길안내</span></a>`).join('')}</div>
        <div style="display:grid;gap:8px;margin-top:12px">${ext(t.bus, `${ic('ticket')}시외버스 시간표·예매`)}<a class="btn sub block" data-go="shuttle">${ic('bus')}무주읍 무료 셔틀</a></div></section>`;
  };

  /* ================= 아이와 함께 ================= */
  V.kids = el => {
    const K = MG.kids();
    el.innerHTML = `<div class="page-h">${img3('kids', 'lead-ic')}<h1>아이와 함께</h1><p>${MG.SEASON === '겨울' ? '겨울 놀거리부터' : '이번 계절 놀거리부터'} 보여드려요.</p></div>
      ${K.sections.map(s => `<section class="blk"><div class="blk-h"><h2>${s.title}</h2></div><div class="plist">${s.items.map(({ p, info }) => `<div class="pl"><a class="pla" data-go="place/${p.i}"><span class="th">${img3(iconOf(p))}</span><span class="pt"><b class="pn">${esc(p.n)}</b><small style="white-space:normal">${esc(info)}</small></span></a></div>`).join('')}</div></section>`).join('')}
      <section class="blk"><div class="blk-h"><h2>미아 예방</h2></div><ol style="margin:0;padding-left:20px;display:grid;gap:8px;font-size:15px">${K.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ol></section>
      <section class="blk"><div class="box warn">${K.note}</div></section>`;
  };

  /* ================= 전체 ================= */
  V.all = el => {
    const g = (h, items) => `<section class="blk"><div class="blk-h"><h2>${h}</h2></div><div class="allgrid">${items.map(([go, i, t]) => `<a data-go="${go}">${img3(i)}${t}</a>`).join('')}</div></section>`;
    el.innerHTML = `<div class="page-h"><h1>전체</h1><p>무주 현장가이드의 모든 기능이에요.</p></div>
      ${g('리조트', [['weather', 'weather', '날씨'], ['gondola', 'gondola', '곤도라'], ['fares', 'rental', '리프트·렌탈 요금'], ['shuttle', 'shuttle', '셔틀버스'], ['slopes', 'slope', '슬로프'], ['webcams', 'webcam', '웹캠'], ['notices', 'notice', '공지사항']])}
      ${g('찾기', [['search', 'map', '검색'], ['near', 'sight', '주변 탐색'], ['near/먹거리', 'food', '먹거리'], ['near/카페', 'cafe', '카페'], ['near/숙소·체크인', 'stay', '숙소·체크인'], ['near/렌탈샵', 'rental', '렌탈샵'], ['near/편의점·마트', 'store', '편의점·마트'], ['near/생활편의', 'aid', '생활편의'], ['nearby', 'sight', '주변 명소'], ['near/놀거리', 'play', '놀거리'], ['near/골프', 'golf', '골프'], ['map', 'map', '지도']])}
      ${g('현장 도움', [['car', 'car', '내 차 위치'], ['parking', 'parking', '주차장'], ['transport', 'taxi', '귀가·교통'], ['kids', 'kids', '아이와 함께'], ['chat', 'chat', '현장 채팅'], ['sos', 'sos', '긴급 연락']])}
      <section class="blk"><div class="blk-h"><h2>설정</h2></div>
        <a class="mrow" data-go="saved">${ic('heart')}<span class="rt"><b>즐겨찾기·최근 본 곳</b></span><span class="val num">${MG.favs().length}</span>${ic('chevron-right', 'ic chev')}</a>
        <button class="mrow" data-sheet="lang" style="width:100%;text-align:left">${ic('globe')}<span class="rt"><b>언어</b></span><span class="val">${{ ko: '한국어', en: 'English', zh: '中文' }[MG.LANG]}</span>${ic('chevron-right', 'ic chev')}</button>
        <a class="mrow" data-go="settings">${ic('image')}<span class="rt"><b>계절·화면 테마</b></span><span class="val">${MG.SEASON} · ${MG.isNight() ? '밤' : '낮'}${MG.prefs.season === 'auto' && MG.prefs.bg === 'auto' ? ' · 자동' : ''}</span>${ic('chevron-right', 'ic chev')}</a>
        <button class="mrow" data-basepick style="width:100%;text-align:left">${ic('locate-fixed')}<span class="rt"><b>거리 기준</b></span><span class="val">${esc(BASE_LABEL())}</span>${ic('chevron-right', 'ic chev')}</button>
        ${MG.PROD && !MG.APP && IOS && !navigator.standalone ? `<button class="mrow" data-iosguide style="width:100%;text-align:left">${ic('smartphone')}<span class="rt"><b>홈 화면에 추가하는 방법</b></span>${ic('chevron-right', 'ic chev')}</button>` : ''}
        <a class="mrow" data-go="about">${ic('info')}<span class="rt"><b>${MG.PROD ? '앱 정보' : '이 시안에 대해'}</b><small>${MG.PROD ? '데이터 출처·문의·개인정보처리방침' : '데이터 출처·AI 이미지 안내'}</small></span>${ic('chevron-right', 'ic chev')}</a></section>
      <p class="note" style="padding:4px 24px 12px">리조트와 관계없는 비공식 안내예요.</p>`;
  };
  V.settings = el => {
    el.innerHTML = `<div class="page-h"><h1>언어·계절·테마</h1><p>선택한 값은 이 휴대폰에 저장돼요.</p></div>
      <section class="blk"><div class="blk-h"><h2>언어</h2></div><div class="opt">${[['ko', '한국어'], ['en', 'English'], ['zh', '中文']].map(([k, l]) => `<button data-l="${k}" class="${MG.LANG === k ? 'on' : ''}" aria-pressed="${MG.LANG === k}">${l}</button>`).join('')}</div></section>
      <section class="blk" id="spn">${seasonPanel()}</section>
      <section class="blk"><div class="blk-h"><h2>거리 기준</h2></div>${baseBtn()}</section>`;
    $$('[data-l]', el).forEach(b => b.addEventListener('click', () => MG.setLang(b.dataset.l)));
    bindSeason($('#spn', el), () => { $('#spn', el).innerHTML = seasonPanel(); });
  };
  V.about = el => {
    if (MG.PROD) {
      el.innerHTML = `<div class="page-h"><h1>앱 정보</h1><p>무주덕유산리조트와 관계없는 <b>비공식</b> 현장 가이드예요. 리조트 공식 안내가 우선이에요.</p></div>
      <section class="blk"><div class="rows">${[['database', `장소 ${MG.P.length}곳 · 운영자가 확인해 시트로 관리해요 (${MG.DATA.source === 'sheet' ? '방금 갱신' : '기본 파일'}). 영업시간·요금은 바뀔 수 있어요.`], ['cloud-sun', '날씨는 Open-Meteo 예보, 공지는 리조트 홈페이지에서 자동으로 확인해요.'], ['ticket', '곤도라·리프트·렌탈 요금은 리조트 공식 요금안내를 옮겨 적었어요(확인한 날짜 표시).'], ['image', '덕유산·구천동 사진은 실제 사진이에요(아래 출처). 「AI 연출」 표시가 있는 사진은 분위기를 위한 이미지로, 실제 업체 모습이 아니에요.'], ['map-pin', '내 위치와 내 차 위치는 이 휴대폰에서만 계산·저장돼요.']].map(([i, t]) => `<div class="row">${ic(i)}<span class="rt" style="font-size:14.5px;line-height:1.55">${t}</span></div>`).join('')}</div></section>
      <section class="blk"><div class="blk-h"><h2>사진 출처</h2></div><p class="note" style="margin-bottom:6px">위키미디어 커먼즈의 공개 사진을 크기와 구도만 바꿔 썼어요.</p>${Object.values(PHOTO).map(p => `<div class="row" style="display:block;padding:8px 0"><b style="font-size:14.5px">${p[4]}</b><small class="pn" style="display:flex;flex-wrap:wrap;gap:0 14px;margin-top:2px;color:var(--sub)"><span style="align-self:center">${esc(p[0])}</span><a class="crl" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p[3].replace(/ /g, '_'))}" target="_blank" rel="noopener">원본</a><a class="crl" href="${p[2]}" target="_blank" rel="noopener">${p[1]}</a></small></div>`).join('')}</section>
      <section class="blk">${mrow({ href: 'privacy.html', icon: 'shield-check', t: '개인정보처리방침', s: '현장 채팅·위치 정보 처리' })}${mrow({ href: 'mailto:jeehye0128@gmail.com', icon: 'mail', t: '문의·정보 수정 요청', s: 'jeehye0128@gmail.com' })}</section>`;
      return;
    }
    el.innerHTML = `<div class="page-h"><h1>R5.2 시안</h1><p>R5의 구조와 기능을 그대로 두고, 낮(화이트·코발트)과 밤(딥 네이비·샴페인 골드) 테마가 앱 전체에서 바뀌도록 다듬은 비교용 시안이에요.</p></div>
      <section class="blk"><div class="rows">${[['database', `장소 ${MG.P.length}곳은 운영 무주가이드와 같은 데이터예요 (${MG.DATA.source === 'sheet' ? '시트에서 방금 갱신' : '기본 파일'}).`], ['cloud-sun', '날씨는 Open-Meteo 예보, 공지는 리조트 홈페이지 자동 확인 값이에요.'], ['mountain-snow', '슬로프·리프트 현황은 실시간 데이터가 없어서 공식 화면으로 연결해요.'], ['image', '배경 사진은 운영 앱 원본(AI 분위기 이미지)이에요. 추천 묶음 사진도 AI 연출 이미지예요.'], ['shapes', '입체 아이콘은 이 시안을 위해 SVG로 직접 그렸어요.'], ['message-circle', '채팅에서 쓴 글은 운영 서버로 보내지 않아요.'], ['shield-check', '즐겨찾기·내 차는 운영 앱 저장값을 읽어 오되, 시안에서 바꾼 값은 운영 앱에 영향을 주지 않아요.']].map(([i, t]) => `<div class="row">${ic(i)}<span class="rt"><small style="font-size:14.5px;color:var(--ink)">${t}</small></span></div>`).join('')}</div>
      <a class="btn gray block" href="../" style="margin-top:12px">${ic('layout-grid')}시안 비교 화면으로</a></section>`;
  };

  const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const INAPP = /kakaotalk|naver|instagram|fban|fbav|line\//i.test(navigator.userAgent);
  function iosGuide() {
    const step = (n, art, t, s) => `<li><span class="ia" aria-hidden="true">${art}</span><span class="rt"><b>${n}. ${t}</b><small>${s}</small></span></li>`;
    MG.sheet(`<h3>아이폰 홈 화면에 추가하기</h3>${INAPP ? '<div class="box warn" style="margin-bottom:10px">지금은 다른 앱 안에서 열려 있어요. 메뉴에서 「Safari로 열기」를 먼저 눌러 주세요.</div>' : ''}<ol class="ios">
      ${step(1, `<span class="ibar"><i></i>${ic('share')}<i></i></span>`, '공유 버튼 누르기', '화면 아래나 주소창 옆에 있어요. 안 보이면 ··· 버튼을 먼저 눌러 보세요.')}
      ${step(2, `<span class="irow"><em>홈 화면에 추가</em>${ic('square-plus')}</span>`, '「홈 화면에 추가」 고르기', '목록을 위로 올리면 나와요.')}
      ${step(3, `<span class="iapp"><img src="icon-192.png" alt=""><em>무주가이드</em></span>`, '오른쪽 위 「추가」 누르기', '홈 화면에 무주가이드 아이콘이 생겨요.')}</ol><button class="btn block" data-close style="margin-top:14px">알겠어요</button>`);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-iosguide]')) iosGuide(); });

  /* ---------- 화면 이동 후 ---------- */
  const hdr = $('#hdr'), totop = $('#totop');
  function after(rt, el, dir) {
    const n = rt.name;
    $('#htitle').textContent = n === 'place' ? '' : n === 'cat' || (n === 'near' && rt.args[0] && rt.args[0] !== '추천') ? (rt.args[0] === '명소' ? '주변 명소' : rt.args[0]) : n === 'col' ? (COLS.find(c => c.id === rt.args[0]) || {}).t || '추천' : TITLE[n] ?? '';
    $$('.nav a').forEach(a => { const on = a.dataset.tab === (TABS.includes(n) ? n : TABOF[n] || 'home'); a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    const P = n === 'place' && MG.byId(rt.args[0]);
    document.title = (P ? P.n : n === 'home' ? '무주 현장가이드' : ($('#htitle').textContent || '무주 현장가이드')) + (MG.PROD ? '' : ' · R5.2 시안');
    onScroll(); if (n === 'home' && dir !== 'same') heroIn();
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; const r = MG.route, y = scrollY;
      const heroH = ($('.hero') || {}).offsetHeight || 0;
      hdr.classList.toggle('solid', !r || r.name !== 'home' || y > heroH - 90); MG.APP && MG.paintBars();
      const big = $('#view .page-h h1');
      $('#htitle').style.opacity = r && r.name === 'place' ? (y > 200 ? 1 : 0) : big ? (y > big.offsetTop + 20 ? 1 : 0) : 1; // 큰 제목이 보이는 동안은 위 제목 숨김
      if (r && r.name === 'place' && y > 200) { const p = MG.byId(r.args[0]); if (p) $('#htitle').textContent = p.n; }
      totop.classList.toggle('show', y > 900 && (!r || r.name !== 'map'));
      const bg = $('#heroBg'); if (bg && !MG.reduce.matches && y < heroH) bg.style.transform = `translate3d(0,${y * 0.3}px,0)`; });
  }
  addEventListener('scroll', onScroll, { passive: true });
  totop.addEventListener('click', () => scrollTo({ top: 0, behavior: MG.reduce.matches ? 'auto' : 'smooth' }));
  const live = { wx: ['home', 'weather', 'gondola'], lite: ['home', 'notices', 'gondola', 'transport', 'fares', 'shuttle'], chat: ['chat'], data: ['home', 'near', 'cat', 'search', 'about'], fav: ['saved'], car: ['car'] };
  Object.entries(live).forEach(([ev, views]) => MG.on(ev, () => { const r = MG.route; if (!r || !views.includes(r.name)) return; if (ev === 'wx' && r.name === 'home' && MG.prefs.bg === 'auto') { const b = bgFor(), cur = $('#heroBg'); if (cur && cur.getAttribute('src') !== b.src) return swapHero(); } const y = scrollY; MG.rerender(); requestAnimationFrame(() => scrollTo(0, y)); }));
  const badge = () => { const n = MG.chatUnread(), a = $('.nav [data-tab=chat] .ni'); let d = a.querySelector('.nb'); if (!n || (MG.route && MG.route.name === 'chat')) { d && d.remove(); return; } if (!d) { d = document.createElement('span'); d.className = 'nb'; a.appendChild(d); } d.textContent = n > 99 ? '99+' : n; a.parentElement.setAttribute('aria-label', `채팅, 새 글 ${n}개`); };
  MG.on('chat', badge); MG.on('chatseen', badge);
  const net = () => { $('#netbar').hidden = navigator.onLine; }; MG.on('net', net); net();
  /* 운영 웹: 오프라인 캐시(서비스워커) + 홈 화면 설치 안내. 앱(Capacitor) 안에서는 둘 다 쓰지 않는다 */
  if (MG.PROD && !MG.APP) {
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const later = MG.LS.get(MG.KP + 'inst', 0);
    /* 아이폰·아이패드: 설치 버튼이 없어서 그림으로 안내 */
    if (IOS && !standalone && Date.now() - later >= 7 * 864e5) {
      const b = document.createElement('div'); b.className = 'instbar'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', '홈 화면에 추가');
      b.innerHTML = `${ic('smartphone')}<span>홈 화면에 추가하면 앱처럼 쓸 수 있어요</span><button class="btn" data-inst>방법 보기</button><button class="ix" data-instx aria-label="닫기">${ic('x')}</button>`;
      document.body.appendChild(b);
      b.addEventListener('click', ev => { const go = ev.target.closest('[data-inst]'); if (!go && !ev.target.closest('[data-instx]')) return; MG.LS.set(MG.KP + 'inst', Date.now()); b.remove(); if (go) iosGuide(); });
    }
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault(); if (standalone || Date.now() - later < 7 * 864e5 || $('.instbar')) return;
      const b = document.createElement('div'); b.className = 'instbar'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', '홈 화면에 추가');
      b.innerHTML = `${ic('smartphone')}<span>홈 화면에 추가하면 앱처럼 쓸 수 있어요</span><button class="btn" data-inst>추가</button><button class="ix" data-instx aria-label="닫기">${ic('x')}</button>`;
      document.body.appendChild(b);
      b.addEventListener('click', ev => { if (ev.target.closest('[data-inst]')) { e.prompt(); b.remove(); } else if (ev.target.closest('[data-instx]')) { MG.LS.set(MG.KP + 'inst', Date.now()); b.remove(); } });
    });
  }

  /* ---------- 움직임: 기본은 CSS, 눌림 반동·날씨 등장은 Motion(첫 화면이 뜬 뒤 천천히 불러옴) ---------- */
  const M = () => !MG.reduce.matches && window.Motion;
  (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => { const sc = document.createElement('script'); sc.src = 'vendor/motion.js'; sc.async = true; document.head.appendChild(sc); });
  const SPRING = { type: 'spring', stiffness: 520, damping: 26 };
  document.addEventListener('pointerdown', e => { const a = e.target.closest('.quick a, .spot, .pcard, .allgrid a, .cat'); if (!a || !M()) return; const t = a.querySelector('.qi') || a; M().animate(t, { scale: .9 }, { duration: .12 }); const up = () => { M().animate(t, { scale: 1 }, SPRING); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); }, { passive: true });
  function heroIn() { // 날씨 숫자 등장 (홈에 들어올 때 한 번)
    const h = $('#heroIn'); if (!h) return; if (!M()) return;
    M().animate(h.querySelectorAll('.hero-meta, .hero-temp b, .hero-temp .wx'), { opacity: [0, 1], y: [10, 0] }, { delay: M().stagger(.06), duration: .45, ease: [.2, .8, .2, 1] });
    M().animate($$('.alt a'), { opacity: [0, 1], y: [8, 0] }, { delay: M().stagger(.05, { startDelay: .12 }), duration: .4, ease: [.2, .8, .2, 1] });
  }
  MG.ready.then(() => {
    MG.start({ root: '#view', views: V, onAfter: after });
    MG.weather(); MG.lite(); MG.refreshFromSheet(); MG.chatList(); // 채팅은 읽기만(안 읽은 글 수 표시용)
    const sp = $('#splash'); if (sessionStorage.getItem('r51s') || MG.reduce.matches) sp.remove(); else { sessionStorage.setItem('r51s', 1); setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 460); }, 700); }
  }).catch(() => { $('#view').innerHTML = `<div class="empty" style="padding-top:120px">${img3('map')}<b>장소 정보를 불러오지 못했어요</b>인터넷 연결을 확인하고 새로고침해 주세요<br><button class="btn" onclick="location.reload()">새로고침</button></div>`; const sp = $('#splash'); sp && sp.remove(); });
})();
