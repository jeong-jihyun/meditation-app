// 앱에서 쓰는 고정 데이터: 배경음, 명상 분류, 시간 선택지, 테마

// 목소리 파일은 jsDelivr CDN에서 가져온다 (GitHub 저장소 audio 폴더)
export const CDN = "https://cdn.jsdelivr.net/gh/jeong-jihyun/meditation-app@main/audio/";
const WM = "https://upload.wikimedia.org/wikipedia/commons/transcoded/";

export const BG = {
  none: { label: "배경음 없음", short: "없음", icon: '<path d="M5 5l14 14"/><circle cx="12" cy="12" r="8"/>' },
  forest: {
    label: "숲속 새소리", short: "숲", credit: "De Auditieve Dienst (CC BY-SA 3.0)",
    src: WM + "8/8e/Birds_in_mixed_forest.wav/Birds_in_mixed_forest.wav.mp3",
    icon: '<path d="M12 3c4 3 6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 2-7 6-10z"/><path d="M12 21V9M12 13l-3-2.5M12 16l3-2.5"/>',
  },
  rain: {
    label: "창가의 빗소리", short: "빗소리", credit: "cori (퍼블릭 도메인)",
    src: WM + "4/41/Rain_against_the_window.ogg/Rain_against_the_window.ogg.mp3",
    icon: '<path d="M7 15a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17 15"/><path d="M9 17.5l-1 2.5M13 17.5l-1 2.5M17 17.5l-1 2.5"/>',
  },
  ocean: {
    label: "파도 소리", short: "파도", credit: "Luftrum (CC BY 3.0)",
    src: WM + "f/f1/Oceanwavescrushing.ogg/Oceanwavescrushing.ogg.mp3",
    icon: '<path d="M3 9.5c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M3 14c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M3 18.5c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5"/>',
  },
  bowl: {
    label: "싱잉볼", short: "싱잉볼", credit: "Юкатан (CC BY-SA 3.0)",
    src: WM + "e/e5/Singing_bowl.ogg/Singing_bowl.ogg.mp3",
    icon: '<path d="M3.5 11h17a8.5 7 0 0 1-17 0z"/><path d="M8 20h8"/><path d="M15.5 6.5l3.5-3"/>',
  },
  fire: {
    label: "타닥타닥 모닥불", short: "모닥불", credit: "Glaneur de sons (CC BY 3.0)",
    src: WM + "b/b1/Campfire_sound_ambience.ogg/Campfire_sound_ambience.ogg.mp3",
    icon: '<path d="M12 3c3 4 5 6 5 9.5a5 5 0 0 1-10 0c0-2 1-3.3 2-4.3 0 2 1 3 2 3 0-3 0-5 1-8.2z"/>',
  },
  stream: {
    label: "숲속 시냇물", short: "시냇물", credit: "Onegoodtune (CC BY-SA 3.0)",
    src: WM + "8/88/Brook.ogg/Brook.ogg.mp3",
    icon: '<path d="M4 8c3 0 3 3 6 3s3-3 6-3 3 3 4 3M4 14c3 0 3 3 6 3s3-3 6-3 3 3 4 3"/>',
  },
  wind: {
    label: "바람 소리", short: "바람", credit: "Tvabutzku1234 (CC0)",
    src: WM + "2/2d/Howling_wind.ogg/Howling_wind.ogg.mp3",
    icon: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3"/>',
  },
  crickets: {
    label: "저녁 연못의 풀벌레", short: "풀벌레", credit: "Glaneur de sons (CC BY 3.0)",
    src: WM + "f/fe/Nature_sounds_ambience_in_a_Dordogne_pond.ogg/Nature_sounds_ambience_in_a_Dordogne_pond.ogg.mp3",
    icon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  },
  thunder: {
    label: "먼 천둥과 숲속 비", short: "천둥비", credit: "kvgarlic (CC0)",
    src: WM + "b/b6/Light_Rain_Distant_Thunder_July_5th_2016.wav/Light_Rain_Distant_Thunder_July_5th_2016.wav.mp3",
    icon: '<path d="M7 14a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17 14"/><path d="M12.5 12l-2 3.5h3l-2 3.5"/>',
  },
  bell: {
    label: "산사의 범종", short: "범종", credit: "Jnn (CC BY 2.1 JP)",
    src: WM + "3/33/Bonsyou5599.ogg/Bonsyou5599.ogg.mp3",
    icon: '<path d="M12 3v2M7 17V11a5 5 0 0 1 10 0v6"/><path d="M5 17h14M10.5 20h3"/>',
  },
  waterfall: {
    label: "계곡 폭포", short: "폭포", credit: "Benzband (CC BY-SA 3.0)",
    src: WM + "5/5d/Water_fall.ogg/Water_fall.ogg.mp3",
    icon: '<path d="M6 4v9M10 4v12M14 4v9M18 4v12"/><path d="M4 19c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1 4 0"/>',
  },
};
export const BG_ORDER = ["none", "forest", "rain", "ocean", "bowl", "fire", "stream", "wind", "crickets", "thunder", "bell", "waterfall"];
// 소리 탭에 보이는 자연 소리 (모두 실제 녹음, Wikimedia Commons)
export const SOUND_ORDER = ["rain", "forest", "ocean", "bowl", "fire", "stream", "wind", "crickets", "thunder", "bell", "waterfall"];
export const SOUND_TIMERS = [15, 30, 60, -1];

