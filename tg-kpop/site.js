// Mounts the tutor's assistant inside the page. Load it with:
//   <script type="module" src="site.js"></script>
// The page needs the mount markup (#assistant, #assistant-status, #agent-app).
//
// The tutor has no irreversible action: breaking a line down changes nothing, and a
// published lesson can be cleared on the page. So DIALOGS is empty and no confirmation
// dialog is offered. The consent card for any partner site the runtime may show is still
// handled here.

/**
 * Boots the browser runtime in the page's assistant section.
 */
export class AssistantMount {
  /** The first chat message once the visitor has a key: what the tutor can do. */
  static GREETING =
    "I'm your fan-Korean tutor. Paste a line — your own, or one from the dictionary — and I'll take it apart: the syllable blocks, how it really sounds, the grammar, the fandom nuance, and a line you can say tonight. Ask for a lesson and it lands on the page.";

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      AssistantMount.guardModel();
      const needsKey = AssistantMount.needsKey(booted.engine);
      status.textContent = needsKey
        ? "The tutor needs your AI provider key. Add it in AI model settings below — the studio and the dictionary work without it."
        : "The tutor is connected to this page.";
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.textContent = "The tutor could not load. You can still break a line down and browse the cards above.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * The reference runtime's Google AI Studio preset fills in models/gemini-3.8-flash.
   * This key's account serves gemini-3-flash-preview instead, so a visitor who pastes a
   * Google key would otherwise send a model the API does not publish. This site-level
   * guard swaps only that one preset value; another provider's key, or a model the
   * visitor typed, is left alone.
   */
  static guardModel() {
    const STALE = "models/gemini-3.8-flash";
    const WORKING = "gemini-3.5-flash-lite";
    const model = document.querySelector("#ns-model");
    if (!model) return;
    const fix = () => {
      if (model.value.trim() !== STALE) return;
      model.value = WORKING;
      model.dispatchEvent(new Event("input", { bubbles: true }));
    };
    model.addEventListener("input", () => setTimeout(fix, 0));
    document.querySelector("#ns-key")?.addEventListener("input", () => setTimeout(fix, 0));
    fix();
  }

  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  /** Replace the runtime's general first chat message with GREETING. */
  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) first.textContent = AssistantMount.GREETING;
  }

  static async review(items) {
    const confirmed = await AssistantMount.defaultReview(items);
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  static async consent(info) {
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    AssistantMount.keepFocusInChat();
    return decision;
  }

  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) return;
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) return;
    title.tabIndex = -1;
    title.focus();
  }

  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
