
'use strict';
const releaseRoster=[
 {
  "id": "fromis9",
  "name": "fromis_9",
  "members": [
   "송하영",
   "박지원",
   "이채영",
   "이나경",
   "백지헌"
  ],
  "role": "지원",
  "color": "#78cbd9",
  "generation": "3세대",
  "agency": "ASND",
  "country": "대한민국",
  "combat": {
   "damage": 213,
   "interval": 0.85,
   "range": 205,
   "effect": "tempo",
   "effectColor": "#78cbd9",
   "skill": {
    "name": "Supersonic",
    "kind": "cheer",
    "every": 4,
    "power": 1.25,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "DM",
   "kind": "haste",
   "power": 0.3,
   "charge": 40,
   "duration": 7,
   "effect": "heart"
  }
 },
 {
  "id": "ive",
  "name": "IVE",
  "members": [
   "안유진",
   "가을",
   "레이",
   "장원영",
   "리즈",
   "이서"
  ],
  "role": "치명타",
  "color": "#bca6ff",
  "generation": "4세대",
  "agency": "스타쉽",
  "country": "대한민국",
  "combat": {
   "effect": "heart",
   "skill": {
    "name": "Looks Can Kill",
    "kind": "critical",
    "every": 4,
    "power": 2.2,
    "radius": 110
   },
   "interval": 0.82
  },
  "ultimate": {
   "name": "I AM",
   "kind": "boost",
   "power": 0.35,
   "charge": 45,
   "duration": 6,
   "effect": "heart"
  }
 },
 {
  "id": "illit",
  "name": "ILLIT",
  "members": [
   "윤아(ILLIT)",
   "민주",
   "모카",
   "원희",
   "이로하"
  ],
  "role": "감속",
  "color": "#e8a9d6",
  "generation": "5세대",
  "agency": "빌리프랩",
  "country": "대한민국",
  "combat": {
   "damage": 257,
   "interval": 0.94,
   "range": 210,
   "effect": "heart",
   "effectColor": "#e8a9d6",
   "skill": {
    "name": "It's Me",
    "kind": "freeze",
    "every": 5,
    "power": 1.1,
    "radius": 105
   }
  },
  "ultimate": {
   "name": "Magnetic",
   "kind": "freeze",
   "power": 1,
   "charge": 43,
   "duration": 5,
   "effect": "prism"
  }
 },
 {
  "id": "qwer",
  "name": "QWER",
  "members": [
   "쵸단",
   "마젠타",
   "히나",
   "시연"
  ],
  "role": "지원",
  "color": "#91cbe8",
  "generation": "밴드",
  "agency": "타마고 프로덕션",
  "country": "대한민국",
  "combat": {
   "damage": 176,
   "interval": 0.85,
   "range": 205,
   "effect": "cheer",
   "effectColor": "#91cbe8",
   "skill": {
    "name": "내 이름 맑음",
    "kind": "cheer",
    "every": 4,
    "power": 1.2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "고민중독",
   "kind": "haste",
   "power": 0.28,
   "charge": 43,
   "duration": 7,
   "effect": "tempo"
  }
 },
 {
  "id": "aespa",
  "name": "aespa",
  "members": [
   "카리나",
   "지젤",
   "윈터",
   "닝닝"
  ],
  "role": "광역",
  "color": "#9c9cf4",
  "generation": "4세대",
  "agency": "SM",
  "country": "대한민국",
  "combat": {
   "damage": 225,
   "interval": 1.02,
   "range": 215,
   "effect": "prism",
   "effectColor": "#9c9cf4",
   "skill": {
    "name": "Next Level",
    "kind": "blast",
    "every": 5,
    "power": 1.3,
    "radius": 125
   }
  },
  "ultimate": {
   "name": "Whiplash",
   "kind": "storm",
   "power": 3,
   "charge": 53,
   "duration": 6,
   "effect": "lightning"
  }
 },
 {
  "id": "twice",
  "name": "TWICE",
  "members": [
   "나연",
   "정연",
   "모모",
   "사나",
   "지효",
   "미나",
   "다현",
   "채영",
   "쯔위"
  ],
  "role": "감속",
  "color": "#f1b980",
  "generation": "3세대",
  "agency": "JYP",
  "country": "대한민국",
  "combat": {
   "damage": 499,
   "interval": 0.94,
   "range": 210,
   "effect": "heart",
   "effectColor": "#f1b980",
   "skill": {
    "name": "TT",
    "kind": "freeze",
    "every": 5,
    "power": 1.1,
    "radius": 120
   }
  },
  "ultimate": {
   "name": "What is Love?",
   "kind": "storm",
   "power": 2.7,
   "charge": 49,
   "duration": 6,
   "effect": "heart"
  }
 },
 {
  "id": "lesserafim",
  "name": "LE SSERAFIM",
  "members": [
   "사쿠라",
   "김채원",
   "허윤진",
   "카즈하",
   "홍은채"
  ],
  "role": "속사",
  "color": "#d2c5e8",
  "generation": "4세대",
  "agency": "쏘스뮤직",
  "country": "대한민국",
  "combat": {
   "damage": 230,
   "interval": 0.7,
   "range": 210,
   "effect": "lightning",
   "effectColor": "#d2c5e8",
   "skill": {
    "name": "CRAZY",
    "kind": "tempo",
    "every": 4,
    "power": 1.65,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "ANTIFRAGILE",
   "kind": "boost",
   "power": 0.5,
   "charge": 50,
   "duration": 8,
   "effect": "tempo"
  }
 },
 {
  "id": "rescene",
  "name": "RESCENE",
  "members": [
   "원이",
   "리브",
   "미나미",
   "메이",
   "제나"
  ],
  "role": "광역",
  "color": "#91cbb7",
  "generation": "5세대",
  "agency": "더뮤즈엔터테인먼트",
  "country": "대한민국",
  "combat": {
   "damage": 257,
   "interval": 1.12,
   "range": 215,
   "effect": "petals",
   "effectColor": "#91cbb7",
   "skill": {
    "name": "With",
    "kind": "blast",
    "every": 5,
    "power": 1.1,
    "radius": 120
   }
  },
  "ultimate": {
   "name": "LOVE ATTACK",
   "kind": "burn",
   "power": 2.4,
   "charge": 47,
   "duration": 7,
   "effect": "petals"
  }
 },
 {
  "id": "cutiestreet",
  "name": "CUTIE STREET",
  "members": [
   "후루사와 리사",
   "사노 아이카",
   "이타쿠라 카나",
   "마스다 아야노",
   "카와모토 에미루",
   "우메다 미유",
   "마나베 나기사",
   "사쿠라바 하루카"
  ],
  "role": "지원",
  "color": "#f6a9c6",
  "generation": "J-POP",
  "agency": "ASOBISYSTEM",
  "country": "일본",
  "combat": {
   "damage": 358,
   "interval": 0.85,
   "range": 205,
   "effect": "heart",
   "effectColor": "#f6a9c6",
   "skill": {
    "name": "한결같은 신데렐라!",
    "kind": "cheer",
    "every": 5,
    "power": 1.2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "귀엽기만 하면 안 되나요?",
   "kind": "freeze",
   "power": 1,
   "charge": 43,
   "duration": 5,
   "effect": "heart"
  }
 },
 {
  "id": "candytune",
  "name": "CANDY TUNE",
  "members": [
   "후쿠야마 리노",
   "키리하라 미즈키",
   "미나미 나츠",
   "오가와 나나코",
   "무라카와 비비안",
   "미야노 시즈카",
   "타치바나 코토미"
  ],
  "role": "지원",
  "color": "#f5c58b",
  "generation": "J-POP",
  "agency": "ASOBISYSTEM",
  "country": "일본",
  "combat": {
   "damage": 304,
   "interval": 0.85,
   "range": 205,
   "effect": "cheer",
   "effectColor": "#f5c58b",
   "skill": {
    "name": "키스 미 파티시에",
    "kind": "cheer",
    "every": 4,
    "power": 1.2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "배배 FIGHT!",
   "kind": "haste",
   "power": 0.43,
   "charge": 45,
   "duration": 8,
   "effect": "cheer"
  }
 },
 {
  "id": "a2olite",
  "name": "A2O LITE",
  "members": [
   "영",
   "오아",
   "아윤",
   "아이찡",
   "히메키",
   "라다",
   "시리",
   "보라",
   "메르시"
  ],
  "role": "광역",
  "color": "#70e5e4",
  "generation": "5세대",
  "agency": "A2O엔터테인먼트",
  "country": "다국적",
  "combat": {
   "damage": 499,
   "interval": 1.12,
   "range": 215,
   "effect": "lightning",
   "effectColor": "#70e5e4",
   "skill": {
    "name": "NEON",
    "kind": "blast",
    "every": 5,
    "power": 1.35,
    "radius": 130
   }
  },
  "ultimate": {
   "name": "NEON",
   "kind": "storm",
   "power": 3,
   "charge": 55,
   "duration": 6,
   "effect": "lightning"
  }
 },
 {
  "id": "billlie",
  "name": "Billlie",
  "members": [
   "문수아",
   "수현",
   "하람",
   "츠키",
   "션",
   "시윤",
   "하루나"
  ],
  "role": "감속",
  "color": "#b49eea",
  "generation": "4세대",
  "agency": "미스틱스토리",
  "country": "대한민국",
  "combat": {
   "damage": 366,
   "interval": 0.94,
   "range": 210,
   "effect": "shockwave",
   "effectColor": "#b49eea",
   "skill": {
    "name": "RING ma Bell",
    "kind": "freeze",
    "every": 4,
    "power": 1.1,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "GingaMingaYo",
   "kind": "freeze",
   "power": 1,
   "charge": 46,
   "duration": 6,
   "effect": "prism"
  }
 },
 {
  "id": "idle",
  "name": "i-dle",
  "members": [
   "미연",
   "민니",
   "소연",
   "우기",
   "슈화"
  ],
  "role": "치명타",
  "color": "#e38fa1",
  "generation": "4세대",
  "agency": "큐브",
  "country": "대한민국",
  "combat": {
   "damage": 251,
   "interval": 0.89,
   "range": 220,
   "effect": "prism",
   "effectColor": "#e38fa1",
   "skill": {
    "name": "Nxde",
    "kind": "pierce",
    "every": 5,
    "power": 2.2,
    "radius": 100
   }
  },
  "ultimate": {
   "name": "퀸카",
   "kind": "boost",
   "power": 0.5,
   "charge": 46,
   "duration": 7,
   "effect": "burst"
  }
 },
 {
  "id": "itzy",
  "name": "ITZY",
  "members": [
   "예지",
   "리아",
   "류진",
   "채령",
   "유나"
  ],
  "role": "저격",
  "color": "#e8a6c6",
  "generation": "4세대",
  "agency": "JYP",
  "country": "대한민국",
  "combat": {
   "damage": 306,
   "interval": 1.06,
   "range": 310,
   "effect": "tempo",
   "effectColor": "#e8a6c6",
   "skill": {
    "name": "달라달라",
    "kind": "tempo",
    "every": 4,
    "power": 1.6,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "WANNABE",
   "kind": "storm",
   "power": 3.2,
   "charge": 49,
   "duration": 6,
   "effect": "prism"
  }
 },
 {
  "id": "nmixx",
  "name": "NMIXX",
  "members": [
   "릴리",
   "해원",
   "설윤",
   "배이",
   "지우(NMIXX)",
   "규진"
  ],
  "role": "광역",
  "color": "#8fb9e8",
  "generation": "4세대",
  "agency": "JYP",
  "country": "대한민국",
  "combat": {
   "damage": 342,
   "interval": 1.12,
   "range": 215,
   "effect": "shockwave",
   "effectColor": "#8fb9e8",
   "skill": {
    "name": "Heavy Serenade",
    "kind": "blast",
    "every": 4,
    "power": 1.15,
    "radius": 115
   }
  },
  "ultimate": {
   "name": "Blue Valentine",
   "kind": "storm",
   "power": 2.8,
   "charge": 49,
   "duration": 6,
   "effect": "petals"
  }
 },
 {
  "id": "bp",
  "name": "BLACKPINK",
  "members": [
   "지수",
   "제니",
   "로제",
   "리사"
  ],
  "role": "저격",
  "color": "#ee91bb",
  "generation": "3세대",
  "agency": "YG",
  "country": "대한민국",
  "combat": {
   "damage": 233,
   "interval": 1.06,
   "range": 310,
   "effect": "burst",
   "effectColor": "#ee91bb",
   "skill": {
    "name": "Kill This Love",
    "kind": "pierce",
    "every": 4,
    "power": 2.35,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "뚜두뚜두",
   "kind": "storm",
   "power": 3.8,
   "charge": 52,
   "duration": 6,
   "effect": "burst"
  }
 },
 {
  "id": "redvelvet",
  "name": "Red Velvet",
  "members": [
   "아이린",
   "슬기",
   "웬디",
   "조이",
   "예리"
  ],
  "role": "감속",
  "color": "#db8297",
  "generation": "3세대",
  "agency": "SM",
  "country": "대한민국",
  "combat": {
   "damage": 257,
   "interval": 0.94,
   "range": 210,
   "effect": "prism",
   "effectColor": "#db8297",
   "skill": {
    "name": "Psycho",
    "kind": "freeze",
    "every": 4,
    "power": 1.1,
    "radius": 105
   }
  },
  "ultimate": {
   "name": "Bad Boy",
   "kind": "freeze",
   "power": 1,
   "charge": 45,
   "duration": 6,
   "effect": "frost"
  }
 },
 {
  "id": "hearts2hearts",
  "name": "Hearts2Hearts",
  "members": [
   "지우(H2H)",
   "카르멘",
   "유하",
   "스텔라",
   "주은",
   "에이나",
   "이안",
   "예온"
  ],
  "role": "지원",
  "color": "#c2b1ee",
  "generation": "5세대",
  "agency": "SM",
  "country": "대한민국",
  "combat": {
   "damage": 358,
   "interval": 0.85,
   "range": 205,
   "effect": "heart",
   "effectColor": "#c2b1ee",
   "skill": {
    "name": "STYLE",
    "kind": "cheer",
    "every": 4,
    "power": 1.2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "RUDE!",
   "kind": "haste",
   "power": 0.38,
   "charge": 46,
   "duration": 8,
   "effect": "shockwave"
  }
 },
 {
  "id": "kissoflife",
  "name": "KISS OF LIFE",
  "members": [
   "쥴리",
   "나띠",
   "벨",
   "하늘"
  ],
  "role": "치명타",
  "color": "#e9b96d",
  "generation": "5세대",
  "agency": "S2",
  "country": "대한민국",
  "combat": {
   "damage": 191,
   "interval": 0.89,
   "range": 220,
   "effect": "prism",
   "effectColor": "#e9b96d",
   "skill": {
    "name": "Midas Touch",
    "kind": "critical",
    "every": 5,
    "power": 2.3,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "Sticky",
   "kind": "burn",
   "power": 2.3,
   "charge": 44,
   "duration": 7,
   "effect": "heart"
  }
 },
 {
  "id": "ioi",
  "name": "I.O.I",
  "members": [
   "임나영",
   "김청하",
   "김세정",
   "정채연",
   "김소혜",
   "최유정",
   "김도연",
   "전소미",
   "유연정"
  ],
  "role": "속사",
  "color": "#f3b6d4",
  "generation": "3세대",
  "agency": "SWING",
  "country": "대한민국",
  "combat": {
   "damage": 448,
   "interval": 0.7,
   "range": 210,
   "effect": "tempo",
   "effectColor": "#f3b6d4",
   "skill": {
    "name": "갑자기",
    "kind": "tempo",
    "every": 4,
    "power": 1.7,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "너무너무너무",
   "kind": "storm",
   "power": 2.8,
   "charge": 48,
   "duration": 6,
   "effect": "heart"
  }
 },
 {
  "id": "kiiikiii",
  "name": "KiiiKiii",
  "members": [
   "지유",
   "이솔",
   "수이",
   "하음",
   "키야"
  ],
  "role": "감속",
  "color": "#acdb8e",
  "generation": "5세대",
  "agency": "스타쉽",
  "country": "대한민국",
  "combat": {
   "damage": 257,
   "interval": 0.94,
   "range": 210,
   "effect": "prism",
   "effectColor": "#acdb8e",
   "skill": {
    "name": "I DO ME",
    "kind": "freeze",
    "every": 5,
    "power": 1.2,
    "radius": 120
   }
  },
  "ultimate": {
   "name": "404 (New Era)",
   "kind": "burn",
   "power": 2.25,
   "charge": 45,
   "duration": 6,
   "effect": "lightning"
  }
 },
 {
  "id": "babymonster",
  "name": "BABYMONSTER",
  "members": [
   "루카",
   "파리타",
   "아사",
   "아현",
   "라미",
   "로라",
   "치키타"
  ],
  "role": "광역",
  "color": "#e98d79",
  "generation": "5세대",
  "agency": "YG",
  "country": "대한민국",
  "combat": {
   "damage": 366,
   "interval": 1.12,
   "range": 215,
   "effect": "burst",
   "effectColor": "#e98d79",
   "skill": {
    "name": "DRIP",
    "kind": "blast",
    "every": 5,
    "power": 1.4,
    "radius": 135
   }
  },
  "ultimate": {
   "name": "SHEESH",
   "kind": "storm",
   "power": 3.4,
   "charge": 55,
   "duration": 6,
   "effect": "burst"
  }
 },
 {
  "id": "bestie",
  "name": "BESTie",
  "members": [
   "혜연",
   "유지",
   "다혜",
   "해령"
  ],
  "role": "지원",
  "color": "#edaa8e",
  "generation": "3세대",
  "agency": "",
  "country": "대한민국",
  "combat": {
   "damage": 162,
   "interval": 0.85,
   "range": 205,
   "effect": "cheer",
   "effectColor": "#edaa8e",
   "skill": {
    "name": "Excuse Me",
    "kind": "cheer",
    "every": 4,
    "power": 1.15,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "연애의 조건",
   "kind": "haste",
   "power": 0.29,
   "charge": 42,
   "duration": 7,
   "effect": "heart"
  }
 },
 {
  "id": "triplesaaa",
  "name": "tripleS AAA",
  "members": [
   "김유연",
   "김나경",
   "공유빈",
   "정혜린"
  ],
  "role": "속사",
  "color": "#94b9e5",
  "generation": "4세대",
  "agency": "MODHAUS",
  "country": "대한민국",
  "combat": {
   "damage": 175,
   "interval": 0.7,
   "range": 210,
   "effect": "tempo",
   "effectColor": "#94b9e5",
   "skill": {
    "name": "Generation",
    "kind": "tempo",
    "every": 4,
    "power": 1.65,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "깨어",
   "kind": "boost",
   "power": 0.5,
   "charge": 47,
   "duration": 8,
   "effect": "prism"
  }
 },
 {
  "id": "meovv",
  "name": "MEOVV",
  "members": [
   "수인",
   "가원",
   "안나",
   "나린",
   "엘라"
  ],
  "role": "치명타",
  "color": "#aeb9c8",
  "generation": "5세대",
  "agency": "더블랙레이블",
  "country": "대한민국",
  "combat": {
   "damage": 251,
   "interval": 0.89,
   "range": 220,
   "effect": "prism",
   "effectColor": "#aeb9c8",
   "skill": {
    "name": "MEOW",
    "kind": "critical",
    "every": 4,
    "power": 2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "HANDS UP",
   "kind": "boost",
   "power": 0.48,
   "charge": 46,
   "duration": 7,
   "effect": "shockwave"
  }
 },
 {
  "id": "gfriend",
  "name": "GFRIEND",
  "members": [
   "소원",
   "예린",
   "은하",
   "유주",
   "신비",
   "엄지"
  ],
  "role": "지원",
  "color": "#91c4e8",
  "generation": "3세대",
  "agency": "",
  "country": "대한민국",
  "combat": {
   "damage": 251,
   "interval": 0.85,
   "range": 205,
   "effect": "petals",
   "effectColor": "#91c4e8",
   "skill": {
    "name": "오늘부터 우리는",
    "kind": "cheer",
    "every": 4,
    "power": 1.2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "시간을 달려서",
   "kind": "haste",
   "power": 0.42,
   "charge": 50,
   "duration": 8,
   "effect": "tempo"
  }
 },
 {
  "id": "stayc",
  "name": "STAYC",
  "members": [
   "수민",
   "시은",
   "아이사",
   "세은",
   "윤",
   "재이"
  ],
  "role": "속사",
  "color": "#edb3c6",
  "generation": "4세대",
  "agency": "하이업",
  "country": "대한민국",
  "combat": {
   "damage": 300,
   "interval": 0.7,
   "range": 210,
   "effect": "tempo",
   "effectColor": "#edb3c6",
   "skill": {
    "name": "RUN2U",
    "kind": "tempo",
    "every": 5,
    "power": 1.7,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "색안경",
   "kind": "freeze",
   "power": 1,
   "charge": 45,
   "duration": 5,
   "effect": "prism"
  }
 },
 {
  "id": "izna",
  "name": "izna",
  "members": [
   "마이",
   "방지민",
   "코코",
   "유사랑",
   "최정은",
   "정세비"
  ],
  "role": "저격",
  "color": "#b0a7e5",
  "generation": "5세대",
  "agency": "WAKEONE",
  "country": "대한민국",
  "combat": {
   "damage": 361,
   "interval": 1.06,
   "range": 310,
   "effect": "prism",
   "effectColor": "#b0a7e5",
   "skill": {
    "name": "IZNA",
    "kind": "pierce",
    "every": 5,
    "power": 2.3,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "SIGN",
   "kind": "storm",
   "power": 3.2,
   "charge": 48,
   "duration": 6,
   "effect": "lightning"
  }
 },
 {
  "id": "ohmygirl",
  "name": "오마이걸",
  "members": [
   "효정",
   "미미",
   "유아",
   "승희",
   "유빈",
   "아린"
  ],
  "role": "지원",
  "color": "#c9b5ed",
  "generation": "3세대",
  "agency": "WM엔터테인먼트",
  "country": "대한민국",
  "combat": {
   "damage": 251,
   "interval": 0.85,
   "range": 205,
   "effect": "petals",
   "effectColor": "#c9b5ed",
   "skill": {
    "name": "Dolphin",
    "kind": "cheer",
    "every": 5,
    "power": 1.25,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "비밀정원",
   "kind": "freeze",
   "power": 1,
   "charge": 45,
   "duration": 6,
   "effect": "petals"
  }
 },
 {
  "id": "isegye",
  "name": "이세계아이돌",
  "members": [
   "아이네",
   "징버거",
   "릴파",
   "주르르",
   "고세구",
   "비챤"
  ],
  "role": "지원",
  "color": "#bda5ed",
  "generation": "버추얼",
  "agency": "",
  "country": "대한민국",
  "combat": {
   "damage": 251,
   "interval": 0.85,
   "range": 205,
   "effect": "prism",
   "effectColor": "#bda5ed",
   "skill": {
    "name": "KIDDING",
    "kind": "cheer",
    "every": 4,
    "power": 1.2,
    "radius": 110
   }
  },
  "ultimate": {
   "name": "RE:WIND",
   "kind": "haste",
   "power": 0.38,
   "charge": 52,
   "duration": 8,
   "effect": "tempo"
  }
 }
];
const groups=releaseRoster.map(g=>JSON.parse(JSON.stringify(g)));
const members=[...new Set(groups.flatMap(g=>g.members))];
const sourceWaves={"girl": {"1": [100, 0, 0, 7, 5], "11": [8000, 100, 1, 11, 5.47], "31": [150000, 0, 10, 22, 5], "23": [30000, 0, 3, 32, 4], "13": [6000, 0, 2, 34, 4], "14": [7000, 0, 2, 37, 4.13], "20": [20000, 0, 3, 39, 5.12], "28": [55000, 0, 3, 40, 6], "2": [150, 0, 0, 41, 5], "8": [4000, 0, 0, 42, 1.25], "25": [43000, 100, 3, 45, 6.67], "6": [2500, 0, 0, 46, 4], "19": [17000, 0, 3, 47, 6.67], "27": [50000, 0, 3, 48, 5.12], "30": [62000, 0, 4, 50, 4], "26": [45000, 0, 3, 54, 7.57], "4": [1200, 120, 0, 61, 5], "15": [6500, 1500, 2, 64, 5], "3": [600, 60, 0, 65, 4], "21": [12000, 11000, 3, 69, 5], "29": [58000, 58000, 0, 74, 4], "24": [20000, 15000, 3, 75, 4], "12": [4800, 680, 2, 77, 4], "18": [10000, 3500, 2, 81, 1.78], "9": [3500, 300, 1, 83, 1.78], "16": [9000, 1800, 2, 84, 3.33], "5": [1500, 100, 0, 89, 4], "7": [1000, 100, 255, 93, 4], "10": [5000, 100, 1, 94, 4], "17": [7000, 1000, 3, 95, 4]}, "card": {"5": [780, 0, 0, 7, 5], "21": [22500, 0, 0, 9, 4.5], "23": [35500, 0, 0, 11, 5.47], "1": [125, 0, 0, 34, 4], "9": [2400, 0, 0, 37, 4.13], "15": [8500, 0, 0, 39, 5.12], "4": [550, 0, 0, 41, 5], "17": [11000, 0, 0, 42, 1.25], "16": [9000, 0, 0, 45, 6.67], "2": [200, 0, 0, 46, 4], "8": [1850, 0, 0, 47, 6.67], "22": [29000, 0, 0, 48, 5.12], "28": [135000, 0, 0, 49, 6.67], "10": [3200, 0, 0, 50, 4], "29": [160000, 0, 0, 52, 4], "25": [60000, 0, 0, 54, 7.57], "26": [80000, 0, 0, 57, 3.33], "14": [7800, 0, 0, 61, 5], "18": [13000, 0, 0, 63, 5], "3": [300, 0, 0, 64, 5], "12": [5800, 0, 0, 65, 4], "6": [900, 0, 0, 67, 4.5], "11": [4300, 0, 0, 69, 5], "20": [18000, 0, 0, 72, 2.5], "19": [15000, 0, 0, 75, 4], "24": [45000, 0, 0, 81, 1.78], "13": [6600, 0, 0, 83, 1.78], "7": [900, 0, 0, 84, 3.33], "27": [100000, 0, 0, 90, 5], "30": [195000, 0, 0, 95, 4]}};
const originalProfiles={"윤아": {"damage": 28, "interval": 0.9, "range": 150, "source": "걸랜디 UNIx · 무기 16 · 원본 16"}, "산다라박": {"damage": 27, "interval": 1.05, "range": 165, "source": "걸랜디 UNIx · 무기 19 · 원본 15"}, "공민지": {"damage": 34, "interval": 0.9, "range": 145, "source": "걸랜디 UNIx · 무기 9 · 원본 22"}, "CL": {"damage": 35, "interval": 1.45, "range": 190, "source": "걸랜디 UNIx · 무기 46 · 원본 23"}, "박봄": {"damage": 52, "interval": 1.15, "range": 155, "source": "걸랜디 UNIx · 무기 67 · 원본 44"}, "태연": {"damage": 34, "interval": 0.95, "range": 160, "source": "걸랜디 UNIx · 무기 75 · 원본 22"}, "제시카": {"damage": 32, "interval": 0.95, "range": 105, "source": "걸랜디 UNIx · 무기 70 · 원본 20"}, "유리": {"damage": 30, "interval": 1.25, "range": 150, "source": "걸랜디 UNIx · 무기 109 · 원본 18"}};
const originalGroupRaw={"snsd": 280, "2ne1": 400, "davichi": 1520};
const ranks=['Squire','Knight','Castellan','Baroness','Countess','Duchess','Queen','Empress'];
const rankColors=['#9ba9ba','#83c9a1','#80c8dd','#8aa5fa','#c0a0f0','#f19fc9','#f8af80','#f5d16e'];
const memberCost=[100,200,400,650,1000,1500,2200],groupCost=[150,300,550,1000,1800,2600,4000],chance=[1,1,.8,.6,.4,.15,.05];
// v0.6 — fixed 6 × 3 board, independent deployment capacity.
const BOARD_W=900,BOARD_H=420,TILE=86;
const stageCaps=[8,10,12,14,16,18],stageCosts=[250,450,850,1700,3500],bossLimit=75;
const path=[{x:150,y:45},{x:750,y:45},{x:750,y:375},{x:150,y:375},{x:150,y:45}];
const slots=Array.from({length:18},(_,i)=>({x:235+(i%6)*TILE,y:124+Math.floor(i/6)*TILE}));
const segs=path.slice(1).map((p,i)=>Math.hypot(p.x-path[i].x,p.y-path[i].y)),length=segs.reduce((a,b)=>a+b,0);