export const CATS = [
  { id: "breath", no: "01", name: "호흡 명상", img: "/img/water.jpg", alt: "물방울이 만든 파동", bg: "ocean",
    desc: "숫자를 따라 숨을 고르며 몸과 마음을 가라앉혀요", tile: ["호흡 명상", "숨을 따라 가라앉기"] },
  { id: "stress", no: "02", name: "스트레스 내려놓기", img: "/img/hanok.jpg", alt: "기와지붕이 보이는 돌담길", bg: "forest",
    desc: "걱정과 긴장을 하나씩 내려놓는 안내 명상", tile: ["마음 내려놓기", "걱정을 흘려보내기"] },
  { id: "words", no: "03", name: "마음에 닿는 글", img: "/img/garden.jpg", alt: "분홍 꽃에 앉은 나비", bg: "rain",
    desc: "지친 하루를 다독이는 짧고 따뜻한 글", tile: ["좋은 글", "나를 다독이는 말"] },
];
// 탐색 목록에는 안 나오고, 코스·짧은 쉼·수면 화면에서 쓰는 분류
export const EXTRA_CATS = [
  { id: "sleep", no: "04", name: "수면 이야기", img: "/img/hanok.jpg", alt: "기와지붕이 보이는 돌담길", bg: "rain",
    desc: "잔잔한 이야기를 들으며 잠드는 시간" },
  { id: "short", no: "05", name: "짧은 쉼", img: "/img/garden.jpg", alt: "분홍 꽃에 앉은 나비", bg: "none",
    desc: "1~5분, 일하다 잠깐 쉬어 가기" },
  { id: "course", no: "06", name: "코스 명상", img: "/img/water.jpg", alt: "물방울이 만든 파동", bg: "none",
    desc: "단계별 코스에서만 듣는 명상" },
];
export const ALL_CATS = [...CATS, ...EXTRA_CATS];
export const catOf = (t) => ALL_CATS.find((c) => c.id === t?.category) || CATS[0];

// 지금 마음을 고르면 추천하는 명상과 소리
export const MOODS = [
  { id: "anxious", label: "불안해요", head: "불안할 땐, 몸을 먼저\n지금 여기로 데려와요",
    tip: "숨을 길게 내쉬고, 감각에 이름을 붙이면 마음이 조금씩 가라앉아요.",
    tracks: ["breath-sigh", "stress-54321", "stress-name"], sounds: ["rain", "stream"] },
  { id: "tired", label: "지쳤어요", head: "지친 날엔,\n쉬어도 된다고 말해 줘요",
    tip: "몸의 긴장을 풀고, 아무것도 하지 않는 시간을 허락해 주세요.",
    tracks: ["words-tired", "stress-pmr", "short-stretch"], sounds: ["forest", "fire"] },
  { id: "angry", label: "화가 나요", head: "화가 날 땐,\n숨의 박자부터 고르게",
    tip: "같은 박자로 숨을 쉬면, 뜨거워진 마음이 천천히 식어요.",
    tracks: ["breath-box", "breath-coherent", "stress-name"], sounds: ["ocean", "stream"] },
  { id: "sleepless", label: "잠이 안 와요", head: "잠이 안 오는 밤엔,\n애쓰지 않아도 괜찮아요",
    tip: "긴 날숨과 잔잔한 이야기로, 몸이 먼저 쉬게 해 주세요.",
    tracks: ["breath-sleep", "stress-night-worry", "sleep-hanok"], sounds: ["rain", "crickets"] },
  { id: "unfocused", label: "집중이 안 돼요", head: "집중이 안 될 땐,\n숨 하나에만 머물러요",
    tip: "숨을 세는 짧은 연습이 흩어진 마음을 한곳에 모아 줘요.",
    tracks: ["breath-count10", "short-1min", "breath-box"], sounds: ["stream", "forest"] },
  { id: "rest", label: "그냥 쉬고 싶어요", head: "그냥 쉬고 싶은 날,\n나만의 쉼터로 가요",
    tip: "잘하려 하지 않아도 돼요. 편안한 곳을 떠올리기만 하면 돼요.",
    tracks: ["stress-safeplace", "short-3min", "words-gratitude"], sounds: ["bowl", "fire"] },
];

