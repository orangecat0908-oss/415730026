const RANDOM_NAMES = ['Lexi', 'BookOwl', 'Aria', 'Leo', 'Nova', 'Milo'];

const OUTFITS = [
  { id: 'apprentice', name: '星藍學院袍', color: '#38bdf8', trim: '#fde047', threeHex: 0x38bdf8, accessory: 'crown', bag: true, glasses: false },
  { id: 'starlight',  name: '薔薇星辰斗篷', color: '#f472b6', trim: '#fef08a', threeHex: 0xf472b6, accessory: 'wings', bag: false, glasses: true },
  { id: 'traveler',   name: '翡翠旅人披風', color: '#34d399', trim: '#fde68a', threeHex: 0x34d399, accessory: 'halo', bag: true, glasses: true },
  { id: 'hoodie_nerd',name: '書包眼鏡學霸裝', color: '#fb923c', trim: '#fef9c3', threeHex: 0xfb923c, accessory: 'none', bag: true, glasses: true },
  { id: 'sporty_club',name: '陽光社團運動服', color: '#60a5fa', trim: '#ffffff', threeHex: 0x60a5fa, accessory: 'none', bag: false, glasses: false }
];

const REQUIRED_CLEAR_COUNT = 4;

// 備援題庫（當以 file:// 直接開啟、無法 fetch data/questions.csv 時使用）
const QUESTIONERS = [
  {
    id: 0,
    name: '鐘樓守衛',
    role: '英文情境會話',
    subject: 'EN',
    zone: '東側哨站',
    color: '#34d399',
    threeHex: 0x34d399,
    worldPos: { x: 54, z: -22 },
    questions: [
      { prompt: '英文問路：Excuse me, ____ do I get to the station?', options: ['what', 'who', 'how', 'whose'], answer: 2, hints: ['線索 1：詢問路線或方式。', '線索 2：搭配 get to 的疑問詞。'], explain: '詢問交通或路線時使用 how。' },
      { prompt: '英文點餐：A: "Would you like some tea?" B: "____"', options: ['Yes, I am.', 'Yes, please.', 'No, I don\'t.', 'You\'re welcome.'], answer: 1, hints: ['線索 1：禮貌回應邀約。', '線索 2：肯定且客氣的說法。'], explain: '接受邀約常用 Yes, please.。' },
      { prompt: '英文道謝：A: "Thanks for your help." B: "____"', options: ['You\'re welcome.', 'I\'m sorry.', 'Good night.', 'See you.'], answer: 0, hints: ['線索 1：回應感謝。', '線索 2：不用客氣。'], explain: '回應感謝使用 You\'re welcome.。' },
      { prompt: '英文道歉：A: "I\'m late." B: "____"', options: ['Never mind.', 'Thank you.', 'Here you are.', 'Good luck.'], answer: 0, hints: ['線索 1：表示沒關係。', '線索 2：安撫對方的語氣。'], explain: '沒關係可用 Never mind.。' },
      { prompt: '英文祝福：A: "I have a test today." B: "____"', options: ['Good luck!', 'Excuse me.', 'No way.', 'Sleep well.'], answer: 0, hints: ['線索 1：考試前的鼓勵。', '線索 2：祝你好運。'], explain: '考試加油可用 Good luck!。' }
    ]
  },
  {
    id: 1,
    name: '鏡像占卜師',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '南側占卜室',
    color: '#f472b6',
    threeHex: 0xf472b6,
    worldPos: { x: 46, z: 58 },
    questions: [
      { prompt: '成語填空（先寫缺字再選注音）：「＿」躇不前', targetChar: '躊', options: ['ㄔㄡˊ', 'ㄓㄡˊ', 'ㄊㄧㄠˊ', 'ㄙㄡˊ'], answer: 0, hints: ['線索 1：左邊與步伐有關，右半部較繁複。', '線索 2：卷舌音起頭，陽平。'], explain: '躊躇不前的「躊」讀作 ㄔㄡˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：「＿」然正氣', targetChar: '凜', options: ['ㄌㄧㄣˇ', 'ㄋㄧㄣˇ', 'ㄖㄣˇ', 'ㄏㄣˇ'], answer: 0, hints: ['線索 1：左邊為冰部，上下結構。', '線索 2：邊音起頭，上聲。'], explain: '凜然正氣的「凜」讀作 ㄌㄧㄣˇ。' },
      { prompt: '成語填空（先寫缺字再選注音）：舉世無「＿」', targetChar: '雙', options: ['ㄕㄨㄤ', 'ㄙㄨㄤ', 'ㄓㄨㄤ', 'ㄘㄨㄤ'], answer: 0, hints: ['線索 1：成對、成雙的意思。', '線索 2：卷舌音、陰平。'], explain: '舉世無雙的「雙」讀作 ㄕㄨㄤ。' },
      { prompt: '成語填空（先寫缺字再選注音）：破釜沉「＿」', targetChar: '舟', options: ['ㄓㄡ', 'ㄔㄡ', 'ㄗㄡ', 'ㄖㄡ'], answer: 0, hints: ['線索 1：船隻的別稱。', '線索 2：卷舌音、陰平。'], explain: '破釜沉舟的「舟」讀作 ㄓㄡ。' },
      { prompt: '成語填空（先寫缺字再選注音）：雪中送「＿」', targetChar: '炭', options: ['ㄊㄢˋ', 'ㄉㄢˋ', 'ㄎㄢˋ', 'ㄏㄢˋ'], answer: 0, hints: ['線索 1：可燃取暖之物。', '線索 2：去聲。'], explain: '雪中送炭的「炭」讀作 ㄊㄢˋ。' }
    ]
  },
  {
    id: 2,
    name: '館長貓咪',
    role: '英文單字與拼字',
    subject: 'EN',
    zone: '北側書坊',
    color: '#fbbf24',
    threeHex: 0xfbbf24,
    worldPos: { x: -18, z: -56 },
    questions: [
      { prompt: '國中英文：You can borrow books from the ____.', options: ['library', 'kitchen', 'airport', 'museum'], answer: 0, hints: ['線索 1：可數名詞，首字母是 l。', '線索 2：與館藏、閱讀空間有關。'], explain: '此處應填入表示圖書館的詞彙。' },
      { prompt: '英文拼字：哪一個是「蔬菜」的正確拼法？', options: ['vegeteble', 'vegetable', 'vegitable', 'vegetabel'], answer: 1, hints: ['線索 1：注意母音順序，不是 -gete-。', '線索 2：字尾為 -able。'], explain: '注意字母排列與字尾規則。' },
      { prompt: '英文單字：Please write your name on the ____.', options: ['paper', 'cloud', 'river', 'window'], answer: 0, hints: ['線索 1：書寫用的物品。', '線索 2：首字母為 p。'], explain: '在紙上寫字使用 paper。' },
      { prompt: '英文單字：We need a ____ to open the door.', options: ['key', 'shoe', 'hat', 'cup'], answer: 0, hints: ['線索 1：開鎖的工具。', '線索 2：三個字母的常見詞。'], explain: '開門需要鑰匙 key。' },
      { prompt: '英文拼字：哪一個是「科學」的正確拼法？', options: ['scince', 'science', 'sience', 'sceince'], answer: 1, hints: ['線索 1：sc- 開頭。', '線索 2：字尾是 -ence。'], explain: '科學為 science。' }
    ]
  },
  {
    id: 3,
    name: '墨香書吏',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '西南抄經室',
    color: '#2dd4bf',
    threeHex: 0x2dd4bf,
    worldPos: { x: -52, z: 54 },
    questions: [
      { prompt: '成語填空（先寫缺字再選注音）：絡繹不「＿」', targetChar: '絕', options: ['ㄐㄩㄝˊ', 'ㄑㄩㄝˊ', 'ㄓㄜˊ', 'ㄕㄨㄛ'], answer: 0, hints: ['線索 1：左邊與絲線有關，右半部為刀與巴。', '線索 2：舌面音起頭，陽平。'], explain: '絡繹不絕的「絕」讀作 ㄐㄩㄝˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：膾炙人「＿」', targetChar: '口', options: ['ㄎㄡˇ', 'ㄍㄡˇ', 'ㄏㄡˇ', 'ㄖㄡˇ'], answer: 0, hints: ['線索 1：單一封閉輪廓字形。', '線索 2：舌根送氣音，上聲。'], explain: '膾炙人口的「口」讀作 ㄎㄡˇ。' },
      { prompt: '成語填空（先寫缺字再選注音）：刻舟求「＿」', targetChar: '劍', options: ['ㄐㄧㄢˋ', 'ㄑㄧㄢˋ', 'ㄐㄧㄢˇ', 'ㄒㄧㄢˋ'], answer: 0, hints: ['線索 1：古代兵器。', '線索 2：去聲。'], explain: '刻舟求劍的「劍」讀作 ㄐㄧㄢˋ。' },
      { prompt: '成語填空（先寫缺字再選注音）：掩耳盜「＿」', targetChar: '鈴', options: ['ㄌㄧㄥˊ', 'ㄋㄧㄥˊ', 'ㄌㄧㄥˇ', 'ㄐㄧㄥˊ'], answer: 0, hints: ['線索 1：會發出聲響的金屬器。', '線索 2：陽平聲。'], explain: '掩耳盜鈴的「鈴」讀作 ㄌㄧㄥˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：畫龍點「＿」', targetChar: '睛', options: ['ㄐㄧㄥ', 'ㄑㄧㄥ', 'ㄐㄧㄥˊ', 'ㄒㄧㄥ'], answer: 0, hints: ['線索 1：與眼睛有關。', '線索 2：陰平聲。'], explain: '畫龍點睛的「睛」讀作 ㄐㄧㄥ。' }
    ]
  },
  {
    id: 4,
    name: '星辰天文師',
    role: '英文詞彙辨析',
    subject: 'EN',
    zone: '東北觀星台',
    color: '#a78bfa',
    threeHex: 0xa78bfa,
    worldPos: { x: 48, z: -62 },
    questions: [
      { prompt: '英文詞彙：The stars ____ brightly at night.', options: ['shine', 'sleep', 'cook', 'drive'], answer: 0, hints: ['線索 1：夜晚天體的狀態。', '線索 2：與光亮相關的動詞。'], explain: '星星發光用 shine。' },
      { prompt: '英文拼字：哪一個是「天氣」的正確拼法？', options: ['weater', 'weather', 'wheather', 'wether'], answer: 1, hints: ['線索 1：中間字母組合較長。', '線索 2：注意 a 與 e 的位置。'], explain: '天氣為 weather。' },
      { prompt: '英文詞彙：The sun ____ in the east.', options: ['rises', 'falls', 'jumps', 'closes'], answer: 0, hints: ['線索 1：日出方向。', '線索 2：第三人稱單數加 s。'], explain: '太陽升起用 rises。' },
      { prompt: '英文拼字：哪一個是「行星」的正確拼法？', options: ['planet', 'planit', 'plannet', 'planete'], answer: 0, hints: ['線索 1：六個字母。', '線索 2：字尾為 -et。'], explain: '行星為 planet。' },
      { prompt: '英文詞彙：Earth ____ around the sun.', options: ['moves', 'eats', 'sings', 'writes'], answer: 0, hints: ['線索 1：公轉運動。', '線索 2：表示移動的動詞。'], explain: '地球繞太陽運行用 moves。' }
    ]
  },
  {
    id: 5,
    name: '古卷賢者',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '西側書齋',
    color: '#60a5fa',
    threeHex: 0x60a5fa,
    worldPos: { x: -58, z: 18 },
    questions: [
      { prompt: '成語填空（先寫缺字再選注音）：清「＿」見底', targetChar: '澈', options: ['ㄔㄜˋ', 'ㄑㄧㄝˋ', 'ㄕㄜˋ', 'ㄘㄜˋ'], answer: 0, hints: ['線索 1：左邊與水相關，結構偏左右分明。', '線索 2：卷舌音起頭，去聲。'], explain: '清澈見底的「澈」讀作 ㄔㄜˋ。' },
      { prompt: '成語填空（先寫缺字再選注音）：「＿」璨奪目', targetChar: '璀', options: ['ㄘㄨㄟˇ', 'ㄑㄩㄝˋ', 'ㄕㄨˇ', 'ㄖˋ'], answer: 0, hints: ['線索 1：左邊為玉部，整體偏方正。', '線索 2：平舌音起頭，上聲。'], explain: '璀璨奪目的「璀」讀作 ㄘㄨㄟˇ。' },
      { prompt: '成語填空（先寫缺字再選注音）：畫蛇添「＿」', targetChar: '足', options: ['ㄗㄨˊ', 'ㄓㄨˊ', 'ㄘㄨˊ', 'ㄙㄨˊ'], answer: 0, hints: ['線索 1：與腳有關的字。', '線索 2：平舌音、陽平。'], explain: '畫蛇添足的「足」讀作 ㄗㄨˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：守株待「＿」', targetChar: '兔', options: ['ㄊㄨˋ', 'ㄉㄨˋ', 'ㄎㄨˋ', 'ㄋㄨˋ'], answer: 0, hints: ['線索 1：小動物名稱。', '線索 2：去聲。'], explain: '守株待兔的「兔」讀作 ㄊㄨˋ。' },
      { prompt: '成語填空（先寫缺字再選注音）：亡羊補「＿」', targetChar: '牢', options: ['ㄌㄠˊ', 'ㄋㄠˊ', 'ㄖㄠˊ', 'ㄌㄠˇ'], answer: 0, hints: ['線索 1：關牲畜的地方。', '線索 2：邊音、陽平。'], explain: '亡羊補牢的「牢」讀作 ㄌㄠˊ。' }
    ]
  },
  {
    id: 6,
    name: '藥草精靈',
    role: '英文自然單字',
    subject: 'EN',
    zone: '東南溫室',
    color: '#4ade80',
    threeHex: 0x4ade80,
    worldPos: { x: 18, z: 46 },
    questions: [
      { prompt: '英文單字：Trees need water and ____ to grow.', options: ['sunlight', 'battery', 'helmet', 'ticket'], answer: 0, hints: ['線索 1：植物光合作用所需。', '線索 2：陽光。'], explain: '植物生長需要 sunlight。' },
      { prompt: '英文拼字：哪一個是「森林」的正確拼法？', options: ['forrest', 'forest', 'foreest', 'forst'], answer: 1, hints: ['線索 1：單 r。', '線索 2：六個字母。'], explain: '森林為 forest。' },
      { prompt: '英文單字：A ____ has colorful petals.', options: ['flower', 'hammer', 'ladder', 'mirror'], answer: 0, hints: ['線索 1：花瓣。', '線索 2：花朵。'], explain: '花朵是 flower。' },
      { prompt: '英文詞彙：Bees collect ____ from flowers.', options: ['honey', 'sand', 'glass', 'iron'], answer: 0, hints: ['線索 1：蜜蜂採集。', '線索 2：蜂蜜。'], explain: '蜜蜂採集 honey。' },
      { prompt: '英文單字：Please throw trash into the ____.', options: ['bin', 'bed', 'map', 'sock'], answer: 0, hints: ['線索 1：垃圾桶的簡稱。', '線索 2：三個字母。'], explain: '垃圾桶可用 bin。' }
    ]
  },
  {
    id: 7,
    name: '碑林拓印師',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '西北碑廊',
    color: '#f97316',
    threeHex: 0xf97316,
    worldPos: { x: -46, z: -48 },
    questions: [
      { prompt: '成語填空（先寫缺字再選注音）：對牛彈「＿」', targetChar: '琴', options: ['ㄑㄧㄣˊ', 'ㄐㄧㄣˊ', 'ㄒㄧㄣˊ', 'ㄑㄧㄣˇ'], answer: 0, hints: ['線索 1：傳統樂器。', '線索 2：陽平聲。'], explain: '對牛彈琴的「琴」讀作 ㄑㄧㄣˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：班門弄「＿」', targetChar: '斧', options: ['ㄈㄨˇ', 'ㄆㄨˇ', 'ㄈㄨˊ', 'ㄏㄨˇ'], answer: 0, hints: ['線索 1：木工工具。', '線索 2：上聲。'], explain: '班門弄斧的「斧」讀作 ㄈㄨˇ。' },
      { prompt: '成語填空（先寫缺字再選注音）：半途而「＿」', targetChar: '廢', options: ['ㄈㄟˋ', 'ㄏㄨㄟˋ', 'ㄆㄟˋ', 'ㄅㄟˋ'], answer: 0, hints: ['線索 1：與荒廢、停止有關。', '線索 2：唇齒音、去聲。'], explain: '半途而廢的「廢」讀作 ㄈㄟˋ。' },
      { prompt: '成語填空（先寫缺字再選注音）：井底之「＿」', targetChar: '蛙', options: ['ㄨㄚ', 'ㄏㄨㄚ', 'ㄍㄨㄚ', 'ㄎㄨㄚ'], answer: 0, hints: ['線索 1：兩棲動物。', '線索 2：陰平聲。'], explain: '井底之蛙的「蛙」讀作 ㄨㄚ。' },
      { prompt: '成語填空（先寫缺字再選注音）：水落石「＿」', targetChar: '出', options: ['ㄔㄨ', 'ㄘㄨ', 'ㄓㄨ', 'ㄕㄨ'], answer: 0, hints: ['線索 1：顯現、浮現的意思。', '線索 2：卷舌送氣音、陰平。'], explain: '水落石出的「出」讀作 ㄔㄨ。' }
    ]
  },
  {
    id: 8,
    name: '旅人郵差',
    role: '英文日常句型',
    subject: 'EN',
    zone: '東南方小屋',
    color: '#38bdf8',
    threeHex: 0x38bdf8,
    worldPos: { x: 66, z: 16 },
    questions: [
      { prompt: '英文時間：A: "____ time is it?" B: "It\'s three."', options: ['What', 'Where', 'Why', 'When'], answer: 0, hints: ['線索 1：固定問句結構。', '線索 2：What time is it?。'], explain: '問幾點用 What time。' },
      { prompt: '英文遞物：A: "Can I use your pen?" B: "____"', options: ['Here you are.', 'I don\'t know.', 'Yes, I can\'t.', 'Not at all.'], answer: 0, hints: ['線索 1：遞出物品時的說法。', '線索 2：給你。'], explain: '遞東西給對方說 Here you are.。' },
      { prompt: '英文告別：A: "See you tomorrow." B: "____"', options: ['See you!', 'Nice to meet you.', 'I\'m fine.', 'Pardon?'], answer: 0, hints: ['線索 1：道別回應。', '線索 2：簡短呼應。'], explain: '道別時可回應 See you!。' },
      { prompt: '英文確認：A: "Is this your bag?" B: "____"', options: ['Yes, it is.', 'Yes, I do.', 'Yes, they are.', 'Yes, he is.'], answer: 0, hints: ['線索 1：主詞為 this。', '線索 2：答句用 it。'], explain: 'Is this...? 肯定簡答為 Yes, it is.。' },
      { prompt: '英文詞彙：Please ____ the door. It\'s cold.', options: ['close', 'paint', 'wash', 'climb'], answer: 0, hints: ['線索 1：天氣冷需要關門。', '線索 2：與 open 相反。'], explain: '關門用 close。' }
    ]
  },
  {
    id: 9,
    name: '篆刻工匠',
    role: '成語挖字＋手寫',
    subject: 'ZH',
    zone: '南西印坊',
    color: '#e879f9',
    threeHex: 0xe879f9,
    worldPos: { x: -16, z: 68 },
    questions: [
      { prompt: '成語填空（先寫缺字再選注音）：一鳴驚「＿」', targetChar: '人', options: ['ㄖㄣˊ', 'ㄌㄣˊ', 'ㄋㄣˊ', 'ㄖㄣˋ'], answer: 0, hints: ['線索 1：筆畫少、結構簡單。', '線索 2：陽平聲。'], explain: '一鳴驚人的「人」讀作 ㄖㄣˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：百步穿「＿」', targetChar: '楊', options: ['ㄧㄤˊ', 'ㄌㄧㄤˊ', 'ㄖㄤˊ', 'ㄏㄤˊ'], answer: 0, hints: ['線索 1：樹名。', '線索 2：陽平聲。'], explain: '百步穿楊的「楊」讀作 ㄧㄤˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：精益求「＿」', targetChar: '精', options: ['ㄐㄧㄥ', 'ㄑㄧㄥ', 'ㄓㄥ', 'ㄒㄧㄥ'], answer: 0, hints: ['線索 1：與缺字同字重複。', '線索 2：舌面音、陰平。'], explain: '精益求精的「精」讀作 ㄐㄧㄥ。' },
      { prompt: '成語填空（先寫缺字再選注音）：名列前「＿」', targetChar: '茅', options: ['ㄇㄠˊ', 'ㄆㄠˊ', 'ㄇㄠˇ', 'ㄈㄠˊ'], answer: 0, hints: ['線索 1：草字頭、陽平。', '線索 2：前茅。'], explain: '名列前茅的「茅」讀作 ㄇㄠˊ。' },
      { prompt: '成語填空（先寫缺字再選注音）：溫故知「＿」', targetChar: '新', options: ['ㄒㄧㄣ', 'ㄑㄧㄣ', 'ㄕㄣ', 'ㄒㄧㄣˋ'], answer: 0, hints: ['線索 1：與舊相反。', '線索 2：陰平聲。'], explain: '溫故知新的「新」讀作 ㄒㄧㄣ。' }
    ]
  }
];

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

