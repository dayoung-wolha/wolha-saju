# Fan Korean — an open agentic K-pop Korean tutor

**Live site:** https://dayoung-wolha.github.io/kpop-fan-korean/

Fan Korean breaks one line of Korean into the parts a learner actually needs — the syllable blocks,
how the line really sounds, the grammar, the fandom nuance, and a line they can say tonight — and it
does the hard part **in the visitor's browser**.

It is an **open agentic website**: a public JSON agent network, a browser runtime, and a page whose own
engine the agents read through tools.

| | Who does it | Why it matters |
| --- | --- | --- |
| The syllables, the romanisation, the sound changes | this page's own engine (`engine.js`) | a model cannot be trusted to split 하늘이 into its letters or to know that 같이 is said 가치 |
| The 130 cards (100 expressions, 30 slang words) | this page's own library (`data/library.js`) | a model cannot invent 최애's nuance or a card's Do / Don't |
| The difficulty score | `engine.js` | the score names the numbers that produced it |
| The grammar, the nuance, the coaching | three agents | interpretation and teaching are what a model is actually good at |
| The key | the visitor | the site holds no API key and pays for no model calls |

Everything runs in the visitor's browser. There is no agent server, no database and no account. The
published network file — instructions included — is public by design, as the spec requires.

Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) against
[Worldwide Agentic Web MVP Profile 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md).

---

## Try it

1. Open the live site.
2. Paste a line — try 너의 목소리가 나를 깨워 — and press **Break it down**. This part needs no key: it is
   the page's own code.
3. Open **⚙ AI model settings**, paste an AI provider key, and press **Save and start**. A Google AI
   Studio key is detected from its prefix and fills in Google's OpenAI-compatible endpoint.
4. Ask: *"Break down this line, teach me how to sing it, and put a lesson on the page: 너의 목소리가 나를 깨워"*.

**Without a key.** The studio, the chant strip, the syllable blocks, the sound changes, the score and the
130 cards all work with no key and no account. Only the tutoring chat needs a model.

**Your key.** It stays in this origin's browser storage and is sent only to the provider you choose.

---

## The engine (`engine.js`)

Pure functions of the visitor's own text, so the same line always gives the same answer.

- **Blocks**: every syllable decomposed into 초성 / 중성 / 종성 with the letters' Korean names.
- **Revised Romanization**, syllable by syllable, with the changes Korean really makes between letters:
  연음 (linking), 비음화 (nasalisation), 유음화 (lateralisation), 경음화 (tensification), 격음화
  (aspiration), ㅎ 탈락, ㅎ→ㄴ and 구개음화 (palatalisation, 같이 → 가치).
- **Library matching**: which of the 130 cards a line contains, exactly or by head word.
- **Difficulty**: a score out of 100 with a band (A1–B1+) and the reasons — syllable count, the share of
  syllables ending in a consonant, tense/aspirated consonants, slang density, library coverage.
- **Chant strip**: syllables on beats at 92 BPM, with the length in seconds.

Romanisation follows the National Institute of Korean Language style as far as the engine implements it.
It is a study guide, not an official transcription, and the page says so.

---

## The agent network

`agent-manifest.json` → `kpop_fan_korean.network.json`.

| Agent | Role | What it does |
| --- | --- | --- |
| `lyric_tutor` | front agent | calls `website_analyze_line`, teaches the blocks, the sound changes, the grammar and the score, and routes the rest |
| `fandom_explainer` | specialist | calls `website_lookup_library` and explains the nuance, the politeness level and the etiquette |
| `cheer_coach` | specialist | calls `website_build_practice`, writes the line to say today, and calls `website_publish_lesson` to put the lesson on the page |

Delegation is plain `request`-text delegation (no AAOSA), and each specialist is told which tools are its job.

### Site actions (the page's own capabilities, as model tools)

| Action | Effect | What it does |
| --- | --- | --- |
| `get_site_state` | read | today's date, the line on the page, the last lesson, the library and its ten themes, the limits |
| `analyze_line` | read | the blocks, the romanisation, the sound changes, the matches, the score and the chant strip |
| `lookup_library` | read | search the 100 expressions and 30 slang words by Korean, romanisation or English |
| `build_practice` | read | four drills from one card: repeat, cloze, pronunciation, write-your-own |
| `publish_lesson` | write | puts the lesson on the page and keeps it in this browser (the visitor can clear it) |

`publish_lesson` runs without a confirmation dialog because the visitor can undo it on the page. The site
has no irreversible action.

### Callable by other agentic websites

`bridge/bridge-actions.js` shares the engine and the library with **any** origin: both are pure functions
of the caller's own input and return only what this page would show, so another agentic website can
romanise a real line or look up a real expression instead of describing one.

---

## Spec conformance

| Requirement | Where |
| --- | --- |
| Public manifest index | [`agent-manifest.json`](agent-manifest.json) |
| Public, resolved network definition (data-only JSON) | [`kpop_fan_korean.network.json`](kpop_fan_korean.network.json) |
| Browser runtime | [`runtime/`](runtime/) — the reference patched nsdeploy runtime, copied unchanged |
| Interface for users (and for agents) | the studio, the dictionary and the assistant in [`index.html`](index.html) |
| LLM and key configuration | the runtime's **⚙ AI model settings** (BYOK) |
| Peer linking handshake | [`bridge/action-bridge.html`](bridge/action-bridge.html), [`bridge/agent-manifest.json`](bridge/agent-manifest.json) |
| Discovery files | [`.well-known/nsdeploy.json`](.well-known/nsdeploy.json), [`.well-known/nsdeploy-agent.json`](.well-known/nsdeploy-agent.json), [`agent-mcp.json`](agent-mcp.json) |
| Open source | [MIT](LICENSE) (runtime: Apache 2.0) |
| Network URL | `https://dayoung-wolha.github.io/kpop-fan-korean/kpop_fan_korean` |

The site is static: no server code, no build step. It is deployed on GitHub Pages with `.nojekyll`.

---

## What the tutor will not do

- It does not reproduce released song lyrics. The demo lines are written for this site, and a visitor's
  own short line is the only Korean it works on.
- It does not name an artist, group, song, broadcast or fan club.
- It does not sell tickets, join fan clubs, take payments or keep accounts.
- It keeps the visitor's line in this browser only.

## The book

The 130 cards come from *K-Pop Fan Korean 100* (2nd edition, 2026): 100 expressions in ten fan themes,
30 fandom slang words, a 54-page PDF with an answer key, handwriting pages and a 14-day plan.
