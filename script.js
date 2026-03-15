/**
 * 豪華郵輪密室殺人案｜星辰號
 * 遊戲核心邏輯腳本
 */

// ==========================================
// 遊戲資料定義
// ==========================================

const GAME_DATA = {
    locations: [
        { id: "vip", name: "VIP 套房", desc: "案發現場，死者的房間。", clueId: "c_glass", msg: "你在地毯上發現了一個破裂的高腳杯，杯底殘留著白色粉末。" },
        { id: "casino", name: "豪華賭場與酒吧", desc: "維多利亞與威廉聲稱的所在地。", clueId: "c_bartender", msg: "你詢問了酒保，酒保表示：「威廉先生昨晚喝得很醉，但他大約在 10:15 左右離開了酒吧大約十分鐘。」" },
        { id: "deck", name: "甲板與步道", desc: "蘇菲亞聲稱的所在地。", clueId: "c_earring", msg: "你在甲板角落的縫隙中，找到了一枚閃亮的『珍珠耳環』。這似乎是維多利亞常戴的款式。" },
        { id: "monitor", name: "船長室與監控室", desc: "掌控全船監視器畫面與航行紀錄。", clueId: "c_cctv", msg: "你查看了昨晚的監視器紀錄，發現 10:05 曾有一名穿著清潔工制服的人進入 VIP 走廊，但身形明顯比艾蓮娜高大許多！" },
        { id: "clinic", name: "醫務室", desc: "林醫生的工作區，存放各類化學藥品。", clueId: "c_poison", msg: "你在醫務室的廢棄紙簍裡找到一張被撕碎的藥品盤點單，上面顯示『氰化物』在兩天前就已遺失。" },
        { id: "staff", name: "員工休息區", desc: "女僕艾蓮娜的住處。", clueId: "c_gossip", msg: "你聽到其他員工在閒言閒語：「艾蓮娜最近好像發財了？而且昨晚 10 點根本沒看到她在休息區啊。」" }
    ],
    suspects: [
        { id: "victoria", name: "維多利亞 (妻子)", role: "妻子", clueReq: "c_earring", defaultMsg: "「我說過了，我昨晚都在賭場打牌，那裡那麼多人都可以作證。我先生的死我也很難過...」", revealMsg: "（當你出示甲板上找到的耳環）「...好吧。我昨晚確實去了甲板，因為我跟偵探傑克約好在那裡拿一份關於遺產的機密文件。但我絕對沒有殺人！」", revealClueId: "c_vic_truth" },
        { id: "william", name: "威廉 (合夥人)", role: "合夥人", clueReq: "c_bartender", defaultMsg: "「亞歷山大就是個固執的老頭！不過我昨晚都在酒吧買醉，什麼都不知道。」", revealMsg: "（當你提到酒保的證詞）「你、你胡說！我...我只是去上了個廁所！順便去他的房間外面罵了他幾句，但我發現門鎖著就走了！」", revealClueId: "c_wil_truth" },
        { id: "sophia", name: "蘇菲亞 (長女)", role: "長女", clueReq: null, defaultMsg: "「那個男人的死活與我無關。我昨晚確實在甲板上散步，那時我看到一個穿著清潔工衣服的人慌慌張張地把一個小藥瓶丟進海裡。」", revealMsg: "", revealClueId: "c_sop_witness" },
        { id: "miller", name: "米勒船長", role: "船長", clueReq: "c_cctv", defaultMsg: "「身為一船之長，發生這種事我深感遺憾。昨晚 10:00 到 10:30 我都在船長室與大副討論航向。」", revealMsg: "（當你質問監視器上可疑的清潔工）「...監視器有死角是常有的事。我不清楚那個人是誰。偵探，請你不要干涉船務。」", revealClueId: "c_cap_lie" },
        { id: "dr_lin", name: "林醫生", role: "私人醫生", clueReq: "c_poison", defaultMsg: "「亞歷山大先生的心臟一直不太好。昨晚我也只是在醫務室裡整理物資而已。」", revealMsg: "（當你拿出藥品盤點單）「這...這是我失職。氰化物確實在兩天前不見了，我怕被開除才隱瞞的。但我絕不是兇手！」", revealClueId: "c_lin_truth" },
        { id: "elena", name: "女僕艾蓮娜", role: "女僕", clueReq: "c_gossip", defaultMsg: "「我、我昨晚 10 點後就在休息區睡覺了。今早去打掃才發現老爺他...嗚嗚...」", revealMsg: "（當你提到員工的閒言閒語）「我坦白！昨晚 9:50 是船長用內線電話叫我去底層甲板盤點備品，我根本不在休息區！那筆錢...也是船長早就給我的封口費，叫我配合他的說詞！」", revealClueId: "c_ele_truth" },
        { id: "jack", name: "私家偵探傑克", role: "私家偵探", clueReq: "c_vic_truth", defaultMsg: "「同行，別來打探我的事。我昨晚在客艙整理資料，沒去哪裡。」", revealMsg: "（當你提到維多利亞去甲板見他的事）「哼，既然維多利亞都說了。沒錯，亞歷山大其實聘請我調查維多利亞與米勒船長私下轉移公司資金的證據。我昨晚把證據交給維多利亞警告她，船長可能已經發現了。」", revealClueId: "c_jac_truth" }
    ],
    // 總計可收集線索清單 (用於展示)
    clueDict: {
        "c_glass": "【現場】破裂的高腳杯與殘留粉末 (VIP套房)",
        "c_bartender": "【證詞】酒保表示威廉 10:15 曾離開酒吧 (賭場)",
        "c_earring": "【物品】維多利亞的珍珠耳環 (甲板)",
        "c_cctv": "【監視器】10:05 有高大假清潔工進入VIP走廊 (監控室)",
        "c_poison": "【文件】氰化物遺失盤點單 (醫務室)",
        "c_gossip": "【閒言】艾蓮娜10點不在休息區且最近發財 (員工區)",
        "c_vic_truth": "【隱藏證詞】維多利亞案發時在甲板見傑克",
        "c_wil_truth": "【隱藏證詞】威廉10:15去過案發現場門口",
        "c_sop_witness": "【關鍵證詞】蘇菲亞目擊假清潔工將藥瓶丟入海中",
        "c_cap_lie": "【疑點】船長對假清潔工的閃爍其詞",
        "c_lin_truth": "【隱藏證詞】林醫生承認兩天前氰化物已被偷",
        "c_ele_truth": "【關鍵證詞】艾蓮娜案發時被船長調離，並收了封口費",
        "c_jac_truth": "【核心動機】傑克證實船長與妻子盜用資金，且船長可能已察覺"
    }
};

