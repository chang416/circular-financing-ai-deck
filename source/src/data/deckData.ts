export interface SceneBeat {
  headline: string;
  spoken: string;
  action?: string;
  payload?: unknown;
}

export interface SceneMeta {
  id: number;
  code: string;
  act: 'opening' | 'act1' | 'act2' | 'finale';
  actLabel: string;
  shortTitle: string;
  durationSec: number;
  beats: SceneBeat[];
  facts: string[];
}

export const SCENES_META: SceneMeta[] = [
  {
    id: 0,
    code: '01',
    act: 'opening',
    actLabel: '開場',
    shortTitle: '輝達單日 -14%',
    durationSec: 12,
    beats: [
      {
        headline: '一天之內，跌掉 14%。',
        spoken:
          '2026 年 11 月 20 日，輝達股價收在 125.53 美元，連跌七天、週線連七黑。讓整個華爾街震動的，是美國證管會盯上了一個詞——「AI 循環融資」。',
      },
      {
        headline: '錢，究竟在產業裡怎麼繞圈？',
        spoken:
          '今天分成兩半：先看懂 AI 巨頭之間這條「繞回原點的資金鏈」，再看懂我們怎麼把查核方法交給會自己動手的 AI 代理人。',
      },
    ],
    facts: [
      '2026/11/20 美股：輝達單日重挫 -14%，收盤 125.53 美元',
      '連續 7 個交易日下跌、週線連 7 週收黑，創 2008 金融海嘯以來最長連跌',
      '美國證管會（SEC）調查輝達會計處理；報導強調受調查不代表已認定違法',
      '承接第一講：供需、GDP、利率、股權、預期、三大法人、AI 幻覺與 Prompt 四宮格',
    ],
  },
  {
    id: 1,
    code: '02',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: '從早餐店到四兆巨塔',
    durationSec: 14,
    beats: [
      {
        headline: '營收創新高，不代表有賺錢。',
        spoken:
          '看懂循環融資，先分清三個詞。像這間小早餐店，一天收進 3 萬叫營收，扣掉 2 萬 5 成本，真正留下來的 5 千才叫獲利。',
        action: 'focusScale',
        payload: 'low',
      },
      {
        headline: '一座超過四兆台幣的算力巨塔。',
        spoken:
          '那蓋 AI 機房要花多少？Meta 單一家公司，2026 年資本支出就預估 1,350 到 1,450 億美元——超過四兆台幣。錢不夠怎麼辦？除了借錢、賣股，還有第三條路：供應商自己出錢。',
        action: 'focusScale',
        payload: 'high',
      },
    ],
    facts: [
      '融資三管道：借錢（債，要還本付息）、賣股份（股，分未來獲利）、供應商出錢',
      '營收（賣東西收進來的錢）≠ 獲利：早餐店 30,000 − 成本 25,000 ＝ 獲利 5,000',
      '資本支出：一次花大錢買能用很多年的晶片、資料中心與電力（1 GW ≈ 一座大型核電廠）',
      'Meta 2026 資本支出預估 1,350–1,450 億美元（逾新台幣 4 兆元）；Google、Amazon、微軟同級',
    ],
  },
  {
    id: 2,
    code: '03',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: '早餐店的千萬圓圈',
    durationSec: 14,
    beats: [
      {
        headline: '賣方出錢給買方，買方再回頭買貨。',
        spoken:
          '老王麵粉廠投資 1,000 萬入股小陳早餐店，小陳轉身就拿這 1,000 萬跟老王買麵粉與設備。錢繞一圈回到原點，這叫循環融資——本身不違法，汽車分期、綁約手機都很常見。',
        action: 'setScenario',
        payload: 'A',
      },
      {
        headline: '關鍵只有一個：最後誰真的付錢？',
        spoken:
          '如果街上滿滿都是掏錢吃早餐的真客人，雙邊一起賺大錢；但只要分店沒人上門，早餐店虧錢付不出貨款，麵粉廠的營收與投資也會同時蒸發。',
        action: 'setScenario',
        payload: 'B',
      },
    ],
    facts: [
      '老王麵粉廠投 1,000 萬換股 → 小陳早餐店回買 1,000 萬麵粉設備',
      '供應商融資形式包含入股投資、借款或擔保，本身並不違法',
      '情境 A（分店客滿）：外部終端現金流入，賣方與買方雙贏',
      '情境 B（分店無人）：買方虧損斷流，賣方營收消失且投資虧損',
    ],
  },
  {
    id: 3,
    code: '04',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: 'AI 六筆真實星環',
    durationSec: 18,
    beats: [
      {
        headline: '把六筆交易連起來，就是一個圓。',
        spoken:
          'AI 產業由賣晶片、蓋機房、做 AI 三群巨頭組成。輝達最高投資 OpenAI 一千億美元，換取部署 10 GW 輝達系統——每筆金額大到讓人目眩。',
        action: 'focusDeal',
        payload: 0,
      },
      {
        headline: '甲骨文、AMD、聯發科都在圓裡。',
        spoken:
          'AMD 給出 1.6 億股認股權證換 6 GW 訂單；甲骨文簽下三千億長約讓未來已簽約收入暴增 359%；連台灣的聯發科也發行 39 億美元可轉債，其中 35 億由輝達認購。',
        action: 'focusDeal',
        payload: 2,
      },
      {
        headline: '透視核心：輝達同時扮演三種角色。',
        spoken:
          '切開這座星環你會看見，輝達既是賣晶片的供應商、也是客戶的股東，甚至在 CoreWeave 案裡兼任保底買家。整個圓能不能轉，取決於最外圈的真實付費客戶。',
        action: 'toggleXray',
        payload: true,
      },
    ],
    facts: [
      '輝達 ↔ OpenAI：最高投 1,000 億換 10 GW（2026/8 輝達回應「不是循環融資，會付租金」，另投能源商 15 億＋20 年租約）',
      'AMD ↔ OpenAI：最高 1.6 億股認股權證換 6 GW 晶片',
      '甲骨文 ↔ OpenAI：據報 3,000 億 5 年約；甲骨文未來已簽約收入衝 4,550 億（年增 359%）',
      '輝達 ↔ CoreWeave：持股＋保底至 2032 年約 63 億未租算力；微軟/輝達投 Anthropic 100+50 億換 300 億雲端；聯發科 39 億可轉債輝達認購 35 億',
    ],
  },
  {
    id: 4,
    code: '05',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: '海面上預期・海面下帳單',
    durationSec: 14,
    beats: [
      {
        headline: '海面之上，市場在交易遙遠的未來。',
        spoken:
          '為什麼大家願意這樣互相綁定？看看水面上這兩座冰峰：OpenAI 募資估值 8,520 億美元，Anthropic 上市區間更指向 1.26 到 1.4 兆美元。',
        action: 'setBalanceMode',
        payload: 'calm',
      },
      {
        headline: '潛入海面下，虧損比營收更龐大。',
        spoken:
          '但把鏡頭沉進水底：OpenAI 2026 年第三季營收約 100 億美元，同一季營運虧損卻高達 109 億美元。算力帳單跑得比收進來的錢還快，這正是大家得互相出錢的原因。',
        action: 'setBalanceMode',
        payload: 'alert',
      },
    ],
    facts: [
      '海面上估值：OpenAI 2026/3 募資估值 8,520 億美元；Anthropic 發行區間對應 1.26–1.4 兆美元',
      '海面下帳單：OpenAI 2026 Q3 營收約 100 億美元（年增約 50%），同季營運虧損 109 億美元',
      '比較放心：最終客戶付真錢、循環佔比低、買方體質穩、財報揭露透明',
      '提高警覺：靠投資方撐營收、佔比高、買方持續虧損、財報難拆真實需求',
    ],
  },
  {
    id: 5,
    code: '06',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: '骨牌山谷與 2000 泡沫',
    durationSec: 15,
    beats: [
      {
        headline: '四重風險：從表外舉債到倒債保險。',
        spoken:
          '客戶高度集中在少數巨頭，加上甲骨文舉債、Meta 傳出約 270 億美元表外債務，連輝達五年期倒債保險 CDS 都一度跳上 82 基點。遠方那兩座遺址，正是 2000 年網路泡沫的朗訊與北電。',
        action: 'triggerDominoReset',
      },
      {
        headline: '只要第一張倒下，就會一路連動台灣。',
        spoken:
          '當 AI 公司募不到錢，就付不出機房租金，雲端還不出債、晶片砍單，最後震盪傳到台灣供應鏈。今天和 2000 年最大不同在於微軟與 Google 本身很賺錢，但高度集中的結構警鐘仍然存在。',
        action: 'triggerDominoFall',
      },
    ],
    facts: [
      '2026/10 美國兩智庫報告：難從財報拆出真實終端營收（但也說明交易本身不違法）',
      '表外債務：Meta 據報與 Blue Owl 合資設新公司表外舉債約 270 億美元；甲骨文、CoreWeave 直接舉債',
      '輝達 5 年期 CDS（倒債保險）2026/7 達約 82 基點（盤中曾漲約 14 基點）',
      '2000 網路泡沫：朗訊借客戶 67 億＋擔保 14 億；北電 2002 年跌破 3 美元、2009 破產',
    ],
  },
  {
    id: 6,
    code: '07',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: '2026 風暴與台積電巨壩',
    durationSec: 15,
    beats: [
      {
        headline: '2026 年，風暴從春天一路捲到冬天。',
        spoken:
          '從 3 月底 8,520 億高估值、7 月擔保傳聞重挫費半、11 月財報虧損曝光，一路走到 11 月 20 日美國證管會調查重挫 14%。這一年市場情緒反覆拉扯。',
        action: 'focusEvent',
        payload: 6,
      },
      {
        headline: '台積電的防火牆：2,342 億元客戶預付款。',
        spoken:
          '台灣主要是製造與組裝供應商，不是出資方。面對風險，台積電直接核定信用額度、超額先收現金、甚至派人赴美實勘機房——2026 年 6 月底手握 2,342 億元預付款，把風險擋在門外。',
        action: 'focusEvent',
        payload: 5,
      },
    ],
    facts: [
      '2026 七大事件：3/31 估值 8,520 億 → 7/28 擔保傳聞 → 8/17 輝達否認 → 11/10 Anthropic → 11/11 Q3 虧 109 億 → 11/16 台積電 → 11/20 SEC 調查 -14%',
      '台積電四重防線：依財報核定信用額度、超額先付現金、先付款保留產能、赴美實勘資料中心',
      '2026 年 6 月底台積電客戶預付款達新台幣 2,342 億元',
      '台灣供應鏈位置：台積電製造 → 輝達/AMD 設計 → 鴻海/廣達/緯創/緯穎組裝 → 雲端機房',
    ],
  },
  {
    id: 7,
    code: '08',
    act: 'act1',
    actLabel: '第一部｜循環融資',
    shortTitle: '讀新聞的四道關卡',
    durationSec: 15,
    beats: [
      {
        headline: '讀新聞不用算財報，先畫錢的方向。',
        spoken:
          '看第一題練習：A 投 B 五十億，同一天 B 買 A 六十億晶片。過了前兩關，在第三、四關立刻亮起紅燈——新聞根本沒寫算力租給誰，也沒寫差額十億是不是借來的。',
        action: 'setPractice',
        payload: 'p1',
      },
      {
        headline: '方向完全相反，就不是循環融資。',
        spoken:
          '換成第二題：台積電收 2,342 億預付款。箭頭立刻反轉——是買方先把現金交給賣方，賣方沒有出錢繞圈。記住這四個問題，下一步我們把它做成 AI 技能。',
        action: 'setPractice',
        payload: 'p2',
      },
    ],
    facts: [
      '四個問題：① 錢從誰口袋出來？② 流回誰手上？③ 最終付錢客戶是誰？④ 中間有沒有借錢？',
      '練習 1（A 投 B 50 億 / B 買 A 60 億）：第 3、4 題屬「新聞未提及」，切勿自行腦補',
      '練習 2（台積電預付款 2,342 億）：買方先付款給賣方，方向相反，屬於賣方風控防火牆',
      '第一部收尾：把這四個固定查核步驟存成「技能」，準備交給第二部的 AI Agent',
    ],
  },
  {
    id: 8,
    code: '09',
    act: 'act2',
    actLabel: '第二部｜AI 代理人',
    shortTitle: '會自己繞圈的 Agent',
    durationSec: 15,
    beats: [
      {
        headline: '從「問答」升級成「交辦任務」。',
        spoken:
          '輝達在 CES 2025 指出 AI 正跨入「代理 AI」時代，這正是第一部大家狂蓋機房的理由。AI 代理人靠模型當腦、技能當手冊、工具當手腳，沿著「想、做、看結果、調整」四顆咬合齒輪把事做完。',
        action: 'focusPhase',
        payload: 0,
      },
      {
        headline: 'AI 幫你省下找的時間，信不信仍是你的事。',
        spoken:
          '我們用 Gemini 任務模式實測查 5 則新聞：3 則讀到原文完全相符、1 則被擋爬蟲、1 則卡付費牆。交辦時記得寫清四要素：目標、範圍、成品格式，以及絕對不能踩的邊界。',
        action: 'focusPhase',
        payload: 2,
      },
    ],
    facts: [
      '輝達 CES 2025 四階段：感知 AI → 生成式 AI → 代理 AI（Agentic AI）→ 實體 AI',
      'Agent 三元件：模型（腦）＋技能（工作手冊）＋工具（手腳）；四階段迴圈：想 → 做 → 看結果 → 調整',
      'Gemini 任務模式演進：2025/11 Gemini Agent → 2026/5 Spark → 2026/11 任務（11/17 起美日韓等六國免費；台灣需 AI Pro 以上，年滿 18 歲開活動記錄）',
      '實測 5 則新聞查核：3 則原文相符、1 則擋自動瀏覽、1 則付費牆；好指令四要素：目標、範圍、成品格式、邊界',
    ],
  },
  {
    id: 9,
    code: '10',
    act: 'act2',
    actLabel: '第二部｜AI 代理人',
    shortTitle: 'SKILL.md 與權限保險庫',
    durationSec: 15,
    beats: [
      {
        headline: '寫一次說明書反覆用，規則永遠生效。',
        spoken:
          '左邊這本翻開的手冊就是 SKILL.md：平常 AI 只記標題和說明，遇到對應工作才翻開讀完整步驟；「規則」則是每次對話自動套用的底線，像是永遠用繁體中文、絕不刪檔。',
        action: 'setPermission',
        payload: 1,
      },
      {
        headline: '權限決定 AI 可以不問你就做多少事。',
        spoken:
          '右邊的本機工作站共有三道防線：登入付款禁區、工作夾外先問、隔離沙盒。日常用 Default 最安心，千萬不要為了省事點開 Turbo——一旦全開，三道玻璃結界會全部收起。',
        action: 'setPermission',
        payload: 3,
      },
    ],
    facts: [
      'Google 內建五技能：會前準備、取得多元觀點、模仿寫作風格、激發新靈感、集中精力',
      'SKILL.md 四欄位：名稱、說明、使用說明、新增檔案；上限 100 MB，Gemini 與 Antigravity 通用',
      'Antigravity 本機桌面 App：不寫程式選「知識型工作」版面，先用 /plan 看計畫再按 Proceed',
      '四級權限：Request Review / Default / Auto / Turbo（切勿為省事開 Turbo）＋內建三道保護',
    ],
  },
  {
    id: 10,
    code: '11',
    act: 'act2',
    actLabel: '第二部｜AI 代理人',
    shortTitle: 'MCP 萬用匯流排與五配方',
    durationSec: 15,
    beats: [
      {
        headline: '技能教它怎麼做，MCP 讓它碰得到東西。',
        spoken:
          'MCP 就像 AI 世界的統一充電頭：只要服務接上這座萬用匯流排，無論是搜尋、雲端硬碟、Gmail 還是本機資料夾，都能滑進插槽安全互通。',
        action: 'focusRecipe',
        payload: 0,
      },
      {
        headline: '誰去做＋技能＋服務，組出五套即用配方。',
        spoken:
          '點選下方任一套工作配方——例如把 12 份本機 PDF 整理成比較表，對應的模組就會自動鎖進匯流排。記住五條安全守則：只給最小權限、寄信刪除自己確認、絕不交出密碼。',
        action: 'focusRecipe',
        payload: 2,
      },
    ],
    facts: [
      'Gemini 內建 Google Workspace 連接器，並可在「＋自訂」貼 https:// 網址（只接信任來源）',
      'Antigravity MCP 商店共 73 個元件：資料庫 15、開發工具 17、設計 8、分析/AI/雲端 33（含 Notion），設定檔 ~/.gemini/config/mcp_config.json',
      '五個配方：週一財經剪報（排程最多 10 個）、會後五分鐘待辦、12 份 PDF 比較表、只動複本合併十份 Excel、明日客戶會前提要',
      '五條安全守則：最小權限・寄刪付自確認・不交密碼帳密・只接信任 MCP・抽查原始來源',
    ],
  },
  {
    id: 11,
    code: '12',
    act: 'finale',
    actLabel: '終極彩蛋',
    shortTitle: '這份簡報是誰做的',
    durationSec: 16,
    beats: [
      {
        headline: '這份 126 頁簡報，全部是 AI 自己做的。',
        spoken:
          '最後揭曉一個彩蛋：你剛才學完的整份 126 頁原講義，從查資料、找圖截圖、寫內容到 3,281 行排版程式，全是 AI 派 3 位助理花約 35 分鐘做出來的，一頁都沒經人手排版。',
        action: 'setFinaleMode',
        payload: 'grid',
      },
      {
        headline: '判斷對不對、好不好，永遠是人的工作。',
        spoken:
          '第一部是錢的圓圈，第二部是 AI 工作的圓圈。兩道圓環交會的正中央，站的始終是人——把任務說清楚，然後認真看成品，最終的判斷永遠屬於你。',
        action: 'setFinaleMode',
        payload: 'rings',
      },
    ],
    facts: [
      '幕後數據：126 頁含講稿 ・ 35 個自找自截圖片素材 ・ 3 位 AI 研究助理 ・ 3,281 行排版程式 ・ 約 35 分鐘交出第一版',
      '工作流程：先讀上一份 272 頁講義避重複 → 3 助理分頭查證 → 開瀏覽器操作 Gemini 截圖 → 逐篇核對原文 → 12 頁縮圖總表自檢換圖',
      '老師只打了一段符合「目標、範圍、成品格式、邊界」的指令，看完第一版再提修改意見交給 AI 迭代',
      '今日帶走三件事：看清錢的方向・交辦設好邊界・把常做的事存成技能',
    ],
  },
];

