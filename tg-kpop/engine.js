/* ============================================================
   Fan Korean — the site's own Korean engine
   ------------------------------------------------------------
   Everything a model must not invent happens here, in the visitor's
   browser, as plain functions of the visitor's own text:

     - Hangul syllable blocks decomposed into 초성 / 중성 / 종성
     - Revised Romanization, syllable by syllable, with the sound
       changes that actually happen between syllables (연음, 비음화,
       유음화, 경음화, 격음화, ㅎ 탈락)
     - word segmentation, library matching (100 expressions, 30 slang)
     - a difficulty score with the numbers that produced it
     - a chant strip: syllables on beats, for singing along

   It is a study guide, not a phonology paper: the rules below cover
   what a fan meets in a fan chant and a comment. Nothing is random,
   so the same line always gives the same answer.
   ============================================================ */
import { EXPRESSIONS, SLANG, THEMES } from "./data/library.js";

const HANGUL_BASE = 0xac00;
const HANGUL_LAST = 0xd7a3;

const INITIALS = ["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
const VOWELS = ["ㅏ","ㅐ","ㅑ","ㅒ","ㅓ","ㅔ","ㅕ","ㅖ","ㅗ","ㅘ","ㅙ","ㅚ","ㅛ","ㅜ","ㅝ","ㅞ","ㅟ","ㅠ","ㅡ","ㅢ","ㅣ"];
const FINALS = ["","ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];

const INITIAL_ROMAN = {
  "ㄱ":"g","ㄲ":"kk","ㄴ":"n","ㄷ":"d","ㄸ":"tt","ㄹ":"r","ㅁ":"m","ㅂ":"b","ㅃ":"pp",
  "ㅅ":"s","ㅆ":"ss","ㅇ":"","ㅈ":"j","ㅉ":"jj","ㅊ":"ch","ㅋ":"k","ㅌ":"t","ㅍ":"p","ㅎ":"h",
};
const VOWEL_ROMAN = {
  "ㅏ":"a","ㅐ":"ae","ㅑ":"ya","ㅒ":"yae","ㅓ":"eo","ㅔ":"e","ㅕ":"yeo","ㅖ":"ye",
  "ㅗ":"o","ㅘ":"wa","ㅙ":"wae","ㅚ":"oe","ㅛ":"yo","ㅜ":"u","ㅝ":"wo","ㅞ":"we",
  "ㅟ":"wi","ㅠ":"yu","ㅡ":"eu","ㅢ":"ui","ㅣ":"i",
};
// A final consonant is written by its unreleased sound.
const FINAL_ROMAN = {
  "":"","ㄱ":"k","ㄲ":"k","ㄳ":"k","ㄴ":"n","ㄵ":"n","ㄶ":"n","ㄷ":"t","ㄹ":"l",
  "ㄺ":"k","ㄻ":"m","ㄼ":"l","ㄽ":"l","ㄾ":"l","ㄿ":"p","ㅀ":"l","ㅁ":"m",
  "ㅂ":"p","ㅄ":"p","ㅅ":"t","ㅆ":"t","ㅇ":"ng","ㅈ":"t","ㅊ":"t","ㅋ":"k","ㅌ":"t","ㅍ":"p","ㅎ":"t",
};

// Korean names of the letters, for the block view. A learner can name a letter.
const LETTER_NAME = {
  "ㄱ":"기역","ㄲ":"쌍기역","ㄴ":"니은","ㄷ":"디귿","ㄸ":"쌍디귿","ㄹ":"리을","ㅁ":"미음",
  "ㅂ":"비읍","ㅃ":"쌍비읍","ㅅ":"시옷","ㅆ":"쌍시옷","ㅇ":"이응","ㅈ":"지읒","ㅉ":"쌍지읒",
  "ㅊ":"치읓","ㅋ":"키읔","ㅌ":"티읕","ㅍ":"피읖","ㅎ":"히읗",
  "ㅏ":"아","ㅐ":"애","ㅑ":"야","ㅒ":"얘","ㅓ":"어","ㅔ":"에","ㅕ":"여","ㅖ":"예",
  "ㅗ":"오","ㅘ":"와","ㅙ":"왜","ㅚ":"외","ㅛ":"요","ㅜ":"우","ㅝ":"워","ㅞ":"웨",
  "ㅟ":"위","ㅠ":"유","ㅡ":"으","ㅢ":"의","ㅣ":"이",
};

// Sound changes this engine knows, with the name a tutor uses.
const RULE_NOTE = {
  linking: "연음 (linking): the final consonant moves onto the next syllable's empty ㅇ.",
  nasal: "비음화 (nasalisation): ㄱ/ㄷ/ㅂ become ㅇ/ㄴ/ㅁ before ㄴ or ㅁ.",
  lateral: "유음화 (lateralisation): ㄴ and ㄹ in a row sound as ㄹㄹ.",
  tense: "경음화 (tensification): ㄱ/ㄷ/ㅂ/ㅅ/ㅈ after a stop become ㄲ/ㄸ/ㅃ/ㅆ/ㅉ.",
  aspirate: "격음화 (aspiration): ㅎ meets ㄱ/ㄷ/ㅈ and they merge into ㅋ/ㅌ/ㅊ.",
  hDrop: "ㅎ 탈락: ㅎ is dropped before a vowel (좋아 → 조아).",
  palatal: "구개음화 (palatalisation): ㄷ/ㅌ before 이 sound as 지/치 (같이 → 가치).",
  hNasal: "ㅎ→ㄴ: ㅎ before ㄴ sounds as ㄴ (좋네 → 존네).",
};

/** True when a character is a precomposed Hangul syllable. */
export function isHangulSyllable(ch) {
  const code = ch.codePointAt(0);
  return code >= HANGUL_BASE && code <= HANGUL_LAST;
}

/** Split one syllable into its three letters. */
export function decompose(ch) {
  if (!isHangulSyllable(ch)) return null;
  const index = ch.codePointAt(0) - HANGUL_BASE;
  const initial = INITIALS[Math.floor(index / (21 * 28))];
  const vowel = VOWELS[Math.floor((index % (21 * 28)) / 28)];
  const final = FINALS[index % 28];
  return { initial, vowel, final };
}

const isVowelInitial = (c) => c === "ㅇ";
const OBSTRUENT_FINALS = new Set(["ㄱ","ㄲ","ㄳ","ㄺ","ㄷ","ㅅ","ㅆ","ㅈ","ㅊ","ㅌ","ㅎ","ㅂ","ㅄ","ㄼ","ㄿ"]);
const TENSE_MAP = { "ㄱ":"ㄲ", "ㄷ":"ㄸ", "ㅂ":"ㅃ", "ㅅ":"ㅆ", "ㅈ":"ㅉ" };
const ASPIRATE_MAP = { "ㄱ":"ㅋ", "ㄷ":"ㅌ", "ㅈ":"ㅊ", "ㅂ":"ㅍ" };
const NASAL_MAP = {
  "ㄱ":"ㅇ","ㄲ":"ㅇ","ㅋ":"ㅇ","ㄳ":"ㅇ","ㄺ":"ㅇ",
  "ㄷ":"ㄴ","ㅅ":"ㄴ","ㅆ":"ㄴ","ㅈ":"ㄴ","ㅊ":"ㄴ","ㅌ":"ㄴ","ㅎ":"ㄴ",
  "ㅂ":"ㅁ","ㅍ":"ㅁ","ㅄ":"ㅁ","ㄼ":"ㅁ","ㄿ":"ㅁ",
};
// A double final keeps its first letter when it moves to the next syllable.
const FINAL_FIRST = { "ㄳ":"ㄱ","ㄵ":"ㄴ","ㄶ":"ㄴ","ㄺ":"ㄹ","ㄻ":"ㄹ","ㄼ":"ㄹ","ㄽ":"ㄹ","ㄾ":"ㄹ","ㄿ":"ㄹ","ㅀ":"ㄹ","ㅄ":"ㅂ" };

/**
 * Resolve the sounds of a run of syllables, one syllable at a time.
 *
 * @param {Array<{initial:string,vowel:string,final:string}|null>} blocks
 * @returns {Array<{initial:string,vowel:string,final:string,rules:string[],roman:string}>}
 */
export function resolveSounds(blocks) {
  const out = blocks.map((b) => (b ? { ...b, rules: [] } : null));

  for (let i = 0; i < out.length; i += 1) {
    const cur = out[i];
    const next = i + 1 < out.length ? out[i + 1] : null;
    if (!cur) continue;

    // ㅎ before ㄴ sounds as ㄴ (좋네 → 존네).
    if (cur.final === "ㅎ" && next && next.initial === "ㄴ" && !next.rules.includes("hNasal")) {
      cur.final = "ㄴ";
      cur.rules.push("hNasal");
    }
    // ㅎ before a vowel is dropped (좋아 → 조아).
    if (cur.final === "ㅎ" && next && isVowelInitial(next.initial)) {
      cur.final = "";
      cur.rules.push("hDrop");
      continue;
    }
    // ㅎ + ㄱ/ㄷ/ㅈ/ㅅ merges into an aspirated (or tense) sound.
    if (cur.final === "ㅎ" && next && ASPIRATE_MAP[next.initial]) {
      next.initial = ASPIRATE_MAP[next.initial];
      cur.final = "";
      cur.rules.push("aspirate");
      continue;
    }
    if (cur.final === "ㅎ" && next && next.initial === "ㅅ") {
      next.initial = "ㅆ";
      cur.final = "";
      cur.rules.push("aspirate");
      continue;
    }
    if (next && next.initial === "ㅎ" && ASPIRATE_MAP[cur.final]) {
      next.initial = ASPIRATE_MAP[cur.final];
      cur.final = "";
      cur.rules.push("aspirate");
      continue;
    }

    if (!cur.final || !next) continue;

    // Palatalisation: ㄷ/ㅌ before 이 sound as 지/치 (같이 → 가치).
    if ((cur.final === "ㄷ" || cur.final === "ㅌ") && next.initial === "ㅇ" && next.vowel === "ㅣ" && !next.final) {
      next.initial = cur.final === "ㄷ" ? "ㅈ" : "ㅊ";
      cur.final = "";
      cur.rules.push("palatal");
      continue;
    }

    // ㄴ/ㄹ + ㄹ, ㄹ + ㄴ → ㄹㄹ.
    if ((cur.final === "ㄴ" || cur.final === "ㄹ") && next.initial === "ㄹ") {
      cur.final = "ㄹ";
      next.initial = "ㄹ";
      cur.rules.push("lateral");
      continue;
    }
    if (cur.final === "ㄹ" && next.initial === "ㄴ") {
      next.initial = "ㄹ";
      cur.rules.push("lateral");
      continue;
    }

    // A final before a vowel moves over; ㅇ(ng) stays put.
    if (isVowelInitial(next.initial) && cur.final !== "ㅇ") {
      const moving = FINAL_FIRST[cur.final] || cur.final;
      next.initial = moving;
      cur.final = FINAL_FIRST[cur.final] ? cur.final.slice(0, 1) : "";
      cur.rules.push("linking");
      continue;
    }

    // Nasalisation before ㄴ/ㅁ.
    if ((next.initial === "ㄴ" || next.initial === "ㅁ") && NASAL_MAP[cur.final]) {
      cur.final = NASAL_MAP[cur.final];
      cur.rules.push("nasal");
      continue;
    }

    // Tensification after a stop.
    if (OBSTRUENT_FINALS.has(cur.final) && TENSE_MAP[next.initial]) {
      next.initial = TENSE_MAP[next.initial];
      cur.rules.push("tense");
    }
  }

  for (let i = 0; i < out.length; i += 1) {
    const b = out[i];
    if (!b) continue;
    let initial = INITIAL_ROMAN[b.initial] ?? "";
    // ㄹㄹ is written "ll" in Revised Romanization (신라 → silla).
    const prev = i > 0 ? out[i - 1] : null;
    if (initial === "r" && b.initial === "ㄹ" && prev && prev.final === "ㄹ") initial = "l";
    b.roman = initial + (VOWEL_ROMAN[b.vowel] ?? "") + (FINAL_ROMAN[b.final] ?? "");
  }
  return out;
}

/** Romanise a syllable in isolation (the written form, no sandhi). */
export function romanizeSyllable(ch) {
  const b = decompose(ch);
  if (!b) return "";
  return (INITIAL_ROMAN[b.initial] ?? "") + (VOWEL_ROMAN[b.vowel] ?? "") + (FINAL_ROMAN[b.final] ?? "");
}

const PUNCT = /[.,!?~…"'“”‘’()\[\]{}·:;]/g;

/** Split a line into word tokens that keep their punctuation. */
export function words(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

const stripPunct = (s) => s.replace(PUNCT, "");

/**
 * Analyse one line of Korean: blocks, romanisation, words, matches, difficulty.
 * Pure: it changes nothing on the page.
 */
export function analyzeLine(text, options = {}) {
  const line = String(text || "").replace(/\s+/g, " ").trim();
  if (!line) {
    return { ok: false, reason: "Give me a line of Korean to break down (Hangul, up to 120 characters)." };
  }
  if (line.length > 160) {
    return { ok: false, reason: "That is longer than 160 characters. Give me one line or one chorus part at a time." };
  }

  const chars = Array.from(line);
  const blocks = chars.map((ch) => decompose(ch));
  const sound = resolveSounds(blocks);

  const syllables = [];
  let romanWords = [];
  let currentWord = [];
  const rulesUsed = new Map();

  chars.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (currentWord.length) {
        romanWords.push(currentWord.join(""));
        currentWord = [];
      }
      syllables.push({ char: " ", kind: "space" });
      return;
    }
    if (PUNCT.test(ch) && !isHangulSyllable(ch)) {
      if (currentWord.length) {
        romanWords.push(currentWord.join(""));
        currentWord = [];
      }
      syllables.push({ char: ch, kind: "punct" });
      return;
    }
    if (!isHangulSyllable(ch)) {
      currentWord.push(ch);
      syllables.push({ char: ch, kind: "other", roman: ch });
      return;
    }
    const written = blocks[i];
    const spoken = sound[i];
    currentWord.push(spoken.roman);
    for (const r of spoken.rules) rulesUsed.set(r, (rulesUsed.get(r) || 0) + 1);
    syllables.push({
      char: ch,
      kind: "syllable",
      written: { initial: written.initial, vowel: written.vowel, final: written.final },
      spoken: { initial: spoken.initial, vowel: spoken.vowel, final: spoken.final },
      roman: spoken.roman,
      letterNames: [
        LETTER_NAME[written.initial], LETTER_NAME[written.vowel],
        written.final ? LETTER_NAME[written.final] : "",
      ].filter(Boolean),
      rules: spoken.rules.map((key) => ({ key, note: RULE_NOTE[key] })),
    });
  });
  if (currentWord.length) romanWords.push(currentWord.join(""));

  const hangulCount = syllables.filter((s) => s.kind === "syllable").length;
  const withFinal = syllables.filter((s) => s.kind === "syllable" && s.written.final).length;
  const hardInitials = syllables.filter((s) => s.kind === "syllable" && ["ㄲ","ㄸ","ㅃ","ㅆ","ㅉ","ㅋ","ㅌ","ㅍ","ㅊ"].includes(s.written.initial)).length;

  const { expressionMatches, slangMatches } = matchLibrary(line);
  const tokenList = words(line);
  const coveredTokens = new Set();
  for (const m of expressionMatches) {
    for (const t of m.tokens) coveredTokens.add(t);
  }
  for (const m of slangMatches) {
    for (const t of m.tokens) coveredTokens.add(t);
  }
  const coverage = tokenList.length ? Math.min(1, coveredTokens.size / tokenList.length) : 0;

  const difficulty = scoreDifficulty({
    syllables: hangulCount,
    finalRatio: hangulCount ? withFinal / hangulCount : 0,
    hardRatio: hangulCount ? hardInitials / hangulCount : 0,
    slang: slangMatches.length,
    coverage,
    words: tokenList.length,
  });

  const romanization = romanWords.join(" ");
  const beats = hangulCount + Math.max(0, tokenList.length - 1) * 0.5;

  return {
    ok: true,
    line,
    syllables,
    wordCount: tokenList.length,
    syllableCount: hangulCount,
    romanization,
    rules: [...rulesUsed.entries()].map(([key, count]) => ({ key, count, note: RULE_NOTE[key] })),
    matches: {
      expressions: expressionMatches,
      slang: slangMatches,
    },
    coverage: Math.round(coverage * 100),
    difficulty,
    chant: {
      bpm: 92,
      beats,
      secondsAtTempo: Math.round((beats * 60) / 92),
      strip: syllables
        .filter((s) => s.kind === "syllable" || (s.kind === "space"))
        .map((s) => (s.kind === "space" ? "·" : s.char))
        .join(""),
    },
    note: "Romanisation follows the National Institute of Korean Language style, with the sound changes shown. Treat it as a study guide: singers and fans slide sounds together.",
  };
}

/** Find library cards whose words appear in the line. */
export function matchLibrary(line) {
  const plain = stripPunct(line).replace(/\s+/g, " ").trim();
  const tokens = words(stripPunct(line));
  const expressionMatches = [];
  for (const card of EXPRESSIONS) {
    const key = stripPunct(card.korean);
    const head = key.split(" ")[0];
    const found = new Set();
    if (plain.includes(key)) {
      tokens.forEach((t, idx) => { if (key.includes(t) && t.length > 0) found.add(idx); });
      if (!found.size) found.add(0);
    } else if (head.length >= 2 && plain.includes(head)) {
      tokens.forEach((t, idx) => { if (head.includes(t)) found.add(idx); });
    }
    if (found.size) {
      expressionMatches.push({
        id: card.id,
        korean: card.korean,
        romanization: card.romanization,
        english: card.english,
        theme: card.theme,
        themeEn: card.themeEn,
        nuance: card.nuance,
        exact: plain.includes(key),
        tokens: [...found],
      });
    }
  }
  const slangMatches = [];
  for (const word of SLANG) {
    if (plain.includes(word.korean)) {
      const found = new Set();
      tokens.forEach((t, idx) => { if (t.includes(word.korean) || word.korean.includes(t)) found.add(idx); });
      if (!found.size) found.add(0);
      slangMatches.push({
        id: word.id,
        korean: word.korean,
        romanization: word.romanization,
        english: word.english,
        nuance: word.nuance,
        tokens: [...found],
      });
    }
  }
  return { expressionMatches, slangMatches };
}

/** Turn counts into a score, and say which counts moved it. */
export function scoreDifficulty({ syllables, finalRatio, hardRatio, slang, coverage, words: wordCount }) {
  const reasons = [];
  let score = 8;
  const lengthPart = Math.min(28, syllables * 2.1);
  score += lengthPart;
  if (syllables) reasons.push(`${syllables} syllables (+${Math.round(lengthPart)})`);

  const finalPart = Math.round(finalRatio * 18);
  score += finalPart;
  if (finalPart) reasons.push(`${Math.round(finalRatio * 100)}% of syllables end in a consonant (+${finalPart})`);

  const hardPart = Math.round(hardRatio * 22);
  score += hardPart;
  if (hardPart) reasons.push(`tense or aspirated consonants ×${Math.round(hardRatio * syllables)} (+${hardPart})`);

  if (slang) {
    score += slang * 7;
    reasons.push(`${slang} fandom slang word${slang > 1 ? "s" : ""} (+${slang * 7})`);
  }
  const unknown = Math.round((1 - coverage) * 100);
  if (unknown > 60) {
    const add = Math.min(10, Math.round(unknown / 10));
    score += add;
    reasons.push(`${unknown}% outside the 130-card library (+${add})`);
  }
  if (wordCount > 8) {
    score += 4;
    reasons.push(`long line, ${wordCount} words (+4)`);
  }
  score = Math.max(1, Math.min(100, Math.round(score)));

  let band = "A1";
  if (score >= 75) band = "B1+";
  else if (score >= 55) band = "B1";
  else if (score >= 35) band = "A2";
  return {
    score,
    band,
    label: band === "A1" ? "First line" : band === "A2" ? "Getting comfortable" : band === "B1" ? "Fan-fluent" : "Fast fan chat",
    reasons,
  };
}

/** Search the 130 cards. Query may be Korean, romanisation or English. */
export function lookup(query, { theme = "", kind = "all", limit = 6 } = {}) {
  const q = String(query || "").toLowerCase().trim();
  const themeId = Number(theme) || 0;
  const inTheme = (card) => {
    if (!themeId) return true;
    const t = THEMES[themeId - 1];
    return t && card.theme === t.korean;
  };
  const scoreCard = (card, fields) => {
    if (!q) return 0;
    let s = 0;
    for (const f of fields) {
      const value = String(f || "").toLowerCase();
      if (!value) continue;
      if (value === q) s = Math.max(s, 10);
      else if (value.startsWith(q)) s = Math.max(s, 7);
      else if (value.includes(q)) s = Math.max(s, 4);
    }
    return s;
  };

  const expressions = kind === "slang" ? [] : EXPRESSIONS
    .filter(inTheme)
    .map((c) => ({ c, s: scoreCard(c, [c.korean, c.romanization, c.english, c.nuance, c.theme, c.themeEn]) }))
    .filter((x) => (q ? x.s > 0 : true))
    .sort((a, b) => b.s - a.s || a.c.id - b.c.id)
    .slice(0, limit)
    .map((x) => ({ ...x.c, score: x.s }));

  const slang = kind === "expressions" ? [] : SLANG
    .map((c) => ({ c, s: scoreCard(c, [c.korean, c.romanization, c.english, c.nuance]) }))
    .filter((x) => (q ? x.s > 0 : true))
    .sort((a, b) => b.s - a.s || a.c.id - b.c.id)
    .slice(0, limit)
    .map((x) => ({ ...x.c, score: x.s }));

  return {
    query: q,
    theme: themeId ? THEMES[themeId - 1] : null,
    expressions,
    slang,
    total: { expressions: EXPRESSIONS.length, slang: SLANG.length },
  };
}

/**
 * Build practice for one card: the phrase, its rhythm, a cloze from the book's
 * dialogue, a pronunciation focus from the engine, and a writing prompt.
 */
export function buildPractice(target) {
  const q = String(target || "").trim();
  if (!q) return { ok: false, reason: "Name an expression or a slang word to practise." };

  const found = lookup(q, { limit: 3 });
  const card = found.expressions[0] || found.slang[0];
  if (!card) {
    return { ok: false, reason: `Nothing in the 130-card library matches "${q}". Try a word from the book, for example 최애, 응원봉 or 화이팅.` };
  }
  const analysis = analyzeLine(card.korean);
  const dialogue = String(card.dialogue || "").split("|").map((s) => s.trim()).filter(Boolean);
  const koreanLine = dialogue[0] || card.korean;
  const cloze = koreanLine.replace(card.korean, "________");
  const focusRule = analysis.ok && analysis.rules[0] ? analysis.rules[0] : null;

  return {
    ok: true,
    card: {
      id: card.id,
      korean: card.korean,
      romanization: card.romanization,
      english: card.english,
      theme: card.theme || "fandom slang",
      themeEn: card.themeEn || "Fandom slang",
      nuance: card.nuance,
      do: card.do || "",
      dont: card.dont || "",
    },
    drills: [
      {
        kind: "listen-and-repeat",
        instruction: "Say it three times: once slowly, once at chant speed, once with the line below.",
        korean: card.korean,
        romanization: analysis.ok ? analysis.romanization : card.romanization,
        seconds: analysis.ok ? analysis.chant.secondsAtTempo : null,
      },
      {
        kind: "cloze",
        instruction: "Fill the blank, then read the pair aloud with a partner.",
        prompt: cloze,
        answer: card.korean,
        dialogue,
      },
      {
        kind: "pronunciation",
        instruction: focusRule
          ? `${focusRule.note} Say it once without the rule, then with it, and hear the difference.`
          : "Say each block separately, then join them without a pause.",
        rule: focusRule ? focusRule.key : null,
        blocks: analysis.ok ? analysis.syllables.filter((s) => s.kind === "syllable").map((s) => ({ char: s.char, roman: s.roman })) : [],
      },
      {
        kind: "write-your-own",
        instruction: "Write one line of your own with this word, then bring it back here to break it down.",
        prompt: `Use ${card.korean} (${card.english}) in a line about a concert, a fan app or a fan letter.`,
      },
    ],
    caution: card.dont ? `Do not: ${card.dont}` : "Slang moves fast and differs by fandom. Check how fans around you use it.",
  };
}

export const FanKoreanEngine = {
  analyzeLine,
  lookup,
  buildPractice,
  decompose,
  romanizeSyllable,
  resolveSounds,
  isHangulSyllable,
  THEMES,
  EXPRESSIONS,
  SLANG,
};