// ==========================================
// 遊戲狀態管理
// ==========================================

let state = {
    turn: 1,
    cluesFound: new Set(),
    investigatedLocs: new Set(),
    questionedSuspects: new Set()
};

// ==========================================
// DOM 元素選取
// ==========================================
const DOM = {
    storyText: document.getElementById('story-text'),
    turnCounter: document.querySelector('#turn-counter .highlight'),
    clueCounter: document.querySelector('#clue-counter .highlight'),
    typingIndicator: document.getElementById('typing-indicator'),
    storyPanel: document.getElementById('story-panel'),
    actionBtns: document.querySelectorAll('.action-btn'),
    modalOverlay: document.getElementById('modal-overlay'),
    modalTitle: document.getElementById('modal-title'),
    modalBody: document.getElementById('modal-body'),
    modalClose: document.getElementById('modal-close'),
    deduceOverlay: document.getElementById('deduce-overlay'),
    deduceClose: document.getElementById('deduce-close'),
    suspectSelect: document.getElementById('suspect-select'),
    clueSelect: document.getElementById('clue-select'),
    confirmDeduceBtn: document.getElementById('confirm-deduce-btn')
};

// ==========================================
// 核心輔助函數
// ==========================================

// 延遲執行 (模擬思考時間)
const sleep = ms => new Promise(res => setTimeout(res, ms));

