/* ============================================================
   Fan Korean — the page
   ------------------------------------------------------------
   This module is the site's own product code. It keeps the page
   state, renders a broken-down line, the 130-card dictionary and a
   practise card, and exposes one method per operation.

   The agents in kpop_fan_korean.network.json read this page through
   site-actions.js, which only wraps these methods: the page's own
   buttons and the agents follow one set of rules.

   No line leaves the browser to be analysed: engine.js does the
   syllable blocks, the romanisation and the scoring locally.
   ============================================================ */
import { FanKoreanEngine as E, analyzeLine, lookup, buildPractice } from "./engine.js";
import { EXPRESSIONS, SLANG, THEMES, DEMO_LINES } from "./data/library.js";

const STORE_KEY = "fankorean-lesson-v1";

const THEME_OPTIONS = THEMES.map((t) => ({ id: t.id, label: `${t.id}. ${t.english}` }));

/* ---------- small helpers ---------- */

function el(id) {
  return typeof document === "undefined" ? null : document.getElementById(id);
}

function node(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (typeof text === "string" || typeof text === "number") n.textContent = String(text);
  else if (text) n.append(text);
  return n;
}

function inline(text) {
  const frag = document.createDocumentFragment();
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g;
  let last = 0;
  let m;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) frag.append(document.createTextNode(text.slice(last, m.index)));
    const token = m[0];
    if (token.startsWith("**")) frag.append(node("strong", "", token.slice(2, -2)));
    else if (token.startsWith("`")) frag.append(node("code", "", token.slice(1, -1)));
    else frag.append(node("em", "", token.slice(1, -1)));
    last = m.index + token.length;
  }
  if (last < text.length) frag.append(document.createTextNode(text.slice(last)));
  return frag;
}

function placeholder(text) {
  return node("p", "placeholder", text);
}

/* ---------- the page ---------- */

export class FanKoreanPage {
  constructor() {
    this.state = {
      analysis: null,
      lastQuery: "",
      theme: 0,
      kind: "all",
      lesson: this.load(),
      version: 0,
    };
    this.wire();
    this.renderDemoChips();
    this.renderThemeOptions();
    this.search({ query: "", theme: 0, kind: "all", render: true });
    if (this.state.lesson) this.renderLesson(this.state.lesson);
  }

  /* ----- events ----- */

