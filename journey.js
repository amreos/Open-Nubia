// SPDX-License-Identifier: GPL-3.0-only
// Vocabulary cards reference source records, keeping the same form throughout a lesson.
const lessons = [
  [19, 75, 77],
  [1, 2, 3],
  [48, 39, 44],
  [86, 82, 92],
  [11, 12, 103],
  [18, 100, 21],
  [57, 58, 66],
  [28, 31, 47],
];
const terms = new Map(D.terms.map((t) => [t.id, t]));
const vocab = (id) => terms.get(id);
const spoken = (id) => D.cues.find((q) => q.concept === id);
function formOf(id) {
  const ff = vocab(id).forms.filter((f) => f.language === "fia" && !f.note);
  return (
    ff.find((f) => /^[a-z]+$/.test(f.form)) ||
    ff.find((f) => f.source === "nobi1240-2") ||
    ff[0]
  );
}
const iconPaths = {
  home: "M3 10.5 12 3l9 7.5V20h-6v-6H9v6H3Z",
  book: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  audio: "M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14",
  headset:
    "M3 14v-3a9 9 0 0 1 18 0v3M3 12h4v8H5a2 2 0 0 1-2-2ZM21 12h-4v8h2a2 2 0 0 0 2-2Z",
  game: "M8 6h8c3 0 4 3 5 7s1 7-1 7c-2 0-3-3-5-3H9c-2 0-3 3-5 3-2 0-2-3-1-7s2-7 5-7ZM6 12h4M8 10v4M15 13h.2M17.5 10.4h.2",
  star: "m12 2 3.1 6.4 7 1-5.1 5 .99 7-6-3.4-6 3.4 1-7-5.1-5 7-1Z",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  menu: "M3 5h18M3 12h18M3 19h18",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6",
  forward: "M4 12h16m-7-7 7 7-7 7",
  arrow: "m9 5 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  check: "M4 12l5 5L20 6",
  close: "M5 5l14 14M5 19 19 5",
  heart: "M12 21 3 12C-2 5 6 0 12 7c6-7 14-2 9 5Z",
  pair: "M14 6h5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-1M4 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm1 7 2 2 4-5",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
  pause: "M8 5v14M16 5v14",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.1",
  reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
  write: "m4 16 12-12a3 3 0 0 1 4 4L8 20l-6 2ZM13 7l4 4",
  wave: "M2 8q2.5 2.8 5 0t5 0 5 0 5 0M2 13q2.5 2.8 5 0t5 0 5 0 5 0M2 18q2.5 2.8 5 0t5 0 5 0 5 0",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4M17.6 17.6 20 20M4 20l2.4-2.4M17.6 6.4 20 4",
  fish: "M6 12q8-12 16 0-8 12-16 0ZM6 12l-5-4v8ZM14 6.5q-4 5.5 0 11M17 11v.2",
  peak: "m1 19 8-14 8 14ZM12 10l3.5-5L23 19h-6M6 11l3 2 3-2",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2Z",
  hand: "M5 12V6a1.6 1.6 0 0 1 3.2 0v5-7a1.7 1.7 0 0 1 3.4 0v7-8a1.6 1.6 0 1 1 3.2 0v8-5a1.7 1.7 0 1 1 3.4 0v9q0 7-7 7c-5 0-7-4-9-8-1-2 1-3 3-2l3 3",
  count: "m5 8 2-2v12M12 8a3 3 0 0 1 6 1q0 3-6 8h7",
  eye: "M1 12q11-16 22 0-11 16-22 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  paw: "M9 12c2-3 4-3 6 0l3 4c3 5-2 5-6 4s-9 2-6-4ZM2 10a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M7 5a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M14 5a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0M19 10a1.5 2 0 1 0 3 0 1.5 2 0 1 0-3 0",
  moon: "M20 16A9 9 0 0 1 8 4a9.5 9.5 0 1 0 12 12Z",
  flame: "M11 2c2 7-8 8-6 15a8 8 0 0 0 14-1c2-5-1-8-2-9l-2 4q1-5-4-9Z",
};
const glyph = (name) =>
  '<svg class="symbol ' +
  name +
  '" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  iconPaths[name] +
  '"/></svg>';
