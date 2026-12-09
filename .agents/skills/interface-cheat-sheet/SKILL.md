---
name: interface-cheat-sheet
description: Interface craft rules (spacing, animation, typography, color tokens, accessibility, microcopy). Use when writing or editing UI markup, styles, animations or button/label copy (.tsx/.jsx/.html/.css), when reviewing a UI diff, or when the user asks to audit a screen or a POC against the cheat sheet.
---

# Interface Cheat Sheet

Sixty-one rules for interfaces that feel finished, adapted from the interfaces.dev cheat sheet.
Each rule carries a severity: H blocks or misleads a person, M leaves a visible defect or a
maintenance trap, L is polish.

## How to apply

Two branches share the rules below.

Authoring. Apply the rules to the markup, styles and copy you write or edit, and use them as the
rubric for the changed lines when you review a diff. Cite a rule as `rule #N` when you apply or
flag one. Open [references/examples.md](references/examples.md) for the before/after snippet when
the rule line alone is not enough. Leave untouched code alone, and name an out-of-scope violation
in one line instead of fixing it.

Audit. When the user asks for an audit, sweep every in-scope file that holds markup, styles or
user-facing copy, and check every H and M rule against each file; check L rules where the file
already has the pattern (a shadow, a radius, an animation). Done means every in-scope file was
read in full and every H and M rule has a verdict for it. Report the findings as one table, ranked
by severity then grouped by target file, with the columns: severity, rule, target as `file:line`,
proposed fix. Then ask about the findings with `AskUserQuestion`, four findings per call, highest
severity first, with the options "Fix", "Skip" and "Fix later" for each finding (the tool adds a
free-text answer). Apply every "Fix" answer, run the project's checks, and report what changed.

## User interface

1. (L) Nest radii concentrically: outer radius = inner radius + the padding between them.
2. (L) Align optically, not geometrically; nudge icons and glyphs until they look centered.
3. (L) A button with an icon and text gets smaller padding on the icon side.
4. (L) Give depth with a layered `box-shadow` instead of a border.
5. (L) Give images a 1px outline offset by -1px: black at 8% in light mode, white at 8% in dark.
6. (L) Match an icon's stroke width to the weight of the text beside it.

## Animation

7. (M) Animate from the trigger: set `transform-origin` from the trigger's position, not center.
8. (L) A menu people open often skips the opening animation and animates only on close.
9. (L) Make exits subtler than entrances: shorter travel, fade out, 4px blur.
10. (M) Name the transitioned properties; `transition: all` is never right.
11. (L) Scale a pressed button to 0.95–0.98 with `transition: scale 200ms ease-out`.
12. (L) Cross-fade swapped icons: the new one scales 0.25→1, opacity 0→1, blur 4px→0; reverse the old.
13. (M) Use transitions for interactions, so they reverse mid-way; keep keyframes for one-shot sequences.
14. (M) Disable every transition while switching between light and dark mode.
15. (L) If an element shifts 1–2px while animating (Safari on iOS), add `will-change: transform`.
16. (L) Enter elements in small staggered groups, not as one block.
17. (M) Prevent animation on page load unless it is the point.
18. (M) Keep frequent interactions instant or very fast, like a hover color change.

## Typography

19. (M) Ship fonts as `.woff2` only.
20. (M) Set `font-variant-numeric: tabular-nums` on timers, counters, prices and tables, unless the font is monospace.
21. (M) Cap long text at a 60–75 character measure.
22. (L) `text-wrap: balance` on headings, `text-wrap: pretty` on descriptions, neither on long form.
23. (M) `overflow-wrap: break-word` keeps long words, links and IDs inside; `white-space: nowrap` keeps labels and badges on one line.
24. (L) Set `-webkit-font-smoothing: antialiased` and `-moz-osx-font-smoothing: grayscale` on the root.
25. (M) Write copy with normal capitalization and use `text-transform` for display.
26. (L) Use smart punctuation: curly quotes, an en dash for ranges, an em dash for asides, an ellipsis character.
27. (L) Keep underlines off descenders: `text-underline-position: from-font` with `text-decoration-skip-ink: auto`.
28. (M) When text is truncated with an ellipsis, offer the full text in a tooltip or an expanded view.