  wire() {
    if (typeof document === "undefined") return;
    const form = el("line-form");
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = el("line-input");
      this.analyze(input?.value || "");
    });

    el("line-input")?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        event.target.form?.requestSubmit();
      }
    });

    const dictForm = el("dict-form");
    dictForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      this.search({ query: el("dict-query")?.value || "", theme: Number(el("dict-theme")?.value || 0), kind: this.state.kind });
    });
    el("dict-query")?.addEventListener("input", () => {
      this.search({ query: el("dict-query")?.value || "", theme: Number(el("dict-theme")?.value || 0), kind: this.state.kind });
    });
    el("dict-theme")?.addEventListener("change", () => {
      this.search({ query: el("dict-query")?.value || "", theme: Number(el("dict-theme")?.value || 0), kind: this.state.kind });
    });
    document.querySelectorAll("[data-kind]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.state.kind = btn.dataset.kind;
        document.querySelectorAll("[data-kind]").forEach((b) => b.classList.toggle("active", b === btn));
        this.search({ query: el("dict-query")?.value || "", theme: Number(el("dict-theme")?.value || 0), kind: this.state.kind });
      });
    });

    el("clear-lesson")?.addEventListener("click", () => this.clearLesson());
    window.addEventListener("scroll", () => {
      document.querySelector(".site-header")?.classList.toggle("scrolled", window.scrollY > 20);
    }, { passive: true });
  }

  renderDemoChips() {
    const host = el("demo-chips");
    if (!host) return;
    host.replaceChildren();
    host.append(node("span", "chips-label", "Try:"));
    DEMO_LINES.forEach((line) => {
      const b = node("button", "chip", line.korean);
      b.type = "button";
      b.title = line.note;
      b.addEventListener("click", () => {
        const input = el("line-input");
        if (input) input.value = line.korean;
        this.analyze(line.korean);
        document.getElementById("studio-out")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      host.append(b);
    });
  }

  renderThemeOptions() {
    const select = el("dict-theme");
    if (!select) return;
    THEME_OPTIONS.forEach((t) => {
      const o = document.createElement("option");
      o.value = String(t.id);
      o.textContent = t.label;
      select.append(o);
    });
  }

  /* ----- the studio: break a line down ----- */

  /** Analyse a line in the page's own engine and render it. */
  analyze(text) {
    const result = analyzeLine(text);
    const out = el("studio-out");
    if (!result.ok) {
      if (out) out.replaceChildren(node("p", "form-error", result.reason));
      return result;
    }
    this.state.analysis = result;
    this.state.version += 1;
    if (out) this.renderAnalysis(out, result);
    return {
      ok: true,
      line: result.line,
      romanization: result.romanization,
      syllableCount: result.syllableCount,
      difficulty: result.difficulty,
      matches: result.matches,
    };
  }

  renderAnalysis(out, a) {
    out.replaceChildren();

    /* headline */
    const head = node("div", "analysis-head");
    const left = node("div", "analysis-left");
    left.append(node("p", "kicker", "The line, sounded out"));
    left.append(node("p", "roman-line", a.romanization));
    const meta = node("p", "analysis-meta");
    meta.append(node("span", "", `${a.syllableCount} syllables`));
    meta.append(node("span", "", `${a.wordCount} words`));
    meta.append(node("span", "", `${a.rules.length} sound change${a.rules.length === 1 ? "" : "s"}`));
    left.append(meta);
    head.append(left);

    const score = node("div", "score-card");
    score.append(node("span", "score-band", a.difficulty.band));
    score.append(node("span", "score-number", a.difficulty.score));
    score.append(node("span", "score-label", a.difficulty.label));
    const bar = node("div", "score-bar");
    const fill = node("div", "score-fill");
    fill.style.width = `${a.difficulty.score}%`;
    bar.append(fill);
    score.append(bar);
    head.append(score);
    out.append(head);

    /* chant strip */
    const chant = node("div", "chant");
    chant.append(node("p", "chant-title", `Chant it — ${a.chant.beats} beats at ${a.chant.bpm} BPM (about ${a.chant.secondsAtTempo} seconds)`));
    const strip = node("div", "chant-strip");
    a.syllables.forEach((s) => {
      if (s.kind === "space") { strip.append(node("span", "chant-gap")); return; }
      if (s.kind !== "syllable") { strip.append(node("span", "chant-punct", s.char)); return; }
      const cell = node("span", "chant-cell");
      cell.append(node("span", "chant-char", s.char));
      cell.append(node("span", "chant-roman", s.roman));
      strip.append(cell);
    });
    chant.append(strip);
    out.append(chant);

    /* syllable blocks */
    const blockHead = node("div", "block-head");
    blockHead.append(node("h4", "", "Syllable blocks"));
    blockHead.append(node("p", "hint", "초성 initial · 중성 vowel · 종성 final. The dark letter is what you hear, after the sound changes."));
    out.append(blockHead);
    const grid = node("div", "blocks");
    a.syllables.forEach((s) => {
      if (s.kind === "space") { grid.append(node("span", "block-gap")); return; }
      if (s.kind !== "syllable") { grid.append(node("span", "block-punct", s.char)); return; }
      const b = node("div", "block");
      b.append(node("div", "block-char", s.char));
      const parts = node("div", "block-parts");
      const initial = node("span", s.spoken.initial !== s.written.initial ? "changed" : "", s.spoken.initial);
      const vowel = node("span", "", s.spoken.vowel);
      const final = s.written.final
        ? node("span", s.spoken.final !== s.written.final ? "changed" : "", s.spoken.final)
        : node("span", "empty", "—");
      parts.append(initial, vowel, final);
      b.append(parts);
      b.append(node("div", "block-roman", s.roman));
      if (s.rules.length) {
        const badge = node("div", "block-rule", s.rules.map((r) => r.key.replace("hDrop", "ㅎ drop").replace("hNasal", "ㅎ→ㄴ")).join(" · "));
        b.append(badge);
      }
      grid.append(b);
    });
    out.append(grid);

    /* sound changes */
    if (a.rules.length) {
      const rules = node("div", "rules");
      rules.append(node("h4", "", "What happens between the syllables"));
      const ul = node("ul", "");
      a.rules.forEach((r) => ul.append(node("li", "", `${r.note} ×${r.count}`)));
      rules.append(ul);
      out.append(rules);
    }

    /* matches */
    const matches = node("div", "matches");
    const expr = a.matches.expressions;
    const slang = a.matches.slang;
    matches.append(node("h4", "", `In this line, from the 130-card library (${a.coverage}% covered)`));
    if (!expr.length && !slang.length) {
      matches.append(placeholder("No library card matches this line yet. The agents can still explain the grammar and the sound changes — and the dictionary has 130 cards to borrow a phrase from."));
    }
    if (slang.length) {
      const row = node("div", "match-row");
      row.append(node("span", "match-kind", "Fandom slang"));
      slang.forEach((s) => {
        const chip = node("div", "match-chip slang");
        chip.append(node("strong", "", s.korean));
        chip.append(node("span", "match-roman", s.romanization));
        chip.append(node("span", "match-en", s.english));
        chip.title = s.nuance;
        row.append(chip);
      });
      matches.append(row);
    }
    if (expr.length) {
      const row = node("div", "match-row");
      row.append(node("span", "match-kind", "From the book"));
      expr.slice(0, 6).forEach((m) => {
        const chip = node("div", "match-chip" + (m.exact ? " exact" : ""));
        chip.append(node("strong", "", m.korean));
        chip.append(node("span", "match-en", m.english));
        const btn = node("button", "linkish", "practise →");
        btn.type = "button";
        btn.addEventListener("click", () => this.practise(m.korean));
        chip.append(btn);
        row.append(chip);
      });
      matches.append(row);
    }
    out.append(matches);

    out.append(node("p", "fine", a.note));
  }

  /* ----- the dictionary ----- */

  search({ query = "", theme = 0, kind = "all", render = true } = {}) {
    const result = lookup(query, { theme, kind, limit: kind === "all" ? 12 : 24 });
    this.state.lastQuery = query;
    this.state.theme = theme;
    this.state.kind = kind;
    if (render) this.renderLibrary(result);
    return {
      ok: true,
      query: result.query,
      theme: result.theme ? result.theme.english : "all themes",
      shown: { expressions: result.expressions.length, slang: result.slang.length },
      total: result.total,
    };
  }

  renderLibrary(result) {
    const out = el("dict-out");
    if (!out) return;
    out.replaceChildren();
    if (!result.expressions.length && !result.slang.length) {
      out.append(placeholder(`Nothing matches “${result.query}”. Try a word from the book — 응원, 최애, 컴백, 팬레터 — or clear the search to see all 130 cards.`));
      return;
    }
    if (result.expressions.length) {
      const section = node("div", "lib-section");
      section.append(node("h4", "", `Expressions · ${result.expressions.length}`));
      const grid = node("div", "lib-grid");
      result.expressions.forEach((c) => grid.append(this.cardNode(c, false)));
      section.append(grid);
      out.append(section);
    }
    if (result.slang.length) {
      const section = node("div", "lib-section");
      section.append(node("h4", "", `Fandom slang · ${result.slang.length}`));
      const grid = node("div", "lib-grid");
      result.slang.forEach((c) => grid.append(this.cardNode(c, true)));
      section.append(grid);
      out.append(section);
    }
  }

  cardNode(card, isSlang) {
    const cardEl = node("article", "lib-card" + (isSlang ? " slang" : ""));
    const head = node("div", "lib-card-head");
    head.append(node("strong", "lib-korean", card.korean));
    head.append(node("span", "lib-roman", card.romanization));
    cardEl.append(head);
    cardEl.append(node("p", "lib-english", card.english));
    if (card.nuance) cardEl.append(node("p", "lib-nuance", card.nuance));
    if (card.dialogue) {
      const lines = String(card.dialogue).split("|").map((s) => s.trim()).filter(Boolean);
      const dl = node("div", "lib-dialogue");
      lines.forEach((l) => dl.append(node("p", "", l)));
      cardEl.append(dl);
    }
    if (card.do || card.dont) {
      const tips = node("div", "lib-tips");
      if (card.do) tips.append(node("p", "do", `Do · ${card.do}`));
      if (card.dont) tips.append(node("p", "dont", `Don't · ${card.dont}`));
      cardEl.append(tips);
    }
    const actions = node("div", "lib-actions");
    const breakBtn = node("button", "ghost small", "Break it down");
    breakBtn.type = "button";
    breakBtn.addEventListener("click", () => {
      const input = el("line-input");
      if (input) input.value = card.korean;
      this.analyze(card.korean);
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    const practiceBtn = node("button", "ghost small", "Practise");
    practiceBtn.type = "button";
    practiceBtn.addEventListener("click", () => this.practise(card.korean));
    actions.append(breakBtn, practiceBtn);
    cardEl.append(actions);
    if (!isSlang && card.themeEn) cardEl.append(node("p", "lib-theme", `${card.themeEn} · card ${card.id}`));
    return cardEl;
  }

  /* ----- practice ----- */

  practise(target, { scroll = true } = {}) {
    const practice = buildPractice(target);
    const out = el("practice-out");
    if (!out) return practice;
    out.replaceChildren();
    if (!practice.ok) {
      out.append(node("p", "form-error", practice.reason));
      return practice;
    }
    out.append(node("h4", "", `Practise · ${practice.card.korean}`));
    out.append(node("p", "practice-en", `${practice.card.romanization} — ${practice.card.english}`));
    practice.drills.forEach((d) => {
      const item = node("div", "drill");
      item.append(node("p", "drill-instruction", d.instruction));
      if (d.korean) item.append(node("p", "drill-korean", d.korean));
      if (d.romanization) item.append(node("p", "drill-roman", d.romanization));
      if (d.prompt) item.append(node("p", "drill-prompt", d.prompt));
      if (d.answer) item.append(node("p", "drill-answer", `Answer: ${d.answer}`));
      if (d.blocks?.length) {
        const blocks = node("div", "drill-blocks");
        d.blocks.forEach((b) => blocks.append(node("span", "drill-block", `${b.char} ${b.roman}`)));
        item.append(blocks);
      }
      out.append(item);
    });
    if (practice.caution) out.append(node("p", "practice-caution", practice.caution));
    if (scroll) out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return practice;
  }

  /* ----- the lesson the agents write ----- */

  publishLesson(args) {
    const a = args || {};
    const headline = String(a.headline || "").trim();
    const body = String(a.body || "").trim();
    if (!headline) return { ok: false, reason: "A lesson needs a headline of one line (1–140 characters)." };
    if (!body) return { ok: false, reason: "A lesson needs a body in short Markdown." };
    if (headline.length > 140) return { ok: false, reason: "The headline is longer than 140 characters. Shorten it." };
    if (body.length > 6000) return { ok: false, reason: "The body is longer than 6000 characters. Split it." };
    const lesson = {
      id: `lesson_${Date.now().toString(36)}`,
      headline,
      body,
      line: String(a.line || this.state.analysis?.line || ""),
      romanization: String(a.romanization || this.state.analysis?.romanization || ""),
      savedAt: new Date().toISOString(),
    };
    this.state.lesson = lesson;
    this.state.version += 1;
    this.renderLesson(lesson);
    this.store(lesson);
    return {
      ok: true,
      id: lesson.id,
      savedAt: lesson.savedAt,
      headline,
      chars: body.length,
      note: "The lesson is on the page under 'Your lesson'. It is kept in this browser only, and the visitor can clear it.",
    };
  }

  renderLesson(lesson) {
    const out = el("lesson-out");
    if (!out) return;
    out.replaceChildren();
    out.append(node("h4", "lesson-headline", lesson.headline));
    const meta = node("p", "lesson-meta");
    const parts = [];
    if (lesson.line) parts.push(lesson.line);
    if (lesson.romanization) parts.push(lesson.romanization);
    parts.push(new Date(lesson.savedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }));
    meta.textContent = parts.join("  ·  ");
    out.append(meta);

    const body = node("div", "lesson-body");
    let paragraph = [];
    let list = null;
    const flushP = () => {
      if (!paragraph.length) return;
      body.append(node("p", "", inline(paragraph.join(" "))));
      paragraph = [];
    };
    const flushList = () => { if (list) body.append(list); list = null; };
    lesson.body.split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line) { flushP(); flushList(); return; }
      const heading = /^#{2,4}\s+(.*)$/.exec(line);
      if (heading) { flushP(); flushList(); body.append(node("h5", "", heading[1])); return; }
      const bullet = /^([-*•]|\d+\.)\s+(.*)$/.exec(line);
      if (bullet) {
        flushP();
        if (!list) list = node("ul", "");
        list.append(node("li", "", inline(bullet[2])));
        return;
      }
      flushList();
      paragraph.push(line);
    });
    flushP();
    flushList();
    out.append(body);
    out.append(node("p", "fine", "Written by the agents from this page's own analysis and the 130-card library. A study guide, not an official textbook lesson."));
    const clear = el("clear-lesson");
    if (clear) clear.hidden = false;
  }

  clearLesson() {
    this.state.lesson = null;
    this.state.version += 1;
    try { globalThis.localStorage?.removeItem(STORE_KEY); } catch { /* blocked store */ }
    const out = el("lesson-out");
    if (out) out.replaceChildren(placeholder("Nothing written yet. Break a line down above, then ask the tutor for a lesson — or take one card from the dictionary and practise it."));
    const clear = el("clear-lesson");
    if (clear) clear.hidden = true;
    return { ok: true };
  }

  load() {
    try {
      const raw = globalThis.localStorage?.getItem(STORE_KEY);
      const value = raw ? JSON.parse(raw) : null;
      return value && value.headline && value.body ? value : null;
    } catch {
      return null;
    }
  }

  store(lesson) {
    try { globalThis.localStorage?.setItem(STORE_KEY, JSON.stringify(lesson)); } catch { /* full or blocked */ }
  }

  /* ----- what the agents may read ----- */

  getState() {
    const a = this.state.analysis;
    return {
      today: new Date().toISOString().slice(0, 10),
      line: a
        ? {
            text: a.line,
            romanization: a.romanization,
            syllables: a.syllableCount,
            difficulty: a.difficulty,
            rules: a.rules,
            matched: {
              expressions: a.matches.expressions.map((m) => ({ korean: m.korean, english: m.english, theme: m.themeEn })),
              slang: a.matches.slang.map((m) => ({ korean: m.korean, english: m.english })),
            },
          }
        : null,
      lesson: this.state.lesson ? { headline: this.state.lesson.headline, savedAt: this.state.lesson.savedAt } : null,
      library: {
        expressions: EXPRESSIONS.length,
        slang: SLANG.length,
        themes: THEMES.map((t) => ({ id: t.id, korean: t.korean, english: t.english })),
      },
      demoLines: DEMO_LINES.map((d) => d.korean),
      limits: {
        line: "160 characters, one line or one chorus part at a time.",
        romanization: "Revised Romanization with the main sound changes; a study guide, not an official transcription.",
        notOffered: "No official lyric texts, no artist, group, song or broadcast names, no fan-club membership, no ticket buying, no payments, no accounts.",
      },
    };
  }
}

/* ---------- boot ---------- */

export const App = {
  page: typeof window !== "undefined" ? new FanKoreanPage() : null,
  Engine: E,
};

if (typeof window !== "undefined") {
  window.FanKoreanPage = App.page;
}