async function loadQuestionsFromCSV(csvPath = './data/questions.csv') {
  try {
    const res = await fetch(csvPath);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    const rows = parseCSV(csvText).filter((r) => r.length >= 12 && r[0].trim() !== '');
    if (rows.length <= 1) return false;

    const grouped = new Map();
    QUESTIONERS.forEach((npc) => grouped.set(npc.id, []));

    for (let i = 1; i < rows.length; i++) {
      const [
        npcIdRaw,
        _subject,
        prompt,
        targetChar,
        optionA,
        optionB,
        optionC,
        optionD,
        answerRaw,
        hint1,
        hint2,
        explain
      ] = rows[i].map((s) => s.trim());

      const npcId = Number.parseInt(npcIdRaw, 10);
      const answer = Number.parseInt(answerRaw, 10);
      if (!grouped.has(npcId)) continue;

      const qObj = {
        prompt,
        options: [optionA, optionB, optionC, optionD],
        answer: Number.isNaN(answer) ? 0 : answer,
        hints: [hint1, hint2].filter(Boolean),
        explain
      };
      if (targetChar) qObj.targetChar = targetChar;
      grouped.get(npcId).push(qObj);
    }

    QUESTIONERS.forEach((npc) => {
      const list = grouped.get(npc.id);
      if (Array.isArray(list) && list.length > 0) {
        npc.questions = list;
      }
    });

    console.log(`[CSV] 已從 ${csvPath} 載入 ${rows.length - 1} 題`);
    return true;
  } catch (err) {
    console.warn(`[CSV] 無法讀取 ${csvPath}，將使用內建題庫備援：`, err);
    return false;
  }
}

if (typeof window !== 'undefined') {
  window.QUESTIONERS = QUESTIONERS;
  window.OUTFITS = OUTFITS;
  window.loadQuestionsFromCSV = loadQuestionsFromCSV;
}