// 打字機效果印出系統訊息或對話
async function printMessage(text, type = 'system', speaker = '') {
    // 預先產生 DOM
    const div = document.createElement('div');
    div.className = 'log-entry';
    if (type === 'system') {
        div.className += ' log-system';
    } else if (type === 'dialogue') {
        div.className += ' log-dialogue';
        div.innerHTML = `<strong>${speaker}：</strong><span></span>`;
    } else if (type === 'clue') {
        div.className += ' log-clue';
    }

    DOM.storyText.appendChild(div);
    const targetNode = type === 'dialogue' ? div.querySelector('span') : div;
    
    // 將面板滾動到底部
    DOM.storyPanel.scrollTop = DOM.storyPanel.scrollHeight;

    // 禁用動作按鈕並顯示等待動畫 (選擇性)
    toggleActions(false);
    
    // 簡單的逐字印出
    for (let char of text) {
        targetNode.innerHTML += char;
        // 定期將面板滾動到底部，確保長對話可見
        DOM.storyPanel.scrollTop = DOM.storyPanel.scrollHeight;
        await sleep(20); // 打字速度
    }

    // 更新完畢
    toggleActions(true);
}

// 增加回合數
function addTurn() {
    state.turn++;
    DOM.turnCounter.innerText = state.turn;
}

// 取得線索
async function addClue(clueId) {
    if (!state.cluesFound.has(clueId)) {
        state.cluesFound.add(clueId);
        DOM.clueCounter.innerText = state.cluesFound.size;
        await printMessage(`【獲得線索】${GAME_DATA.clueDict[clueId]}`, 'clue');
    }
}

// 掌控動作按鈕可用性
function toggleActions(enable) {
    DOM.actionBtns.forEach(btn => {
        btn.disabled = !enable;
    });
}

// ==========================================
// 彈窗與互動邏輯
// ==========================================

function openModal(title, htmlContent) {
    DOM.modalTitle.innerText = title;
    DOM.modalBody.innerHTML = htmlContent;
    DOM.modalOverlay.classList.remove('hidden');
}

function closeModal() {
    DOM.modalOverlay.classList.add('hidden');
}

DOM.modalClose.addEventListener('click', closeModal);
DOM.deduceClose.addEventListener('click', () => DOM.deduceOverlay.classList.add('hidden'));

// 綁定所有主動作按鈕
DOM.actionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        handleAction(action);
    });
});

async function handleAction(action) {
    switch (action) {
        case 'investigate':
            showInvestigateMenu();
            break;
        case 'question':
            showQuestionMenu();
            break;
        case 'clues':
            showClues();
            break;
        case 'review':
            await reviewIntel();
            break;
        case 'deduce':
            showDeduceMenu();
            break;
    }
}

// 1. 調查地點
function showInvestigateMenu() {
    let content = '';
    GAME_DATA.locations.forEach(loc => {
        const isExplored = state.investigatedLocs.has(loc.id);
        const styleText = isExplored ? 'opacity: 0.6;' : '';
        const badge = isExplored ? '(已調查)' : '';
        content += `<button class="choice-btn" style="${styleText}" onclick="doInvestigate('${loc.id}')">
            ${loc.name} ${badge}<br><small>${loc.desc}</small>
        </button>`;
    });
    openModal('選擇地點進行調查', content);
}

window.doInvestigate = async function(locId) {
    closeModal();
    const loc = GAME_DATA.locations.find(l => l.id === locId);
    
    await printMessage(`>> 偵探前往了【${loc.name}】進行調查...`);
    addTurn();
    
    if (state.investigatedLocs.has(locId)) {
        await printMessage("你仔細搜查了一遍，但沒有發現其他新的線索。");
    } else {
        state.investigatedLocs.add(locId);
        await printMessage(loc.msg, 'system');
        await addClue(loc.clueId);
    }
};

// 2. 詢問角色
function showQuestionMenu() {
    let content = '';
    GAME_DATA.suspects.forEach(sus => {
        const isQuestioned = state.questionedSuspects.has(sus.id);
        let badge = isQuestioned ? '(已詢問)' : '';
        // 檢查是否有前置線索可以突破心防
        let canBreak = sus.clueReq && state.cluesFound.has(sus.clueReq);
        if (canBreak) badge = '<span style="color:var(--danger-color)">(有新對話!)</span>';

        content += `<button class="choice-btn" onclick="doQuestion('${sus.id}')">
            ${sus.name} - ${sus.role} ${badge}
        </button>`;
    });
    openModal('選擇詢問對象', content);
}

