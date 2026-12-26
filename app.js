// SPDX-License-Identifier: GPL-3.0-only
const $ = (id) => document.getElementById(id);
const D = JSON.parse($("payload").textContent),
  M = Object.fromEntries(D.media.map((m) => [m.id, m]));
let S = D.sources;
const nile = ["fia", "xnz", "dgl"];
const trackCount = Object.fromEntries(
  Object.keys(D.labels).map((k) => [
    k,
    D.terms.filter((t) => t.forms.some((f) => f.language === k)).length,
  ]),
);
const e = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const L = (url, s) =>
    '<a href="' +
    e(url) +
    '" rel="noopener noreferrer" target="_blank">' +
    e(s) +
    " ↗</a>",
  ar = (n) => (+n).toLocaleString(ui === "ar" ? "ar-EG-u-nu-arab" : ui),
  sec = (s) => Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2),
  bi = (x) => '<bdi dir="auto">' + e(x) + "</bdi>";
const norm = (x) =>
    String(x ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f\u064B-\u065F\u0670ـ˥˧˩ː]/g, "")
      .replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c))
      .replace(/[إأآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ɡ/g, "g")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim(),
  match = (q, ...a) => !q || norm(a.join(" ")).includes(q);
const opts = (map) =>
    Object.entries(map)
      .map(([k, v]) => '<option value="' + e(k) + '">' + e(v) + "</option>")
      .join(""),
  options = (id, caption, map) =>
    ($(id).innerHTML =
      '<option value="">' + e(caption) + "</option>" + opts(map));
const uniq = (a) => [...new Set(a)],
  badge = (s, t = false) =>
    '<span class="pill ' + (t ? "teal" : "") + '">' + e(s) + "</span>";
const localWav = {};
let tab = 7,
  max = 18,
  full = null,
  cache = "",
  job = 0,
  ui,
  T,
  langs;
const title = (x, y) => "<h2>" + x + '</h2><p class="small">' + y + "</p>",
  slink = (id) => L(S[id].url, S[id].title);
const gloss = (x) => (ui === "ar" ? x.ar : x.en),
  other = (x) => (ui === "ar" ? x.en : x.ar);
const catLabel = (x) => T.topics[D.ui.ar.topics.indexOf(x)];
const trackOptions = () =>
  Object.fromEntries(
    Object.keys(langs).map((k) => [k, langs[k] + " · " + ar(trackCount[k])]),
  );
function setUI(code) {
  ui = Object.hasOwnProperty.call(D.ui, code) ? code : "en";
  T = D.ui[ui];
  langs = ui === "ar" ? D.languages : D.labels;
  document.documentElement.lang = ui;
  document.documentElement.dir = ui === "ar" ? "rtl" : "ltr";
  $("q").dir = "auto";
  $("ui").value = ui;
  $("orig").textContent = T.original + " ↗";
  for (let [key, label] of Object.entries({
    nav: T.tag,
    lang: T.all,
    cat: T.topicsAll,
    q: T.search,
    clear: T.clear,
    close: T.close,
  }))
    $(key).setAttribute("aria-label", label);
  $("close").click();
  go(tab);
}
$("ui").innerHTML = opts(
  Object.fromEntries(Object.entries(D.ui).map(([k, v]) => [k, v.name])),
);
$("ui").onchange = () => {
  setUI($("ui").value);
  try {
    localStorage.setItem("sankh-lang", ui);
  } catch {}
};
let originTab = null;
function go(n, param) {
  originTab = null;
  endPractice();
  haltSample();
  closeMenu();
  $("close").click();
  if (n === 10 && param === undefined) param = journey.index;
  window.scrollTo(0, 0);
  tab = n;
  max = 18;
  for (const id of ["extra", "intro", "list", "statline", "filters"])
    $(id).hidden = id === "extra" ? n < 5 : n >= 5;
  $("more").hidden = true;
  $("extra").innerHTML = "";
  $("list").innerHTML = "";
  $("intro").innerHTML = "";
  $("q").value = "";
  $("q").placeholder =
    T.search +
    [
      " · ماء / aman / 8",
      " · mother / الأم",
      " · نخيل / ٥٠٠",
      " · Murray",
      "",
      "",
      "",
    ][n];
  chromeUI(n);
  if (n === 7) return homePage();
  if (n === 8) return teacherPage(param);
  if (n === 9) return matchPage(param);
  if (n === 10) return lessonPage(param);
  if (n === 11) return savedPage();
  if (n === 12) return statsPage();
  if (n === 13) return reviewWords();
  if (n === 14) return updates.renderPacks();
  if (n === 15) return privacyPage();
  if (n === 5) {
    practiceHome(param);
    return;
  }
  if (n === 6) {
    contribute();
    return;
  }
  $("filters").hidden = n === 4;
  $("lang").hidden = n >= 2;
  $("cat").hidden = n === 2 || n === 4;
  $("list").className = "grid" + ([1, 2, 3].includes(n) ? " slim" : "");
  options(
    "lang",
    T.all,
    n === 0
      ? {
          ...trackOptions(),
          triple: T.triple + " · " + nile.map((k) => langs[k]).join(" / "),
        }
      : Object.fromEntries(nile.map((k) => [k, langs[k]])),
  );
  if (n === 0) {
    options(
      "cat",
      T.topicsAll,
      Object.fromEntries(D.ui.ar.topics.map((x) => [x, catLabel(x)])),
    );
    $("intro").innerHTML =
      title(T.compare, "ASJP " + bi("5 · N · E") + " — " + T.asjp) +
      '<p class="small">' +
      T.pending +
      "</p>";
  }
  if (n === 1) {
    options("cat", T.all, { mark: T.clips, wav: T.sessions, video: T.lessons });
    $("intro").innerHTML =
      title(
        T.tabs[n] + " · " + ar(D.cues.length) + " " + T.clips,
        D.speech ? T.offlineNote : T.stream,
      ) +
      '<button class="primary" onclick="go(5)">▶ ' +
      T.ear +
      "</button>" +
      '<details class="facts"><summary>' +
      T.local +
      ' · WAV</summary><input type="file" id="waves" multiple accept=".wav,audio/wav" class="file"><span id="wavstatus" role="status"></span></details>';
    $("waves").onchange = chooseLocal;
    wavMsg();
  }
  if (n === 2) {
    $("intro").innerHTML =
      title(T.tabs[n] + " · " + ar(D.proverbs.length), T.proverbs) +
      '<p class="facts">' +
      L(S.book.url, "Maher Habbob · 2022") +
      " · " +
      L(S.bookPDF.url, "PDF") +
      " · " +
      L(D.meta.bookLicense, "CC BY-NC-SA 4.0") +
      "</p>";
  }
  if (n === 3) {
    options("cat", T.all, D.books);
    $("intro").innerHTML =
      title(T.tabs[n] + " · " + ar(14140), T.research) +
      '<div class="box"><div class="row between"><button class="primary" id="load" onclick="fetchCorpus()"></button>' +
      L(S.ext.url, "escalay / nubian") +
      '</div><div class="small" id="msg" role="status"></div><details><summary>' +
      T.local +
      "</summary>" +
      L(D.meta.corpus, "unified_corpus.json") +
      '<input class="file" type="file" id="file" accept=".json"></details></div>';
    $("file").onchange = readLocal;
    setState();
  }
  if (n === 4) {
    $("intro").innerHTML =
      title(T.tabs[n], T.pending) +
      '<div class="facts">Open Nubia · ' +
      L("https://www.gnu.org/licenses/gpl-3.0.html", "GPL-3.0") +
      "<br>" +
      T.rights +
      '</div><p class="small" dir="ltr">' +
      e(D.meta.asjp) +
      "<br>" +
      e(D.meta.chan) +
      "<br>" +
      e(D.meta.proverbs) +
      "</p>";
  }
  render();
}
function refresh() {
  max = 18;
  haltSample();
  render();
}
function playbtn(c) {
  return (
    '<button class="play" onclick="playMark(' +
    c.id +
    ')">▶ ' +
    bi(gloss(c)) +
    " · " +
    bi(sec(c.start_s)) +
    "</button>"
  );
}
function word(t) {
  const sel = tab === 0 ? $("lang").value : "";
  const codes = Object.keys(langs).filter((k) =>
    t.show.some((x) => x.language === k),
  );
  const chip = (code) =>
    '<div class="chip"><small>' +
    langs[code] +
    "</small>" +
    uniq(t.show.filter((x) => x.language === code).map((x) => x.form))
      .map((form) => {
        const f = t.show.find(
          (x) => x.language === code && x.form === form && updates.hasForm(x),
        );
        return f
          ? sampleBtn({ id: -f.id }, false, form)
          : '<span class="lex">' + e(form) + "</span>";
      })
      .join("") +
    "</div>";
  const panels = (cc) =>
    '<div class="forms" style="grid-template-columns:repeat(' +
    Math.min(cc.length, 3) +
    ',minmax(0,1fr))">' +
    cc.map(chip).join("") +
    "</div>";
  let links = t.show
    .map(
      (f) =>
        '<div class="slot">' +
        langs[f.language] +
        " · " +
        bi(f.form) +
        " " +
        L(S[f.source].url, S[f.source].title) +
        (f.loan ? " · " + T.loan : "") +
        " " +
        e(f.note) +
        updates.formButton(f) +
        "</div>",
    )
    .join("");
  let marks = D.cues.filter(
    (c) => c.concept === t.id && (!sel || sel === "fia" || sel === "triple"),
  );
  return (
    '<article><div class="row between"><h3>' +
    bi(gloss(t)) +
    " <small>" +
    bi(other(t)) +
    "</small></h3>" +
    '<div class="inline">' +
    badge(catLabel(t.category)) +
    pin(t.id) +
    "</div>" +
    "</div>" +
    panels(codes.slice(0, 3)) +
    (codes.length > 3
      ? '<details class="other"><summary>+ ' +
        ar(codes.length - 3) +
        " · " +
        T.all +
        "</summary>" +
        panels(codes.slice(3)) +
        "</details>"
      : "") +
    (marks.length
      ? '<div class="btns"><small>' +
        langs.fia +
        "</small>" +
        marks
          .map((q) => sampleBtn(q, false, marks.length > 1 ? gloss(q) : null))
          .join("") +
        "</div>"
      : "") +
    "<details><summary>" +
    T.forms +
    " (" +
    ar(t.show.length) +
    ")</summary>" +
    links +
    "</details></article>"
  );
}
function mark(c) {
  let m = M[c.media];
  return (
    '<article><div class="row between">' +
    badge(langs.fia + " · " + m.title, true) +
    "<small>" +
    bi(sec(c.start_s) + " – " + sec(c.end_s)) +
    '</small></div><div class="row">' +
    sampleBtn(c) +
    playbtn(c) +
    "</div><small>" +
    bi(other(c)) +
    " · " +
    (c.example
      ? L(S.pdf.url + "#page=" + c.page, "PDF #" + ar(c.example))
      : e(m.credit)) +
    "</small></article>"
  );
}
function media(m) {
  return (
    "<article>" +
    badge(langs[m.lang] + " · " + m.kind, true) +
    "<h3>" +
    bi(m.title) +
    "</h3><small>" +
    e(m.credit) +
    "</small>" +
    (m.duration
      ? "<span>" +
        bi(sec(m.duration)) +
        " · <bdi>" +
        Math.round(m.bytes / 1e6) +
        ' MB</bdi></span><div class="row"><button class="play" onclick="stream(\'' +
        m.id +
        "',0,0,'')\">▶ WAV</button>" +
        L(m.url, T.original) +
        "</div>"
      : L(m.url, "YouTube")) +
    "</article>"
  );
}
function proverb(p) {
  return (
    '<article><div class="row between">' +
    badge("#" + ar(p.number)) +
    "<small>" +
    T.page +
    " " +
    ar(p.printed_page) +
    '</small></div><h3 dir="rtl">' +
    e(p.tags) +
    "</h3>" +
    L(
      S.bookPDF.url + "#page=" + p.pdf_page,
      "PDF · " + T.page + " " + ar(p.pdf_page),
    ) +
    "</article>"
  );
}
function source(x) {
  return (
    "<article><b>" +
    L(x.url, x.title) +
    '</b><div class="small">' +
    e(x.credit) +
    "</div><div>" +
    (x.rights.startsWith("https")
      ? L(
          x.rights,
          x.rights === D.meta.license ? "CC BY 4.0" : "CC BY-NC-SA 4.0",
        )
      : badge(T.original)) +
    "</div></article>"
  );
}
const dialects = {
  KD: "Kenzi / Dongolawi",
  FM: "Fadijja / Mahas",
  K: "Kenzi",
  D: "Dongolawi",
  M: "Mahas",
};
function showRecord(r) {
  let rows = uniq(
    r.forms
      .filter(
        (f) =>
          dialects[f.dialect] &&
          r.book !== "proverbs" &&
          (f.romanization || f.script),
      )
      .map(
        (f) =>
          '<div class="slot">' +
          e(dialects[f.dialect]) +
          " · " +
          bi(f.romanization || f.script) +
          "</div>",
      ),
  );
  return (
    "<article>" +
    badge(D.books[r.book]) +
    '<div class="small" dir="ltr">' +
    e(r.id) +
    " · p. " +
    e(r.page) +
    "</div>" +
    (r.book === "proverbs"
      ? L(S.bookPDF.url + "#page=" + r.page, "PDF")
      : "<div><b>" +
        bi(r.ar) +
        "</b> " +
        bi(r.en) +
        '</div><div class="scroll">' +
        (rows.join("") || "—") +
        "</div>") +
    "</article>"
  );
}
function setState() {
  if (tab !== 3) return;
  $("load").disabled = !!full || !!job;
  $("load").textContent = full
    ? "✓ " + ar(full.length)
    : job
      ? T.loading
      : T.load + " · 27 MB";
  $("msg").textContent = T[cache] || "";
}

async function loadJSON(get) {
  let jid = ++job;
  cache = "";
  setState();
  try {
    let buf = await get();
    if (buf.byteLength !== 26982305) throw Error("version");
    if (!window.crypto?.subtle) throw Error("version");
    {
      const digest = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", buf)),
      )
        .map((x) => x.toString(16).padStart(2, "0"))
        .join("");
      if (digest !== D.meta.corpus_sha256) throw Error("version");
    }
    let a = JSON.parse(new TextDecoder().decode(buf)).entries;
    if (!Array.isArray(a) || a.length !== 14140) throw Error("version");
    let list = a.map((x) => {
      let forms = x.forms || [],
        en = (x.english || []).join(" • "),
        ar = (x.arabic || []).join(" • "),
        book = x.source;
      return {
        id: x.id,
        book,
        forms,
        ar,
        en,
        page: x.sources[0].page,
        search: norm(
          [
            x.id,
            ar,
            en,
            x.headword,
            ...forms.map((f) => f.romanization || f.script),
          ].join(" "),
        ),
      };
    });
    if (job !== jid) return;
    full = list;
    cache = "";
  } catch (error) {
    cache = error.message === "version" ? "mismatch" : "error";
  } finally {
    if (job === jid) {
      job = 0;
      if (tab === 3) {
        setState();
        refresh();
      }
    }
  }
}
async function fetchCorpus() {
  return loadJSON(async () => {
    let r = await fetch(D.meta.corpus, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout?.(50000),
    });
    if (!r.ok) throw Error("network");
    return r.arrayBuffer();
  });
}
function readLocal() {
  let f = $("file").files[0];
  if (f)
    loadJSON(() => {
      if (f.size !== 26982305) throw Error("version");
      return f.arrayBuffer();
    });
}
function render() {
  if (tab > 4) return;
  let q = norm($("q").value),
    c = $("cat").value,
    l = $("lang").value,
    items = [],
    draw,
    empty = T.empty;
  if (tab === 0) {
    let order = [75, 72, 19, 21, 86, 11, 12, 40, 48, 3, 92, 100, 30, 74];
    for (let t of D.terms) {
      let ff = t.forms,
        codes = uniq(ff.map((x) => x.language));
      if (
        (l === "triple" && !nile.every((k) => codes.includes(k))) ||
        (l && l !== "triple" && !codes.includes(l)) ||
        (c && t.category !== c)
      )
        continue;
      const fwords = ff
        .filter(
          (x) =>
            !l ||
            (l === "triple" ? nile.includes(x.language) : x.language === l),
        )
        .map((x) => x.form);
      if (q && /^\d+$/.test(q) && String(t.number) !== q) continue;
      if (
        !match(q, t.ar, t.aliases, t.en, t.number, ...fwords) &&
        !(
          q.startsWith("ال") &&
          q.length > 2 &&
          match(q.slice(2), t.ar, t.aliases)
        )
      )
        continue;
      items.push({
        ...t,
        show: ff.filter(
          (x) =>
            !l ||
            (l === "triple" ? nile.includes(x.language) : x.language === l),
        ),
        rank:
          (q && [t.ar, t.en, ...fwords].some((v) => norm(v) === q)
            ? -1200
            : 0) +
          (c === "الأعداد"
            ? t.number
            : order.includes(t.id)
              ? order.indexOf(t.id)
              : t.id + 20),
      });
    }
    items.sort((a, b) => a.rank - b.rank);
    if (q && !c && (!l || l === "fia") && !/^\d+$/.test(q))
      items.push(...D.cues.filter((x) => !x.concept && match(q, x.ar, x.en)));
    draw = (x) => (x.media ? mark(x) : word(x));
  }
  if (tab === 1) {
    if ((!l || l === "fia") && (!c || c === "mark"))
      items.push(
        ...D.cues.filter((x) =>
          match(q, x.ar, x.en, M[x.media].title, x.example, langs.fia),
        ),
      );
    if (c !== "mark")
      items.push(
        ...D.media.filter(
          (x) =>
            (!l || x.lang === l) &&
            (!c ||
              (c === "wav" && x.kind === "WAV") ||
              (c === "video" && x.kind === "YouTube")) &&
            match(q, x.title, x.credit, langs[x.lang], x.kind),
        ),
      );
    draw = (x) => (x.media ? mark(x) : media(x));
  }
  if (tab === 2) {
    items = D.proverbs.filter((x) =>
      /^\d+$/.test(q)
        ? String(x.number) === q
        : match(q, x.tags) ||
          (q.startsWith("ال") && q.length > 2 && match(q.slice(2), x.tags)),
    );
    draw = proverb;
  }
  if (tab === 3) {
    if (full) {
      items = full.filter((x) => (!c || x.book === c) && x.search.includes(q));
      if (q)
        items.sort(
          (x, y) =>
            Number(norm(y.en) === q || norm(y.ar) === q) -
            Number(norm(x.en) === q || norm(x.ar) === q),
        );
      draw = showRecord;
    } else {
      const counts = {
        sambaj: 1664,
        satzinger: 241,
        proverbs: 500,
        murray: 3517,
        armbruster: 8218,
      };
      items = Object.keys(D.books).filter(
        (b) => (!c || b === c) && (!q || match(q, b, D.books[b])),
      );
      draw = (b) =>
        "<article><h3>" +
        e(D.books[b]) +
        "</h3><b>" +
        ar(counts[b]) +
        "</b></article>";
      empty = T.load;
    }
  }
  if (tab === 4) {
    items = Object.values(S);
    draw = source;
  }
  $("statline").textContent = T.results + " · " + ar(items.length);
  $("list").innerHTML = items.length
    ? items.slice(0, max).map(draw).join("")
    : '<div class="box">' + empty + "</div>";
  $("more").hidden = items.length <= max;
  $("more").textContent = T.more + " · " + ar(Math.max(0, items.length - max));
}
function wavMsg(msg = "") {
  if ($("wavstatus"))
    $("wavstatus").textContent =
      "WAV · " + ar(Object.keys(localWav).length) + " / 16 " + msg;
}
async function chooseLocal() {
  let files = Array.from($("waves").files),
    bad = 0;
  try {
    for (let f of files) {
      let m = D.media.find(
        (m) =>
          m.kind === "WAV" &&
          m.url.endsWith("/" + f.name) &&
          m.bytes === f.size,
      );
      if (!m) {
        bad++;
        continue;
      }
      wavMsg(T.loading + m.title);
      if (tab !== 5 && window.crypto?.subtle) {
        let sum = Array.from(
          new Uint8Array(
            await crypto.subtle.digest("SHA-256", await f.arrayBuffer()),
          ),
        )
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        if (sum !== m.sha256) {
          bad++;
          continue;
        }
      }
      if (localWav[m.id]) URL.revokeObjectURL(localWav[m.id]);
      localWav[m.id] = URL.createObjectURL(f);
      localFiles.set(m.id, f);
      restrictAudio = true;
    }
    wavMsg(bad ? T.mismatch + " · " + ar(bad) : "✓");
  } catch (err) {
    wavMsg(T.error);
  }
}
const player = $("audio");
let until = 0,
  session = 0;
