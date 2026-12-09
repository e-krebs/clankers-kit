# The Design Interview

Run once, after the story map is approved and before the first slide. Every answer lands in the story map's Rules section, and every slide is read against that section from then on.

## The question set

One or two batched `AskUserQuestion` calls, each option concrete enough to pick without a follow-up:

- **Visual language** — icon family (one library, or hand-drawn in one stroke weight); the running metaphor and its pictograms; whether icons carry their own colour or inherit the slide's.
- **Real material** — where official marks and real screenshots appear; for a reproduced interface, faithful-and-cropped or a legible miniature (see `html-deck.md`); the anonymisation rule (names, numbers, private URLs).
- **Typography** — title punctuation (none at the end of a title, a subtitle or a short line, as a default to confirm), case, maximum line length, air under the title and before a closing line.
- **Vocabulary** — gender of technical terms in the talk's language, banned words, the language of code and examples, the words that name the subject (e.g. "repository", not a translation).
- **Voice** — pronoun per act, tense, whether a hypothesis slide speaks as "I" or "you".
- **Click cadence** — one click per item for a dramatic beat, a cascade otherwise; the default per-item delay.

## The design preview

One throwaway HTML file, same viewport rules as the deck, 3–5 labelled directions side by side or one per hash. Each direction is a *real* sample slide (a title slide plus one content slide with a staged reveal) on the direction's own palette, so the user compares finished looks, not swatches. Iterate on the page until one direction is picked, then carry its tokens into the deck's CSS variables verbatim.

An **icon sheet** works the same way, for every new icon: 3–5 candidates at deck scale on the deck's background, taken first from existing sets (Lucide, Octicons, standardised pictograms such as GHS from Wikimedia Commons), hand-drawn last; an emoji is a legitimate candidate.

## Recording the answers

The Rules section holds one line per rule, in the form the reviewer will check it ("no end punctuation on a title", "code in English", "one click per skill on the ring slide"). A rule that emerges later, in the slide review or the rehearsal, is appended the same way after it is applied deck-wide.
