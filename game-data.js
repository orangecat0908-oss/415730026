const RANDOM_NAMES = ['Lexi', 'BookOwl', 'Aria', 'Leo', 'Nova', 'Milo'];

const OUTFITS = [
  { id: 'apprentice', name: '星藍學院袍', color: '#38bdf8', trim: '#fde047', threeHex: 0x38bdf8, accessory: 'crown', bag: true, glasses: false },
  { id: 'starlight',  name: '薔薇星辰斗篷', color: '#f472b6', trim: '#fef08a', threeHex: 0xf472b6, accessory: 'wings', bag: false, glasses: true },
  { id: 'traveler',   name: '翡翠旅人披風', color: '#34d399', trim: '#fde68a', threeHex: 0x34d399, accessory: 'halo', bag: true, glasses: true },
  { id: 'hoodie_nerd',name: '書包眼鏡學霸裝', color: '#fb923c', trim: '#fef9c3', threeHex: 0xfb923c, accessory: 'none', bag: true, glasses: true },
  { id: 'sporty_club',name: '陽光社團運動服', color: '#60a5fa', trim: '#ffffff', threeHex: 0x60a5fa, accessory: 'none', bag: false, glasses: false }
];

const REQUIRED_CLEAR_COUNT = 4;

const QUESTIONERS = [
  {
    id: 0,
    name: '館長貓咪',
    role: '英文單字與拼字',
    subject: 'EN',
    zone: '北側木屋書坊',
    color: '#fbbf24',
    threeHex: 0xfbbf24,
    worldPos: { x: -28, z: -64 },
    questions: [
      {
        prompt: '國中英文：You can borrow books from the ____.',
        options: ['library', 'kitchen', 'airport', 'museum'],
        answer: 0,
        hints: ['線索 1：可數名詞，首字母是 l。', '線索 2：與館藏、閱讀空間有關。'],
        explain: '此處應填入表示圖書館的詞彙。'
      },
      {
        prompt: '英文拼字：哪一個是「蔬菜」的正確拼法？',
        options: ['vegeteble', 'vegetable', 'vegitable', 'vegetabel'],
        answer: 1,
        hints: ['線索 1：注意母音順序，不是 -gete-。', '線索 2：字尾為 -able。'],
        explain: '注意字母排列與字尾規則。'
      }
    ]
  },
  {
    id: 1,
    name: '鐘樓守衛',
    role: '英文情境會話',
    subject: 'EN',
    zone: '東側木屋哨站',
    color: '#34d399',
    threeHex: 0x34d399,
    worldPos: { x: 68, z: -24 },
    questions: [
      {
        prompt: '英文問路：Excuse me, ____ do I get to the station?',
        options: ['what', 'who', 'how', 'whose'],
        answer: 2,
        hints: ['線索 1：詢問路線或方式。', '線索 2：搭配 get to 的疑問詞。'],
        explain: '詢問交通或路線時使用對應疑問副詞。'
      },
      {
        prompt: '英文點餐：A: "Would you like some tea?" B: "____"',
        options: ['Yes, I am.', 'Yes, please.', 'No, I don\'t.', 'You\'re welcome.'],
        answer: 1,
        hints: ['線索 1：禮貌回應邀約。', '線索 2：肯定且客氣的說法。'],
        explain: '接受飲品邀約時以禮貌短句回應。'
      }
    ]
  },
  {
    id: 2,
    name: '古卷賢者',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '西側木屋書齋',
    color: '#60a5fa',
    threeHex: 0x60a5fa,
    worldPos: { x: -68, z: 28 },
    questions: [
      {
        prompt: '成語填空（先寫缺字再選注音）：清「＿」見底',
        targetChar: '澈',
        options: ['ㄔㄜˋ', 'ㄑㄧㄝˋ', 'ㄕㄜˋ', 'ㄘㄜˋ'],
        answer: 0,
        hints: ['線索 1：左邊與水相關，結構偏左右分明。', '線索 2：卷舌音起頭，去聲。'],
        explain: '請重新核對字形結構與聲韻。'
      },
      {
        prompt: '成語填空（先寫缺字再選注音）：「＿」璨奪目',
        targetChar: '璀',
        options: ['ㄘㄨㄟˇ', 'ㄑㄩㄝˋ', 'ㄕㄨˇ', 'ㄖˋ'],
        answer: 0,
        hints: ['線索 1：左邊為玉部，整體偏方正。', '線索 2：平舌音起頭，上聲。'],
        explain: '請重新核對字形結構與聲韻。'
      }
    ]
  },
  {
    id: 3,
    name: '鏡像占卜師',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '南側木屋占卜室',
    color: '#f472b6',
    threeHex: 0xf472b6,
    worldPos: { x: 56, z: 66 },
    questions: [
      {
        prompt: '成語填空（先寫缺字再選注音）：「＿」躇不前',
        targetChar: '躊',
        options: ['ㄔㄡˊ', 'ㄓㄡˊ', 'ㄊㄧㄠˊ', 'ㄙㄡˊ'],
        answer: 0,
        hints: ['線索 1：左邊與步伐有關，右半部較繁複。', '線索 2：卷舌音起頭，陽平。'],
        explain: '請重新核對字形結構與聲韻。'
      },
      {
        prompt: '成語填空（先寫缺字再選注音）：「＿」然正氣',
        targetChar: '凜',
        options: ['ㄌㄧㄣˇ', 'ㄋㄧㄣˇ', 'ㄖㄣˇ', 'ㄏㄣˇ'],
        answer: 0,
        hints: ['線索 1：左邊為冰部，上下結構。', '線索 2：邊音起頭，上聲。'],
        explain: '請重新核對字形結構與聲韻。'
      }
    ]
  },
  {
    id: 4,
    name: '星辰天文師',
    role: '英文詞彙辨析',
    subject: 'EN',
    zone: '東北側觀星木屋',
    color: '#a78bfa',
    threeHex: 0xa78bfa,
    worldPos: { x: 38, z: -70 },
    questions: [
      {
        prompt: '英文詞彙：The stars ____ brightly at night.',
        options: ['shine', 'sleep', 'cook', 'drive'],
        answer: 0,
        hints: ['線索 1：夜晚天體的狀態。', '線索 2：與光亮相關的動詞。'],
        explain: '選擇符合星光表現的動詞。'
      },
      {
        prompt: '英文拼字：哪一個是「天氣」的正確拼法？',
        options: ['weater', 'weather', 'wheather', 'wether'],
        answer: 1,
        hints: ['線索 1：中間字母組合較長。', '線索 2：注意 a 與 e 的位置。'],
        explain: '注意常見拼字陷阱。'
      }
    ]
  },
  {
    id: 5,
    name: '墨香書吏',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '西南側抄經木屋',
    color: '#2dd4bf',
    threeHex: 0x2dd4bf,
    worldPos: { x: -48, z: 68 },
    questions: [
      {
        prompt: '成語填空（先寫缺字再選注音）：絡繹不「＿」',
        targetChar: '絕',
        options: ['ㄐㄩㄝˊ', 'ㄑㄩㄝˊ', 'ㄓㄜˊ', 'ㄕㄨㄛ'],
        answer: 0,
        hints: ['線索 1：左邊與絲線有關，右半部為刀與巴。', '線索 2：舌面音起頭，陽平。'],
        explain: '請重新核對字形結構與聲韻。'
      },
      {
        prompt: '成語填空（先寫缺字再選注音）：膾炙人「＿」',
        targetChar: '口',
        options: ['ㄎㄡˇ', 'ㄍㄡˇ', 'ㄏㄡˇ', 'ㄖㄡˇ'],
        answer: 0,
        hints: ['線索 1：單一封閉輪廓字形。', '線索 2：舌根送氣音，上聲。'],
        explain: '請重新核對字形結構與聲韻。'
      }
    ]
  }
];