let contextURL = null;
function releaseContext() {
  if (contextURL) URL.revokeObjectURL(contextURL);
  contextURL = null;
}
function playMark(id) {
  let x = D.cues.find((t) => t.id === id);
  stream(x.media, x.start_s, x.end_s, gloss(x), x);
}
async function stream(id, start, end, label, cue) {
  haltSample();
  let m = M[id],
    token = ++session;
  player.pause();
  const bundled = cue && updates.hasCue(cue);
  releaseContext();
  player.onloadedmetadata =
    player.ontimeupdate =
    player.onerror =
    player.onplay =
      null;
  player.removeAttribute("src");
  player.load();
  until = bundled ? 0 : end;
  $("dock").hidden = false;
  $("orig").href = m.url + (start ? "#t=" + start : "");
  $("playing").textContent =
    (label || m.title) + " · " + (cue?.credit || m.credit);
  let flag =
    (start ? sec(start) + " – " + sec(end) + "  |  " : "") +
    m.title +
    (bundled ? " · " + T.offline : localWav[id] ? " · " + T.local : " · WAV");
  $("remark").textContent = T.loading + " " + flag;
  if (bundled) {
    try {
      const url = await builtInSpeech(cue, "context");
      if (token !== session) {
        URL.revokeObjectURL(url);
        return;
      }
      contextURL = url;
      start = end = 0;
    } catch {
      if (token === session) $("remark").textContent = T.audioError;
      return;
    }
  }
  player.onloadedmetadata = () => {
    if (token !== session) return;
    player.currentTime = start;
    $("remark").textContent = flag;
    player.play().catch(() => {
      if (token === session)
        $("remark").textContent = T.original + " · " + flag;
    });
  };
  player.onerror = () => {
    if (token === session)
      $("remark").textContent = T.error + " · " + sec(start);
  };
  player.ontimeupdate = () => {
    if (until && player.currentTime >= until) {
      player.pause();
      until = 0;
      player.currentTime = start;
    }
  };
  player.onplay = () => {
    if (end && player.currentTime < end) until = end;
  };
  player.src = contextURL || localWav[id] || m.url;
  player.load();
  if ($("dock").getBoundingClientRect().top > innerHeight)
    $("dock").scrollIntoView({ block: "nearest" });
}
$("close").onclick = () => {
  session++;
  releaseContext();
  player.pause();
  player.removeAttribute("src");
  player.load();
  $("dock").hidden = true;
};
$("lang").onchange = $("cat").onchange = $("q").oninput = refresh;
$("more").onclick = () => {
  max += 24;
  render();
};
$("clear").onclick = () => {
  $("q").value = "";
  refresh();
  $("q").focus();
};

function shuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function quizPool(code, list = D.terms) {
  // Avoid ambiguous forms, qualified senses and harder ASJP symbols in beginner quizzes.
  const seen = new Map();
  for (const t of list)
    for (const f of t.forms) {
      if (f.language !== code) continue;
      const k = norm(f.form);
      if (!seen.has(k)) seen.set(k, new Set());
      seen.get(k).add(t.id);
    }
  return list
    .map((t) => ({
      t,
      f: t.forms.find(
        (f) =>
          f.language === code &&
          !f.note &&
          /^[a-z]+$/.test(f.form) &&
          seen.get(norm(f.form)).size === 1,
      ),
    }))
    .filter((x) => x.f);
}
// Listening practice. Keep individual utterances separate from the archive's longer contexts.
const localFiles = new Map();
let restrictAudio = false;
let disposeRound = () => {};
function endPractice() {
  disposeRound();
  disposeRound = () => {};
}
function practiceHome(code = "fia") {
  endPractice();
  haltSample();
  window.scrollTo(0, 0);
  $("extra").innerHTML =
    gameLinks() +
    '<section class="box listenCard"><div class="row between">' +
    badge(langs.fia, true) +
    '<small dir="ltr">ALMA · Nobiin</small></div><h2>' +
    T.ear +
    "</h2>" +
    '<p class="small" id="earInfo"></p><button class="primary full" id="startListening">▶ ' +
    T.start +
    "</button>" +
    '<p class="small" id="streamNote">' +
    (D.speech
      ? "✓  " + e(T.offline)
      : ui === "ar"
        ? packaged
          ? "هنحمّل صوت كل سؤال بس من أرشيف النوبين."
          : "تشغيل النطق من الأرشيف بيحتاج إنترنت وممكن يستهلك بيانات كتير."
        : T.stream) +
    "</p>" +
    '<details id="localPick"><summary>' +
    T.local +
    " · WAV</summary>" +
    '<input class="file" id="waves" type="file" accept=".wav,audio/wav" multiple>' +
    '<span id="wavstatus" role="status"></span></details>' +
    '<label class="check" id="localChoice"><input id="filesOnly" type="checkbox">' +
    T.filesOnly +
    "</label></section>" +
    '<section class="box">' +
    title(T.textQuiz, T.choose + " · " + ar(5)) +
    '<div class="row" style="margin:12px 0"><select id="track" aria-label="' +
    T.all +
    '">' +
    opts(langs) +
    '</select><button id="start">' +
    T.start +
    '</button></div><p class="small">ASJP · ' +
    T.asjp +
    "</p></section>";
  $("track").value = code;
  $("start").onclick = () => practice($("track").value);
  const refreshSource = () => {
    const available = chosenAudio($("filesOnly").checked);
    $("earInfo").textContent =
      T.clips +
      " · " +
      ar(available.length) +
      "   /   " +
      T.choose +
      " · " +
      ar(Math.min(5, new Set(available.map(meaningKey)).size));
    $("startListening").disabled = available.length === 0;
    if (ui === "ar") {
      const total = Math.min(5, new Set(available.map(meaningKey)).size);
      $("earInfo").textContent =
        available.length === 0
          ? "اختار ملف WAV الأصلي من جهازك عشان تبدأ."
          : ar(available.length) +
            " مقطع صوتي · " +
            (total === 1
              ? "سؤال واحد"
              : total === 2
                ? "سؤالين"
                : ar(total) + " أسئلة") +
            " في الجولة";
    }
    if (!available.length) $("localPick").open = true;
    $("streamNote").hidden = !D.speech && $("filesOnly").checked;
    $("localPick").hidden = $("localChoice").hidden = !!D.speech;
  };
  $("filesOnly").checked = !!D.speech || restrictAudio;
  $("filesOnly").onchange = () => {
    restrictAudio = $("filesOnly").checked;
    refreshSource();
  };
  $("waves").onchange = async () => {
    const button = $("startListening");
    button.disabled = true;
    await chooseLocal();
    if (button !== $("startListening")) return;
    $("filesOnly").checked = !!D.speech || restrictAudio;
    refreshSource();
  };
  $("startListening").onclick = () => {
    const offline = $("filesOnly").checked;
    const questions = uniqueMeanings(shuffle(chosenAudio(offline))).slice(0, 5);
    if (questions.length) listeningRound(questions, offline);
  };
  wavMsg();
  refreshSource();
}
const chosenAudio = (offline) =>
  D.cues.filter(
    (q) => q.clip && (updates.hasCue(q) || !offline || localFiles.has(q.media)),
  );
