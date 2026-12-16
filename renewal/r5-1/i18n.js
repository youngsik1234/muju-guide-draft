/* R5 번역: 운영 앱과 같은 방식(한국어 문장 → en/zh 바꾸기). 가게 이름(.pn)은 그대로 둔다 */
(() => {
  const LANG = MG.LANG; document.documentElement.lang = LANG === 'zh' ? 'zh-Hans' : LANG;
  if (LANG === 'ko') return;
  const EXTRA = [
    ['무주 현장가이드', 'Muju On-site Guide', '无主现场指南'], ['비공식', 'Unofficial', '非官方'], ['본문으로 건너뛰기', 'Skip to content', '跳到正文'],
    ['홈', 'Home', '首页'], ['주변', 'Nearby', '周边'], ['지도', 'Map', '地图'], ['채팅', 'Chat', '聊天'], ['전체', 'All', '全部'],
    ['곤도라', 'Gondola', '缆车'], ['셔틀', 'Shuttle', '班车'], ['내 차', 'My car', '我的车'], ['주차장', 'Parking', '停车场'], ['웹캠', 'Webcam', '摄像头'], ['먹거리', 'Food', '美食'], ['렌탈', 'Rental', '租赁'], ['현장 채팅', 'Live chat', '现场聊天'],
    ['지금 무주', 'Muju now', '无主现在'], ['현장 상황', 'On-site status', '现场情况'], ['베이스 780m', 'Base 780m', '山下 780m'], ['설천봉 1,520m', 'Summit 1,520m', '雪川峰 1,520m'], ['설천봉 바람', 'Wind at summit', '雪川峰风速'],
    ['무주읍 셔틀 다음 출발', 'Next town shuttle', '下一班无主邑班车'], ['무주읍 → 리조트', 'Muju town → Resort', '无主邑 → 度假村'], ['리조트 → 무주읍', 'Resort → Muju town', '度假村 → 无主邑'], ['오늘 운행이 끝났어요', 'No more today', '今日已停运'],
    ['관광곤도라 운영시간', 'Gondola hours', '观光缆车运营时间'], ['운행 여부는 공식 공지 확인', 'Check official notice for operation', '运行与否请看官方公告'], ['하행 16:30', 'Last down 16:30', '下行 16:30'],
    ['리조트 단지 셔틀', 'Resort shuttle', '度假村内班车'], ['운행 시간', 'In service hours', '运行时间'], ['운행 안 함', 'Not running', '未运行'], ['운행 끝', 'Ended', '已结束'],
    ['시간표', 'Timetable', '时刻表'], ['예보', 'Forecast', '预报'], ['공식 안내', 'Official', '官方'], ['운영자 안내', 'Operator note', '运营者提示'], ['실시간', 'Live', '实时'],
    ['정해진 시간표', 'fixed timetable', '固定时刻表'], ['날씨 예보', 'weather forecast', '天气预报'], ['리조트 공식', 'resort official', '度假村官方'], ['앱 운영자 입력', 'app operator', '应用运营者'],
    ['겨울 무주 추천', 'Winter picks', '冬季推荐'], ['이번 계절 무주 추천', 'Seasonal picks', '本季推荐'], ['운영 중인 장소 데이터로 고른 묶음', 'Collections from our place data', '根据地点数据挑选'], ['주변 탐색', 'Explore nearby', '周边探索'],
    ['AI 연출 이미지', 'AI-generated image', 'AI生成图片'], ['배경: AI 연출 이미지', 'Background: AI image', '背景: AI图片'], ['현장 도구', 'Tools', '现场工具'], ['귀가·교통', 'Getting home', '回程交通'], ['아이와 함께', 'With kids', '亲子'], ['슬로프', 'Slopes', '雪道'], ['긴급 연락', 'Emergency', '紧急联系'],
    ['즐겨찾기', 'Saved', '收藏'], ['모두', 'All', '全部'], ['더 보기', 'more', '更多'], ['가까운 곳', 'Closest', '附近'], ['가까운 순', 'Nearest first', '由近到远'], ['리조트 안', 'In resort', '度假村内'], ['리조트 밖 · 인근', 'Outside resort', '度假村外·附近'],
    ['지도로 보기', 'View on map', '在地图查看'], ['기준', 'base', '为基准'], ['거리 기준', 'Distance from', '距离基准'], ['내 위치', 'My location', '我的位置'], ['위치 확인중', 'Location pending', '位置确认中'], ['건물 기준', 'Building-level', '按建筑'],
    ['길찾기', 'Directions', '导航'], ['전화', 'Call', '电话'], ['저장', 'Save', '收藏'], ['카카오맵', 'Kakao Map', 'Kakao地图'], ['공유', 'Share', '分享'], ['번호 없음', 'No phone', '无电话'], ['영업시간', 'Hours', '营业时间'], ['주소', 'Address', '地址'], ['위치', 'Location', '位置'], ['이 근처', 'Around here', '附近'],
    ['고도별 날씨', 'Weather by altitude', '分海拔天气'], ['시간별', 'Hourly', '逐小时'], ['베이스', 'Base', '山下'], ['설천봉', 'Summit', '雪川峰'], ['평균 바람', 'Wind', '平均风速'], ['돌풍', 'Gusts', '阵风'], ['해 뜨고 지는 시각', 'Sunrise / sunset', '日出 / 日落'], ['강함', 'Strong', '强'], ['보통', 'Normal', '一般'], ['지금', 'Now', '现在'],
    ['리조트 리프트권·렌탈 요금', 'Resort lift & rental prices', '度假村缆椅·租赁价格'], ['26/27 시즌', '26/27 season', '26/27 雪季'], ['아래 렌탈샵은 리조트 밖 가게라 요금이 가게마다 달라요.', 'Shops below are outside the resort; prices vary by shop.', '以下租赁店在度假村外，价格各不相同。'], ['리프트·렌탈 요금', 'Lift & rental prices', '缆椅·租赁价格'], ['리프트권', 'Lift tickets', '缆椅票'], ['장비 렌탈', 'Equipment rental', '装备租赁'], ['의류·헬멧', 'Clothing & helmet', '服装·头盔'], ['주중', 'Weekday', '平日'], ['주말', 'Weekend', '周末'], ['리프트만', 'Lift only', '仅缆椅'], ['스키곤도라 포함', 'Incl. ski gondola', '含滑雪缆车'], ['권종', 'Ticket', '票种'], ['대인', 'Adult', '成人'], ['소인', 'Child', '儿童'], ['장비 세트', 'Equipment set', '装备套装'], ['알아두세요', 'Good to know', '须知'], ['콘도 회원 요금 보기', 'Condo member prices', '公寓会员价格'], ['리조트 렌탈 문의', 'Resort rental contacts', '度假村租赁咨询'], ['주변 렌탈샵 보기', 'Rental shops nearby', '查看周边租赁店'], ['공식 요금 안내', 'Official price page', '官方价格说明'], ['스키 리프트권·렌탈 요금', 'Ski lift & rental prices', '缆椅票·租赁价格'], ['일반 요금', 'Regular', '一般价格'], ['정회원', 'Member', '正会员'], ['창립회원', 'Founding member', '创始会员'], ['부츠', 'Boots', '雪鞋'], ['폴', 'Poles', '雪杖'], ['보드 데크', 'Board deck', '单板'], ['할인', 'Discounts', '优惠'],
    ['이용 시간', 'Hours', '运营时间'], ['요금', 'Fares', '票价'], ['관련 공지', 'Related notices', '相关公告'], ['예약하기 (공식)', 'Book (official)', '预约(官方)'], ['관광곤도라', 'Tourist gondola', '观光缆车'],
    ['셔틀버스', 'Shuttle bus', '班车'], ['무주읍 ↔ 리조트', 'Town ↔ Resort', '无主邑 ↔ 度假村'], ['다음 출발', 'Next departure', '下一班'], ['오늘 시간표', "Today's timetable", '今日时刻表'], ['출발 시각만 공개돼 있어요', 'Departure times only', '仅公布出发时间'],
    ['출발함', 'Departed', '已出发'], ['다음 차', 'Next bus', '下一班'], ['예정', 'Scheduled', '计划'], ['곧 출발', 'Soon', '即将出发'], ['정류장별 도착 시각은 공식 자료에 없어서 표시하지 않아요.', 'Stop-by-stop arrival times are not published, so we do not show them.', '官方未公布各站到达时间，因此不显示。'],
    ['실시간 웹캠', 'Live webcams', '实时摄像头'], ['공식 카메라', 'Official camera', '官方摄像头'], ['웹캠 전체 보기', 'All webcams', '查看全部摄像头'], ['슬로프 현황', 'Slope status', '雪道状况'], ['공지사항', 'Notices', '公告'], ['리조트 공식 공지', 'Official resort notices', '度假村官方公告'],
    ['내 차 위치', 'My car', '我的车位置'], ['지금 위치를 내 차로 저장', 'Save this spot as my car', '把当前位置存为我的车'], ['내 차로 길안내', 'Navigate to my car', '导航到我的车'], ['다시 저장', 'Save again', '重新保存'], ['지우기', 'Delete', '删除'], ['취소', 'Cancel', '取消'], ['가까운 주차장', 'Nearby parking', '附近停车场'],
    ['119 응급', '119 Emergency', '119 急救'], ['누르면 바로 전화해요', 'Tap to call', '点击直接拨打'], ['가까운 약국·병원', 'Nearby pharmacy·clinic', '附近药店·医院'], ['부르기', 'Call a ride', '叫车'], ['버스·기차', 'Bus·Train', '巴士·火车'], ['길안내', 'Route', '导航'],
    ['미아 예방', 'Lost child prevention', '防走失'], ['리조트', 'Resort', '度假村'], ['찾기', 'Find', '查找'], ['현장 도움', 'On-site help', '现场帮助'], ['설정', 'Settings', '设置'], ['언어', 'Language', '语言'], ['계절·배경', 'Season·Background', '季节·背景'], ['이 시안에 대해', 'About this draft', '关于此方案'],
    ['계절', 'Season', '季节'], ['자동', 'Auto', '自动'], ['낮', 'Day', '白天'], ['밤', 'Night', '夜晚'], ['배경 시간', 'Background time', '背景时间'], ['배경 사진 고르기', 'Pick a background', '选择背景'], ['모두 자동으로 되돌리기', 'Reset all to auto', '全部恢复自动'], ['언어·계절·배경', 'Language·Season·Background', '语言·季节·背景'], ['오늘', 'Today', '今天'], ['언어·계절·테마', 'Language·Season·Theme', '语言·季节·主题'], ['계절·화면 테마', 'Season & theme', '季节·主题'], ['화면 테마', 'Theme', '主题'], ['낮 화면', 'Day', '白天'], ['밤 화면', 'Night', '夜间'], ['AI 연출 배경', 'AI background', 'AI背景'], ['리조트 베이스 780m', 'Resort base 780m', '度假村山下 780m'], ['시간별', 'Hourly', '逐时'], ['출발 예정', 'scheduled', '预计发车'], ['오늘 운행 끝', 'Done for today', '今日已停运'], ['바람 보통', 'Calm wind', '风力一般'], ['바람 강함', 'Strong wind', '风大'], ['확인 중', 'Checking', '确认中'], ['설천봉 날씨·바람', 'Summit weather & wind', '雪川峰天气·风'], ['이용자 글', 'User post', '用户留言'], ['현장 채팅', 'Live chat', '现场聊天'], ['주차·곤도라·셔틀 상황을 물어보세요', 'Ask about parking, gondola, shuttle', '询问停车·缆车·班车情况'], ['앱 전체 색과 배경이 함께 바뀌어요', 'Changes app colors and background', '应用颜色与背景一起变化'], ['버튼 순서·추천·배경 사진이 바뀌어요', 'Changes order, picks and photo', '更改顺序·推荐·背景'], ['R5.1 시안', 'R5.1 draft', 'R5.1 方案'], ['비공식', 'Unofficial', '非官方'], ['날씨 자세히', 'Weather details', '天气详情'], ['낮·밤 화면 바꾸기', 'Switch day/night', '切换昼夜'],
    ['검색', 'Search', '搜索'], ['최근 본 곳', 'Recently viewed', '最近浏览'], ['무엇을 찾으세요?', 'What are you looking for?', '要找什么?'], ['저장한 곳', 'Saved places', '已收藏'], ['아직 저장한 곳이 없어요', 'Nothing saved yet', '还没有收藏'],
    ['봄', 'Spring', '春'], ['여름', 'Summer', '夏'], ['가을', 'Autumn', '秋'], ['겨울', 'Winter', '冬'], ['주변 명소', 'Sights nearby', '周边景点'], ['추천', 'Picks', '推荐'], ['렌탈샵', 'Rental shops', '租赁店'], ['편의점', 'Store', '便利店'],
    ['인터넷 연결이 끊겼어요. 저장된 정보만 보여요.', 'You are offline. Showing saved info.', '网络已断开，仅显示已保存信息。'], ['맨 위로', 'Top', '回到顶部'], ['다시 시도', 'Retry', '重试'], ['가게·시설 이름, 종류로 찾기', 'Search places by name or type', '按名称或类型搜索'],
  ];
  const MORE = [
    ['날씨', 'Weather', '天气'], ['눈', 'Snow', '雪'], ['이슬비', 'Drizzle', '毛毛雨'], ['구름 조금', 'Partly cloudy', '少云'], ['흐림', 'Cloudy', '阴'], ['안개', 'Fog', '雾'], ['비', 'Rain', '雨'], ['소나기', 'Showers', '阵雨'], ['눈보라', 'Snow showers', '阵雪'], ['뇌우', 'Thunderstorm', '雷雨'], ['맑음', 'Clear', '晴'],
    ['단지순환', 'Resort loop', '园区循环'], ['솔마을', 'Sol village', '松村'], ['꽃마을', 'Flower village', '花村'], ['2026 시즌', '2026 season', '2026季'], ['한국어', '한국어', '한국어'], ['즐겨찾기·최근 본 곳', 'Saved · recently viewed', '收藏·最近浏览'],
    ['이 휴대폰에만 저장돼요. 운영 앱에서 별표한 곳도 가져왔어요.', 'Stored on this phone only. Stars from the live app were imported.', '只保存在本机。已导入正式版应用中的星标。'],
    ['자동: 한국 시간 기준 지금은', 'Auto: by Korea time it is now', '自动: 按韩国时间现在是'], ['이에요.', '.', '。'],
    ['이 앱이 직접 확인하는 정보와 공식 화면으로 연결하는 정보를 나눠 보여줘요.', 'Separates info this app checks itself from info linked to official pages.', '区分本应用直接确认的信息和链接到官方页面的信息。'],
    ['운영시간·요금 (공식 안내 2026-12-07)', 'Hours & fares (official, 2026-12-07)', '运营时间·票价(官方 2026-12-07)'], ['리조트 공지 자동 확인', 'Resort notices, auto-checked', '自动查看度假村公告'], ['슬로프 오픈 현황', 'Open slopes', '雪道开放情况'], ['리조트가 직접 갱신', 'Updated by the resort', '由度假村更新'], ['설천·만선·설천봉', 'Seolcheon · Manseon · summit', '雪川·万善·雪川峰'],
    ['슬로프·리프트 운행 현황은 이 앱이 직접 받지 못해요. 잘못된 정보를 보여주지 않도록 공식 화면으로 연결해요.', "This app can't receive live slope/lift status, so it links to the official page instead of guessing.", '本应用无法直接获取雪道·缆车运行情况，为避免错误信息，链接到官方页面。'],
    ['산 위 바람은 보통 수준이에요.', 'Summit wind is moderate.', '山上风力一般。'], ['산 위 바람이 강해요. 곤도라가 멈출 수 있어 공식 공지를 확인하세요.', 'Strong summit wind. The gondola may stop—check official notices.', '山上风大，缆车可能停运，请查看官方公告。'],
    ['스키 시즌이에요', "It's ski season", '滑雪季到了'], ['곤도라·렌탈·주차장을 앞에 뒀어요. 누르면 가까운 곳부터 보여드려요.', 'Gondola, rental and parking come first. Tap to see the closest.', '缆车·租赁·停车场放在前面，点击显示最近的。'],
    ['봄 산행 시즌이에요', 'Spring hiking season', '春季登山季'], ['곤도라로 설천봉에 오른 뒤 향적봉까지 걸어갈 수 있어요(약 20~30분).', 'Ride the gondola up, then walk to Hyangjeokbong (~20–30 min).', '乘缆车上雪川峰后可步行至香积峰(约20~30分钟)。'],
    ['시원한 덕유산 여름', 'Cool Deogyusan summer', '凉爽的德裕山夏天'], ['산 위는 아래보다 훨씬 서늘해요. 겉옷을 챙기세요.', "It's much cooler up top. Bring a jacket.", '山上比山下凉很多，请带外套。'], ['단풍 시즌이에요', 'Autumn foliage season', '红叶季'], ['곤도라와 산책로가 붐벼요. 이른 시간 방문을 추천해요.', 'Gondola and trails get busy. Go early.', '缆车和步道很拥挤，建议早点去。'],
    ['리조트와 관계없는 비공식 안내예요. 영업시간·요금은 바뀔 수 있으니 방문 전 전화로 확인해 주세요. 배경 사진은 AI로 만든 분위기 이미지로, 실제 리조트 사진이 아니에요.', 'Unofficial guide, not affiliated with the resort. Hours and prices may change—call before visiting. Background photos are AI mood images, not real resort photos.', '与度假村无关的非官方指南。营业时间·价格可能变动，请事先电话确认。背景照片为AI氛围图，并非度假村实拍。'],
    ['택시·대리운전 모두 앱에서', 'Taxi & driver service in the app', '出租车·代驾均可在应用中'], ['일부 웹캠은 휴대폰에서 열리지 않을 수 있어요(리조트 홈페이지 사정).', "Some webcams may not open on phones (resort website).", '部分摄像头在手机上可能打不开(度假村网站原因)。'],
    ['리조트가 직접 갱신하는 정보라 이 앱에서 대신 보여주지 않아요.', "The resort updates this itself, so we don't copy it here.", '该信息由度假村直接更新，本应用不代为显示。'],
    ['수유실·기저귀 교환대 위치는 리조트 안내데스크에 확인해 주세요. (공식 위치 정보가 아직 없어요)', 'Ask the resort info desk for nursing rooms and changing tables (no official location data yet).', '哺乳室·尿布台位置请咨询度假村服务台(暂无官方位置信息)。'],
    ['무주 덕유산 리조트', 'Muju Deogyusan Resort', '无主德裕山度假村'], ['중요한 것부터', 'most important first', '重要信息优先'], ['설천봉 1,520m', 'Summit 1,520m', '雪川峰 1,520m'], ['정상 바람', 'Summit wind', '山顶风速'],
    ['운행 여부는 공식 공지 확인', 'check official notices', '运行请看官方公告'], ['설천봉 바람 보통', 'Summit wind: normal', '雪川峰风速: 一般'], ['설천봉 바람 강함', 'Summit wind: strong', '雪川峰风速: 强'], ['리조트 공지', 'Resort notice', '度假村公告'],
    ['앱 운영자 입력', 'app operator', '应用运营者'], ['슬로프·리프트 실시간 현황은 공식 화면에서 확인해요.', 'Check live slope & lift status on the official page.', '雪道·缆车实时状况请看官方页面。'],
    ['국밥·찌개·칼국수·순두부', 'Soups & stews', '汤饭·炖菜·刀削面·豆腐'], ['눈 오는 날, 뜨끈한 한 그릇', 'A hot bowl on a snowy day', '下雪天来一碗热汤'], ['곤도라 타고 설천봉으로', 'Up to the summit by gondola', '乘缆车上雪川峰'], ['매표소·탑승장·정상', 'Tickets · boarding · summit', '售票·乘车·山顶'],
    ['장비는 가까운 곳에서', 'Rent gear nearby', '就近租装备'], ['스키·보드 렌탈샵', 'Ski & board rentals', '滑雪板租赁'], ['리조트 안에서 커피 한 잔', 'Coffee inside the resort', '度假村内喝咖啡'], ['걸어서 갈 수 있는 카페', 'Cafés within walking distance', '步行可达的咖啡馆'],
    ['아이와 눈놀이', 'Snow fun with kids', '带孩子玩雪'], ['눈썰매장·스키학교·어린이나라', 'Sled hill · ski school · kids land', '雪橇场·滑雪学校·儿童乐园'], ['오늘 밤 머무는 곳', 'Where to stay tonight', '今晚住哪里'], ['체크인·호텔·콘도', 'Check-in · hotels · condos', '入住·酒店·公寓'],
    ['구천동 계곡 따라', 'Along Gucheondong Valley', '沿九千洞溪谷'], ['계곡·폭포·백련사', 'Valley · falls · Baengnyeonsa', '溪谷·瀑布·白莲寺'], ['덕유산 능선 산책', 'Deogyusan ridge walk', '德裕山山脊散步'], ['산책로·설천봉·향적봉', 'Trails · summits', '步道·雪川峰·香积峰'],
    ['즐겨찾기·최근', 'Saved · recent', '收藏·最近'], ['스키 시즌이에요', "It's ski season", '滑雪季到了'], ['리조트 베이스 · 780m', 'Resort base · 780m', '度假村山下 · 780m'], ['설천봉 · 1,520m', 'Seolcheonbong · 1,520m', '雪川峰 · 1,520m'],
    ['베이스와 설천봉은 기온과 바람이 크게 달라요.', 'Temperature and wind differ a lot between base and summit.', '山下和山顶的气温与风差别很大。'], ['곤도라 운행에 영향', 'Affects gondola operation', '影响缆车运行'],
    ['동계 시즌 · 11월 27일 ~ 동계 폐장일', 'Winter season · Nov 27 ~ season end', '冬季 · 11月27日 ~ 冬季闭场'], ['하행은 16:30까지', 'Last ride down 16:30', '下行至16:30'], ['스키곤도라는 09:30부터 운행해요. 다른 시기 이용시간은 공식 안내를 확인하세요.', 'Ski gondola from 09:30. Check official info for other periods.', '滑雪缆车09:30起运行。其他时期请看官方说明。'],
    ['왕복', 'Round trip', '往返'], ['편도', 'One way', '单程'], ['2026 시즌 공식 안내 기준 시간표예요.', 'Timetable based on the official 2026 season notice.', '基于2026季官方公告的时刻表。'], ['관광안내소 위 P1 주차장 출발', 'Departs P1 lot above the tourist info center', '从游客中心上方P1停车场出发'],
    ['시간표는 바뀔 수 있어요. 2026년 시즌 공식 안내 기준.', 'Timetable may change. Based on official 2026 season notice.', '时刻表可能变动。依据2026季官方公告。'], ['만선하우스 · 티롤사거리 · 설천하우스 · 웰컴센터 뒤에서 타요', 'Board at Manseon House · Tirol junction · Seolcheon House · behind Welcome Center', '在万善楼·蒂罗尔路口·雪川楼·欢迎中心后乘车'],
    ['리조트 공식 웹캠으로 연결해요. 새 창으로 열려요.', 'Opens the official resort webcams in a new window.', '连接度假村官方摄像头，在新窗口打开。'], ['설천봉 포함 · 리조트 공식', 'incl. summit · official', '含雪川峰 · 官方'], ['리프트·슬로프 운영 · 리조트 공식', 'Lifts & slopes · official', '缆车·雪道运营 · 官方'],
    ['오픈한 슬로프는', 'Open slopes:', '开放的雪道'], ['공식 화면에서 확인해요', 'check the official page', '请看官方页面'], ['공식 슬로프 현황 열기', 'Open official slope status', '打开官方雪道状况'], ['휴장·야간 운영 공지', 'Closure & night notices', '停业·夜场公告'], ['웹캠으로 눈 상태 보기', 'Check snow on webcams', '用摄像头看雪况'], ['슬로프 근처 시설', 'Near the slopes', '雪道附近设施'],
    ['리조트 홈페이지 공지를 자동으로 확인해요.', 'Checks resort website notices automatically.', '自动查看度假村网站公告。'], ['리조트 공지 전체 보기', 'All resort notices', '查看全部度假村公告'], ['여기서 바로', 'Right here', '在这里查看'], ['공식 화면에서', 'On official pages', '在官方页面'], ['고도별 날씨·바람', 'Weather & wind by altitude', '分海拔天气·风'],
    ['주차한 곳을', 'Save where', '要保存'], ['저장해 둘까요?', 'you parked?', '停车位置吗?'], ['차 옆에서 저장하면 돌아올 때 길안내를 받을 수 있어요. 위치는 이 휴대폰에만 저장돼요.', 'Save next to your car to get directions back later. Stored on this phone only.', '在车旁保存，回来时可导航。只保存在本机。'],
    ['누르면 바로 전화해요', 'Tap to call now', '点击立即拨打'], ['리조트 의무실', 'Resort clinic', '度假村医务室'], ['스키 패트롤', 'Ski patrol', '滑雪巡逻队'], ['리조트 대표번호 (분실물·안내)', 'Resort main line (lost & found)', '度假村总机(失物·咨询)'], ['셔틀 문의', 'Shuttle info', '班车咨询'],
    ['아이를 잃어버렸다면', 'If your child is lost', '孩子走失时'], ['가까운 매표소나 하우스 안내데스크, 패트롤에 바로 알려주세요.', 'Tell the nearest ticket office, info desk or patrol right away.', '请立即告知最近的售票处、服务台或巡逻队。'], ['미아 예방 안내 보기', 'Lost-child tips', '查看防走失指南'],
    ['택시·대리운전·버스·기차를 한곳에.', 'Taxi, designated driver, bus and train in one place.', '出租车·代驾·巴士·火车一站式。'], ['리조트 안은 택시가 적어 오래 걸릴 수 있어요. 늦은 밤에는 미리 부르세요.', 'Few taxis inside the resort. Call early at night.', '度假村内出租车少，夜间请提前叫车。'], ['시외버스 시간표·예매', 'Intercity bus times & tickets', '长途巴士时刻·购票'], ['무주읍 무료 셔틀', 'Free town shuttle', '无主邑免费班车'],
    ['이 휴대폰에만 저장돼요.', 'Stored on this phone only.', '只保存在本机。'], ['운영 앱에서 별표한 곳도 가져왔어요.', 'Stars from the live app were imported.', '已导入正式版应用中的星标。'], ['장소의 하트를 눌러 보세요', 'Tap the heart on a place', '点地点上的爱心'], ['주변 탐색하기', 'Explore nearby', '探索周边'], ['장소의 하트를 누르면 여기에 모여요.', 'Places you heart show up here.', '点爱心的地点会显示在这里。'],
    ['사진은 분위기를 위한 AI 연출 이미지예요', 'Photos are AI mood images', '照片为营造氛围的AI图片'], ['겨울 추천', 'Winter picks', '冬季推荐'], ['봄 추천', 'Spring picks', '春季推荐'], ['여름 추천', 'Summer picks', '夏季推荐'], ['가을 추천', 'Autumn picks', '秋季推荐'], ['리조트 밖 · 계곡과 사찰', 'Outside · valleys & temples', '度假村外 · 溪谷与寺庙'],
    ['무주 현장가이드의 모든 기능이에요.', 'Every feature of the guide.', '指南的全部功能。'], ['데이터 출처·AI 이미지 안내', 'Data sources & AI images', '数据来源·AI图片说明'], ['리조트와 관계없는 비공식 안내예요.', 'Unofficial guide, not affiliated with the resort.', '与度假村无关的非官方指南。'],
    ['선택한 값은 이 휴대폰에 저장돼요.', 'Choices are saved on this phone.', '选择保存在本机。'], ['버튼 순서·추천·배경이 바뀌어요', 'Changes button order, picks and background', '改变按钮顺序·推荐·背景'], ['자동은 해 뜨고 지는 시각 기준', 'Auto follows sunrise/sunset', '自动按日出日落'],
    ['운영 앱의 배경 사진 원본을 그대로 써요. 봄·여름·가을의 밤 사진은 아직 없어 낮 사진에 저녁 톤을 입혀 보여줘요.', 'Uses the live app\'s original backgrounds. Spring/summer/autumn night photos don\'t exist yet, so the day photo gets an evening tone.', '使用正式版应用原背景。春夏秋尚无夜景照片，以白天照片加暮色显示。'],
    ['낮 배경과 겨울 밤 배경은 운영 앱 원본 그대로예요. 봄·여름·가을 밤 배경은 원본과 같은 구도로 새로 만든 AI 이미지예요.', 'Day and winter-night backgrounds are the live app originals. Spring/summer/autumn night backgrounds are new AI images with the same composition.', '白天及冬夜背景为正式版原图。春夏秋夜景为相同构图新生成的AI图片。'], ['봄 밤', 'Spring night', '春·夜晚'], ['여름 밤', 'Summer night', '夏·夜晚'], ['가을 밤', 'Autumn night', '秋·夜晚'], ['봄 낮', 'Spring day', '春·白天'], ['여름 낮', 'Summer day', '夏·白天'], ['가을 낮', 'Autumn day', '秋·白天'], ['겨울 낮', 'Winter day', '冬·白天'], ['겨울 밤', 'Winter night', '冬·夜晚'], ['직접 선택', 'manual', '手动'],
    ['시안 비교 화면으로', 'Back to draft comparison', '返回方案对比'], ['시안 화면이에요. 글 목록은 실제 현장 채팅을 읽어 오지만, 여기서 쓴 글·신고·차단은', 'This is a draft. Posts are read from the real chat, but what you post, report or block here is', '这是方案画面。帖子读取自真实聊天，但在这里发帖·举报·屏蔽'],
    ['이 휴대폰에서만', 'visible only on this phone', '仅在本机'], ['보여요. 글은 24시간 뒤 사라져요.', '. Posts disappear after 24 hours.', '可见。帖子24小时后消失。'], ['아직 올라온 글이 없어요', 'No posts yet', '还没有帖子'], ['지금 현장 상황을 처음으로 물어보세요', 'Be the first to ask about conditions', '来第一个询问现场情况吧'], ['현장 상황을 물어보세요', 'Ask about conditions', '询问现场情况'],
    ['주차', 'Parking', '停车'], ['기타', 'Other', '其他'], ['오늘 운행이 끝났어요', 'Done for today', '今日已停运'], ['산 위 바람은 보통 수준이에요.', 'Summit wind is moderate.', '山上风力一般。'], ['예보값이라 실제 운행과 다를 수 있어요.', 'Forecast values may differ from actual operation.', '预报值可能与实际运行不同。'],
    ['겨울 놀거리부터 보여드려요.', 'Winter activities first.', '先显示冬季活动。'], ['이번 계절 놀거리부터 보여드려요.', 'This season first.', '先显示本季活动。'], ['겨울에 아이랑', 'Winter with kids', '冬季亲子'], ['봄·여름·가을에 아이랑', 'Spring–autumn with kids', '春夏秋亲子'], ['아이가 다쳤을 때', 'If your child is hurt', '孩子受伤时'],
    ['운영 앱의 기능·데이터·배경을 그대로 두고 화면만 새로 설계한 비교용 시안이에요.', 'A comparison draft: same features, data and backgrounds as the live app, redesigned screens.', '保留正式版功能·数据·背景，仅重新设计画面的对比方案。'], ['R5 최종 후보 시안', 'R5 final candidate draft', 'R5 最终候选方案'],
    ['장소 351곳', '351 places', '351处地点'], ['시트 최신 정보', 'latest sheet data', '表格最新信息'], ['기본 데이터', 'built-in data', '基本数据'], ['가까운 약국·병원', 'Nearby pharmacy·clinic', '附近药店·医院'], ['검색어', 'Search term', '搜索词'], ['메모', 'Memo', '备忘'], ['주제', 'Topic', '主题'], ['메시지', 'Message', '消息'],
  ];
  const DAY = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] }, KD = '일월화수목금토', MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const M = new Map(); const add = L => L.forEach(r => { const t = LANG === 'en' ? r[1] : r[2]; if (r[0] && t && !M.has(r[0])) M.set(r[0], t); });
  const T = k => M.get(k);
  const EN = LANG === 'en';
  const RX = [
    [/^(\d+)월 (\d+)일 \((.)\)(?: 기준)?$/, (_, m, d, w) => EN ? `${MON[m - 1]} ${d} (${DAY.en[KD.indexOf(w)]})` : `${m}月${d}日 (${DAY.zh[KD.indexOf(w)]})`],
    [/^체감 (-?\d+°)$/, (_, a) => (EN ? 'Feels ' : '体感 ') + a], [/^최저 (-?\d+°) \/ 최고 (-?\d+°)$/, (_, a, b) => EN ? `Low ${a} / High ${b}` : `最低 ${a} / 最高 ${b}`],
    [/^(\d+)시$/, (_, h) => EN ? h + ':00' : h + '时'], [/^걸어서 (\d+)분$/, (_, n) => EN ? `${n} min walk` : `步行${n}分钟`], [/^차로 (?:약 )?(\d+)분$/, (_, n) => EN ? `${n} min drive` : `车程${n}分钟`],
    [/^약 (\d+)분$/, (_, n) => EN ? `~${n} min` : `约${n}分钟`], [/^약 (\d+)분 간격$/, (_, n) => EN ? `every ~${n} min` : `约${n}分钟一班`], [/^(\d+)분 뒤$/, (_, n) => EN ? `in ${n} min` : `${n}分钟后`], [/^(\d+)분 전$/, (_, n) => EN ? `${n} min ago` : `${n}分钟前`],
    [/^(\d+)곳$/, (_, n) => EN ? n : n + '处'], [/^(\d+)곳 더 보기$/, (_, n) => EN ? `${n} more` : `再看${n}处`], [/^전체 (\d+)곳$/, (_, n) => EN ? `All ${n}` : `全部${n}处`], [/^모두 (\d+)$/, (_, n) => EN ? `All ${n}` : `全部${n}`],
    [/^대인 ([\d,]+)원$/, (_, n) => EN ? `Adult ₩${n}` : `成人 ${n}韩元`], [/^소인 ([\d,]+)원$/, (_, n) => EN ? `Child ₩${n}` : `儿童 ${n}韩元`], [/^돌풍 (\d+)m\/s$/, (_, n) => EN ? `Gusts ${n}m/s` : `阵风 ${n}m/s`],
    [/^내일 첫차 ([\d:]+) \(시간표 기준\)$/, (_, t) => EN ? `First bus tomorrow ${t} (timetable)` : `明天首班 ${t} (按时刻表)`], [/^(\d)코스([^·]*)$/, (_, n, r) => (EN ? `Route ${n}` : `${n}号线`) + (r ? ' ' + (T(r.trim()) || r.trim()) : '')],
    [/^셔틀 문의 ([\d-]+)$/, (_, t) => (EN ? 'Shuttle info ' : '班车咨询 ') + t], [/^(.+)에서 가까운 순$/, (_, z) => EN ? `Nearest to ${T(z) || z}` : `距${T(z) || z}由近到远`], [/^(.+) 기준$/, (_, z) => T(z) ? (EN ? `from ${T(z)}` : `以${T(z)}为基准`) : null],
    [/^(.+)에서 ([\d.]+k?m)$/, (_, z, d) => T(z) ? (EN ? `${d} from ${T(z)}` : `距${T(z)} ${d}`) : null], [/^Open-Meteo 예보 ([\d:]+) 기준$/, (_, t) => EN ? `Open-Meteo forecast as of ${t}` : `Open-Meteo 预报 ${t}`], [/^고도 차이 약 (\d+)°$/, (_, n) => EN ? `~${n}° altitude difference` : `海拔温差约${n}°`],
    [/^최저 (-?\d+°)$/, (_, a) => (EN ? 'Low ' : '最低 ') + a], [/^최고 (-?\d+°)$/, (_, a) => (EN ? 'High ' : '最高 ') + a], [/^공식 안내 ([\d-]+) 확인$/, (_, d) => EN ? `Official info checked ${d}` : `官方信息 ${d} 确认`], [/^장소 (\d+)곳$/, (_, n) => EN ? `${n} places` : `${n}处地点`],
    [/^베이스보다 (\d+)° (낮아요|높아요)$/, (_, n, d) => EN ? `${n}° ${d === '낮아요' ? 'colder' : 'warmer'} than base` : `比山下${d === '낮아요' ? '低' : '高'}${n}°`],
    [/^최근 24시간 글 (\d+)개$/, (_, n) => EN ? `${n} posts in 24h` : `24小时内${n}条`],
    [/^(?:(\d+)시간 )?(\d+)분 뒤 · 시간표 기준 \(실시간 위치 아님\)$/, (_, h, n) => EN ? `in ${h ? h + 'h ' : ''}${n} min · timetable (not live)` : `${h ? h + '小时' : ''}${n}分钟后 · 按时刻表(非实时)`],
    [/^무주읍 셔틀 · (.+)$/, (_, r) => (EN ? 'Town shuttle · ' : '无主邑班车 · ') + (T(r) || r)],
    [/^([\d:]+)출발 예정$/, (_, t) => t + (EN ? ' scheduled' : ' 预计发车')],
    [/^매일 (.+)$/, (_, t) => (EN ? 'Daily ' : '每天 ') + t], [/^(.+) 휴무$/, (_, t) => (EN ? 'Closed ' : '休息 ') + t],
    [/^(.+) \((\d+)\)$/, (_, a, n) => T(a) ? `${T(a)} (${n})` : null],
  ];
  const seg = x => { const k = x.trim(); if (!k || !/[가-힣]/.test(k)) return x; const pre = x.match(/^\s*/)[0], post = x.match(/\s*$/)[0];
    let t = T(k); if (!t) for (const [r, f] of RX) { const m = k.match(r); if (m) { t = f(...m); if (t) break; } } return t ? pre + t + post : x; };
  const tr = s => { const w = seg(s); if (w !== s) return w; return s.split(/( · | — | \/ |, )/).map((p, i) => i % 2 ? p : seg(p)).join(''); };
  let ready = false;
  const SKIP = '.pn, script, style, .leaflet-container, .bub';
  function walk(root) {
    if (!ready || !root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => /[가-힣]/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(SKIP)) ? 1 : 2 });
    const L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(n => { const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; });
    (root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label]') : []).forEach(e => ['placeholder', 'aria-label'].forEach(a => { const v = e.getAttribute(a); if (v && /[가-힣]/.test(v) && !e.closest('.pn')) e.setAttribute(a, tr(v)); }));
  }
  fetch('i18n-base.json').then(r => r.json()).then(B => { add(EXTRA); add(MORE); add(B); ready = true; walk(document.body); document.title = tr(document.title); })
    .catch(() => { add(EXTRA); add(MORE); ready = true; walk(document.body); });
  let q = false; new MutationObserver(() => { if (q) return; q = true; Promise.resolve().then(() => { q = false; walk(document.body); }); }).observe(document.body, { childList: true, subtree: true, characterData: false }); // 화면에 그려지기 전에 번역(깜빡임 없음)
  MG.tr = s => ready ? tr(s) : s;
})();
