// The actions this site shares with other agent sites, through its action bridge.
// bridge/agent-manifest.json names this file. When another site's assistant calls this
// site, the bridge loads it in a hidden frame on this site's origin, which has no page.
//
// The studio shares its engine, so any other agentic website can break a real Korean line
// into blocks and romanisation, or look up a real fan expression, instead of describing
// one. Both are pure: they take the caller's own input and return the same answer this
// page would show for it. Nothing about this site's visitor is involved.
import { App } from "../app.js";

class BridgeActions {
  /** Every site on the web: both reads return only what the public page shows for the input. */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * @param {{register: Function}} actions The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.analyzeAction());
    actions.register(BridgeActions.libraryAction());
  }

  /** The syllable and romanisation engine, for other agent sites. */
  static analyzeAction() {
    return {
      name: "analyze_line",
      description:
        "Break one line of Korean into syllable blocks, the letters as they are pronounced, Revised Romanization and the sound changes, with this site's own engine. Also returns the difficulty score and the library cards the line matches. Changes nothing and holds no visitor data. Call it before romanising or scoring a Korean line yourself.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", description: "The Korean line, up to 160 characters." },
        },
      },
      execute: (args) => App.page.analyze(args.text),
    };
  }

  /** The 130-card library, for other agent sites. */
  static libraryAction() {
    return {
      name: "lookup_library",
      description:
        "Search this site's 100 fan expressions and 30 fandom slang words by Korean, romanisation or English. Returns each card's Korean, romanisation, English meaning, nuance, theme, dialogue and Do / Don't. Changes nothing and holds no visitor data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", description: "Korean, romanisation or English. Empty to browse." },
          theme: { type: "integer", minimum: 1, maximum: 10, description: "One of the ten themes." },
          kind: { type: "string", enum: ["all", "expressions", "slang"], description: "Which shelf. Default all." },
        },
      },
      execute: (args) => App.page.search({ query: args.query || "", theme: Number(args.theme) || 0, kind: args.kind || "all", render: false }),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