const idArt = {
  75: "wave",
  72: "sun",
  19: "fish",
  86: "peak",
  77: "peak",
  48: "hand",
  21: "paw",
  92: "moon",
  82: "flame",
  57: "eye",
  58: "headset",
  66: "forward",
};
const chapterArt = [
  "wave",
  "user",
  "hand",
  "peak",
  "count",
  "paw",
  "eye",
  "heart",
];
const wordArt = (id) =>
  idArt[id] ||
  (vocab(id).number
    ? "count"
    : chapterArt[lessons.findIndex((group) => group.includes(id))]) ||
  "book";
const illustration = (id) =>
  vocab(id).number
    ? '<span class="numberArt">' + ar(vocab(id).number) + "</span>"
    : glyph(wordArt(id));
const day = new Date();
const dayNumber =
  Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000;
const dailyPool = [
  ...new Set(D.cues.map((q) => q.concept).filter((id) => id && formOf(id))),
];
const today = dailyPool[dayNumber % dailyPool.length];
const journey = {
  done: [],
  saved: [],
  stars: 0,
  errors: [],
  index: 0,
  step: 0,
  teacher: 0,
  quiz: [],
};
const progressKey = "sankh:journey:v1";
try {
  const local = JSON.parse(localStorage.getItem(progressKey) || "{}");
  for (const k of ["done", "saved", "errors"])
    if (Array.isArray(local[k]))
      journey[k] = local[k].filter((v) =>
        k === "done"
          ? Number.isInteger(v) && v >= 0 && v < lessons.length
          : k === "saved"
            ? Number.isSafeInteger(v) && v > 0
            : typeof v === "string" && /^(audio|[a-z]{3}):[0-9]+$/.test(v),
      );
  for (const k of ["stars", "index", "step", "teacher"])
    if (Number.isInteger(local[k]) && local[k] >= 0) journey[k] = local[k];
  journey.index %= lessons.length;
  journey.teacher %= D.cues.length;
  journey.step %= 6;
  if (
    Array.isArray(local.quiz) &&
    local.quiz.length <= 3 &&
    local.quiz.every((v) => typeof v === "boolean")
  )
    journey.quiz = local.quiz;
} catch {}
let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $("toast").textContent = message;
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 1900);
}
function saveJourney() {
  try {
    localStorage.setItem(progressKey, JSON.stringify(journey));
  } catch {
    toast(T.error);
  }
  $("points").innerHTML = glyph("star") + ar(journey.stars);
}
function recordAnswer(course, id, yes) {
  const token = course + ":" + id;
  if(nile.includes(course)) planReview(course,id,yes);
  if (yes) journey.stars++;
  journey.errors = journey.errors.filter((x) => x !== token);
  if (!yes) journey.errors.push(token);
  saveJourney();
}
const pin = (id) =>
  '<button class="pin" data-save="' +
  id +
  '" onclick="togglePin(' +
  id +
  ')" aria-label="' +
  e(journey.saved.includes(id) ? T.savedOk : T.save) +
  '" aria-pressed="' +
  journey.saved.includes(id) +
  '">' +
  glyph("bookmark") +
  "</button>";
