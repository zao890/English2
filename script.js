const state = { unitId: "unit-0", tab: "fill", readingIndex: 0, stats: loadStats() };
const $ = (selector) => document.querySelector(selector);
const elements = {
  views: { home: $("#homeView"), reading: $("#readingView"), practice: $("#practiceView") },
  readingUnit: $("#readingUnit"), practiceUnit: $("#practiceUnit"), article: $("#articlePanel"),
  fill: $("#fillPanel"), translation: $("#translationPanel")
};
const AUDIO_TRACKS = { "unit-0": { 0:["unit1p1.mp3"], 1:["unit1p2.mp3"], 2:["unit1p3.mp3"], 3:["unit1p4-1.mp3","unit1p4-2.mp3"], 4:["unit1p5.mp3"], 5:["unit1p6-1.mp3","unit1p6-2.mp3"], 6:["unit1p7-1.mp3","unit1p7-2.mp3"], 7:["unit1p8.mp3"], 8:["unitp9-1.mp3","unitp9-2.mp3"], 9:["unitp10-1.mp3","unit1p10-2.mp3"], 10:["unit1p11.mp3"], 11:["unit1p12-1.mp3","unit1p12-2.mp3"], 12:["unit1p13.mp3"], 13:["unit1p14.mp3"] }, "unit-1": { 0:["unit2p1.mp3"], 1:["unit2p2.mp3"], 2:["unit2p3.mp3"], 3:["unit2p4.mp3"], 4:["unit2p5.mp3"], 5:["unit2p6.mp3"], 6:["unit2p7.mp3"], 7:["unit2p8.mp3"], 8:["unit2p9.mp3"], 9:["unit2p10.mp3"], 10:["unit2p11.mp3"], 11:["unit2p12-1.mp3","unit2p12-2.mp3"], 12:["unit2p13.mp3"] }, "unit-4": { 0:["unit4p1.mp3"], 1:["unit4p2.mp3"], 2:["unit4p3.mp3"], 3:["unit4p4.mp3"], 4:["unit4p5.mp3"], 5:["unit4p6.mp3"], 6:["unit4p7-1.mp3","unit4p7-2.mp3"], 7:["unit4p8-1.mp3","unit4p8-2.mp3"], 8:["unit4p9.mp3"], 9:["unit4p10.mp3"], 10:["unit4p11.mp3"], 11:["unit4p12.mp3"], 12:["unit4p13.mp3"] } };
Object.assign(AUDIO_TRACKS, { "unit-5": { 0:["unit5p1.mp3"], 1:["unit5p2.mp3"], 2:["unit5p3-1.mp3","unit5p3-2.mp3"], 3:["unit5p4.mp3"], 4:["unit5p5-1.mp3","unit5p5-2.mp3"], 5:["unit5p6-1.mp3","unit5p6-2.mp3"], 6:["unit5p7-1.mp3","unit5p7-2.mp3"], 7:["unit5p8.mp3"], 8:["unit5p9-1.mp3","unit5p9-2.mp3"], 9:["unit5p10-1.mp3","unit5p10-2.mp3"], 10:["unit5p11-1.mp3","unit5p11-2.mp3"], 11:["unit5p12-1.mp3","unit5p12-2.mp3","unit5p12-3.mp3"], 12:["unit5p13.mp3"] } });
let fullUnitAudio = null;

init();

function init() {
  [elements.readingUnit, elements.practiceUnit].forEach((select) => {
    select.innerHTML = UNITS.map((unit) => `<option value="${unit.id}">${unit.title}</option>`).join("");
    select.value = state.unitId;
    select.addEventListener("change", () => { state.unitId = select.value; state.readingIndex = 0; syncUnitSelectors(); renderCurrent(); });
  });
  $("#homeButton").addEventListener("click", () => showView("home"));
  $("#startReadingButton").addEventListener("click", () => showView("reading"));
  $("#startPracticeButton").addEventListener("click", () => showView("practice"));
  document.querySelectorAll(".go-reading").forEach((button) => button.addEventListener("click", () => showView("reading")));
  document.querySelectorAll(".go-fill").forEach((button) => button.addEventListener("click", () => { state.tab = "fill"; showView("practice"); }));
  document.querySelectorAll(".go-translation").forEach((button) => button.addEventListener("click", () => { state.tab = "translation"; showView("practice"); }));
  document.querySelectorAll(".tab-button").forEach((button) => button.addEventListener("click", () => { state.tab = button.dataset.tab; updateTabs(); }));
  renderCurrent(); updateStats();
}