// 단계별 코스: 하루에 하나씩 열린다 (기존 명상 + 코스 전용 명상)
export const COURSES = [
  { id: "beginner", title: "왕초보 7일 명상", short: "왕초보 7일", sub: "명상이 처음이라면 여기서부터", img: "/img/water.jpg", alt: "물방울이 만든 파동",
    days: [["숨을 알아차리기", "course-b1"], ["배로 쉬는 숨", "breath-belly"], ["몸의 감각 느끼기", "course-b3"], ["생각을 흘려보내기", "stress-letgo"],
      ["소리에 머물기", "course-b5"], ["나에게 다정하기", "stress-kindness"], ["나만의 루틴 만들기", "course-b7"]] },
  { id: "sleep14", title: "잠 잘 자는 14일", short: "잠 잘 자는 14일", sub: "매일 밤 조금씩 깊어지는 잠", img: "/img/hanok.jpg", alt: "기와지붕이 보이는 돌담길",
    days: [["배로 쉬는 숨", "breath-belly"], ["잠으로 가는 긴 날숨", "breath-sleep"], ["몸 구석구석 풀어주기", "stress-bodyscan"], ["비 오는 한옥 찻집", "sleep-hanok"],
      ["4·7·8 호흡", "breath-478"], ["하루를 닫는 문", "words-dayend"], ["잠 못 드는 밤의 걱정", "stress-night-worry"], ["밤 기차를 타고 남쪽으로", "sleep-train"],
      ["힘을 주고 푸는 이완", "stress-pmr"], ["다섯 박자 호흡", "breath-coherent"], ["나만의 안전한 곳", "stress-safeplace"], ["바닷가 등대 마을의 저녁", "sleep-lighthouse"],
      ["잠들기 전 마음 정리", "words-night"], ["눈 내리는 산장의 난로", "sleep-cabin"]] },
  { id: "habit21", title: "마음 습관 21일", short: "마음 습관 21일", sub: "매일 조금씩, 단단한 마음 만들기", img: "/img/garden.jpg", alt: "분홍 꽃에 앉은 나비",
    days: [["편안한 4·6 호흡", "breath-46"], ["열까지 세는 숨", "breath-count10"], ["네모 호흡", "breath-box"], ["다섯 감각으로 돌아오기", "stress-54321"],
      ["오늘의 감사 세 가지", "words-gratitude"], ["두 번 들이쉬는 한숨", "breath-sigh"], ["감정에 이름 붙이기", "stress-name"], ["아침에 건네는 다짐", "words-morning"],
      ["다섯 박자 호흡", "breath-coherent"], ["걱정 내려놓기", "stress-letgo"], ["오늘의 나에게", "words-myself"], ["나를 안아 주는 손", "stress-kindness"],
      ["아침을 깨우는 숨", "breath-morning"], ["일을 마치고 내려놓기", "stress-afterwork"], ["실수한 날의 나에게", "words-mistake"], ["힘을 주고 푸는 이완", "stress-pmr"],
      ["지친 나에게 쉼표", "words-tired"], ["나만의 안전한 곳", "stress-safeplace"], ["소중한 사람에게 보내는 마음", "words-people"], ["배로 쉬는 숨", "breath-belly"],
      ["나만의 루틴 만들기", "course-b7"]] },
];

// 목소리 안내가 끝난 뒤 배경음을 얼마나 더 틀지 (-1 = 계속)
export const AFTER = [
  { m: 0, l: "목소리와 함께 끄기" }, { m: 10, l: "10분 더" }, { m: 30, l: "30분 더" },
  { m: 60, l: "1시간 더" }, { m: -1, l: "계속 틀어두기" },
];
export const BREATH_LEN = [1, 3, 5];

export const THEMES = [
  { id: "sage", name: "기본", sw: ["#f7f5ef", "#829b83", "#dce7d9"], bar: "#f7f5ef" },
  { id: "blossom", name: "꽃과 나비", sw: ["#fbf5f4", "#c47f93", "#f6e1e7"], bar: "#fbf5f4" },
  { id: "hanji", name: "돌담길", sw: ["#f6f1e7", "#9a8466", "#eee4d2"], bar: "#f6f1e7" },
  { id: "water", name: "물결", sw: ["#f3f7fa", "#6593b8", "#dce9f3"], bar: "#f3f7fa" },
  { id: "night", name: "밤", sw: ["#141917", "#6f8c72", "#2c3732"], bar: "#141917" },
];

// 밤에 추천할 잠들기 좋은 명상
export const NIGHT_TRACKS = ["breath-478", "words-night", "stress-bodyscan", "breath-sleep", "words-dayend"];