export interface AiDealCase {
  id: string;
  tag: string;
  title: string;
  moneyFlow: string;
  returnFlow: string;
  detail: string;
  nodeIndices: [number, number];
  edgeType: 'invest' | 'purchase' | 'guarantee';
}

export const AI_DEAL_CASES: AiDealCase[] = [
  {
    id: 'nvda-openai',
    tag: '01',
    title: '輝達 ↔ OpenAI',
    moneyFlow: '最高投資 1,000 億美元（每 1 GW 分批）',
    returnFlow: '部署 10 GW 輝達系統',
    detail: '2026/8 輝達回應「不是循環融資，OpenAI 會付租金」，並另投能源開發商 15 億蓋機房簽 20 年租約。',
    nodeIndices: [0, 1],
    edgeType: 'invest',
  },
  {
    id: 'amd-openai',
    tag: '02',
    title: 'AMD ↔ OpenAI',
    moneyFlow: '最多 1.6 億股認股權證',
    returnFlow: '採購 6 GW AMD 晶片',
    detail: 'OpenAI 買越多 AMD 晶片，AMD 股價越可能上漲，手中認股權證也就越值錢。',
    nodeIndices: [2, 1],
    edgeType: 'invest',
  },
  {
    id: 'oracle-openai',
    tag: '03',
    title: '甲骨文 ↔ OpenAI',
    moneyFlow: '舉債蓋資料中心出租',
    returnFlow: '據報簽下約 3,000 億美元 5 年合約',
    detail: '甲骨文「未來已簽約收入」衝上 4,550 億美元（年增 359%）：合約簽了，錢還沒全部收到。',
    nodeIndices: [3, 1],
    edgeType: 'purchase',
  },
  {
    id: 'nvda-coreweave',
    tag: '04',
    title: '輝達 ↔ CoreWeave',
    moneyFlow: '持股＋2032 前保底買約 63 億未租算力',
    returnFlow: '大量採購輝達晶片',
    detail: '像麵粉廠承諾「賣不完的早餐我包下來」，輝達同時身兼供應商、股東與保底買家。',
    nodeIndices: [0, 4],
    edgeType: 'guarantee',
  },
  {
    id: 'msft-nvda-anthropic',
    tag: '05',
    title: '微軟・輝達 ↔ Anthropic',
    moneyFlow: '最高投資 100 億＋50 億美元',
    returnFlow: '承諾購買 300 億美元微軟雲',
    detail: '三方同日宣布，投資方之一正是 Anthropic 未來要付錢的雲端供應商。',
    nodeIndices: [5, 6],
    edgeType: 'invest',
  },
  {
    id: 'nvda-mediatek',
    tag: '06',
    title: '輝達 ↔ 聯發科（台灣）',
    moneyFlow: '認購 35 億海外可轉債（總額 39 億、票面 0%）',
    returnFlow: '支應外幣購料幫客戶做 AI 晶片',
    detail: '可轉債先借錢、日後可選換股，台灣半導體鏈也在這圈資本連動之中。',
    nodeIndices: [0, 7],
    edgeType: 'invest',
  },
];