function togglePin(id) {
  const was = journey.saved.includes(id);
  if (was) journey.saved = journey.saved.filter((x) => x !== id);
  else journey.saved.unshift(id);
  saveJourney();
  document.querySelectorAll('[data-save="' + id + '"]').forEach((btn) => {
    btn.setAttribute("aria-pressed", String(!was));
    btn.setAttribute("aria-label", was ? T.save : T.savedOk);
  });
  if (tab === 11) savedPage();
  if (!was) toast("✓  " + T.savedOk);
}
function headButton(id, label, html) {
  const el = $(id);
  el.title = label;
  el.setAttribute("aria-label", label);
  el.innerHTML = html;
}
function chromeUI(n) {
  headButton("points", T.stats, glyph("star") + ar(journey.stars));
  headButton("bookmarks", T.saved, glyph("bookmark"));
  headButton("menu", T.menu, glyph("menu"));
  $("home").setAttribute("aria-label", T.journey);
  $("subtitle").textContent = ui === "ar" ? "لغات النوبة" : "Open Nubia";
  $("chooseLang").textContent = T.chooseLang;
  $("ui").setAttribute("aria-label", T.chooseLang);
  headButton("dismiss", T.close, glyph("close"));
  $("ded").innerHTML = glyph("heart") + e(T.letter);
  $("about").textContent = "Sankh 0.5.0 · Open Nubia";
  $("links").innerHTML = moreLinks() +
    '<button id="packsLink" onclick="go(14)">' +
    glyph("reset") +
    e(D.packLabels[ui].title) +
    glyph("arrow") +
    "</button>" +
    '<button id="privacyLink" onclick="go(15)">' +
    glyph("info") +
    e(D.packLabels[ui].privacy) +
    glyph("arrow") +
    "</button>" +
    [1, 2, 3, 4]
      .map(
        (id, i) =>
          '<button onclick="go(' +
          id +
          ')">' +
          glyph(["headset", "book", "search", "info"][i]) +
          e(T.tabs[id]) +
          glyph("arrow") +
          "</button>",
      )
      .join("");
  updates.notify();
  const active = n>=16 || [7, 10, 11, 12, 14, 15].includes(n)
    ? 7
    : [1, 8].includes(n)
      ? 8
      : [5, 9, 13].includes(n)
        ? 5
        : 0;
  $("nav").innerHTML = [
    [7, "home", T.journey],
    [0, "book", T.tabs[0]],
    [8, "headset", T.teacher],
    [5, "game", T.games],
  ]
    .map(
      ([k, i, s]) =>
        '<button data-tab="' +
        k +
        '" ' +
        (k === active ? 'class="on" aria-current="page"' : "") +
        ' onclick="go(' +
        k +
        ')">' +
        glyph(i) +
        "<span>" +
        e(s) +
        "</span></button>",
    )
    .join("");
  $("trail").innerHTML = n>=16 || [1, 2, 3, 4, 6, 9, 10, 11, 12, 13, 14, 15].includes(n)
    ? '<button class="backlink" onclick="backPage()">' +
      glyph("back") +
      e(T.back) +
      "</button>"
    : "";
  $("extra").className = n === 7 ? "landing" : "";
  document.body.dataset.page = n;
}
function privacyPage() {
  const [intro, bilingual] = D.privacy.split("\n## سياسة الخصوصية\n");
  const [arabic, english] = bilingual.split("\n## Privacy policy\n");
  const paragraphs = (copy) =>
    copy
      .trim()
      .split(/\n+/)
      .map((line) =>
        line.startsWith("### ")
          ? "<h3>" + e(line.slice(4)) + "</h3>"
          : '<p dir="auto">' + e(line) + "</p>",
      )
      .join("");
  const blocks = [
    '<article class="box" lang="ar" dir="rtl"><h2>سياسة الخصوصية</h2>' +
      paragraphs(arabic) +
      "</article>",
    '<article class="box" lang="en" dir="ltr"><h2>Privacy policy</h2>' +
      paragraphs(english) +
      "</article>",
  ];
  if (ui !== "ar") blocks.reverse();
  $("extra").innerHTML =
    '<div class="packs" id="privacyPolicy"><div class="small">' +
    paragraphs(intro.split("\n").slice(1).join("\n")) +
    "</div>" +
    blocks.join("") +
    "</div>";
}
function closeMenu() {
  if ($("drawer").open) $("drawer").close();
}
function openMenu(letter = false) {
  $("settings").hidden = letter;
  $("letterPanel").hidden = !letter;
  $("menuTitle").textContent = letter ? T.letter : T.menu;
  if (!$("drawer").open) $("drawer").showModal();
  $("drawer").scrollTop = 0;
}
function openLetter() {
  openMenu(true);
}
$("drawer").addEventListener("click", (event) => {
  if (event.target === $("drawer")) {
    const r = $("drawer").getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      closeMenu();
  }
});
function backPage() {
  go(originTab ?? (tab === 1 ? 8 : [9, 13].includes(tab) ? 5 : 7));
}
window.sankhBack = () => {
  if ($("drawer").open) {
    closeMenu();
    return true;
  }
  if (!$("dock").hidden) {
    $("close").click();
    return true;
  }
  if (tab === 5 && !$("startListening")) {
    go(5);
    return true;
  }
  if (tab === 7) return false;
  backPage();
  return true;
};
const section = (label, other = "") =>
  '<div class="heading"><h2>' + e(label) + "</h2>" + other + "</div>";
const action = (where, label) =>
  '<button class="textlink" onclick="' +
  where +
  '">' +
  e(label) +
  glyph("arrow") +
  "</button>";
const meter = (value, total) =>
  '<progress class="meter" aria-label="' +
  e(T.stats) +
  '" value="' +
  value +
  '" max="' +
  total +
  '"></progress>';
const fraction = (a, b) =>
  ui === "ar"
    ? '<bdi dir="rtl">' + ar(a) + " من " + ar(b) + "</bdi>"
    : '<bdi dir="ltr">' + ar(a) + " / " + ar(b) + "</bdi>";