function currentUnit() { return UNITS.find((unit) => unit.id === state.unitId); }
function syncUnitSelectors() { elements.readingUnit.value = state.unitId; elements.practiceUnit.value = state.unitId; }
function showView(name) { Object.entries(elements.views).forEach(([key, view]) => view.classList.toggle("active", key === name)); renderCurrent(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function renderCurrent() { renderArticle(); renderFill(); renderTranslations(); updateTabs(); }

function renderArticle() {
  const unit = currentUnit();
  if (!unit.paragraphs.length) { elements.article.innerHTML = empty(); return; }
  state.readingIndex = Math.min(state.readingIndex, unit.paragraphs.length - 1);
  const paragraph = unit.paragraphs[state.readingIndex];
  const number = String(state.readingIndex + 1).padStart(2, "0");
  const tracks = AUDIO_TRACKS[unit.id]?.[state.readingIndex] || [];
  const hasUnitAudio = Boolean(AUDIO_TRACKS[unit.id]);
  const audioPlayer = tracks.length ? `<div class="audio-player"><span>英文朗读</span><div class="audio-track-list">${tracks.map((track, index) => `<label>${tracks.length > 1 ? `第 ${index + 1} 部分` : "本段录音"}<audio controls preload="metadata" src="audio/${track}"></audio></label>`).join("")}</div></div>` : "";
  elements.article.innerHTML = `<div class="article-head"><div><span class="unit-label">${unit.title}</span><h3>${unit.subtitle}</h3>${unit.author ? `<p class="article-author">${unit.author}</p>` : ""}</div><span class="reading-mode">英汉对照</span></div><div class="reading-note">正文仅收录教材白色正文区；每页显示一段原文及对应翻译。</div>${audioPlayer}<div class="reading-progress"><span>第 ${state.readingIndex + 1} / ${unit.paragraphs.length} 段</span><div><button id="previousParagraph" class="secondary-btn compact" type="button" ${state.readingIndex === 0 ? "disabled" : ""}>上一段</button><button id="nextParagraph" class="secondary-btn compact" type="button" ${state.readingIndex === unit.paragraphs.length - 1 ? "disabled" : ""}>下一段</button></div></div><div class="reading-layout single-paragraph"><article class="paragraph-card"><div class="paragraph-number">${number}</div><p class="english-text">${paragraph.en}</p></article><aside class="translation-sidebar" aria-label="本段翻译"><div class="translation-sidebar-head">本段翻译</div><article class="translation-card"><span>${number}</span><p>${paragraph.zh}</p></article></aside></div>`;
  if (hasUnitAudio) { const controls = document.createElement("div"); controls.className = "full-audio-controls"; controls.innerHTML = `<button class="secondary-btn compact" type="button">全文连播</button><button class="secondary-btn compact" type="button" disabled>暂停</button><button class="secondary-btn compact" type="button" disabled>结束</button>`; const [playButton, pauseButton, stopButton] = controls.querySelectorAll("button"); playButton.addEventListener("click", () => { playFullUnit(unit); pauseButton.disabled = false; stopButton.disabled = false; }); pauseButton.addEventListener("click", () => { if (!fullUnitAudio) return; fullUnitAudio.paused ? fullUnitAudio.play() : fullUnitAudio.pause(); pauseButton.textContent = fullUnitAudio.paused ? "继续" : "暂停"; }); stopButton.addEventListener("click", () => { if (!fullUnitAudio) return; fullUnitAudio.pause(); fullUnitAudio.currentTime = 0; fullUnitAudio = null; pauseButton.disabled = true; stopButton.disabled = true; pauseButton.textContent = "暂停"; }); elements.article.querySelector(".reading-progress").prepend(controls); }
  $("#previousParagraph").addEventListener("click", () => { state.readingIndex--; renderArticle(); });
  $("#nextParagraph").addEventListener("click", () => { state.readingIndex++; renderArticle(); });
  markReadingDone();
}

function playFullUnit(unit) { const files = Object.values(AUDIO_TRACKS[unit.id]).flat(); if (!files.length) return; if (fullUnitAudio) fullUnitAudio.pause(); let index = 0; fullUnitAudio = new Audio(`audio/${files[index]}`); fullUnitAudio.play(); if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: `${unit.title} · 全文连播`, artist: unit.author || "大学英语二" }); navigator.mediaSession.setActionHandler("play", () => fullUnitAudio.play()); navigator.mediaSession.setActionHandler("pause", () => fullUnitAudio.pause()); } fullUnitAudio.addEventListener("ended", () => { if (++index < files.length) { fullUnitAudio.src = `audio/${files[index]}`; fullUnitAudio.play(); } }); }