window.doQuestion = async function(susId) {
    closeModal();
    const sus = GAME_DATA.suspects.find(s => s.id === susId);
    const canBreak = sus.clueReq && state.cluesFound.has(sus.clueReq);
    
    await printMessage(`>> 偵探找上了【${sus.name}】進行詢問...`);
    addTurn();
    
    if (canBreak && !state.cluesFound.has(sus.revealClueId)) {
        // 出示關鍵線索突破心防
        await printMessage(sus.revealMsg, 'dialogue', sus.name);
        await addClue(sus.revealClueId);
    } else if (canBreak && state.cluesFound.has(sus.revealClueId)) {
        await printMessage(`「我已經把我知道的都告訴你了...」`, 'dialogue', sus.name);
    } else {
        // 預設說謊或隱瞞的對話
        await printMessage(sus.defaultMsg, 'dialogue', sus.name);
        if (!sus.clueReq && sus.revealClueId && !state.cluesFound.has(sus.revealClueId)) {
            // 例：蘇菲亞不需要門檻，第一次對話直接給線索
            await addClue(sus.revealClueId);
        }
    }
    state.questionedSuspects.add(susId);
};

// 3. 查看線索
function showClues() {
    if (state.cluesFound.size === 0) {
        openModal('已收集線索', '<p style="text-align:center; color:gray;">目前尚未收集到任何線索。</p>');
        return;
    }
    
    let content = '';
    state.cluesFound.forEach(clueId => {
        content += `
        <div class="clue-card">
            <h4>${GAME_DATA.clueDict[clueId]}</h4>
        </div>`;
    });
    openModal(`已收集線索 (${state.cluesFound.size}/15)`, content);
}

// 4. 情報整理
async function reviewIntel() {
    await printMessage(`>> 偵探停下腳步，重新整理腦中的情報...`);
    addTurn();
    let intel = `目前經過 ${state.turn} 回合的調查：<br>`;
    intel += `- 發現了 ${state.cluesFound.size} 個線索。<br>`;
    intel += `- 拜訪了 ${state.investigatedLocs.size} 個地點。 <br>`;
    if (state.cluesFound.size < 5) {
        intel += `情報仍嚴重不足，請多拜訪不同地點收集基礎證據。`;
    } else if (!state.cluesFound.has("c_ele_truth") || !state.cluesFound.has("c_jac_truth")) {
        intel += `嫌疑人間似乎仍有人在說謊。你需要用收集到的證據去突破他們的心防。`;
    } else {
        intel += `所有拼圖似乎都湊齊了。那個案發時出現在走廊的「高大清潔工」、被盜用的氰化物、以及背後的龐大資金利益...真相只有一個！`;
    }
    await printMessage(intel, 'system');
}

// 5. 推理犯人 (初始選單)
function showDeduceMenu() {
    // 填充下拉選單
    DOM.suspectSelect.innerHTML = '<option value="" disabled selected>請選擇嫌疑人...</option>';
    GAME_DATA.suspects.forEach(s => {
        DOM.suspectSelect.innerHTML += `<option value="${s.id}">${s.name}</option>`;
    });

    DOM.clueSelect.innerHTML = '<option value="" disabled selected>請選擇決定性線索...</option>';
    if (state.cluesFound.size === 0) {
        DOM.clueSelect.innerHTML += `<option value="none" disabled>目前無可用線索</option>`;
    } else {
        state.cluesFound.forEach(cid => {
            DOM.clueSelect.innerHTML += `<option value="${cid}">${GAME_DATA.clueDict[cid]}</option>`;
        });
    }

    DOM.deduceOverlay.classList.remove('hidden');
}

// 驗證推理選單的按鈕
DOM.suspectSelect.addEventListener('change', checkDeduceForm);
DOM.clueSelect.addEventListener('change', checkDeduceForm);

function checkDeduceForm() {
    if (DOM.suspectSelect.value && DOM.clueSelect.value) {
        DOM.confirmDeduceBtn.disabled = false;
    } else {
        DOM.confirmDeduceBtn.disabled = true;
    }
}

DOM.confirmDeduceBtn.addEventListener('click', async () => {
    const sId = DOM.suspectSelect.value;
    const cId = DOM.clueSelect.value;
    DOM.deduceOverlay.classList.add('hidden');
    await triggerEnding(sId, cId);
});

// ==========================================
// 結局系統
// ==========================================