export interface TimelineEvent2026 {
  date: string;
  headline: string;
  detail: string;
  severity: 'neutral' | 'warn' | 'shock' | 'defense';
}

export const TIMELINE_2026: TimelineEvent2026[] = [
  { date: '3/31', headline: 'OpenAI 估值 8,520 億', detail: '完成募資，市場願為 AI 未來成長預期付高價。', severity: 'neutral' },
  { date: '7/28', headline: '傳輝達替 OpenAI 擔保', detail: '費半重挫；輝達 5 年期 CDS 達約 82 基點（盤中漲約 14 基點）。', severity: 'warn' },
  { date: '8/17', headline: '輝達否認循環融資', detail: '發文稱「不是。OpenAI 會付租金」，揭露 15 億投資能源商＋20 年租約。', severity: 'neutral' },
  { date: '11/10', headline: 'Anthropic 發行區間', detail: '對應估值 1.26–1.4 兆美元，低於先前市場傳聞。', severity: 'warn' },
  { date: '11/11', headline: 'OpenAI Q3 虧 109 億', detail: '營收約 100 億美元（年增 50%），營運虧損 109 億美元。', severity: 'warn' },
  { date: '11/16', headline: '台積電 2,342 億預付款', detail: '依財報核定信用額度、超額先收現金、赴美實勘機房；客戶預付款 2,342 億元。', severity: 'defense' },
  { date: '11/20', headline: '證管會調查・跌 14%', detail: '受調查不代表已認定違法；代理執行長克雷斯稱未來融資採更嚴格篩選。', severity: 'shock' },
];

