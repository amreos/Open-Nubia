// SPDX-License-Identifier: GPL-3.0-only
// Static data only. Commit a complete, validated snapshot for one channel at a time.
const updates = (() => {
  const kinds = ["words", "audio"];
  const limit = { words: 6 * 1024 ** 2, audio: 24 * 1024 ** 2 };
  const root = "https://raw.githubusercontent.com/amreos/Open-Nubia/main/";
  const base = { terms: D.terms, sources: D.sources, speech: D.speech };
  const supplement = (f) => ["matt", "sai"].includes(f.source);
  const extras = base.terms.filter(t => t.forms.some(supplement));
  const extrasOnly = t => t.forms.every(supplement);
  const reservedForms = new Set(extras.flatMap(t => t.forms.filter(supplement).map(f=>f.id)));
  function withExtras(rows) {
    if (!rows) return base.terms;
    const merged = new Map(rows.map(t=>[t.id,t]));
    for(const t of extras) {
      if (extrasOnly(t)) merged.set(t.id,t);
      else {
        const original=merged.get(t.id);
        merged.set(t.id,{...original,forms:original.forms.concat(t.forms.filter(supplement))});
      }
    }
    return Array.from(merged.values());
  }
  const baseForms = new Map(
    base.terms.flatMap((t) => t.forms.map((f) => [f.id, f])),
  );
  const reserved = new Set(Object.keys(base.sources));
  for (const f of baseForms.values()) if (!supplement(f)) reserved.delete(f.source);
  const active = {},
    slots = {},
    offers = {};
  let storage,
    busy = false,
    status = "",
    pending = null;
  let tracks = new Map(),
    extra = new Map(),
    formIndex = baseForms;
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const positive = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647;
  const text = (v, max = 250) =>
    typeof v === "string" &&
    v.length <= max &&
    !!v.trim() &&
    !/[\u0000-\u001f\u007f\u202a-\u202e]/.test(v);
  const website = (s) => {
    if (!text(s, 1000) || !s.startsWith("https://")) return false;
    const url = new URL(s);
    return url.protocol === "https:" && !url.username && !url.password;
  };
  function requireValid(test) {
    if (!test) throw Error("invalid");
  }
  function validateWords(data) {
    const { terms: list, sources } = data;
    requireValid(
      Array.isArray(list) &&
        list.length <= 12000 &&
        sources &&
        typeof sources === "object" &&
        !Array.isArray(sources),
    );
    const seen = new Set(),
      ids = new Map();
    for (const [id, s] of Object.entries(sources)) {
      requireValid(
        /^[a-z0-9][a-z0-9_-]{0,49}$/i.test(id) &&
          !reserved.has(id) &&
          !own(Object.prototype, id) &&
          s.id === id &&
          text(s.title) &&
          text(s.credit, 800) &&
          website(s.url) &&
          s.rights === D.meta.license,
      );
    }
    for (const t of list) {
      requireValid(
        positive(t.id) &&
          !ids.has(t.id) && !(t.id>=2001 && t.id<=2020) &&
          text(t.ar) &&
          text(t.en) &&
          (t.aliases === "" || text(t.aliases, 1000)) &&
          (t.number === null || positive(t.number)) &&
          D.ui.ar.topics.includes(t.category) &&
          Array.isArray(t.forms) &&
          t.forms.length >= 1 &&
          t.forms.length <= 128 &&
          !own(t, "media"),
      );
      ids.set(t.id, t);
      for (const f of t.forms) {
        const old = baseForms.get(f.id);
        requireValid(
          positive(f.id) &&
            !seen.has(f.id) && !reservedForms.has(f.id) &&
            f.concept === t.id &&
            text(f.language, 3) &&
            own(D.languages, f.language) &&
            text(f.form) &&
            (!old || (old.concept === t.id && old.language === f.language)) &&
            text(f.system) &&
            text(f.locator) &&
            [0, 1].includes(f.loan) &&
            (f.note === "" || text(f.note, 700)) &&
            text(f.source, 50) &&
            own(sources, f.source),
        );
        seen.add(f.id);
      }
    }
    // Keep the shipped concepts and course anchors addressable, including saved IDs.
    for (const t of base.terms) {
      if(extrasOnly(t)) continue;
      const entry = ids.get(t.id);
      requireValid(entry && t.forms.every((f) => supplement(f) || seen.has(f.id)));
      if (t.forms.some((f) => f.language === "fia" && !f.note))
        requireValid(entry.forms.some((f) => f.language === "fia" && !f.note));
    }
    for (const code of Object.keys(D.languages)) {
      const pool = quizPool(code, list);
      requireValid(
        pool.length >= 5 &&
          new Set(pool.map((x) => x.t.ar)).size >= 5 &&
          new Set(pool.map((x) => x.t.en)).size >= 5,
      );
    }
    return data;
  }
  function bytes(encoded) {
    requireValid(
      typeof encoded === "string" &&
        encoded.length >= 684 &&
        encoded.length <= 2000000,
    );
    const raw = atob(encoded);
    requireValid(
      raw.length >= 512 &&
        (raw.startsWith("ID3") ||
          (raw.charCodeAt(0) === 255 && (raw.charCodeAt(1) & 224) === 224)),
    );
    const result = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) result[i] = raw.charCodeAt(i);
    return result;
  }
  function sameForm(row, index) {
    const f = index.get(row.formId);
    return (
      !!f &&
      f.form === row.form &&
      f.language === row.language &&
      f.concept === row.concept
    );
  }
  async function validateAudio(rows, local, install) {
    requireValid(Array.isArray(rows) && rows.length > 0 && rows.length <= 1500);
    const seen = new Set();
    let decoder;
    try {
      for (const r of rows) {
        requireValid(
          text(r.credit) && !!r.voice && own(r, "cue") !== own(r, "formId"),
        );
        const key = own(r, "cue") ? r.cue : -r.formId;
        requireValid(!seen.has(key));
        seen.add(key);
        if (own(r, "cue")) {
          const q = D.cues.find((c) => c.id === r.cue);
          requireValid(
            local &&
              r.license === "private" &&
              q &&
              r.fingerprint === q.clip_sha256 &&
              !!r.context,
          );
        } else {
          requireValid(
            positive(r.formId) &&
              positive(r.concept) &&
              text(r.form) &&
              own(D.languages, r.language) &&
              !own(r, "context") &&
              website(r.source) &&
              ["CC0-1.0", "CC-BY-4.0"].includes(r.license),
          );
          if (install && !sameForm(r, formIndex)) throw Error("needsWords");
        }
        if (!install) continue;
        if (!decoder) decoder = new OfflineAudioContext(1, 1, 44100);
        for (const encoded of [r.voice, r.context].filter(Boolean)) {
          const sound = await decoder.decodeAudioData(bytes(encoded).buffer);
          requireValid(sound.duration > 0.07 && sound.duration <= 90);
        }
      }
    } catch (error) {
      if (error.message === "needsWords") throw error;
      throw Error("invalid");
    }
    return rows;
  }
  const hex = (s) => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
  async function unpack(pack, local, install, expect) {
    const { kind, version, digest, body } = pack;
    requireValid(
      pack.format === "sankh/1" &&
        kinds.includes(kind) &&
        positive(version) &&
        hex(digest) &&
        typeof body === "string" &&
        body.length <= limit[kind],
    );
    if (expect)
      requireValid(
        kind === expect.kind &&
          version === expect.version &&
          digest === expect.digest,
      );
    const raw = new TextEncoder().encode(
      "sankh/1:" + kind + ":" + version + "\n" + body,
    );
    const hash = await crypto.subtle.digest("SHA-256", raw);
    requireValid(
      Array.from(new Uint8Array(hash), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("") === digest,
    );
    const data = JSON.parse(body);
    return kind === "words"
      ? validateWords(data)
      : validateAudio(data, local, install);
  }
  // IndexedDB here is private to this device. No accounts or query endpoints.
  function open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("sankh-packs", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("versions");
      req.onsuccess = () => {
        storage = req.result;
        storage.onversionchange = () => storage.close();
        resolve();
      };
      req.onblocked = req.onerror = () => reject(Error("disk"));
    });
  }
  function slot(kind, replace) {
    return new Promise((resolve, reject) => {
      const tx = storage.transaction(
        "versions",
        replace ? "readwrite" : "readonly",
      );
      const store = tx.objectStore("versions");
      const get = store.get(kind);
      let value;
      get.onsuccess = () => {
        value = get.result || { seq: 0, now: null, prior: null };
        if (replace) {
          if (value.seq !== slots[kind].seq) {
            tx.abort();
            return;
          }
          value = { ...replace, seq: value.seq + 1 };
          store.put(value, kind);
        }
      };
      tx.oncomplete = () => resolve(value);
      tx.onabort = tx.onerror = () => reject(Error("disk"));
    });
  }
  function activate() {
    D.terms = withExtras(active.words?.terms);
    D.sources = S = { ...base.sources, ...active.words?.sources };
    terms.clear();
    for (const t of D.terms) terms.set(t.id, t);
    formIndex = new Map(D.terms.flatMap((t) => t.forms.map((f) => [f.id, f])));
    for (const code of Object.keys(trackCount))
      trackCount[code] = D.terms.filter((t) =>
        t.forms.some((f) => f.language === code),
      ).length;
    tracks = new Map();
    extra = new Map();
    for (const r of active.audio || []) {
      if (r.cue) tracks.set(r.cue, r);
      else if (sameForm(r, formIndex)) extra.set(r.formId, r);
    }
    D.speech = tracks.size === D.cues.length ? "pack" : base.speech;
  }
  const current = (kind) => slots[kind]?.now?.pack.version || 0;
  async function restore() {
    try {
      await open();
    } catch {
      status = "disk";
      return;
    }
    for (const k of kinds) {
      try {
        const record = (slots[k] = await slot(k));
        for (const entry of [record.now, record.prior]) {
          if (!entry) break;
          try {
            requireValid(entry.pack.kind === k);
            active[k] = await unpack(entry.pack, entry.local, false);
            if (entry !== record.now) {
              record.now = entry;
              record.prior = null;
            }
            break;
          } catch {
            status = "invalid";
          }
        }
        if (!active[k]) record.now = record.prior = null;
      } catch {
        status = "disk";
      }
    }
    activate();
  }
  async function apply(kind, entry, decoded) {
    const old = slots[kind];
    if (!old) throw Error("disk");
    const next = { now: entry, prior: old.now };
    // Re-read within the transaction to avoid clobbering an update in another tab.
    slots[kind] = await slot(kind, next);
    active[kind] = decoded;
    pending = null;
    activate();
    if (offers[kind]?.version <= current(kind)) delete offers[kind];
    status = "installed";
  }
  async function preview(raw, expected = null, size = 0) {
    const pack = JSON.parse(raw);
    const local = !expected;
    requireValid(kinds.includes(pack.kind) && size <= limit[pack.kind]);
    const data = await unpack(pack, local, true, expected);
    const { kind, version } = pack;
    if (version <= current(kind)) throw Error("old");
    // Do not persist arbitrary fields in the envelope.
    const { format, digest, body } = pack;
    pending = {
      kind,
      entry: { pack: { format, kind, version, digest, body }, local },
      data,
    };
    status = "";
  }
  async function download(filename, max, exact = false) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    try {
      const r = await fetch(root + filename, {
        signal: ctrl.signal,
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
      });
      if (!r.ok || !r.body) throw Error("network");
      const reader = r.body.getReader(),
        decoder = new TextDecoder("utf-8", { fatal: true });
      let count = 0,
        raw = "";
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        count += part.value.length;
        if (count > max) {
          ctrl.abort();
          throw Error("invalid");
        }
        raw += decoder.decode(part.value, { stream: true });
      }
      requireValid(!exact || count === max);
      return raw + decoder.decode();
    } finally {
      clearTimeout(timer);
    }
  }
  async function check() {
    const manifest = JSON.parse(await download("sankh-index.json", 4096));
    requireValid(manifest.format === "sankh/1");
    for (const kind of kinds) {
      const x = manifest[kind];
      if (x !== null)
        requireValid(
          positive(x.version) &&
            positive(x.bytes) &&
            x.bytes <= limit[kind] &&
            hex(x.digest),
        );
    }
    for (const kind of kinds) {
      const x = manifest[kind];
      delete offers[kind];
      if (x && x.version > current(kind))
        offers[kind] = {
          kind,
          version: x.version,
          digest: x.digest,
          bytes: x.bytes,
        };
    }
    status = Object.keys(offers).length ? "available" : "latest";
    try {
      localStorage.setItem("sankh:offers", JSON.stringify(offers));
    } catch {}
    try {
      localStorage.setItem("sankh:lastCheck", String(Date.now()));
    } catch {}
  }
  const hasCue = (q) => !!D.speech || tracks.has(q.id);
  const hasForm = (f) => !!f && extra.has(f.id);
  function clip(id, kind) {
    const row = id < 0 ? extra.get(-id) : tracks.get(id);
    return row
      ? URL.createObjectURL(
          new Blob([bytes(row[kind])], { type: "audio/mpeg" }),
        )
      : null;
  }
  function formButton(f) {
    if (!hasForm(f)) return "";
    const audio = extra.get(f.id);
    return (
      '<div class="formAudio">' +
      sampleBtn({ id: -f.id }, false, f.form) +
      "<small>" +
      bi(audio.credit) +
      " · " +
      L(audio.source, audio.license) +
      "</small></div>"
    );
  }
  function enabled() {
    try {
      return localStorage.getItem("sankh:daily") === "yes";
    } catch {
      return false;
    }
  }
  function notify() {
    const show = Object.keys(offers).length > 0;
    $("menu").classList.toggle("newPacks", show);
    $("packsLink")?.classList.toggle("newPacks", show);
  }
  async function run(action, fallback = "invalid", quiet = false) {
    if (busy) return;
    busy = true;
    const before = status;
    status = "loading";
    if (tab === 14) renderPacks();
    try {
      await action();
    } catch (error) {
      status =
        quiet && tab !== 14
          ? before
          : ["invalid", "old", "needsWords", "disk"].includes(error?.message)
            ? error.message
            : fallback;
    } finally {
      busy = false;
      notify();
      if (tab === 14) renderPacks();
    }
  }
  function daily() {
    if (!enabled() || !storage || status) return;
    try {
      const age =
        Date.now() - Number(localStorage.getItem("sankh:lastCheck") || 0);
      if (age >= 86400000 || age < 0) run(check, "network", true);
      else {
        const last = JSON.parse(localStorage.getItem("sankh:offers") || "{}");
        for (const k of kinds) {
          const x = last[k];
          if (
            x &&
            x.kind === k &&
            positive(x.version) &&
            positive(x.bytes) &&
            x.bytes <= limit[k] &&
            hex(x.digest) &&
            x.version > current(k)
          )
            offers[k] = x;
        }
        if (Object.keys(offers).length) {
          status = "available";
          notify();
        }
      }
    } catch {}
  }
  function renderPacks() {
    const U = D.packLabels[ui],
      disabled = busy ? " disabled" : "";
    const btn = (id, label, main = false) =>
      '<button id="' +
      id +
      '" ' +
      (main ? 'class="primary"' : "") +
      disabled +
      ">" +
      e(label) +
      "</button>";
    const item = (k) => {
      const n = current(k),
        proposal = offers[k],
        prior = slots[k]?.prior;
      const count = k === "words" ? D.terms.length : tracks.size + extra.size;
      const formCount = D.terms.reduce((a, t) => a + t.forms.length, 0);
      const detail =
        k === "words"
          ? ui === "ar"
            ? ar(count) + " معنى · " + ar(formCount) + " صيغة موثّقة بالمصادر"
            : ar(count) + " · " + T.forms + " (" + ar(formCount) + ")"
          : n
            ? ar(count) + " · " + U.offline
            : base.speech
              ? T.offline
              : U.stream;
      return (
        '<section class="box packRow"><div class="row between"><b>' +
        e(U[k]) +
        "</b>" +
        badge(n ? "v" + n : U.base, !!n) +
        '</div><p class="small">' +
        e(detail) +
        "</p>" +
        (n
          ? "<small>" +
            e(
              slots[k].now.local
                ? ui === "ar"
                  ? "ملف من الجهاز"
                  : U.file
                : "Open Nubia · GitHub",
            ) +
            "</small>"
          : "") +
        (proposal
          ? "<div>" +
            btn(
              "get-" + k,
              U.get +
                " v" +
                proposal.version +
                " · " +
                Math.ceil(proposal.bytes / 1024) +
                " KB",
              true,
            ) +
            "</div>"
          : "") +
        (n
          ? '<div class="packActions">' +
            (prior
              ? btn("prev-" + k, U.back + " v" + prior.pack.version)
              : "") +
            btn("reset-" + k, U.baseBack) +
            "</div>"
          : "") +
        "</section>"
      );
    };
    let review = "";
    if (pending) {
      const { kind, entry, data } = pending;
      const count = kind === "words" ? data.terms.length : data.length;
      review =
        '<section class="box packReview"><b>' +
        e(U[kind]) +
        " · v" +
        entry.pack.version +
        " · " +
        ar(count) +
        '</b><p class="small">' +
        e(entry.local ? U.trust : "Open Nubia · GitHub") +
        '</p><details><summary>SHA-256</summary><code dir="ltr">' +
        e(entry.pack.digest) +
        '</code></details><div class="packActions">' +
        btn("applyPack", U.install, true) +
        btn("cancelPack", T.close) +
        "</div></section>";
    }
    $("extra").innerHTML =
      '<div class="packs">' +
      section(U.title) +
      '<section class="box packActions">' +
      btn("checkPacks", U.check, true) +
      btn("choosePack", U.file) +
      '<input id="packFile" hidden type="file" accept=".json,application/json">' +
      '<label class="check"><input id="dailyCheck" type="checkbox" ' +
      (enabled() ? "checked" : "") +
      disabled +
      ">" +
      e(U.daily) +
      '</label></section><p id="packState" role="status" aria-live="polite">' +
      e(status === "loading" ? T.loading : U[status] || "") +
      "</p>" +
      review +
      item("words") +
      item("audio") +
      '<p class="small">' +
      e(U.hint) +
      "</p></div>";
    $("checkPacks").onclick = () =>
      run(async () => {
        pending = null;
        await check();
      }, "network");
    $("dailyCheck").onchange = (event) => {
      try {
        localStorage.setItem(
          "sankh:daily",
          event.target.checked ? "yes" : "no",
        );
      } catch {
        status = "disk";
        renderPacks();
      }
    };
    $("choosePack").onclick = () => $("packFile").click();
    $("packFile").onchange = (event) => {
      const file = event.target.files[0];
      if (file)
        run(async () => {
          pending = null;
          requireValid(file.size > 0 && file.size <= limit.audio);
          await preview(await file.text(), null, file.size);
        });
    };
    if (pending) {
      $("cancelPack").onclick = () => {
        pending = null;
        renderPacks();
      };
      $("applyPack").onclick = () =>
        run(() => apply(pending.kind, pending.entry, pending.data), "disk");
    }
    for (const k of kinds) {
      if ($("get-" + k))
        $("get-" + k).onclick = () =>
          run(async () => {
            pending = null;
            const exp = offers[k];
            await preview(
              await download("sankh-" + k + ".json", exp.bytes, true),
              exp,
            );
          }, "network");
      if ($("prev-" + k))
        $("prev-" + k).onclick = () =>
          run(async () => {
            const entry = slots[k].prior;
            const data = await unpack(entry.pack, entry.local, true);
            await apply(k, entry, data);
          });
      if ($("reset-" + k))
        $("reset-" + k).onclick = () => run(() => apply(k, null, null), "disk");
    }
  }
  return {
    restore,
    daily,
    notify,
    renderPacks,
    clip,
    hasCue,
    hasForm,
    formButton,
  };
})();