async function triggerEnding(suspectId, clueId) {
    toggleActions(false); // 遊戲結束鎖定
    await printMessage(`>> 偵探召集了所有人。「兇手就在我們之中！」`, 'system');
    await printMessage(`「真正下手謀殺亞歷山大先生的人...就是你，${GAME_DATA.suspects.find(s=>s.id===suspectId).name}！」`, 'dialogue', '偵探');
    await printMessage(`「而能夠證明這一切的關鍵證據，正是這個：【${GAME_DATA.clueDict[clueId]}】！」`, 'dialogue', '偵探');
    
    await sleep(2000);

    // 船長 (高大清潔工) 且用女僕被調包的證詞或監視器
    // 隱藏結局：需要全線索或是指出資金動機+船長
    if (suspectId === 'miller') {
        if (state.cluesFound.size === 13 && clueId === 'c_jac_truth') { // 接近所有線索，此處簡化判斷
            // 隱藏真相結局
            await printMessage("米勒船長臉色鐵青。他意識到你不僅看破了他假扮清潔工潛入VIP套房的手法，連他與維多利亞盜用資金的殺人動機都被徹底揭發。", 'system');
            await printMessage("「你贏了，偵探。沒錯，氰化物是我偷的，我也利用船長權限支開了艾蓮娜並刪除部分監視器紀錄...但我一切都是為了這艘船的營運！亞歷山大那傢伙想撤資，我別無選擇！」", 'dialogue', '米勒船長');
            await printMessage("【結局三：隱藏的完美真相】\n你完美地解開了密室手法與背後的黑暗利益，船長被當場逮捕。星辰號恢復了平靜。", 'clue');
        } else if (clueId === 'c_ele_truth' || clueId === 'c_cctv' || clueId === 'c_sop_witness') {
            // 一般正確結局
            await printMessage("米勒船長沉默了一會兒，無奈地嘆了口氣。", 'system');
            await printMessage("「看來百密一疏啊...沒錯，穿著清潔工作服潛入房間進入密封水箱下毒的人是我。我以為只要鎖上門製造密室就萬無一失了。」", 'dialogue', '米勒船長');
            await printMessage("【結局一：沉沒的野心】\n你成功指認了真兇。雖然沒有徹底揭穿他的犯案動機，但密室手法已經被你破解。真兇伏法。", 'clue');
        } else {
            // 證據不對
            await printMessage("「偵探，你這是在侮辱一位船長！這份證據根本無法證明我有殺人。」", 'dialogue', '米勒船長');
            await printMessage("【結局二：迷霧中的錯誤】\n你的推理存在致命矛盾，眾人對你的信任破裂。你無法在靠岸前將兇手繩之以法。", 'clue');
        }
    } else {
        // 抓錯人
        await printMessage(`「你在開什麼玩笑？你有什麼實質證據證明人是我殺的嗎？這簡直荒謬！」`, 'dialogue', GAME_DATA.suspects.find(s=>s.id===suspectId).name);
        await printMessage("【結局二：迷霧中的錯誤】\n你自信滿滿的指認被當場戳破矛盾。真兇躲在人群中暗笑，這起郵輪密室案最終成為懸案。", 'clue');
    }

    await sleep(1000);
    // 增加重新開始按鈕
    DOM.storyPanel.innerHTML += `<button class="action-btn" style="margin:20px auto; width: 200px;" onclick="location.reload()">重新開始遊戲</button>`;
    DOM.storyPanel.scrollTop = DOM.storyPanel.scrollHeight;
}

// ==========================================
// 遊戲初始化
// ==========================================

window.onload = async () => {
    // 禁用動作按鈕直到開場白結束
    toggleActions(false);
    
    await printMessage("【案件背景】", "system");
    await printMessage("歡迎來到豪華郵輪「星辰號」。就在航程的第三天深夜，科技巨擘亞歷山大被發現陳屍於他的頂層 VIP 密閉套房內。", "system");
    await printMessage("死因為劇毒（疑似氰化物），死亡時間推測為昨晚 10:00 至 10:30。房門從內部上了安全鎖，形成了一個完美的密室。", "system");
    await printMessage("作為剛好在船上度假的知名偵探，你被委託在抵達下一個港口前揪出真兇。", "system");
    
    await printMessage("\n「偵探，你要先做什麼？」\n(請使用下方控制面板開始你的調查)", "system");
    
    toggleActions(true);
};