function rowItem(cmd, art, name, detail, style = "", theme = 0) {
  return (
    '<button class="lane ' +
    style +
    '" onclick="' +
    cmd +
    '"><span class="medallion tint' +
    theme +
    '">' +
    glyph(art) +
    '</span><span class="grow"><strong>' +
    e(name) +
    "</strong><small>" +
    detail +
    "</small></span>" +
    glyph(style === "done" ? "check" : "arrow") +
    "</button>"
  );
}
function lookup(id) {
  const from = tab;
  go(0);
  originTab = from;
  $("trail").innerHTML =
    '<button class="backlink" onclick="backPage()">' +
    glyph("back") +
    e(
      from === 10
        ? T.chapters[journey.index]
        : from === 8
          ? T.teacher
          : T.journey,
    ) +
    "</button>";
  $("q").value = gloss(vocab(id));
  refresh();
}
function lessonList() {
  return (
    section(T.stations, fraction(journey.done.length, lessons.length)) +
    meter(journey.done.length, lessons.length) +
    lessons
      .map((ids, i) =>
        rowItem(
          "go(10," + i + ")",
          chapterArt[i],
          T.chapters[i],
          ids.map((id) => bi(gloss(vocab(id)))).join(" · "),
          journey.done.includes(i)
            ? "done"
            : journey.index === i
              ? "current"
              : "",
          i % 4,
        ),
      )
      .join("")
  );
}
function homePage() {
  const done = journey.done.length === 8;
  if (!done && journey.step === 0 && journey.done.includes(journey.index)) {
    journey.index = lessons.findIndex((_, i) => !journey.done.includes(i));
    journey.step = 0;
  }
  const i = journey.index;
  const resume = journey.step > 0 || journey.done.length > 0;
  const t = vocab(today),
    f = formOf(today);
  const lead = done ? T.well : T.chapters[i];
  const tracks = done ? T.review : T.lead;
  const daily =
    '<section class="daybox"><div class="corner">' +
    pin(today) +
    '</div><span class="dayicon">' +
    illustration(today) +
    '</span><bdi class="lessonword" dir="ltr">' +
    e(f.form) +
    "</bdi><strong>" +
    bi(gloss(t)) +
    " <small>" +
    bi(other(t)) +
    '</small></strong><div class="inline center">' +
    sampleBtn(spoken(today)) +
    action("lookup(" + today + ")", T.tabs[0]) +
    "</div></section>";
  $("extra").innerHTML =
    '<section class="river"><div class="riverArt"></div><div class="riverCopy"><b class="kicker">◆ ' +
    (done ? e(T.journey) : e(T.lesson) + " " + fraction(i + 1, 8)) +
    "</b><h1>" +
    e(lead) +
    "</h1><p>" +
    e(done ? T.quick : tracks) +
    '</p><button class="gold" id="begin" onclick="' +
    (done ? "go(5)" : "go(10," + i + ")") +
    '">' +
    e(done ? T.games : resume ? T.resume : T.startLesson) +
    glyph("forward") +
    "</button></div></section>" +
    homePaths() +
    '<div class="columns"><div>' +
    section(T.explore, action("go(0)", T.every)) +
    '<button class="homeSearch" onclick="go(0);document.getElementById(\'q\').focus()">' +
    glyph("search") +
    (ui === "ar"
      ? "ابحث في " + ar(D.terms.length) + " معنى"
      : e(T.search) +
        " · " +
        (ui === "en" ? ar(D.terms.length) + " meanings" : "aman / ماء / 8")) +
    "</button>" +
    '<div class="tiles">' +
    [75, 72, 19, 86]
      .map(
        (id, j) =>
          '<button class="tile tint' +
          j +
          '" onclick="lookup(' +
          id +
          ')">' +
          glyph(wordArt(id)) +
          bi(gloss(vocab(id))) +
          "</button>",
      )
      .join("") +
    "</div>" +
    section(
      T.daily,
      action("go(8," + D.cues.indexOf(spoken(today)) + ")", T.teacher),
    ) +
    daily +
    section(T.quick) +
    rowItem("go(9)", "pair", T.pair, e(T.pairHint), "", 2) +
    '<button class="dedication" onclick="openLetter()">' +
    glyph("heart") +
    e(T.letter) +
    glyph("arrow") +
    "</button></div>" +
    "<div>" +
    lessonList() +
    "</div></div>";
}
function savedPage() {
  const visible = journey.saved.filter((id) => terms.has(id));
  $("extra").innerHTML =
    section(T.saved, ar(visible.length)) +
    (visible.length
      ? visible
          .map((id) => word({ ...vocab(id), show: vocab(id).forms }))
          .join("")
      : '<div class="box center">' +
        glyph("bookmark") +
        "<p>" +
        e(T.emptyList) +
        "</p>" +
        action("go(0)", T.explore) +
        "</div>");
}
function statsPage() {
  $("extra").innerHTML =
    section(T.stats) +
    '<div class="summary">' +
    [
      [journey.stars, T.stars, "star"],
      [journey.done.length, T.stations, "check"],
      [journey.saved.length, T.saved, "bookmark"],
    ]
      .map(
        ([v, label, name]) =>
          "<div>" +
          glyph(name) +
          "<b>" +
          ar(v) +
          "</b><small>" +
          e(label) +
          "</small></div>",
      )
      .join("") +
    "</div>" +
    rowItem("go(13)", "reset", T.review, ar(journey.errors.length), "", 3) +
    lessonList();
}

