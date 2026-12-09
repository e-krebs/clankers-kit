---
name: general-slide-deck
description: Use when preparing a talk deck (conference, meetup, keynote, all-hands, exec, customer) for a broad or non-technical audience. Not for dense, code-heavy internal decks.
disable-model-invocation: true
---

# General Slide Deck

A deck for a *talk* — where the slides are the secondary channel and **you** are the main one. Grounded in Tim Carry's **4S**: Subject, Storytelling, Slides, Speaker — slide decisions fall out of the first two and feed the last.

## What you need

- **Full HTML deck** → run The interview, then every step of Build order.
- **Outline only** → run The interview, then Build order steps 1–2 only; hand back the story map and stop.
- **Export an existing deck to PDF** → skip straight to `references/pdf-export.md`.

## The interview

Before building anything, ask **one batched `AskUserQuestion` call** covering the load-bearing parameters, in one call:
- **Duration** — sets slide count at ~1 slide/minute.
- **Audience** — sets jargon level and which examples are fair game.
- **Deliverable** — HTML deck, outline only, or both.

## Build order

1. **Ground the content** — explore the real subject (repo, product, data) first so every slide is concrete, not generic. Done when you have real examples/data, no placeholders.
2. **Story map** — nail the 3-act arc, then present the map (act-by-act, one line per slide) for buy-in *before* building 20+ slides; getting the narrative wrong is the expensive mistake. Write it to `story-map.md` next to the deck with three sections: **Arc** (acts and slides), **Rules** (empty until step 3), **Open points** (cut candidates, assets the author must provide, data to validate). It is the ledger every later step updates, so a context compaction loses nothing. Done when the user has approved the map.
3. **Design interview** — the visual and language rules, settled once, before the first slide, so no rule surfaces mid-review and forces a pass over approved slides. Ask the question set in `references/design-interview.md` (one or two batched calls), then build the **design preview** it describes: a throwaway page of 3–5 labelled directions, iterated until the user picks one, plus an icon sheet for every new icon. Any subjective choice that appears later (a palette, an icon, a visual direction) gets the same show-then-apply treatment before it touches the deck. Done when the story map's Rules section holds every answer and the picked direction, and the user has approved it.
4. **Build** — the three bookends first (title, about-you, thank-you — see Slide rules), then the acts, per `references/html-deck.md`. Before a slide is shown, run a **copy pass** on it (delegate to a subagent when one is available): one idea per line, no line wrapping by accident, no repetition with the neighbouring slide (title of slide N against the closing line of N−1), natural phrasing in the talk's language. Done when every slide of the approved map exists, the file is self-contained (inline assets, no CDN), and the deck passes `scripts/shot.js --verify` at the presenter's ratio.
5. **Slide review** — one slide per `AskUserQuestion`, in order; the next slide opens on explicit approval, and every change is re-confirmed. Before each question, capture the slide's states with `scripts/shot.js` (final state and every click) and read the captures; check the click count against what the speaker wants to mark. For a title or a closing line the question offers three wordings, not one. A rule that emerges here is applied to the whole deck before returning to the current slide, and written into Rules. Done when every slide is approved in its final and intermediate states.
6. **Rehearsal** — the author reads the deck aloud at the presenter's aspect ratio (**16:10 for a MacBook**, not 16:9), watches motion live (captures can't judge it) and takes notes; group the notes by slide and propose one pass. Done when the pass is approved and Rules and Open points are updated.
7. **Cut to time** — running short beats running long. Cut candidates are flagged in Open points from step 2 on; propose them now against the rehearsal timing. Done when the author confirms the deck fits the slot.
8. **Verify and ship** — `scripts/shot.js --verify` clean at the presenter's ratio, then export or publish per `references/pdf-export.md`. Done when the author has the deliverable they asked for in The interview.

## Slide rules

**Subject** — pick something you actually care about; the audience feels the difference. You're legitimate *today* — passion now beats expertise later.

**Storytelling** — structure as 3 acts: normal world → *"Houston, we have a problem"* trigger → resolution. Tell *your* story, in the **present tense** ("I notice the amnesia" hooks harder than "I noticed"). **Pronoun pivot:** Acts 1–2 are *"I"*; Act 3 turns to *"you"* — check per slide. **Call back the pain:** each Act-3 solution should echo the Act-1 pain it kills.

**Slides:**
- One idea per slide, named in the **title**. Split, don't cram.
- Lead with the outcome, not the mechanism.
- Text is a secondary stream — keywords only, then pause; don't talk over it.
- **~1 slide/minute** (a 20-min talk ≈ 20 light slides, not 8 dense ones).
- Images / real logos / icons over words; big text, high contrast; authentic screenshots over stock.
- Demo real tools with **fabricated** data — keep the format faithful, swap only the content (no real ticket IDs, names, or URLs).
- Colour is narrative — colour-code sections, run a colour journey across the emotional arc (mechanics in `references/html-deck.md`).
- Purposeful motion helps (a crossfade, a staged reveal, a diegetic demo that serves the story); decorative motion (fly-ins, spins) hurts.
- Code is first-class when it appears: fullscreen, syntax-highlighted, one concept per slide.
- Refactor the rough v1 — the first draft is always too much.

**The three bookends:**
1. **Title** — the hook, one line, big.
2. **About-you** — avatar + name said aloud + title; strongest move is a demo *of the subject itself*.
3. **Thank-you** — stays on screen through Q&A with your links; keep any bonus/appendix slide hidden (excluded from arrows/dots), summoned by a secret hotkey.

## Building the deck

- **HTML deliverable:** read `references/html-deck.md` before writing the file (deck mechanics, staged reveals, real interfaces in miniature, editing traps).
- **Captures and measured verify:** `scripts/shot.js` — usage in its header comment; needs Chrome and a `puppeteer-core` install (the chrome-devtools plugin ships one). It runs its own headless Chrome, so a browser MCP that refuses the connection while its profile is in use never blocks the review; keep the live browser for motion and hover.
- **Shipping to Drive / static hosting:** read `references/pdf-export.md`.
- **Source:** Tim Carry (pixelastic) — "La théorie des 4S" (FR): https://talks.pixelastic.com/slides/publicSpeaking4S-angular/slides.pdf

## Gotchas

- **Make feel tunable via CSS variables** (tense, alignment, timing, sizing) — feedback on tense/pacing becomes a one-line change, not a rewrite.
- **Prefer literal, visceral metaphors** and let the user direct the reveal order.