function renderFill() {
  const unit = currentUnit();
  const items = unit.fill.items || [];
  if (!items.length) { elements.fill.innerHTML = empty(); return; }
  elements.fill.innerHTML = `<div class="exercise-head"><div><span class="unit-label">VOCABULARY · EXERCISE 1</span><h3>选词填空</h3><p>先在心中补全空格；点击“显示答案”查看红色答案，再次点击即可隐藏。每题也可单独查看译文。</p></div></div><div class="reveal-list">${items.map((item, index) => `<article class="reveal-question"><div class="reveal-question-head"><span class="question-index">${index + 1}</span><div class="reveal-actions"><button class="answer-reveal secondary-btn compact" type="button" aria-expanded="false">显示答案</button><button class="translation-reveal secondary-btn compact" type="button" aria-expanded="false">显示翻译</button></div></div><p class="fill-sentence">${item.before}<span class="answer-blank" aria-label="第 ${index + 1} 题答案"><span class="answer-word hidden">${item.answer}</span></span>${item.after || ""}${item.answer2 ? `<span class="answer-blank" aria-label="第 ${index + 1} 题第二个答案"><span class="answer-word hidden">${item.answer2}</span></span>${item.after2 || ""}` : ""}</p><p class="exercise-translation hidden">${item.zh}</p></article>`).join("")}</div>`;
  elements.fill.querySelectorAll(".answer-reveal").forEach((button) => button.addEventListener("click", () => toggleAnswer(button)));
  elements.fill.querySelectorAll(".translation-reveal").forEach((button) => button.addEventListener("click", () => toggleExerciseTranslation(button)));
}

function toggleAnswer(button) { const words = button.closest(".reveal-question").querySelectorAll(".answer-word"); const visible = [...words].some((word) => word.classList.contains("hidden")); words.forEach((word) => word.classList.toggle("hidden", !visible)); button.textContent = visible ? "隐藏答案" : "显示答案"; button.setAttribute("aria-expanded", visible); if (visible) { state.stats.fillCorrect++; saveStats(); updateStats(); } }
function toggleExerciseTranslation(button) { const translation = button.closest(".reveal-question").querySelector(".exercise-translation"); const visible = translation.classList.toggle("hidden") === false; button.textContent = visible ? "隐藏翻译" : "显示翻译"; button.setAttribute("aria-expanded", visible); }

function renderTranslations() {
  const unit = currentUnit();
  if (!unit.translations.length) { elements.translation.innerHTML = empty(); return; }
  elements.translation.innerHTML = `<div class="exercise-head"><div><span class="unit-label">TRANSLATION</span><h3>翻译题</h3><p>每题都可单独切换为中文、英文或中英对照；指定词已在下方标出。</p></div></div><div class="translation-list">${unit.translations.map((item, index) => `<article class="translation-question translation-mode-card" data-mode="both"><div class="translation-topline"><p class="question-label">${index + 1}. 翻译练习</p><div class="translation-mode-buttons" role="group" aria-label="第 ${index + 1} 题显示模式"><button class="mode-button" data-mode="zh" type="button">只看中文</button><button class="mode-button" data-mode="en" type="button">只看英文</button><button class="mode-button active" data-mode="both" type="button">中英对照</button></div></div><p class="translation-zh">${item.zh}</p><p class="translation-en">${item.en}</p><div class="keyword-row"><span>指定词</span>${item.keywords.map((word) => `<b>${word}</b>`).join("")}</div></article>`).join("")}</div>`;
  elements.translation.querySelectorAll(".mode-button").forEach((button) => button.addEventListener("click", () => setTranslationMode(button)));
}

function setTranslationMode(button) { const card = button.closest(".translation-mode-card"); const mode = button.dataset.mode; card.dataset.mode = mode; card.querySelectorAll(".mode-button").forEach((item) => item.classList.toggle("active", item === button)); markTranslationDone(); }

function updateTabs() { document.querySelectorAll(".tab-button").forEach((button) => button.classList.toggle("active", button.dataset.tab === state.tab)); elements.fill.classList.toggle("hidden", state.tab !== "fill"); elements.translation.classList.toggle("hidden", state.tab !== "translation"); }
function empty() { return $("#emptyTemplate").innerHTML; }
function loadStats() { try { return JSON.parse(localStorage.getItem("english2ReviewStats")) || { readUnits: [], fillCorrect: 0, translations: [] }; } catch { return { readUnits: [], fillCorrect: 0, translations: [] }; } }
function saveStats() { localStorage.setItem("english2ReviewStats", JSON.stringify(state.stats)); }
function markReadingDone() { if (!state.stats.readUnits.includes(state.unitId)) { state.stats.readUnits.push(state.unitId); saveStats(); updateStats(); } }
function markTranslationDone() { if (!state.stats.translations.includes(state.unitId)) { state.stats.translations.push(state.unitId); saveStats(); updateStats(); } }
function updateStats() { }