// A short example shares the checked time boundaries with the listening game.
let stopCurrent = null;
function haltSample() {
  if (stopCurrent) stopCurrent();
}
function sampleBtn(c, slow = false, label = null) {
  if (!c) return "";
  return (
    '<button class="sample" data-sound="' +
    c.id +
    '" onclick="playSample(this,' +
    c.id +
    "," +
    (slow ? 0.75 : 1) +
    ')">' +
    glyph("audio") +
    e(label || (slow ? T.slow : T.listen)) +
    "</button>"
  );
}
async function playSample(button, id, speed) {
  const same = button.dataset.busy === "1";
  haltSample();
  if (same) return;
  $("close").click();
  const cue = id < 0 ? { id } : D.cues.find((q) => q.id === id),
    media = M[cue.media];
  const audio = new Audio(),
    ctrl = new AbortController();
  let live = true,
    blob = null,
    check = null;
  const original = button.innerHTML;
  const fail = () => {
    if (live) {
      stop();
      toast(T.audioError);
    }
  };
  const timer = setTimeout(fail, 30000);
  function stop() {
    if (!live) return;
    live = false;
    clearTimeout(timer);
    clearInterval(check);
    ctrl.abort();
    audio.onerror =
      audio.onended =
      audio.onpause =
      audio.onloadedmetadata =
        null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (blob) URL.revokeObjectURL(blob);
    button.innerHTML = original;
    delete button.dataset.busy;
    stopCurrent = null;
  }
  stopCurrent = stop;
  button.dataset.busy = "1";
  button.innerHTML = glyph("pause") + e(T.loading);
  try {
    const url = await clipURL(cue, restrictAudio, ctrl.signal);
    if (!live) {
      if (url) URL.revokeObjectURL(url);
      return;
    }
    blob = url;
    const complete = id < 0 || updates.hasCue(cue);
    const [from, to] = complete
      ? [0, Infinity]
      : url
        ? [0, cue.clip[1] - cue.clip[0]]
        : cue.clip;
    audio.onended = stop;
    audio.onerror = fail;
    audio.onloadedmetadata = () => {
      if (!live) return;
      audio.currentTime = from;
      audio.playbackRate = speed;
      audio
        .play()
        .then(() => {
          if (!live) return;
          button.innerHTML = glyph("pause") + e(T.close);
          audio.onpause = stop;
          check = setInterval(() => {
            if (!complete && audio.currentTime >= to) stop();
          }, 15);
        })
        .catch(fail);
    };
    audio.src = blob || media.url + "#t=" + from + "," + to;
    audio.load();
  } catch {
    fail();
  }
}
window.haltSample = haltSample;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    haltSample();
    player.pause();
  }
});
function teacherPage(pos = journey.teacher) {
  const count = D.cues.length;
  pos = (pos + count) % count;
  journey.teacher = pos;
  saveJourney();
  const q = D.cues[pos],
    m = M[q.media];
  const detail = q.concept
    ? action("lookup(" + q.concept + ")", T.tabs[0])
    : "";
  const choose = Object.entries(M)
    .filter(([id]) => D.cues.some((q) => q.media === id))
    .map(([id, m], i) => {
      const j = D.cues.findIndex((c) => c.media === id);
      const caption = ui === "ar" ? m.title : i + 1 + " · " + D.cues[j].en;
      return (
        '<option value="' +
        j +
        '" ' +
        (id === q.media ? "selected" : "") +
        ">" +
        e(caption) +
        "</option>"
      );
    })
    .join("");
  $("extra").innerHTML =
    section(T.teach, fraction(pos + 1, count)) +
    '<select class="regionSelect" aria-label="' +
    e(T.sessions) +
    '" onchange="go(8,Number(this.value))">' +
    choose +
    "</select>" +
    '<div class="daybox instructor"><span class="avatar"></span><small>' +
    e(langs.fia) +
    "</small><h2>" +
    bi(gloss(q)) +
    "</h2><p>" +
    bi(other(q)) +
    "</p>" +
    '<div class="inline center">' +
    sampleBtn(q) +
    sampleBtn(q, true) +
    '</div><div class="credit">ALMA · ' +
    bi(q.credit || m.credit) +
    "</div>" +
    '<div class="row between">' +
    action("go(8," + (pos - 1) + ")", T.previous) +
    detail +
    action("go(8," + (pos + 1) + ")", T.next) +
    "</div></div>" +
    '<p class="small netnote">' +
    e(D.speech ? T.offlineNote : T.stream) +
    "</p>" +
    rowItem("go(5)", "headset", T.ear, T.test, "", 0) +
    rowItem(
      "go(1)",
      "audio",
      T.tabs[1],
      ar(count) + " · " + e(T.clips),
      "",
      2,
    ) +
    section(T.faq) +
    [
      [T.how, T.howAnswer],
      [T.audioQ, T.audioA],
      [T.forms, "ASJP · " + T.asjp + " " + T.pending],
    ]
      .map(
        ([a, b]) =>
          '<details class="faq"><summary>' +
          e(a) +
          "</summary><p>" +
          e(b) +
          "</p></details>",
      )
      .join("") +
    rowItem(
      "go(2)",
      "book",
      T.tabs[2],
      ar(D.proverbs.length) + " · " + T.proverbs,
      "",
      1,
    );
}
function lessonPage(i) {
  if (journey.index !== i) {
    journey.step = 0;
    journey.quiz = [];
  }
  journey.index = i;
  saveJourney();
  const list = lessons[i];
  const state = { i, step: journey.step % 3, quiz: journey.step >= 3 };
  function show() {
    haltSample();
    window.scrollTo(0, 0);
    const j = state.step;
    const id = list[j],
      t = vocab(id),
      f = formOf(id),
      c = updates.hasForm(f) ? { id: -f.id } : spoken(id);
    const testing = state.quiz;
    const current = testing ? j + 3 : j;
    journey.step = current;
    if (!testing) journey.quiz = [];
    saveJourney();
    const titleInfo = testing ? T.test : T.study;
    const cards =
      '<div class="flash tint' +
      (i % 4) +
      '">' +
      (!testing
        ? '<div class="corner">' + pin(id) + "</div>" + illustration(id)
        : "") +
      '<bdi dir="ltr" class="lessonword">' +
      e(f.form) +
      "</bdi>" +
      (!testing
        ? "<strong>" +
          bi(gloss(t)) +
          "</strong><small>" +
          bi(other(t)) +
          "</small>"
        : "") +
      "</div>";
    $("extra").innerHTML =
      section(T.chapters[i], fraction(current + 1, 6)) +
      meter(current + 1, 6) +
      '<section class="box classroom"><div class="row between"><strong>' +
      e(titleInfo) +
      "</strong>" +
      badge(langs.fia, true) +
      "</div>" +
      cards +
      (testing
        ? "<h3>" +
          e(T.choose) +
          '</h3><div class="answers">' +
          shuffle(list)
            .map(
              (k) =>
                '<button class="pick" data-answer="' +
                k +
                '">' +
                bi(gloss(vocab(k))) +
                "</button>",
            )
            .join("") +
          '</div><div id="feedback" role="status"></div>'
        : '<div class="row between"><small>' +
          e(f.system) +
          "</small>" +
          sampleBtn(c) +
          action("lookup(" + id + ")", T.tabs[0]) +
          "</div>") +
      '<div class="row between stepper">' +
      (!testing && j > 0
        ? '<button id="prev">' + e(T.previous) + "</button>"
        : "") +
      '<button class="primary" id="advance" ' +
      (testing ? "hidden" : "") +
      ">" +
      e(j === 2 ? (testing ? T.score : T.test) : T.next) +
      glyph("forward") +
      "</button></div></section>" +
      '<div class="small bottomNote">' +
      e(T.asjp) +
      " " +
      slink(f.source) +
      "</div>";
    if ($("prev"))
      $("prev").onclick = () => {
        state.step--;
        show();
      };
    function reveal(ok, b) {
      for (const a of document.querySelectorAll(".pick")) {
        a.disabled = true;
        if (Number(a.dataset.answer) === id) a.classList.add("right");
      }
      if (!ok && b) b.classList.add("wrong");
      $("feedback").innerHTML =
        (ok ? "✓ " + e(T.correct) : e(T.answer)) +
        " · " +
        bi(f.form) +
        " = " +
        bi(gloss(t));
      $("advance").hidden = false;
    }
    if (testing && j < journey.quiz.length) reveal(journey.quiz[j]);
    for (const b of document.querySelectorAll(".pick"))
      b.onclick = () => {
        if (!$("advance").hidden) return;
        const ok = Number(b.dataset.answer) === id;
        journey.quiz[j] = ok;
        recordAnswer("fia", id, ok);
        reveal(ok, b);
      };
    $("advance").onclick = () => {
      if (j < 2) {
        state.step++;
        show();
        return;
      }
      if (!testing) {
        state.quiz = true;
        state.step = 0;
        show();
        return;
      }
      state.answers = journey.quiz.filter(Boolean).length;
      journey.quiz = [];
      if (!journey.done.includes(i)) journey.done.push(i);
      journey.step = 0;
      const next = lessons.findIndex(
        (s, x) => x > i && !journey.done.includes(x),
      );
      const nextIndex =
        next < 0
          ? lessons.findIndex((s, x) => !journey.done.includes(x))
          : next;
      journey.index = Math.max(0, nextIndex);
      saveJourney();
      $("extra").innerHTML =
        '<section class="box finished center"><div class="wins">' +
        [0, 1, 2]
          .map(
            (k) =>
              '<span class="' +
              (k < state.answers ? "won" : "") +
              '">' +
              glyph("star") +
              "</span>",
          )
          .join("") +
        "</div><h2>" +
        e(state.answers === 3 ? T.well : T.score) +
        "</h2><p>" +
        fraction(state.answers, 3) +
        '</p><div class="inline center">' +
        action("go(10," + i + ")", T.retry) +
        '<button class="primary" onclick="go(' +
        (nextIndex < 0 ? "7" : "10," + nextIndex) +
        ')">' +
        e(nextIndex < 0 ? T.journey : T.resume) +
        "</button></div>" +
        (state.answers < 3 ? action("go(13)", T.review) : "") +
        "</section>";
    };
  }
  if (state.step >= list.length) state.step = 0;
  show();
}
function gameLinks() {
  return (
    section(T.games, action("go(12)", T.stats)) +
    rowItem("go(9)", "pair", T.pair, e(T.pairHint), "", 1) +
    (journey.errors.length
      ? rowItem("go(13)", "reset", T.review, ar(journey.errors.length), "", 3)
      : "")
  );
}
function matchPage(code = "fia") {
  const candidates = shuffle(quizPool(code));
  const pairs = [];
  for (const x of candidates) {
    if (!pairs.some((y) => y.f.form === x.f.form || gloss(y.t) === gloss(x.t)))
      pairs.push(x);
    if (pairs.length === 4) break;
  }
  const board = (values, side) =>
    "<div>" +
    values
      .map(
        ({ t, f }) =>
          '<button class="pairTile" data-side="' +
          side +
          '" data-match="' +
          t.id +
          '">' +
          bi(side === 0 ? f.form : gloss(t)) +
          "</button>",
      )
      .join("") +
    "</div>";
  const right = shuffle(pairs);
  if (right[0] === pairs[0]) right.push(right.shift());
  $("extra").innerHTML =
    section(T.pair, '<span id="paired">' + fraction(0, 4) + "</span>") +
    '<select class="regionSelect" id="matchLang" aria-label="' +
    e(T.all) +
    '" onchange="matchPage(this.value)">' +
    opts(langs) +
    '</select><div class="box classroom"><p>' +
    e(T.pairHint) +
    "</p>" +
    '<div class="pairGrid">' +
    board(pairs, 0) +
    board(right, 1) +
    '</div><div id="feedback" role="status"></div><div id="actions" class="inline center"></div></div>';
  $("matchLang").value = code;
  let first = null,
    count = 0;
  for (const b of document.querySelectorAll(".pairTile"))
    b.onclick = () => {
      if (b.disabled) return;
      for (const x of document.querySelectorAll(".pairTile.wrong"))
        x.classList.remove("wrong");
      $("feedback").textContent = "";
      if (!first || first.dataset.side === b.dataset.side) {
        if (first) first.classList.remove("selected");
        first = first === b ? null : b;
        if (first) first.classList.add("selected");
        return;
      }
      const id = Number((b.dataset.side === "0" ? b : first).dataset.match);
      const ok = b.dataset.match === first.dataset.match;
      first.classList.remove("selected");
      for (const x of [b, first]) {
        x.classList.add(ok ? "right" : "wrong");
        if (ok) {
          x.disabled = true;
          x.innerHTML += glyph("check");
        }
      }
      recordAnswer(code, id, ok);
      $("feedback").textContent = ok ? "✓ " + T.correct : T.retry;
      first = null;
      if (ok) {
        count++;
        $("paired").innerHTML = fraction(count, 4);
      }
      if (count === 4) {
        $("feedback").textContent = T.well;
        $("actions").innerHTML =
          '<button class="primary" id="another">' +
          e(T.again) +
          "</button>" +
          action("go(5)", T.games);
        $("another").onclick = () => matchPage(code);
      }
    };
}
function reviewWords() {
  const missed = journey.errors.slice();
  const clips = missed
    .filter((x) => x.startsWith("audio:"))
    .map((x) => D.cues.find((c) => c.id === Number(x.split(":")[1])))
    .filter(Boolean);
  const words = missed
    .map((key) => {
      const [l, id] = key.split(":");
      if (l === "audio" || !langs[l]) return null;
      const t = vocab(Number(id));
      if (!t) return null;
      const f =
        l === "fia"
          ? formOf(t.id)
          : quizPool(l).find((x) => x.t.id === t.id)?.f;
      return f ? { l, t, f } : null;
    })
    .filter(Boolean);
  $("extra").innerHTML =
    section(T.review, ar(words.length + clips.length)) +
    (clips.length
      ? '<button class="primary full" id="retrySound">' +
        e(T.ear) +
        " · " +
        ar(clips.length) +
        "</button>"
      : "") +
    '<div id="reviewBody"></div>';
  if ($("retrySound"))
    $("retrySound").onclick = () => listeningRound(clips, restrictAudio);
  if (!words.length) {
    $("reviewBody").innerHTML = clips.length
      ? ""
      : '<div class="box center">' +
        e(T.noMistakes) +
        "<br>" +
        action("go(5)", T.games) +
        "</div>";
    return;
  }
  const { l, t, f } = words[0];
  const options = shuffle([
    t,
    ...shuffle(
      quizPool(l).filter((y) => y.t.id !== t.id && gloss(y.t) !== gloss(t)),
    )
      .slice(0, 2)
      .map((x) => x.t),
  ]);
  $("reviewBody").innerHTML =
    '<section class="box classroom">' +
    badge(langs[l]) +
    '<bdi class="lessonword" dir="ltr">' +
    e(f.form) +
    "</bdi><h3>" +
    e(T.choose) +
    "</h3>" +
    options
      .map(
        (x) =>
          '<button class="option" data-id="' +
          x.id +
          '">' +
          bi(gloss(x)) +
          "</button>",
      )
      .join("") +
    '<p role="status" id="feedback"></p><button class="primary" hidden id="continueReview">' +
    e(T.next) +
    "</button></section>";
  for (const btn of document.querySelectorAll("#reviewBody .option"))
    btn.onclick = () => {
      const yes = Number(btn.dataset.id) === t.id;
      for (const b of document.querySelectorAll("#reviewBody .option")) {
        b.disabled = true;
        if (Number(b.dataset.id) === t.id) b.classList.add("right");
      }
      if (!yes) btn.classList.add("wrong");
      recordAnswer(l, t.id, yes);
      $("feedback").innerHTML = bi(f.form) + " · " + bi(gloss(t));
      $("continueReview").hidden = false;
    };
  $("continueReview").onclick = reviewWords;
}
const deviceLocale = navigator.language || "en";
let preferred = /^zh-(TW|Hant|HK|MO)/i.test(deviceLocale) ? "zh-TW" : deviceLocale.split("-")[0];
preferred = ({nb:"no",nn:"no",iw:"he",tl:"fil",in:"id"})[preferred] || preferred;
try {
  preferred = localStorage.getItem("sankh-lang") || preferred;
} catch {}
// Restore packs before drawing learner content, even in airplane mode.
updates.restore().finally(() => {
  setUI(preferred);
  const deepLink = /^#word-([0-9]+)$/.exec(location.hash);
  if(deepLink && vocab(Number(deepLink[1]))) lookup(Number(deepLink[1]));
  updates.daily();
});