// Alternatives and near-identical glosses should never compete as answers.
const meaningKey = (q) =>
  ({ 3: 2, 14: 15, 27: 26, 41: 40, 67: 2, 70: 2 })[q.id] || q.id;
function uniqueMeanings(list) {
  const keys = new Set();
  return list.filter((q) => {
    if (keys.has(meaningKey(q))) return false;
    keys.add(meaningKey(q));
    return true;
  });
}
function answerLabel(q) {
  // Only show the difference between alternate recordings after the question.
  const base = { 3: 2, 27: 26, 41: 40 }[q.id];
  return base ? D.cues.find((x) => x.id === base) : q;
}
function audioChoices(q) {
  const group = (media) =>
    ({
      a0: 1,
      a6: 1,
      a1: 2,
      a2: 2,
      a3: 3,
      a4: 4,
      a5: 4,
      a7: 5,
      a8: 6,
      a9: 7,
      a10: 8,
      a11: 9,
      a12: 10,
      a13: 10,
      a14: 10,
      a15: 10,
    })[media];
  const close = (x) => group(x.media) === group(q.media);
  const alternatives = shuffle(
    D.cues.filter((x) => meaningKey(x) !== meaningKey(q)),
  );
  const options = uniqueMeanings([
    ...alternatives.filter(close),
    ...alternatives.filter((x) => !close(x)),
  ]);
  return shuffle([q, ...options.slice(0, 2)]);
}
const packaged = location.origin === "https://appassets.androidplatform.net";
// The optional local pack is complete or the build fails. Never fall back to the network.
async function builtInSpeech(q, kind, signal) {
  const downloaded = updates.clip(q.id, kind);
  if (downloaded) return downloaded;
  const tag = kind + "-" + String(q.id).padStart(3, "0");
  let bytes;
  if (D.speech === "assets" && packaged) {
    const response = await fetch("./nobiin/" + tag + ".mp3", {
      credentials: "omit",
      signal,
    });
    if (!response.ok) throw Error("missing asset");
    bytes = await response.arrayBuffer();
  } else if (D.speech === "inline") {
    const binary = atob($(tag).textContent);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } else throw Error("missing pack");
  if (!bytes.byteLength) throw Error("empty asset");
  return URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
}
// PCM inputs are 16-bit signed little endian. Only a single utterance is held in memory.
async function clipURL(q, offline, signal) {
  if (q.id < 0 || updates.hasCue(q)) return builtInSpeech(q, "voice", signal);
  const m = M[q.media],
    { channels, rate, offset } = m.pcm;
  const [a, b] = q.clip.map(
    (t) => offset + Math.round(t * rate) * channels * 2,
  );
  const file = localFiles.get(m.id);
  let samples;
  if (file) samples = await file.slice(a, b).arrayBuffer();
  else if (offline) throw Error("offline");
  else if (packaged) {
    const reply = await fetch("./clip/" + q.id, {
      cache: "no-store",
      credentials: "omit",
      signal,
    });
    if (!reply.ok) throw Error("remote");
    samples = await reply.arrayBuffer();
  } else return null; // Browser cross-origin audio uses a bounded media fragment.
  if (samples.byteLength !== b - a || !window.crypto?.subtle)
    throw Error("version");
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", samples)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  if (hash !== q.clip_sha256) throw Error("version");
  const head = new DataView(new ArrayBuffer(44));
  const ascii = (at, s) =>
    [...s].forEach((c, i) => head.setUint8(at + i, c.charCodeAt(0)));
  const u32 = (at, x) => head.setUint32(at, x, true),
    u16 = (at, x) => head.setUint16(at, x, true);
  ascii(0, "RIFF");
  u32(4, 36 + samples.byteLength);
  ascii(8, "WAVEfmt ");
  u32(16, 16);
  u16(20, 1);
  u16(22, channels);
  u32(24, rate);
  u32(28, rate * channels * 2);
  u16(32, channels * 2);
  u16(34, 16);
  ascii(36, "data");
  u32(40, samples.byteLength);
  return URL.createObjectURL(
    new Blob([head.buffer, samples], { type: "audio/wav" }),
  );
}
function listeningRound(questions, offline) {
  window.scrollTo(0, 0);
  let index = 0,
    score = 0,
    attempts = 0;
  const missed = [];
  function next() {
    endPractice();
    if (index === questions.length) {
      $("extra").innerHTML =
        '<section class="box">' +
        title(
          T.score +
            " · " +
            (attempts
              ? '<bdi dir="ltr">' + ar(score) + " / " + ar(attempts) + "</bdi>"
              : "—"),
          langs.fia + " · " + T.skip + " " + ar(questions.length - attempts),
        ) +
        '<div class="row" style="margin-top:15px"><button id="again">' +
        T.again +
        "</button>" +
        (missed.length
          ? '<button class="primary" id="review">' +
            T.review +
            " · " +
            ar(missed.length) +
            "</button>"
          : "") +
        "</div></section>";
      $("again").onclick = () => (tab === 13 ? reviewWords() : practiceHome());
      if ($("review"))
        $("review").onclick = () => listeningRound(shuffle(missed), offline);
      return;
    }
    const q = questions[index],
      m = M[q.media],
      choices = audioChoices(q);
    $("extra").innerHTML =
      '<section class="box listenCard"><div class="row between">' +
      badge(langs.fia, true) +
      '<span dir="ltr">' +
      ar(index + 1) +
      " / " +
      ar(questions.length) +
      "</span></div><h2>" +
      T.ear +
      "</h2>" +
      '<div class="row earControls"><button id="listen" class="primary">▶ ' +
      T.replay +
      '</button><button id="slow">' +
      T.slow +
      " · <bdi>0.75×</bdi></button></div>" +
      '<progress id="duration" max="1" value="0" aria-label="' +
      T.tabs[1] +
      '"></progress>' +
      '<span id="notice" class="small" role="status"></span>' +
      choices
        .map(
          (x) =>
            '<button disabled class="option" data-id="' +
            x.id +
            '">' +
            bi(gloss(answerLabel(x))) +
            " · " +
            bi(other(answerLabel(x))) +
            "</button>",
        )
        .join("") +
      '<div id="feedback" role="status"></div><div class="row between"><button id="stop">' +
      T.close +
      '</button><button id="skip">' +
      T.skip +
      '</button><button class="primary" hidden id="next">' +
      T.next +
      '</button></div><div id="credit" class="small" dir="ltr">ALMA · ' +
      e(q.credit || m.credit) +
      "</div></section>";
    const buttons = [...document.querySelectorAll("#extra .option")];
    const element = new Audio();
    element.preload = "none";
    let live = true,
      answered = false,
      heard = false,
      playCount = 0,
      objectURL = null,
      clock = 0,
      timeout = 0;
    const controller = new AbortController();
    const cancelTimers = () => {
      clearInterval(clock);
      clearTimeout(timeout);
    };
    const pause = () => {
      cancelTimers();
      element.pause();
    };
    const detach = () => {
      element.onended =
        element.onpause =
        element.onplaying =
        element.onerror =
        element.onloadedmetadata =
          null;
      pause();
    };
    const pauseHidden = () => {
      if (document.hidden) element.pause();
    };
    document.addEventListener("visibilitychange", pauseHidden);
    disposeRound = () => {
      document.removeEventListener("visibilitychange", pauseHidden);
      live = false;
      playCount++;
      controller.abort();
      detach();
      element.removeAttribute("src");
      element.load();
      if (objectURL) URL.revokeObjectURL(objectURL);
    };
    const toggle = (busy) => {
      $("listen").disabled = $("slow").disabled = busy;
    };
    async function play(speed) {
      const run = ++playCount;
      const valid = () => live && run === playCount;
      detach();
      toggle(true);
      $("notice").textContent = T.loading;
      $("duration").value = 0;
      let from = 0,
        to = q.clip[1] - q.clip[0],
        played = false;
      function finish(success) {
        if (!valid()) return;
        playCount++;
        detach();
        toggle(false);
        $("notice").textContent = success ? "" : T.audioError;
        if (!success) return;
        heard = true;
        $("duration").value = 1;
        if (!answered) buttons.forEach((b) => (b.disabled = false));
      }
      timeout = setTimeout(() => finish(false), 30000);
      try {
        if (!objectURL) {
          const url = await clipURL(q, offline, controller.signal);
          if (!valid()) {
            if (url) URL.revokeObjectURL(url);
            return;
          }
          objectURL = url;
        }
        if (!objectURL) [from, to] = q.clip;
        element.onerror = () => finish(false);
        element.onended = () => finish(played);
        element.onpause = () => {
          if (!valid() || !played) return;
          finish(element.currentTime >= to - 0.075 || element.ended);
        };
        element.onplaying = () => {
          if (!valid()) return;
          played = true;
          $("notice").textContent = heard ? "" : T.hearFirst;
          clearInterval(clock);
          clock = setInterval(() => {
            if (!valid()) return;
            $("duration").value = Math.max(
              0,
              (element.currentTime - from) / (to - from),
            );
            if (!updates.hasCue(q) && element.currentTime >= to) finish(true);
          }, 15);
        };
        const begin = () => {
          if (!valid()) return;
          if (document.hidden) {
            finish(false);
            return;
          }
          if (updates.hasCue(q) && Number.isFinite(element.duration))
            to = element.duration;
          element.currentTime = from;
          element.playbackRate = speed;
          element.play().catch(() => finish(false));
        };
        if (element.readyState >= 1 && element.src) begin();
        else {
          element.onloadedmetadata = begin;
          element.src = objectURL || m.url + "#t=" + from + "," + to;
          element.load();
        }
      } catch {
        finish(false);
      }
    }
    $("listen").onclick = () => play(1);
    $("slow").onclick = () => play(0.75);
    $("stop").onclick = () => {
      endPractice();
      if (tab === 13) reviewWords();
      else practiceHome();
    };
    $("skip").onclick = $("next").onclick = () => {
      index++;
      next();
    };
    for (const b of buttons)
      b.onclick = () => {
        if (answered || !heard || !live) return;
        answered = true;
        attempts++;
        const yes = Number(b.dataset.id) === q.id;
        recordAnswer("audio", q.id, yes);
        if (yes) score++;
        else {
          b.classList.add("wrong");
          missed.push(q);
        }
        for (const btn of buttons) {
          btn.disabled = true;
          if (Number(btn.dataset.id) === q.id) btn.classList.add("right");
        }
        $("feedback").innerHTML =
          (yes ? "✓ " + T.correct : T.answer) + " · " + bi(gloss(q));
        $("skip").hidden = true;
        $("next").hidden = false;
        $("credit").innerHTML +=
          " · " +
          L(m.url + "#t=" + q.clip.join(","), T.original) +
          (q.example
            ? " · " + L(S.pdf.url + "#page=" + q.page, "PDF #" + q.example)
            : "");
      };
    play(1);
  }
  next();
}

