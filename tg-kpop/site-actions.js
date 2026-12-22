// Registers the studio's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every action wraps a method on the page object in app.js, so the page's own buttons
// and the agents follow one set of rules. Nothing here decomposes a syllable, romanises
// a line or scores it: engine.js does that, and the agents read its result.
import { App } from "./app.js";

class SiteActions {
  /**
   * Register the studio's actions with the runtime.
   *
   * @param {{register: Function}} actions The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(SiteActions.stateAction());
    actions.register(SiteActions.analyzeAction());
    actions.register(SiteActions.libraryAction());
    actions.register(SiteActions.practiceAction());
    actions.register(SiteActions.lessonAction());
  }

  /** What is on the page right now. */
  static stateAction() {
    return {
      name: "get_site_state",
      description:
        "Read this page: today's date, the line currently broken down (its text, romanisation, syllable count, difficulty score and band, the sound changes found, and the library cards it matched), the last lesson written, the library's size and ten themes, the demo lines, and the limits. Call it at the start of a request and again in any turn that needs the page, because the visitor also uses the page's own buttons. It returns no analysis from an earlier turn.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  /** The site's own analysis. Pure: it does not change the page result. */
  static analyzeAction() {
    return {
      name: "analyze_line",
      description:
        "Break one line of Korean into its syllable blocks with this page's own engine. Returns, for each syllable, the character, the written 초성/중성/종성, the letters as they are actually pronounced, the Revised Romanization of that syllable and the sound changes it took (연음 linking, 비음화 nasalisation, 유음화 lateralisation, 경음화 tensification, 격음화 aspiration, ㅎ 탈락, 구개음화 palatalisation); the whole line's romanisation; the word count; how the line matches the page's 130-card library (expressions and fandom slang, exact or partial); a difficulty score out of 100 with the band (A1, A2, B1, B1+) and the reasons that moved the score; and a chant strip with beats at 92 BPM. Use the values it returns; never romanise or score a line yourself. Refuses an empty line or one over 160 characters with ok false and a reason.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: {
            type: "string",
            description: "The Korean line to break down, exactly as the visitor wrote it. Hangul only; up to 160 characters. One line or one chorus part at a time.",
          },
        },
      },
      execute: (args) => App.page.analyze(args.text),
    };
  }

  /** Search, or browse, the page's own 130 cards. */
  static libraryAction() {
    return {
      name: "lookup_library",
      description:
        "Search this page's own library of 130 cards: 100 fan expressions in ten themes from the book, and 30 fandom slang words. A query may be Korean, romanisation or English, and may be empty to browse a theme. Returns each matching card's Korean, romanisation, English meaning, nuance note, theme, and for an expression its two-line dialogue and its Do / Don't line. Use these cards as the only source of expressions and slang: do not add a word that the library does not return, and do not describe a card's meaning differently from its own text.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", description: "Korean, romanisation or English. Empty to browse a theme." },
          theme: {
            type: "integer",
            minimum: 1,
            maximum: 10,
            description: "Narrow to one of the ten themes (1 concert cheers, 2 fan apps and comments, 3 venue and merch, 4 fan letters, 5 feelings, 6 schedules and comebacks, 7 fan-to-fan chat, 8 online etiquette, 9 your own posts, 10 fan spots). Leave it out for all themes.",
          },
          kind: {
            type: "string",
            enum: ["all", "expressions", "slang"],
            description: "Which shelf to search. Default all.",
          },
        },
      },
      execute: (args) => App.page.search({ query: args.query || "", theme: Number(args.theme) || 0, kind: args.kind || "all", render: false }),
    };
  }

  /** A deterministic practice card. */
  static practiceAction() {
    return {
      name: "build_practice",
      description:
        "Build a practice card for one expression or slang word, from this page's own library and engine. Returns the card (Korean, romanisation, English, nuance, Do / Don't) and four drills: listen-and-repeat with the engine's romanisation and chant length, a cloze built from the card's own dialogue, a pronunciation drill naming the sound change the engine found, and a write-your-own prompt. Use the drills as they come back; do not invent a different dialogue, a different romanisation or a different meaning.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["target"],
        properties: {
          target: { type: "string", description: "The expression or slang word to practise, in Korean, e.g. 최애 or 응원봉, or its English meaning." },
        },
      },
      execute: (args) => App.page.practise(args.target, { scroll: false }),
    };
  }

  /** Puts the lesson on the page. Undoable there, so no dialog. */
  static lessonAction() {
    return {
      name: "publish_lesson",
      description:
        "Put a written lesson on this page, under 'Your lesson', and keep a copy in the visitor's browser. Call it once at the end, after website_analyze_line and any website_lookup_library or website_build_practice, passing the same line. Write the body as short Markdown: paragraphs, '## ' headings and '- ' bullets, under 6000 characters. A good lesson names the line, gives its romanisation from the tool result, explains two or three sound changes and one grammar point, gives the library cards that fit, and ends with one line the visitor can say today. Returns a receipt, or ok false with a reason. It sends nothing to anyone, books nothing and takes no payment; the visitor can clear it with the page's own button.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["headline", "body"],
        properties: {
          headline: { type: "string", minLength: 1, maxLength: 140, description: "One line that names the lesson, in the visitor's language. Shown as its title." },
          body: { type: "string", minLength: 1, maxLength: 6000, description: "The lesson as short Markdown: paragraphs, '## ' headings, '- ' bullets." },
          line: { type: "string", description: "The Korean line the lesson is about, exactly as website_analyze_line received it." },
          romanization: { type: "string", description: "The romanisation that website_analyze_line returned for that line." },
        },
      },
      execute: (args) => App.page.publishLesson(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