## Colors

29. (L) Every palette step has a use: page background, hover, border, solid fill, body text.
30. (M) Components use semantic tokens (`--color-text-secondary`), never primitives (`--blue-500`).
31. (M) Name tokens by purpose: `--color-accent-solid`, not `--color-blue-button` or `--color-sidebar-gray`.
32. (L) Reserve "accent" for the brand color so "primary" means only the main text.
33. (H) Measure contrast against the background directly behind the element, not the page.
34. (M) Build a separate dark palette instead of inverting the light one.
35. (M) Pick one theme switch, `prefers-color-scheme` or a `.dark` class, for every token.
36. (L) Choose the gradient space: `in oklab` for even brightness, `in oklch` for vivid midtones, `in srgb` for muted ones.

## Accessibility

37. (H) Use native elements: `<button>` for actions, `<a href>` for navigation.
38. (H) Style `:focus-visible`, and replace any outline you remove.
39. (H) `tabindex` is only ever `0` or `-1`.
40. (H) An icon-only button gets an `aria-label`; a focusable element never gets `aria-hidden="true"`.
41. (H) Alt text says what the image shows and why it is there; decorative images get `alt=""`.
42. (H) Every input has a visible `<label>`, and `type` plus `inputmode` match the expected value.
43. (H) Paste always works, for passwords and one-time codes too.
44. (H) Keep submit enabled until the request starts; validate on submit, mark fields `aria-invalid="true"`, link errors with `aria-describedby`, focus the first invalid field.
45. (H) Hit areas are at least 24x24px, ideally 44x44px on touch and 40x40px on desktop, and never overlap.
46. (M) Decorative glows and gradients get `pointer-events: none`.
47. (M) Hover styles live inside `@media (hover: hover)`.
48. (H) Animations live inside `@media (prefers-reduced-motion: no-preference)`.
49. (H) `role="status"` announces routine updates; `role="alert"` is for urgent errors.
50. (H) A status change shows an icon, a label or an underline, never color alone.
51. (M) The skip-to-content link is the first Tab stop.
52. (L) Headings that links target get `scroll-margin-top`.

## Layout

53. (L) Space between groups is at least twice the space between items: 8px inside, 16px or more between.

## Writing

54. (M) Button labels start with a verb: "Save draft", "Delete project".
55. (H) A confirmation button says what happens ("Delete project") next to "Cancel".
56. (M) One label moves a flow forward, "Continue" or "Next", on every step.
57. (M) A link says where it goes: "Read the docs", not "click here".
58. (M) Capitalize buttons, headings and labels the same way everywhere; sentence case is the default.
59. (M) A toggle is labeled by what happens when it is on: "Send read receipts".
60. (M) An empty view says what belongs there and offers one action to start.
61. (L) Address the reader as "you", never as "the user".

## Gotchas

- Rule #14 and rule #48 interact: a theme switch under `prefers-reduced-motion: reduce` needs no extra handling, because the transitions are already off.
- Rule #47 hides hover styles from a mouse on a hybrid device that reports `hover: none`; keep the focus and active styles outside the media query so the control still responds.
- Rule #20 with a monospace font is a no-op, so leave it out there.
- Rule #10 also covers `transition-all` in Tailwind; use `transition-colors`, `transition-transform` or an explicit list.
- Rule #42's `type="url"` turns on native validation, which blocks a bare host name on submit; add `noValidate` to the form when the field also accepts a search term, and keep rule #44's own error message.
- Rule #42's `type="search"` changes the ARIA role from textbox to searchbox, so tests that query by role need updating; query by label instead.

---

Adapted from the [Interface Cheat Sheet](https://interfaces.dev/cheat-sheet) by Interfaces, read on 2026-09-20. The page is a rendered React app with no text version, so the rules above are a hand-made copy and the examples file holds local before/after snippets in place of the page's live toggles.