export interface PracticeCase {
  id: 'p1' | 'p2';
  label: string;
  headline: string;
  verdict: string;
  verdictTone: 'warn' | 'safe';
  answers: Array<{ q: string; a: string; highlight: 'ok' | 'missing' | 'reverse' }>;
}

export const PRACTICE_CASES: Record<'p1' | 'p2', PracticeCase> = {
  p1: {
    id: 'p1',
    label: '練習 1｜A 投 B 50 億、B 買 A 60 億',
    headline: 'A 晶片公司宣布投資 B 雲端公司 50 億美元；同一天，B 公司宣布向 A 公司採購 60 億美元晶片。',
    verdict: '第 3、4 關「新聞未提及」：不知算力租給誰，也不知 10 億差額是否舉債。',
    verdictTone: 'warn',
    answers: [
      { q: '① 錢從哪來', a: 'A 公司投資入股 50 億', highlight: 'ok' },
      { q: '② 流回誰手', a: '回流 A 公司作晶片貨款', highlight: 'ok' },
      { q: '③ 最終客戶', a: '新聞未提及！須查算力租約', highlight: 'missing' },
      { q: '④ 有無借錢', a: '新聞未提及！10 億差額哪來？', highlight: 'missing' },
    ],
  },
  p2: {
    id: 'p2',
    label: '練習 2｜台積電收 2,342 億預付款',
    headline: '2026 年 6 月底台積電客戶預付款高達 2,342 億元，要求部分客戶先付現金才保留產能。',
    verdict: '方向完全相反，不算循環融資——是買方先付錢給賣方降低風險。',
    verdictTone: 'safe',
    answers: [
      { q: '① 錢從哪來', a: '買方先付現金給賣方', highlight: 'reverse' },
      { q: '② 流回誰手', a: '賣方先收款，沒有出錢繞圈', highlight: 'reverse' },
      { q: '③ 最終客戶', a: '風險由客戶承擔，另核額度', highlight: 'reverse' },
      { q: '④ 有無借錢', a: '台積電未墊資擔保，築起防線', highlight: 'reverse' },
    ],
  },
};