function practice(code) {
  window.scrollTo(0, 0);
  const pool = quizPool(code),
    questions = shuffle(pool).slice(0, 5);
  let i = 0,
    score = 0;
  const next = () => {
    if (i === questions.length) {
      $("extra").innerHTML =
        '<div class="box">' +
        title(T.score + " · " + ar(score) + " / " + ar(i), langs[code]) +
        '<button class="primary" id="again">' +
        T.again +
        "</button></div>";
      $("again").onclick = () => practiceHome(code);
      return;
    }
    const { t, f } = questions[i];
    const choices = shuffle([
      t,
      ...shuffle(pool.filter((x) => x.t.id !== t.id && gloss(x.t) !== gloss(t)))
        .slice(0, 2)
        .map((x) => x.t),
    ]);
    $("extra").innerHTML =
      '<div class="box"><div class="row between">' +
      badge(langs[code], true) +
      "<span>" +
      ar(i + 1) +
      " / " +
      ar(questions.length) +
      "</span></div><h2>" +
      T.choose +
      '</h2><p class="lex">' +
      e(f.form) +
      "</p>" +
      choices
        .map(
          (x) =>
            '<button class="option" data-id="' +
            x.id +
            '">' +
            bi(gloss(x)) +
            " · " +
            bi(other(x)) +
            "</button>",
        )
        .join("") +
      '<div id="feedback" role="status"></div><div class="row between"><button id="stop">' +
      T.close +
      '</button><button hidden id="next" class="primary">' +
      T.next +
      "</button></div></div>";
    $("stop").onclick = () => practiceHome(code);
    const buttons = [...document.querySelectorAll(".option")];
    for (const b of buttons)
      b.onclick = () => {
        const yes = Number(b.dataset.id) === t.id;
        recordAnswer(code, t.id, yes);
        score += Number(yes);
        for (const opt of buttons) {
          opt.disabled = true;
          if (Number(opt.dataset.id) === t.id) opt.classList.add("right");
        }
        if (!yes) b.classList.add("wrong");
        $("feedback").innerHTML =
          (yes ? "✓ " + T.correct : T.answer + " · " + bi(gloss(t))) +
          "<br><small>" +
          slink(f.source) +
          "</small>";
        $("next").hidden = false;
        $("next").onclick = () => {
          i++;
          next();
        };
      };
  };
  next();
}
function contribute() {
  $("extra").innerHTML =
    '<form id="proposal" class="box">' +
    title(T.suggest, T.private) +
    "<label>" +
    T.all +
    ' <select id="variety">' +
    opts(langs) +
    "</select></label>" +
    ["word", "arabic", "english", "region"]
      .map(
        (k) =>
          "<label>" +
          T[k] +
          '<input dir="auto" id="' +
          k +
          '" maxlength="160" ' +
          (["word", "region"].includes(k) ? "required" : "") +
          "></label>",
      )
      .join("") +
    '<button class="primary" type="submit">' +
    T.prepare +
    '</button><div id="draft" hidden><textarea id="out" rows="9" dir="ltr" aria-label="JSON" readonly></textarea><button id="copy" type="button">' +
    T.copy +
    "</button></div></form>";
  $("proposal").oninput = () => {
    $("draft").hidden = true;
    for (let k of ["word", "arabic", "region"]) $(k).setCustomValidity("");
  };
  $("proposal").onsubmit = (ev) => {
    ev.preventDefault();
    const val = (k) => $(k).value.trim();
    const field = !val("word")
      ? "word"
      : !val("arabic") && !val("english")
        ? "arabic"
        : !val("region")
          ? "region"
          : "";
    if (field) {
      $(field).setCustomValidity(
        field === "arabic" ? T.arabic + " / " + T.english : T[field],
      );
      $(field).reportValidity();
      return;
    }
    $("out").value = JSON.stringify(
      {
        status: "unreviewed",
        language: val("variety"),
        form: val("word"),
        ar: val("arabic"),
        en: val("english"),
        source_or_area: val("region"),
      },
      null,
      2,
    );
    $("draft").hidden = false;
    $("copy").textContent = T.copy;
  };
  $("copy").onclick = async () => {
    $("out").focus();
    $("out").select();
    try {
      await navigator.clipboard.writeText($("out").value);
      $("copy").textContent = T.copied;
    } catch {
      if (document.execCommand("copy")) $("copy").textContent = T.copied;
    }
  };
}
