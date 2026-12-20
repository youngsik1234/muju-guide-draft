/* R5 전용 코어 — core.js(R1~R4 공통)를 복사해 R5에 필요한 것만 더함. R1~R4는 이 파일을 쓰지 않는다.
   더한 것: 한국시간(KST)·계절/배경 수동 선택·운영 저장값 가져오기·시트 장소 갱신(읽기)·안정적인 장소 ID·네트워크 상태·선명한 지도 타일
   (원래 설명) 무주가이드 리뉴얼 시안 공통 코어
   - 화면(UI)은 각 시안 폴더에서 따로 만든다. 여기에는 "무엇을 보여줄지"만 둔다.
   - 운영 시트·채팅에는 절대 쓰지 않는다: 읽기(lite=1, chat=list)만. 글쓰기·신고·차단은 이 기기 안에서만 흉내.
   - 실시간 데이터가 없는 항목은 지어내지 않는다(슬로프·리프트 현황은 공식 링크로만 안내). */
(() => {
  const SHEET_URL = 'https://script.google.com/macros/s/AKfycbyLkJYLrzCO_v5IaF2agSwVKK66446u_fEzsQyHdczRUuTfO0B5jte35hRxgnMDeiXd-Q/exec';
  const DATA_URL = (document.currentScript && document.currentScript.dataset.data) || '../data/places.json';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 작은 도구 ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const pad = n => String(n).padStart(2, '0');
  /* ---------- 한국 시간 (기기 시간대와 상관없이) ---------- */
  const kst = () => { const d = new Date(Date.now() + 9 * 3600e3); return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes(), min: d.getUTCHours() * 60 + d.getUTCMinutes() }; };
  /* ---------- 사용자 설정 (언어·계절·배경) ---------- */
  /* 운영 모드: <html data-prod> 이면 실제 서비스(저장 키 mg3_*, 채팅 서버 쓰기). 시안은 mg_r5_* 에 쓰고 채팅은 이 기기에만 */
  const PROD = document.documentElement.hasAttribute('data-prod'), KP = PROD ? 'mg3_' : 'mg_r5_', APP = !!window.Capacitor;
  const PREF_KEY = KP + 'prefs';
  const prefs = Object.assign({ season: 'auto', bg: 'auto' }, (() => { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } })());
  const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };
  const LANG = (() => { try { return localStorage.getItem(KP + 'lang') || localStorage.getItem('mg_lang') || 'ko'; } catch (e) { return 'ko'; } })().replace(/"/g, '').replace(/^(?!(?:ko|en|zh)$).*$/, 'ko'); // 운영 언어(mg_lang)를 읽고, 시안에서 바꾼 값은 mg_r5_lang에만 저장
  const setLang = v => { try { localStorage.setItem(KP + 'lang', v); } catch (e) {} location.reload(); };
  const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const nowMin = () => kst().min;
  const tel = t => 'tel:' + String(t).replace(/[^0-9]/g, '');
  const haptic = () => { try { if (navigator.userActivation && !navigator.userActivation.isActive) return; navigator.vibrate && navigator.vibrate(8); } catch (e) {} };

  /* ---------- 분류 ---------- */
  const CATS = ['곤도라·스키', '렌탈샵', '주차장', '먹거리', '카페', '편의점·마트', '생활편의', '숙소·체크인', '놀거리', '골프'];
  const CAT_EN = { '곤도라·스키': 'Gondola & ski', '렌탈샵': 'Rentals', '주차장': 'Parking', '먹거리': 'Food', '카페': 'Cafe', '편의점·마트': 'Stores', '생활편의': 'Services', '숙소·체크인': 'Stay', '놀거리': 'Activities', '골프': 'Golf' };
  const CAT_ICON = { '곤도라·스키': 'cable-car', '렌탈샵': 'snowflake', '주차장': 'square-parking', '먹거리': 'utensils', '카페': 'coffee', '편의점·마트': 'store', '생활편의': 'pill', '숙소·체크인': 'bed-double', '놀거리': 'ferris-wheel', '골프': 'flag' };
  const autoSeason = () => { const m = kst().mo; return [11, 0, 1].includes(m) ? '겨울' : m <= 4 ? '봄' : m <= 7 ? '여름' : '가을'; }; // 운영과 같은 달 기준(12~2월 겨울)
  const season = () => prefs.season !== 'auto' && ['봄', '여름', '가을', '겨울'].includes(prefs.season) ? prefs.season : autoSeason();
  function setSeason(v) { prefs.season = v; savePrefs(); emit('season'); }
  function setBg(v) { prefs.bg = v; savePrefs(); QS.delete('theme'); emit('season'); applyTheme(); }
  /* R5.1: 화면 테마 = 낮/밤. 배경 사진뿐 아니라 앱 전체 색을 바꾼다. 계절과는 따로 저장(prefs.season / prefs.bg).
     비교 화면용: 주소에 ?theme=day|night 이 있으면 저장하지 않고 그 테마로만 보여 준다. */
  const QS = new URLSearchParams(location.search);
  /* 휴대폰 맨 위 줄(시계·배터리): 브라우저는 theme-color, 안드로이드 앱은 Capacitor SystemBars 글자색. 홈 맨 위는 어두운 사진이라 밝은 글자 */
  let barNow = '';
  function paintBars(t = isNight() ? 'night' : 'day') {
    const m = document.querySelector('meta[name=theme-color]'); m && m.setAttribute('content', t === 'night' ? '#081426' : '#ffffff');
    if (!APP) return;
    const hd = document.getElementById('hdr'), overPhoto = document.body && document.body.dataset.route === 'home' && hd && !hd.classList.contains('solid');
    const style = t === 'night' || overPhoto ? 'DARK' : 'LIGHT'; if (style === barNow) return; barNow = style;
    try { const p = window.Capacitor.nativePromise && window.Capacitor.nativePromise('SystemBars', 'setStyle', { style }); p && p.catch && p.catch(() => {}); } catch (e) {}
  }
  function applyTheme(anim = true) {
    const t = isNight() ? 'night' : 'day', h = document.documentElement; paintBars(t); if (h.dataset.theme === t) return;
    if (anim && h.dataset.theme && !reduce.matches) { h.classList.add('theming'); clearTimeout(applyTheme.t); applyTheme.t = setTimeout(() => h.classList.remove('theming'), 650); }
    h.dataset.theme = t;
    emit('theme', t);
  }
  /* 낮·밤: 오늘 해 뜨고 지는 시각(날씨 예보) 기준, 없으면 계절별 대략 시각 */
  function isNight() {
    const q = QS.get('theme'); if (q === 'day') return false; if (q === 'night') return true;
    if (prefs.bg === 'day') return false; if (prefs.bg === 'night') return true;
    return autoNight();
  }
  function autoNight() {
    const k = kst(), w = WX.base, toMin = t => { const [h, m] = t.slice(11, 16).split(':').map(Number); return h * 60 + m; };
    let rise = 6 * 60 + 40, set = { 겨울: 17 * 60 + 40, 봄: 19 * 60, 여름: 19 * 60 + 40, 가을: 18 * 60 + 10 }[autoSeason()];
    if (w && w.sunrise && w.sunset) { rise = toMin(w.sunrise); set = toMin(w.sunset); }
    return k.min < rise - 20 || k.min > set + 20;
  }
  const ORDER = { // 계절별 분류 순서 (운영과 동일)
    겨울: ['곤도라·스키', '렌탈샵', '주차장', '먹거리', '카페', '편의점·마트', '생활편의', '숙소·체크인', '놀거리', '골프'],
    봄: ['곤도라·스키', '먹거리', '놀거리', '주차장', '카페', '편의점·마트', '생활편의', '숙소·체크인', '렌탈샵', '골프'],
    여름: ['곤도라·스키', '놀거리', '먹거리', '카페', '주차장', '편의점·마트', '생활편의', '골프', '숙소·체크인', '렌탈샵'],
    가을: ['곤도라·스키', '놀거리', '먹거리', '카페', '주차장', '골프', '편의점·마트', '생활편의', '숙소·체크인', '렌탈샵'],
  };
  const TIP = {
    겨울: ['스키 시즌이에요', '곤도라·렌탈·주차장을 앞에 뒀어요. 누르면 가까운 곳부터 보여드려요.'],
    봄: ['봄 산행 시즌이에요', '곤도라로 설천봉에 오른 뒤 향적봉까지 걸어갈 수 있어요(약 20~30분).'],
    여름: ['시원한 덕유산 여름', '산 위는 아래보다 훨씬 서늘해요. 겉옷을 챙기세요.'],
    가을: ['단풍 시즌이에요', '곤도라와 산책로가 붐벼요. 이른 시간 방문을 추천해요.'],
  };
  const ZORDER = ['설천하우스', '만선하우스', '웰컴센터·국민호텔', '티롤호텔·카니발', '가족호텔·콘도', '점핑파크', '골프장', '설천봉·향적봉', '리조트 입구 (만선로)', '구천동 관광특구 (백련사 입구)', '삼공리 (구천동 입구)', '구천동 계곡·덕유산', '구천동·삼공리', '설천면·무주 그 외'];

  /* ---------- 장소 데이터 (운영 places.json 그대로, 351곳) ---------- */
  let P = [];
  const num = v => (v === '' || v == null || isNaN(parseFloat(v))) ? null : parseFloat(v);
  function fromRow(H, r, i) {
    const o = {}; H.forEach((h, j) => o[h] = r[j]);
    return { i: sid(o), n: String(o['이름'] || '').trim(), b: o['버튼'] || '', k: o['구분'] || '', s: o['세부분류'] || '', a: o['주소'] || '', t: o['전화'] || '', h: o['영업시간'] || '',
      la: o['위치정확도'] === '확인 필요' ? null : num(o['위도']), lo: o['위치정확도'] === '확인 필요' ? null : num(o['경도']), id: o['카카오장소ID'] || '', q: o['위치정확도'] || '', y: String(o['기본목록'] || '').trim().toUpperCase() === 'Y', z: o['장소묶음'] || '', r: o['위치권역'] || '' };
  }
  /* 장소 ID: 이름|구분으로 만든 짧은 해시(데이터 순서가 바뀌어도 주소가 안 바뀜) */
  function sid(o) { const t = String(o['이름'] || '').trim() + '|' + (o['구분'] || ''); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); }
  const dedupe = L => { const seen = {}; return L.filter(p => p.n).map(p => { if (seen[p.i]) p.i += '-' + (++seen[p.i]); else seen[p.i] = 1; return p; }); };
  const DATA = { source: 'file', at: null, count: 0 };
  /* 신호가 약해 장소 파일을 못 받으면 세 번까지 다시 받는다. 그래도 안 되면 빈 목록으로 열고, 시트가 오면 채운다 */
  const getPlaces = (n = 3) => fetch(DATA_URL).then(r => { if (!r.ok) throw new Error('places ' + r.status); return r.json(); }).catch(e => n > 1 ? new Promise(z => setTimeout(z, 1200)).then(() => getPlaces(n - 1)) : { H: [], rows: [] });
  const ready = getPlaces().then(j => { if (j.rows.length && DATA.source !== 'sheet') { P = dedupe(j.rows.map((r, i) => fromRow(j.H, r, i))); DATA.count = P.length; } return P; });
  /* 운영과 같은 시트 연동(읽기만): 시트 전체를 받아 10곳 넘으면 교체 — 운영 fromSheet와 같은 규칙 */
  function refreshFromSheet() {
    return fetch(SHEET_URL).then(r => r.json()).then(j => {
      const rows = Array.isArray(j.places) ? j.places : [];
      if (rows.length > 10) { const H = Object.keys(rows[0]); const L = dedupe(rows.map((o, i) => fromRow(H, H.map(h => o[h]), i))); if (L.length > 10) { P = L; Object.assign(DATA, { source: 'sheet', at: Date.now(), count: L.length }); emit('data'); } }
      if (j.settings) { LITE.settings = j.settings; LS.set(KP + 'cfg', j.settings); applyCfg(j.settings); emit('lite'); }
    }).catch(() => {});
  }
  const byId = id => P.find(p => p.i === String(id));
  const byName = n => P.find(p => p.n === n);

  /* ---------- 거리 ---------- */
  const BASES = { '설천하우스': [35.889217, 127.745705], '만선하우스': [35.890944, 127.736852] };
  let me = null, lastAcc = null;
  /* 저장: 시안은 mg_r5_* 에 쓴다(운영 앱 상태를 바꾸지 않게). 처음 한 번 운영 저장값(mg_fav2·mg_recent2·mg_car)을 읽어 온다. */
  const st = LS.get(KP + 'state', null) || (() => {
    const fromKey = k => String(k || '').split('|')[0];
    return { imported: true, fav: (LS.get('mg_fav2', []) || []).map(fromKey).filter(Boolean), recent: (LS.get('mg_recent2', []) || []).map(fromKey).filter(Boolean) };
  })();
  const save = () => LS.set(KP + 'state', st);
  st.base = st.base || '설천하우스'; st.fav = st.fav || []; st.recent = st.recent || [];
  if (LS.get(KP + 'car', undefined) === undefined && LS.get('mg_car', null)) LS.set(KP + 'car', LS.get('mg_car', null));
  save();
  const origin = () => (st.base === 'me' && me) ? me : BASES[st.base] || BASES['설천하우스'];
  const kmTo = (la, lo, o = origin()) => (la == null) ? null : Math.hypot((la - o[0]) * 111, (lo - o[1]) * 90.2);
  const km = p => kmTo(p.la, p.lo);
  const fmtKm = k => k == null ? '' : k < 1 ? Math.round(k * 1000 / 10) * 10 + 'm' : k.toFixed(k < 10 ? 1 : 0) + 'km';
  const walk = k => k == null ? '' : k < 1.6 ? '걸어서 ' + Math.max(1, Math.round(k / 0.075)) + '분' : '차로 약 ' + Math.max(3, Math.round(k / 0.6)) + '분';
  function locate() {
    return new Promise((ok, no) => {
      if (!navigator.geolocation) return no('none');
      navigator.geolocation.getCurrentPosition(p => { me = [p.coords.latitude, p.coords.longitude]; lastAcc = Math.round(p.coords.accuracy); ok(me); }, e => no(e.code === 1 ? 'denied' : 'fail'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    });
  }
  const setBase = b => { st.base = b; save(); emit('base'); };

  /* ---------- 목록 ---------- */
  function list({ cat = null, area = null, zone = null, all = false, q = '' } = {}) {
    let L = P.filter(p => (all || q || p.y) && (!cat || p.b === cat) && (!area || p.r === area) && (!zone || p.z === zone));
    if (q) { const w = q.trim().toLowerCase(); L = L.filter(p => (p.n + ' ' + p.s + ' ' + p.k + ' ' + p.b + ' ' + p.a + ' ' + p.z).toLowerCase().includes(w)); }
    return L.sort((a, b) => (km(a) ?? 999) - (km(b) ?? 999));
  }
  const count = cat => P.filter(p => p.y && p.b === cat).length;
  const zones = cat => { const Z = {}; list({ cat }).forEach(p => (Z[p.z] = Z[p.z] || []).push(p)); return ZORDER.filter(z => Z[z]).map(z => [z, Z[z]]).concat(Object.keys(Z).filter(z => !ZORDER.includes(z)).map(z => [z, Z[z]])); };
  const navUrl = p => p.id ? 'https://map.kakao.com/link/to/' + p.id : 'https://map.kakao.com/link/to/' + encodeURIComponent(p.n) + ',' + p.la + ',' + p.lo;
  const mapUrl = p => p.id ? 'https://place.map.kakao.com/' + p.id : 'https://map.kakao.com/link/map/' + encodeURIComponent(p.n) + ',' + p.la + ',' + p.lo;

  /* ---------- 즐겨찾기·최근 ---------- */
  const isFav = p => st.fav.includes(p.n);
  function toggleFav(p) { const i = st.fav.indexOf(p.n); i >= 0 ? st.fav.splice(i, 1) : st.fav.unshift(p.n); save(); haptic(); emit('fav'); return i < 0; }
  function seen(p) { st.recent = [p.n, ...st.recent.filter(n => n !== p.n)].slice(0, 12); save(); }
  const favs = () => st.fav.map(byName).filter(Boolean);
  const recents = () => st.recent.map(byName).filter(Boolean);

  /* ---------- 내 차 ---------- */
  const car = () => LS.get(KP + 'car', null);
  function nearestParking(la, lo) { let b = null, bd = 1e9; P.filter(p => p.b === '주차장' && p.la != null).forEach(p => { const d = kmTo(p.la, p.lo, [la, lo]); if (d < bd) { bd = d; b = p; } }); return b && bd < 0.35 ? b.n : ''; }
  async function saveCar(memo = '') { const [la, lo] = await locate(); const c = { la, lo, t: Date.now(), m: memo, p: nearestParking(la, lo), acc: lastAcc }; LS.set(KP + 'car', c); emit('car'); return c; }
  const delCar = () => { LS.set(KP + 'car', null); emit('car'); };
  const carNav = c => 'https://map.kakao.com/link/to/' + encodeURIComponent('내 차') + ',' + c.la + ',' + c.lo;

  /* ---------- 날씨 (Open-Meteo, 실제 예보) ---------- */
  const WMO = c => c == 0 ? ['sun', '맑음'] : c <= 2 ? ['cloud-sun', '구름 조금'] : c == 3 ? ['cloud', '흐림'] : c <= 48 ? ['cloud-fog', '안개'] : c <= 57 ? ['cloud-drizzle', '이슬비'] : c <= 67 ? ['cloud-rain', '비'] : c <= 77 ? ['snowflake', '눈'] : c <= 82 ? ['cloud-rain', '소나기'] : c <= 86 ? ['cloud-snow', '눈보라'] : ['cloud-lightning', '뇌우'];
  let WX = { state: 'idle' };
  function weather() {
    if (WX.state === 'done' && Date.now() - WX.at < 15 * 60000) return Promise.resolve(WX);
    if (WX.p) return WX.p;
    WX.p = fetch('https://api.open-meteo.com/v1/forecast?latitude=35.889,35.8662&longitude=127.745,127.7431&elevation=780,1520&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&wind_speed_unit=ms&timezone=Asia%2FSeoul&forecast_days=2')
      .then(r => r.json()).then(j => {
        const one = x => { const c = x.current, h = x.hourly, i0 = h.time.findIndex(t => t >= c.time.slice(0, 13)); return {
          t: c.temperature_2m, feel: c.apparent_temperature, code: c.weather_code, w: c.wind_speed_10m, gust: c.wind_gusts_10m, time: c.time,
          lo: x.daily.temperature_2m_min[0], hi: x.daily.temperature_2m_max[0], sunrise: x.daily.sunrise[0], sunset: x.daily.sunset[0],
          hours: h.time.slice(Math.max(0, i0), Math.max(0, i0) + 24).map((t, k) => ({ t, temp: h.temperature_2m[i0 + k], code: h.weather_code[i0 + k] })) }; };
        WX = { state: 'done', at: Date.now(), base: one(j[0]), top: one(j[1]) }; emit('wx'); return WX;
      }).catch(() => { WX = { state: 'fail', at: Date.now() }; emit('wx'); return WX; });
    return WX.p;
  }
  const windNote = w => !w ? '' : (w.w >= 12 || w.gust >= 15) ? '산 위 바람이 강해요. 곤도라가 멈출 수 있어 공식 공지를 확인하세요.' : '산 위 바람은 보통 수준이에요.';

  /* ---------- 운영 설정·공식 공지 (읽기 전용) ---------- */
  let LITE = { state: 'idle', settings: LS.get(KP + 'cfg', {}), notices: null };
  function lite() {
    if (LITE.p && Date.now() - (LITE.at || 0) < 10 * 60000) return LITE.p;
    LITE.p = fetch(SHEET_URL + '?lite=1').then(r => r.json()).then(j => {
      LITE = { ...LITE, state: 'done', at: Date.now(), settings: j.settings || {}, notices: j.officialNotices && j.officialNotices.ok ? j.officialNotices : null };
      LS.set(KP + 'cfg', LITE.settings); applyCfg(LITE.settings); emit('lite'); return LITE;
    }).catch(() => { LITE = { ...LITE, state: 'fail', at: Date.now() }; emit('lite'); return LITE; });
    return LITE.p;
  }

  /* ---------- 곤도라 (공식 확인 2026-12-19 · 기본값. 시트 「설정」 탭에 값이 있으면 applyCfg가 바꾼다) ---------- */
  const GON = {
    checked: '2026-12-19', src: 'https://www.mdysresort.com/gondora/intro_gon.asp', notices: 'https://www.mdysresort.com/guide/notice_list.asp',
    reserve: 'https://www.mdysresort.com/gondora/20011525_reserve_gondora1.asp',
    fares: [['왕복', 27000, 22000], ['편도', 22000, 18000]], season: '동계 시즌 · 11월 27일 ~ 동계 폐장일',
    hours: '09:00 ~ 16:00', down: '16:30', note: '스키곤도라는 09:30부터 운행해요. 다른 시기 이용시간은 공식 안내를 확인하세요.',
    book: '10월~2월 주말·공휴일은 사전 예약제예요. 탑승일 포함 14일 전 17:00부터 예약할 수 있어요. 주중은 현장에서 바로 살 수 있어요.',
  };
  /* ---------- 스키 리프트권·렌탈 요금 (리조트 공식 요금안내 /ski/charge.asp, 2026-12-19 확인, 26/27 시즌 · 기본값) ----------
     값 순서: [일반 대인, 일반 소인, 정회원 대인, 정회원 소인, 창립회원 대인, 창립회원 소인] */
  const SKI = {
    checked: '2026-12-19', src: 'https://www.mdysresort.com/ski/charge.asp', season: '26/27 동계 시즌',
    lift: {
      wk: [['3시간권', [63000, 50000, 44100, 35000, 31500, 25000], [73000, 58000, 51100, 40600, 36500, 29000]],
           ['4시간권', [73000, 58000, 51100, 40600, 36500, 29000], [85000, 68000, 59500, 47600, 42500, 34000]],
           ['6시간권', [83000, 66000, 58100, 46200, 41500, 33000], [98000, 78000, 68600, 54600, 49000, 39000]]],
      we: [['3시간권', [77000, 61000, 53900, 42700, 38500, 30500], [87000, 69000, 60900, 48300, 43500, 34500]],
           ['4시간권', [87000, 69000, 60900, 48300, 43500, 34500], [99000, 79000, 69300, 55300, 49500, 39500]],
           ['6시간권', [97000, 77000, 67900, 53900, 48500, 38500], [112000, 89000, 78400, 62300, 56000, 44500]]],
      once: [[23000, 19000], [28000, 23000]],          // 일회권 [리프트만], [곤도라 포함] — 대인, 소인
    },
    liftNotes: ['리프트티켓 보증금 1,000원이 더 붙어요. 보증금 환급기에서 돌려받을 수 있어요.',
      '시간권은 게이트를 통과한 때부터 계산해요. 정설시간(16:00~18:00)은 시간에 넣지 않아요.',
      '티켓은 당일만 쓸 수 있고 환불·재발급이 안 돼요.',
      '소인: 2014년 1월 1일 이후 출생 / 대인: 2013년 12월 31일 이전 출생',
      '스키곤도라·하모니·무주익스프레스는 09:30~15:30 운행(실크로드 슬로프 오픈부터). 스키곤도라는 스키 장비가 있어야 탈 수 있어요.',
      '부가세 포함 금액이에요. 콘도 회원카드와 신용카드 할인은 함께 받을 수 없어요.'],
    set: [['4시간권', 33000, 27000], ['6시간권', 38000, 30000], ['2일권', 60000, 45000], ['3일권', 87000, 65000]],
    single: [['4시간권', [12000, 10000], [8000, 6000], [22000, 18000]], ['6시간권', [14000, 12000], [10000, 8000], [25000, 20000]],
             ['2일권', [23000, 18000], [15000, 12000], [45000, 36000]], ['3일권', [26000, 23000], [18000, 15000], [54000, 44000]]],
    wear: [['상의+하의 세트 · 4시간', 21000], ['상의+하의 세트 · 6시간', 24000], ['상의+하의 세트 · 2일권', 35000], ['상의+하의 세트 · 3일권', 45000],
           ['상의 또는 하의 · 4시간', 10000], ['상의 또는 하의 · 6시간', 15000], ['상의 또는 하의 · 2일권', 20000], ['헬멧 · 1일 1회', 7000]],
    rentalPhones: [['만선렌탈', '063-320-7312'], ['설천렌탈', '063-320-7308']],
  };
  const won = n => n.toLocaleString('ko-KR') + '원';

  /* ---------- 웹캠·공식 링크 ---------- */
  const CAMS = [
    { n: '설천하우스', u: 'http://www.mdysresort.com/guide/webcam_popup_jh.asp?cam_num=05' },
    { n: '만선하우스', u: 'http://www.mdysresort.com/guide/webcam_popup_jh.asp?cam_num=01' },
    { n: '전체 웹캠 (설천봉 등)', u: 'https://www.mdysresort.com/guide/webcam.asp' },
  ];
  const SLOPE = 'https://www.mdysresort.com/convert_main_slope_221207.asp';
  /* ---------- 스키장 슬로프 운영 상태 (운영자가 시트 「설정」 탭에 적는다) ----------
     슬로프 상태: 운영 / 일부 운영 / 휴장 (그 밖의 값·빈칸은 안 보여 준다)
     슬로프 열린 곳: 쉼표로 구분 · 슬로프 시간 · 슬로프 안내 · 슬로프 확인: 2026-12-20 09:00
     확인시각이 없거나 18시간이 지나면 「확인 필요」로 바꿔 옛 정보를 단정해서 보여 주지 않는다. */
  const SLOPE_KEEP_H = 18;
  const kstStr = ms => new Date(ms + 324e5).toISOString().slice(0, 16).replace('T', ' ');
  const DEMO = { // 시안에서 눌러 보는 예시(실제 정보 아님)
    '운영': { '슬로프 상태': '운영', '슬로프 열린 곳': '이스턴 상단, 이스턴 하단, 스피츠 하단, 루키힐, 커넥션, 썬다운, 서역기행 하단', '슬로프 시간': '주간 09:00~16:00 · 야간 18:00~22:00' },
    '일부 운영': { '슬로프 상태': '일부 운영', '슬로프 열린 곳': '이스턴 하단, 스피츠 하단, 루키힐', '슬로프 시간': '주간 09:00~16:00', '슬로프 안내': '야간은 쉬어요. 눈 상태에 따라 바뀔 수 있어요.' },
    '휴장': { '슬로프 상태': '휴장', '슬로프 안내': '다시 여는 날은 리조트 공지를 확인해 주세요.' },
    '오래됨': { '슬로프 상태': '운영', '슬로프 열린 곳': '이스턴 하단', old: 1 }, '입력 전': {} };
  let demo = '일부 운영';
  const setDemo = k => { demo = k; };
  function slopeNow() {
    const c = { ...DEMO[demo], '슬로프 확인': kstStr(Date.now() - (DEMO[demo].old ? 26 : 1) * 36e5) };
    const st = String(c['슬로프 상태'] || '').trim(); if (!['운영', '일부 운영', '휴장'].includes(st)) return null;
    const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/.exec(String(c['슬로프 확인'] || '').trim());
    const at = m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) - 324e5 : 0, old = !at || Date.now() - at > SLOPE_KEEP_H * 36e5 || at > Date.now() + 36e5;
    return { st, old, hm: m ? (kstStr(Date.now()).slice(0, 10) === `${m[1]}-${m[2]}-${m[3]}` ? '' : '어제 ') + `${m[4]}:${m[5]}` : '', at: m ? `${+m[2]}/${+m[3]} ${m[4]}:${m[5]}` : '', open: st === '휴장' ? [] : String(c['슬로프 열린 곳'] || '').split(',').map(x => x.trim()).filter(Boolean), time: c['슬로프 시간'] || '', note: c['슬로프 안내'] || '' };
  }

  /* ---------- 셔틀 (2026 시즌 공식 안내 기준) ---------- */
  const SH = [
    { n: '1코스', r: '웰컴센터 하단주차장 ↔ 설천하우스', s: '10:00', e: '18:00', we: 1 },
    { n: '2코스 단지순환', r: '만선하우스 → 설천하우스 → 웰컴센터 → 국민호텔(햇님·은님·금님) → 만선하우스', s: '09:00', e: '22:30' },
    { n: '3코스 솔마을', r: '솔마을(한솔·두솔·세솔) ↔ 만선하우스 ↔ 설천하우스', s: '09:00', e: '24:00' },
    { n: '4코스 꽃마을', r: '만선하우스 ↔ 들국화·해바라기·개나리·민들레동', s: '09:00', e: '24:00', jan: 1 },
  ];
  const TOWN = { go: ['05:00', '07:20', '10:30', '16:30'], back: ['09:30', '15:30', '18:30', '21:10'] };
  /* 정류장별 시각 (공식 /guide/shuttle_bus.asp, 2026-12-19 확인). 출발 시각이 같을 때만 보여 준다 → 시트에서 시각을 바꾸면 자동으로 숨김 */
  const STOPS = {
    go: { '05:00': [['산림조합', '05:02'], ['설천면사무소', '05:20'], ['구천동터미널 아래 주차장', '05:40'], ['리조트', '05:55']], '07:20': [['산림조합', '07:22'], ['설천면사무소', '07:45'], ['구천동터미널 아래 주차장', '08:05'], ['리조트', '08:20']],
      '10:30': [['산림조합', '10:32'], ['설천면사무소', '10:50'], ['구천동터미널 아래 주차장', '11:10'], ['리조트', '11:25']], '16:30': [['리조트', '17:00']] },
    back: { '09:30': [['구천동터미널 아래 주차장', '09:45'], ['무주읍', '10:15']], '15:30': [['구천동터미널 아래 주차장', '15:45'], ['설천면사무소', '16:05'], ['산림조합', '16:22'], ['무주읍', '16:25']],
      '18:30': [['구천동터미널 아래 주차장', '18:45'], ['설천면사무소', '19:05'], ['산림조합', '19:22'], ['무주읍', '19:25']], '21:10': [['구천동터미널 아래 주차장', '21:25'], ['설천면사무소', '21:45'], ['산림조합', '22:05'], ['무주읍', '22:07']] },
  };
  /* ---------- 시트 「설정」 탭 → 요금·시간표 (2026-12-19) ----------
     비어 있거나 형식이 틀린 칸은 무시하고 위 기본값을 쓴다(잘못 적어도 화면이 깨지지 않게). 칸 이름은 apps-script-Code.gs 의 addFareSettings() 와 같다. */
  const BASE0 = JSON.parse(JSON.stringify({ GON, SKI, SH, TOWN }));
  function applyCfg(C) {
    C = C || {}; const B = JSON.parse(JSON.stringify(BASE0)), v = k => String(C[k] == null ? '' : C[k]).trim();
    const money = k => { const p = v(k).split('/').map(x => x.replace(/[,\s원]/g, '')); return v(k) && p.every(x => /^\d{4,6}$/.test(x)) ? p.map(Number) : null; };
    const hm = x => { const m = String(x).trim().match(/^([01]?\d|2[0-4]):([0-5]\d)$/); return m ? m[1].padStart(2, '0') + ':' + m[2] : null; };
    const range = k => { const p = v(k).split(/~|-/).map(hm); return p.length === 2 && p[0] && p[1] ? p : null; };
    const date = k => /^20\d\d-\d\d-\d\d$/.test(v(k)) ? v(k) : null;
    const G = B.GON, S = B.SKI; let r;
    if (v('곤도라 시즌')) G.season = v('곤도라 시즌').slice(0, 60);
    if ((r = range('곤도라 시간'))) G.hours = r.join(' ~ ');
    if ((r = hm(v('곤도라 하행')))) G.down = r;
    if (v('곤도라 안내')) G.note = v('곤도라 안내').slice(0, 200);
    if (v('곤도라 예약')) G.book = v('곤도라 예약').slice(0, 200);
    G.fares.forEach(f => { const m = money('곤도라 ' + f[0]); if (m && m.length === 2) { f[1] = m[0]; f[2] = m[1]; } });
    if ((r = date('곤도라 확인일'))) G.checked = r;
    // 리프트: 「대인 / 소인」만 적으면 정회원 30%·창립회원 50% 할인 값을 계산(공식표와 같은 비율). 6개를 다 적으면 그대로 쓴다
    const six = m => m.length === 6 ? m : m.length === 2 ? [m[0], m[1], ...[.7, .5].flatMap(q => m.map(x => Math.round(x * q / 100) * 100))] : null;
    [['wk', '주중'], ['we', '주말']].forEach(([d, n]) => S.lift[d].forEach(L => [['리프트', 1], ['리프트+곤도라', 2]].forEach(([h, i]) => { const m = money(`${h} ${n} ${L[0]}`), x = m && six(m); if (x) L[i] = x; })));
    [['리프트 일회권', 0], ['리프트+곤도라 일회권', 1]].forEach(([k, i]) => { const m = money(k); if (m && m.length === 2) S.lift.once[i] = m; });
    S.set.forEach(L => { const m = money('렌탈 세트 ' + L[0]); if (m && m.length === 2) { L[1] = m[0]; L[2] = m[1]; } });
    S.single.forEach(L => [['부츠', 1], ['폴', 2], ['보드 데크', 3]].forEach(([n, i]) => { const m = money(`렌탈 ${n} ${L[0]}`); if (m && m.length === 2) L[i] = m; }));
    S.wear.forEach(L => { const m = money('의류 ' + L[0].replace(' · ', ' ')); if (m && m.length === 1) L[1] = m[0]; });
    if (v('리프트 시즌')) S.season = v('리프트 시즌').slice(0, 40);
    if ((r = date('리프트 확인일'))) S.checked = r;
    [['go', '셔틀 무주읍 출발'], ['back', '셔틀 리조트 출발']].forEach(([d, k]) => { const p = v(k).split(/[,\s]+/).filter(Boolean).map(hm); if (p.length && p.every(Boolean)) B.TOWN[d] = p.sort(); });
    B.SH.forEach(c => { const m = range('단지셔틀 ' + c.n); if (m) { c.s = m[0]; c.e = m[1]; } });
    Object.assign(GON, B.GON); Object.assign(SKI, B.SKI); Object.assign(TOWN, B.TOWN); B.SH.forEach((c, i) => Object.assign(SH[i], c));
  }
  applyCfg(LITE.settings);
  function shuttle() {
    const k = kst(), now = k.min, wk = [0, 6].includes(k.wd), m = k.mo, winter = [11, 0, 1, 2].includes(m);
    const routes = SH.map(c => { let s, live = false;
      if (!winter) s = '시즌 아님'; else if (c.jan && m !== 0) s = '1월만 운행'; else if (c.we && !wk) s = '주말·공휴일만';
      else if (now >= mins(c.s) && now < mins(c.e)) { s = '운행 시간 · 약 15분 간격 (시간표 기준)'; live = true; } else s = '운행 시간 아님';
      return { ...c, status: s, live }; });
    const next = L => { const n = L.find(x => mins(x) > now); return n ? { at: n, in: mins(n) - now } : null; };
    return { winter, routes, town: { go: next(TOWN.go), back: next(TOWN.back), all: TOWN, stops: STOPS }, phone: '063-320-7113', note: '시간표는 바뀔 수 있어요. 2026년 시즌 공식 안내 기준.' };
  }

  /* ---------- 긴급·교통·아이 ---------- */
  const SOS = [['siren', '119 응급', '119'], ['heart-pulse', '리조트 의무실', '063-320-7330'], ['shield-plus', '스키 패트롤', '063-320-7331'], ['building-2', '리조트 대표번호 (분실물·안내)', '063-322-9000'], ['bus', '셔틀 문의', '063-320-7113']];
  const medNear = (n = 6) => P.filter(p => ['약국', '병원'].includes(p.k) && p.la != null).sort((a, b) => km(a) - km(b)).slice(0, n);
  const telOf = s => { const m = String(s || '').match(/0\d{1,2}-?\d{3,4}-?\d{4}|1\d{3}-?\d{4}/); return m ? m[0] : ''; };
  function transport() {
    const C = LITE.settings || {}, rows = [];
    ['택시1', '택시2', '대리운전'].forEach(k => { const v = C[k] || (k === '택시1' ? '무주택시협동조합 063-322-8006' : k === '택시2' ? '성림운수사(설천) 063-324-8001' : ''); const t = telOf(v); if (t) rows.push({ kind: k === '대리운전' ? '대리운전' : '택시', n: v.replace(t, '').trim() || k, t }); });
    return { calls: rows, driverInApp: !(C['대리운전'] || '').trim(), kakaoT: 'https://t.kakao.com/',
      stations: [['무주공용버스터미널', '7875735', '063-322-2245', '무주읍 · 대전·전주·서울 방면 시외버스'], ['구천동버스터미널', '27170570', '', '리조트에서 가장 가까운 시외버스 터미널'], ['설천버스정류소', '154592777', '', '설천면 소재지 정류소'], ['영동역 (KTX·무궁화)', '10640531', '1544-7788', '리조트에서 차로 약 40분']]
        .map(([n, id, t, d]) => ({ n, t, d, nav: 'https://map.kakao.com/link/to/' + id })), bus: 'https://txbus.t-money.co.kr/' };
  }
  function kids() {
    const sec = (title, items) => ({ title, items: items.map(([n, info]) => ({ p: byName(n), info })).filter(x => x.p) });
    const W = sec('겨울에 아이랑', [['눈썰매장', '겨울 시즌에만 운영 · 높고 낮은 2개 코스 · 요금은 현장 확인 (063-320-7336)'], ['만선스키학교 접수처', '유아스키학교 4~6세 · 초등 저학년 1:6 강습 · 만선하우스 1층 접수 (063-320-7348)']]);
    const S = sec('봄·여름·가을에 아이랑', [['어린이나라', '물썰매·꼬마기차·회전목마·유로번지 · 운영 기간은 리조트 안내 확인'], ['점핑파크 (천연잔디 축구장)', '넓은 잔디밭 · 공놀이·뛰어놀기 좋아요']]);
    const N = sec('급하게 필요할 때 (기저귀·물티슈·간식)', [['7-ELEVEN 개나리동', '24시간 (밤 10시~아침 9시 무인)'], ['CU 설천점', '설천하우스2 · 곤도라 운영 시간'], ['GS25 뉴무주카니발점', '카니발 · 09:00~22:00']]);
    const H = sec('아이가 다쳤을 때', [['의무실', '리조트 의무실 063-320-7330'], ['스키패트롤', '슬로프 사고는 패트롤 063-320-7331']]);
    return { sections: season() === '겨울' ? [W, S, N, H] : [S, W, N, H], note: '수유실·기저귀 교환대 위치는 리조트 안내데스크에 확인해 주세요. (공식 위치 정보가 아직 없어요)',
      tips: ['아이 옷이나 팔목에 보호자 전화번호 붙이기', '도착하면 "길 잃으면 만날 곳"(예: 설천하우스 1층 매표소) 미리 정하기', '아이를 잃어버렸다면 가까운 매표소·안내데스크·패트롤에 바로 알리기'] };
  }

  /* ---------- 현장 채팅 (읽기 = 실제 서버, 쓰기 = 이 기기 안 흉내) ---------- */
  const TOPICS = ['주차', '곤도라', '셔틀', '기타'];
  const REASONS = ['광고·스팸', '욕설·비방·혐오', '개인정보 노출', '거짓 정보', '위험하거나 불법적인 내용', '기타']; // 운영과 같은 신고 사유
  const chatUnread = () => { const seen = LS.get(KP + 'chatseen', 0); return CHAT.msgs.filter(m => m.ts > seen && !m.mine && !(CME.uid && m.uid === CME.uid)).length; };
  const chatSeen = () => { LS.set(KP + 'chatseen', Date.now()); emit('chatseen'); };
  const local = () => LS.get(KP + 'chat', { mine: [], hidden: [], blocked: [], nick: '' });
  let CHAT = { state: 'idle', msgs: LS.get(KP + 'chatcache', []) };
  let chatP = null;
  function chatList() { // 30초 안에 다시 부르면 새로 받지 않는다(화면 다시 그리기와 무한 반복 방지)
    if (chatP) return chatP;
    if (CHAT.at && Date.now() - CHAT.at < 30000) return Promise.resolve(CHAT);
    if (!CHAT.msgs.length) CHAT.state = 'loading';
    chatP = fetch(SHEET_URL + '?chat=list').then(r => r.json()).then(j => {
      if (!j || j.chat !== 1) throw 0;
      CHAT = { state: 'ok', at: Date.now(), msgs: (j.msgs || []).filter(m => !m.hidden && !m.restricted) }; LS.set(KP + 'chatcache', CHAT.msgs);
    }).catch(() => { CHAT.at = Date.now(); CHAT.state = CHAT.msgs.length ? 'cache' : 'fail'; })
      .then(() => { chatP = null; emit('chat'); return CHAT; });
    return chatP;
  }
  function chatMsgs(topic = '전체') {
    const L = local(), bl = PROD ? CME.blocked : L.blocked;
    const all = (PROD ? CHAT.msgs.map(m => (CME.uid && m.uid === CME.uid) ? { ...m, mine: true } : m) : [...CHAT.msgs, ...L.mine]).filter(m => !L.hidden.includes(m.id) && !bl.includes(m.uid)).sort((a, b) => a.ts - b.ts);
    return topic === '전체' ? all : all.filter(m => m.topic === topic);
  }
  /* 운영 채팅 서버 연결 (운영 site_src/chat_store.js 와 같은 규칙: 기기 비밀값 sec → 공개 작성자ID uid). 시안에서는 서버에 쓰지 않는다 */
  const rnd32 = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, '0')).join(''); };
  const CME = (() => { let s = PROD ? LS.get('mg_chat', null) : null; if (!s || !/^[0-9a-f]{32}$/.test(s.sec || '')) s = { sec: rnd32(), uid: '', nick: '', agreed: false, blocked: [] }; if (!Array.isArray(s.blocked)) s.blocked = []; return s; })();
  const saveMe = () => { if (PROD) LS.set('mg_chat', CME); };
  async function ensureUid() { if (CME.uid) return CME.uid; try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mgchat:' + CME.sec)); CME.uid = [...new Uint8Array(b)].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join(''); saveMe(); } catch (e) {} return CME.uid; }
  if (PROD) ensureUid();
  async function api(cmd, params = {}) {
    if (!PROD) return { ok: false, err: 'demo' };
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = ctl && setTimeout(() => ctl.abort(), 15000);
    try { const r = await fetch(SHEET_URL + '?' + new URLSearchParams({ chat: cmd, ...params }).toString(), ctl ? { signal: ctl.signal } : {}); const j = await r.json(); return (!j || j.chat !== 1) ? { ok: false, err: 'old' } : j; }
    catch (e) { return { ok: false, err: 'net' }; } finally { if (t) clearTimeout(t); }
  }
  const CHAT_ERR = { slow: '조금 천천히! 10초 뒤에 다시 보내 주세요', many: '1시간에 20개까지 쓸 수 있어요. 잠시 뒤에 써 주세요', restricted: '운영 정책에 따라 글쓰기가 제한됐어요', empty: '내용과 닉네임을 확인해 주세요', gone: '이미 지워진 메시지예요', busy: '사람이 몰려 있어요. 잠시 뒤 다시 시도해 주세요', old: '현장 채팅을 준비하고 있어요', server: '잠시 뒤 다시 시도해 주세요', net: '인터넷 연결을 확인하고 다시 시도해 주세요' };
  const chatErr = k => CHAT_ERR[k] || CHAT_ERR.server;
  const takeList = j => { CHAT = { state: 'ok', at: Date.now(), msgs: (j.msgs || []).filter(m => !m.hidden && !m.restricted) }; LS.set(KP + 'chatcache', CHAT.msgs); emit('chat'); };
  /* 운영: 서버에 쓰기 → {ok:true} / {ok:false, msg}. 답글은 운영처럼 맨 위 글(root)에 묶는다 */
  async function chatSend(text, topic, nick, reply) {
    await ensureUid(); if (nick) { CME.nick = nick; saveMe(); }
    const root = reply ? (CHAT.msgs.find(m => m.id === reply.id) || {}).replyTo || reply.id : '';
    if (root) { const rm = CHAT.msgs.find(m => m.id === root); if (rm && rm.topic) topic = rm.topic; } // 답글은 원글 주제를 따른다(운영과 같게)
    const res = await api('post', { sec: CME.sec, nick: CME.nick, topic, text: String(text).slice(0, 200), reply: root, to: reply ? reply.nick : '' });
    if (res.ok) { if (res.me && res.me !== CME.uid) { CME.uid = res.me; saveMe(); } takeList(res); return { ok: true }; }
    if (res.err === 'bad') { CME.sec = rnd32(); CME.uid = ''; saveMe(); await ensureUid(); }
    return { ok: false, msg: res.err === 'bad' ? '다시 한 번 보내 주세요' : chatErr(res.err) };
  }
  async function chatReport(id, reason) { await ensureUid(); const res = await api('report', { sec: CME.sec, id, kind: 'msg', reason, memo: '' }); if (res.ok) chatHide(id); return res.ok ? { ok: true } : { ok: false, msg: chatErr(res.err) }; }
  async function chatDel(id) { const res = await api('del', { sec: CME.sec, id }); if (res.ok) takeList(res); return res.ok ? { ok: true } : { ok: false, msg: chatErr(res.err) }; }
  function chatPost(text, topic, nick, reply) { // 운영 서버로 보내지 않는다. reply = {id, nick} 이면 답글
    const L = local(); const m = { id: 'local-' + Date.now(), uid: 'me', nick: nick || L.nick || '나', topic, ts: Date.now(), text: String(text).slice(0, 200), mine: true, demo: true, ...(reply ? { replyTo: reply.id, to: reply.nick } : {}) };
    L.mine.push(m); if (nick) L.nick = nick; LS.set(KP + 'chat', L); emit('chat'); return m;
  }
  function chatHide(id) { const L = local(); L.hidden.push(id); L.mine = L.mine.filter(m => m.id !== id); LS.set(KP + 'chat', L); emit('chat'); }
  function chatBlock(uid) { if (PROD) { if (!CME.blocked.includes(uid)) CME.blocked.push(uid); saveMe(); emit('chat'); return; } const L = local(); L.blocked.push(uid); LS.set(KP + 'chat', L); emit('chat'); }
  const ago = ts => { const s = Math.max(0, Math.round((Date.now() - ts) / 1000)); if (s < 60) return '방금'; const m = Math.round(s / 60); if (m < 60) return m + '분 전'; return Math.floor(m / 60) + '시간 전'; };
  const hm = ts => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

  /* ---------- 이벤트 ---------- */
  const H = {};
  function on(ev, fn) { (H[ev] = H[ev] || []).push(fn); }
  function emit(ev) { (H[ev] || []).forEach(f => { try { f(); } catch (e) { console.error(e); } }); }

  /* ---------- 라우터: 해시 주소 · 뒤로가기 · 스크롤 위치 복원 · 화면 전환 ---------- */
  const R = { views: {}, cur: null, pos: {}, root: null, transition: 'fade', onAfter: null, depth: 0 };
  function parse(h = location.hash) { const [name, ...args] = h.replace(/^#\/?/, '').split('/').map(decodeURIComponent); return { name: name || 'home', args, key: h || '#/' }; }
  function go(path, opts = {}) { haptic(); if (SHEETS.length) { const f = SHEETS.pop(); f({ stopImmediatePropagation() {} }); R.skipPop = false; opts.replace = true; } if (('#/' + path) === location.hash) return render(parse(), 'same'); R.pos[location.hash || '#/'] = scrollY; if (opts.replace) history.replaceState(null, '', '#/' + path); else history.pushState({ d: ++R.depth }, '', '#/' + path); render(parse(), opts.dir || 'forward'); }
  function back(fallback = 'home') { if (history.state && history.state.d) history.back(); else go(fallback, { replace: true, dir: 'back' }); }
  async function render(rt, dir) {
    const v = R.views[rt.name] || R.views.home;
    const swap = () => {
      R.root.innerHTML = '';
      const el = document.createElement('div'); el.className = 'view view-' + rt.name; el.dataset.view = rt.name;
      R.root.appendChild(el);
      R.cur = rt; document.body.dataset.route = rt.name;
      const out = v(el, ...rt.args);
      if (dir === 'back' && R.pos[rt.key] != null) requestAnimationFrame(() => scrollTo(0, R.pos[rt.key]));
      else if (dir !== 'same') scrollTo(0, 0);
      R.onAfter && R.onAfter(rt, el, dir);
      return out;
    };
    document.documentElement.dataset.dir = dir;
    if (document.startViewTransition && !reduce.matches && (dir === 'forward' || dir === 'back') && R.transition !== 'none' && !document.hidden) {
      const vt = document.startViewTransition(swap); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {}));
    } else swap();
  }
  function start({ root, views, transition = 'fade', onAfter }) {
    Object.assign(R, { root: typeof root === 'string' ? $(root) : root, views, transition, onAfter });
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    addEventListener('popstate', e => { if (SHEETS.length) return SHEETS[SHEETS.length - 1](e); if (R.skipPop) { R.skipPop = false; return; } render(parse(), 'back'); });
    document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); go(a.dataset.go, { dir: a.dataset.dir }); });
    // 접근성: href 없는 이동 요소도 키보드(Tab·Enter·Space)와 화면낭독기가 링크로 인식하게
    const fixA11y = () => document.querySelectorAll('[data-go]:not([href]):not(button), [data-act]:not(button):not(a[href]):not(input)').forEach(el => {
      if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
      if (!el.hasAttribute('role')) el.setAttribute('role', el.dataset.go ? 'link' : 'button');
    });
    new MutationObserver(fixA11y).observe(document.body, { childList: true, subtree: true }); fixA11y();
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target; if (!(el instanceof HTMLElement) || el.matches('button, a[href], input, textarea, select')) return;
      if (el.matches('[data-go], [data-act]')) { e.preventDefault(); el.click(); }
    });
    document.addEventListener('click', e => { const a = e.target.closest('[data-back]'); if (!a) return; e.preventDefault(); back(a.dataset.back || 'home'); });
    render(parse(), 'enter');
  }
  const rerender = () => R.cur && render(R.cur, 'same');

  /* ---------- 바텀시트 (끌어내려 닫기) ---------- */
  const SHEETS = [];
  function sheet(html, { cls = '', onClose } = {}) {
    const wrap = document.createElement('div'); wrap.className = 'sheet-wrap ' + cls;
    wrap.innerHTML = `<div class="sheet-dim" data-close></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grip" aria-hidden="true"></div><div class="sheet-body">${html}</div></div>`;
    document.body.appendChild(wrap); document.body.classList.add('sheet-open');
    // 안드로이드 뒤로가기: 시트가 열려 있으면 시트만 닫는다
    let popped = false; try { history.pushState({ d: ++R.depth, sheet: 1 }, ''); } catch (e) {}
    const onPop = e => { popped = true; e.stopImmediatePropagation(); close(); };
    SHEETS.push(onPop);
    const sh = $('.sheet', wrap);
    const close = () => { if (wrap.dataset.closing) return; wrap.dataset.closing = 1; wrap.classList.remove('in'); document.body.classList.remove('sheet-open'); SHEETS.splice(SHEETS.indexOf(onPop), 1); if (!popped) { R.skipPop = true; history.back(); } const done = () => { wrap.remove(); onClose && onClose(); }; reduce.matches ? done() : setTimeout(done, 280); };
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('in')));
    wrap.addEventListener('click', e => { if (e.target.closest('[data-close]') && !e.target.closest('[data-go]')) { e.preventDefault(); close(); } }); // 이동 링크는 go()가 시트를 정리
    let y0 = null, dy = 0;
    const grab = e => { if (sh.scrollTop > 0 && !e.target.closest('.sheet-grip')) return; y0 = e.clientY; dy = 0; sh.style.transition = 'none'; };
    sh.addEventListener('pointerdown', grab);
    addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sh.style.transform = `translateY(${dy}px)`; });
    addEventListener('pointerup', () => { if (y0 == null) return; y0 = null; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) close(); });
    const key = e => { if (e.key === 'Escape') { close(); removeEventListener('keydown', key); } }; addEventListener('keydown', key);
    setTimeout(() => { const f = $('button, a, input', sh); f && f.focus({ preventScroll: true }); }, 50);
    return { el: wrap, body: $('.sheet-body', wrap), close };
  }
  function toast(msg) { document.querySelectorAll('.toast').forEach(o => o.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, 2200); }

  /* ---------- 지도 (Leaflet + OpenStreetMap, 운영과 같은 출처) ---------- */
  let LF = null;
  function leaflet() {
    if (LF) return LF;
    LF = new Promise((ok, no) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(c);
      const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => ok(window.L); s.onerror = no; document.head.appendChild(s); });
    return LF;
  }
  async function map(el, places, { color = () => '#2b6cb0', onPick, center, zoom = 15, tiles = 'osm', pin = null, interactive = true } = {}) {
    const L = await leaflet();
    const m = L.map(el, { zoomControl: false, attributionControl: true, dragging: interactive, touchZoom: interactive, scrollWheelZoom: false, doubleClickZoom: interactive, keyboard: interactive }).setView(center || origin(), zoom);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, detectRetina: true, attribution: '© OpenStreetMap' }).addTo(m); // 고해상도 화면은 한 단계 자세한 타일(흐림 개선)
    const pts = places.filter(p => p.la != null);
    const marks = {};
    pts.forEach(p => { const mk = pin ? L.marker([p.la, p.lo], { icon: L.divIcon({ className: 'pin5', html: pin(p), iconSize: [34, 42], iconAnchor: [17, 40] }), keyboard: true, title: p.n }).addTo(m)
      : L.circleMarker([p.la, p.lo], { radius: 8, weight: 2, color: '#fff', fillColor: color(p), fillOpacity: 1 }).addTo(m); marks[p.i] = mk; mk.on('click', () => onPick && onPick(p)); });
    m._marks = marks;
    if (me) L.circleMarker(me, { radius: 7, weight: 3, color: '#fff', fillColor: '#1a73e8', fillOpacity: 1 }).addTo(m).bindTooltip('내 위치');
    const c = car(); if (c) L.marker([c.la, c.lo], { title: '내 차', icon: L.divIcon({ className: 'pin5', html: '<span class="carpin">🚗</span>', iconSize: [36, 36], iconAnchor: [18, 18] }) }).addTo(m);
    if (pts.length > 1 && !center) m.fitBounds(pts.map(p => [p.la, p.lo]), { padding: [36, 36], maxZoom: 16 });
    setTimeout(() => m.invalidateSize(), 120);
    return m;
  }

  /* ---------- 아이콘 (Lucide 스프라이트) ---------- */
  const SPRITE = (document.currentScript && document.currentScript.dataset.sprite) || '../vendor/lucide.svg';
  const ic = (name, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="${SPRITE}#${name}"/></svg>`;

  /* ---------- 네트워크 상태 ---------- */
  addEventListener('online', () => emit('net')); addEventListener('offline', () => emit('net'));
  /* ---------- 날짜 ---------- */
  const today = () => { const k = kst(); return `${k.mo + 1}월 ${k.d}일 (${'일월화수목금토'[k.wd]})`; };

  applyTheme(false); on('wx', () => applyTheme()); setInterval(() => applyTheme(), 60e3); document.addEventListener('visibilitychange', () => document.hidden || applyTheme());
  window.MG = { applyCfg, $, $$, esc, LS, tel, haptic, reduce, ready, get P() { return P; }, byId, byName, CATS, CAT_EN, CAT_ICON, get SEASON() { return season(); }, season, autoSeason, setSeason, setBg, isNight, autoNight, applyTheme, paintBars, QS, prefs, LANG, setLang, kst, DATA, refreshFromSheet, telOf, nearestParking, ORDER, TIP, ZORDER, BASES,
    st, save, origin, km, kmTo, fmtKm, walk, locate, setBase, get me() { return me; }, list, count, zones, navUrl, mapUrl,
    isFav, toggleFav, seen, favs, recents, car, saveCar, delCar, carNav, WMO, weather, get WX() { return WX; }, windNote, lite, get LITE() { return LITE; },
    GON, SKI, won, CAMS, SLOPE, slopeNow, setDemo, DEMO_KEYS: Object.keys(DEMO), get demoNow() { return demo; }, shuttle, SOS, medNear, transport, kids, TOPICS, REASONS, chatUnread, chatSeen, chatList, chatMsgs, chatPost, chatHide, chatBlock, chatSend, chatReport, chatDel, chatMe: CME, saveChatMe: saveMe, PROD, APP, KP, get CHAT() { return CHAT; }, ago, hm,
    on, emit, go, back, start, rerender, get route() { return R.cur; }, sheet, toast, leaflet, map, ic, today, mins, nowMin };
})();