export interface PermissionLevel {
  id: 'review' | 'default' | 'auto' | 'turbo';
  name: string;
  zhSummary: string;
  advice: string;
  shieldLayers: number;
  warning: boolean;
}

export const PERMISSION_LEVELS: PermissionLevel[] = [
  { id: 'review', name: 'Request Review', zhSummary: '每個動作都先問你', advice: '初學者最推薦・三道結界全開', shieldLayers: 3, warning: false },
  { id: 'default', name: 'Default', zhSummary: '安全內自動，敏感操作先問', advice: '日常首選・完整保留三道保護結界', shieldLayers: 3, warning: false },
  { id: 'auto', name: 'Auto', zhSummary: '可復原自動，高風險仍會問', advice: '進階效率模式・保留兩道核心結界', shieldLayers: 2, warning: false },
  { id: 'turbo', name: 'Turbo', zhSummary: '不設限制，全部直接執行', advice: '高度警戒！0 層結界，切勿為省事開啟', shieldLayers: 0, warning: true },
];

export interface WorkRecipe {
  id: string;
  num: string;
  title: string;
  who: string;
  skill: string;
  services: string;
  keyStep: string;
  activeBranches: number[];
}

export const WORK_RECIPES: WorkRecipe[] = [
  { id: 'r1', num: '配方 1', title: '週一財經剪報', who: 'Gemini 任務＋排程（上限 10 個）', skill: '財經新聞拆解', services: '搜尋・文件', keyStep: '收到五則新聞表後，親自點開連結抽查原文', activeBranches: [0, 1] },
  { id: 'r2', num: '配方 2', title: '會後五分鐘待辦', who: 'Gemini 對話', skill: '會議紀錄整理', services: '雲端硬碟・Gmail', keyStep: '補上「待確認」負責人，草稿確認後自己按寄出', activeBranches: [0, 2] },
  { id: 'r3', num: '配方 3', title: '12 份 PDF 比較表', who: 'Antigravity（知識型工作版面）', skill: '自訂「報告比較表」', services: '本機資料夾', keyStep: '先用 /plan 看計畫按 Proceed，隨機抽三份對原文', activeBranches: [3] },
  { id: 'r4', num: '配方 4', title: '合併十份 Excel', who: 'Antigravity', skill: '交代清楚邊界即可', services: '本機複本資料夾', keyStep: '只動複本、另存新檔不覆蓋、核對總筆數與金額', activeBranches: [3] },
  { id: 'r5', num: '配方 5', title: '明日客戶會前提要', who: 'Gemini 對話或任務', skill: '內建「會前準備」', services: '日曆・Gmail・硬碟', keyStep: '自動整合往來信件，輸出背景・目標・敏感事項', activeBranches: [0, 1, 2] },
];

export const SAFETY_RULES = [
  '① 只給完成工作需要的權限與資料夾',
  '② 寄信、刪除、付款，一律自己最後確認',
  '③ 身分證字號、密碼、帳戶號碼不交給它',
  '④ 只接自己信任的 MCP 與連接器',
  '⑤ 成品數字與連結，抽查原始來源',
];

export const META_REVEAL_STATS = [
  { value: 126, suffix: ' 頁', label: '投影片含講稿' },
  { value: 35, suffix: ' 個', label: '自找自截素材' },
  { value: 3, suffix: ' 位', label: 'AI 研究助理' },
  { value: 3281, suffix: ' 行', label: '自寫排版程式' },
  { value: 35, prefix: '約 ', suffix: ' 分鐘', label: '交出第一版' },
];
