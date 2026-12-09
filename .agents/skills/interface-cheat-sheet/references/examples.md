# Interface Cheat Sheet — worked examples

Before/after (❌ avoid → ✅ prefer) for each rule in [../SKILL.md](../SKILL.md). Numbers match the rule numbers there.

## 1. Nest border radii concentrically

```css
/* ❌ avoid — outer radius ignores the inner radius + padding */
.card { border-radius: 16px; padding: 8px; }
.card img { border-radius: 16px; }

/* ✅ prefer — inner radius = outer radius - padding */
.card { border-radius: 16px; padding: 8px; }
.card img { border-radius: 8px; }
```

## 2. Align icons optically

```css
/* ❌ avoid — geometric centering, the glyph looks low */
.icon-button { display: flex; align-items: center; justify-content: center; }

/* ✅ prefer — nudged until it looks centered */
.icon-button { display: flex; align-items: center; justify-content: center; }
.icon-button svg { transform: translateY(-1px); }
```

## 3. Icon-side button padding

```css
/* ❌ avoid — icon and text get identical padding */
.button { display: flex; gap: 8px; padding: 8px 16px; }

/* ✅ prefer — smaller padding on the icon side */
.button { display: flex; gap: 8px; padding: 8px 16px 8px 12px; }
```

## 4. Layered box-shadow over borders

```css
/* ❌ avoid — a flat border, no sense of elevation */
.card { border: 1px solid #e2e2e2; }

/* ✅ prefer — layered box-shadow gives depth */
.card {
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.06),
    0 4px 8px rgba(0, 0, 0, 0.08),
    inset 0 0 0 1px rgba(0, 0, 0, 0.04);
}
```

## 5. Image outline offset

```css
/* ❌ avoid — no separation from a similarly colored background */
.thumbnail { border-radius: 8px; }

/* ✅ prefer — 1px outline offset by -1px, sits on the image edge */
.thumbnail {
  border-radius: 8px;
  outline: 1px solid rgb(0 0 0 / 8%);
  outline-offset: -1px;
}
.dark .thumbnail { outline-color: rgb(255 255 255 / 8%); }
```

## 6. Icon stroke matches text weight

```css
/* ❌ avoid — heavy text next to a hairline icon */
.label { font-weight: 600; }
.label svg { stroke-width: 1; }

/* ✅ prefer — stroke weight matches the text beside it */
.label { font-weight: 600; }
.label svg { stroke-width: 2; }
```

## 7. Animate from the trigger

```css
/* ❌ avoid — the menu always grows from its own center */
.menu { transform-origin: center; transform: scale(0.95); }

/* ✅ prefer — grows from the trigger's position */
.menu { transform-origin: var(--trigger-x) var(--trigger-y); transform: scale(0.95); }
```

## 8. Skip the opening animation

```tsx
// ❌ avoid — animates on every open, even for a menu opened constantly
<Menu.Content className={open ? "menu-enter" : "menu-exit"} />

// ✅ prefer — skip the open animation, keep the close one
<Menu.Content className={closing ? "menu-exit" : undefined} />
```

## 9. Subtler exit animations

```css
/* ❌ avoid — exit mirrors the entrance exactly */
.toast-enter { opacity: 0; transform: translateY(8px); }
.toast-exit { opacity: 0; transform: translateY(8px); }

/* ✅ prefer — exit is shorter, blurred, less travel */
.toast-enter { opacity: 0; transform: translateY(8px); }
.toast-exit { opacity: 0; filter: blur(4px); transform: translateY(2px); }
```

## 10. Name transitioned properties

```css
/* ❌ avoid */
.button { transition: all 200ms ease-out; }
/* Tailwind: transition-all */

/* ✅ prefer */
.button { transition: background-color 200ms ease-out, transform 200ms ease-out; }
/* Tailwind: transition-colors */
```

## 11. Scale on press

```css
/* ❌ avoid — nothing changes while the button is pressed */
.button:active { background: var(--color-accent-solid); }

/* ✅ prefer */
.button { transition: scale 200ms ease-out; }
.button:active { scale: 0.97; }
```

## 12. Cross-fade swapped icons

```css
/* ❌ avoid — old icon vanishes, new one pops in */
.icon-old { display: none; }
.icon-new { display: block; }

/* ✅ prefer — cross-fade with scale and blur */
.icon-old { animation: icon-out 150ms ease-out forwards; }
.icon-new { animation: icon-in 150ms ease-out; }
@keyframes icon-in { from { opacity: 0; scale: 0.25; filter: blur(4px); } to { opacity: 1; scale: 1; filter: blur(0); } }
@keyframes icon-out { from { opacity: 1; scale: 1; filter: blur(0); } to { opacity: 0; scale: 0.25; filter: blur(4px); } }
```

## 13. Transitions vs keyframes

```css
/* ❌ avoid — a keyframe animation can't reverse mid-way on pointer-leave */
.tooltip:hover { animation: tooltip-in 150ms ease-out forwards; }

/* ✅ prefer — a transition reverses cleanly */
.tooltip { opacity: 0; transition: opacity 150ms ease-out; }
.tooltip:hover { opacity: 1; }

/* keyframes stay right for a one-shot sequence, e.g. a confetti burst */
.confetti { animation: burst 600ms ease-out; }
```

## 14. Disable transitions on theme switch

```css
/* ❌ avoid — every token transitions, so the theme swap animates */
:root { transition: background-color 200ms, color 200ms; }

/* ✅ prefer — transitions are off while switching */
.theme-switching, .theme-switching * { transition: none !important; }
```

## 15. will-change for animation jitter

```css
/* ✅ prefer — use when an element jitters 1-2px while animating (Safari on iOS) */
.card {
  animation: slide-in 200ms ease-out;
  will-change: transform;
}
```

## 16. Staggered entrances

```css
/* ❌ avoid — the whole list fades in as one block */
.list-item { animation: fade-in 200ms ease-out; }

/* ✅ prefer — small staggered groups */
.list-item { animation: fade-in 200ms ease-out; animation-delay: calc(var(--group) * 60ms); }
```

## 17. No animation on page load

```tsx
// ❌ avoid — the entrance animation replays on first mount too
<div className="card-enter" />

// ✅ prefer — skip it unless the mount is the point
<div className={hasMounted ? undefined : "card-enter"} />
```

## 18. Instant frequent interactions

```css
/* ❌ avoid — a 400ms fade makes hovering feel sluggish */
.list-item:hover { transition: background-color 400ms ease-out; }

/* ✅ prefer — near-instant for something this frequent */
.list-item:hover { transition: background-color 80ms ease-out; }
```

## 19. Ship .woff2 fonts only

```css
/* ❌ avoid — ships formats nobody current needs */
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter.woff2") format("woff2"),
       url("/fonts/inter.woff") format("woff"),
       url("/fonts/inter.ttf") format("truetype");
}

/* ✅ prefer — .woff2 only */
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter.woff2") format("woff2");
}
```

## 20. Tabular numerals

```css
/* ❌ avoid — digits shift width as the price updates */
.price { font-family: "Inter", sans-serif; }

/* ✅ prefer */
.price { font-family: "Inter", sans-serif; font-variant-numeric: tabular-nums; }
/* skip it on a monospace font, it's already fixed-width */
```

## 21. Cap the text measure

```css
/* ❌ avoid — the article runs the full width of a wide container */
.article { max-width: 100%; }

/* ✅ prefer — capped to a readable measure */
.article { max-width: 65ch; }
```

## 22. text-wrap balance and pretty

```css
/* ❌ avoid — headings and descriptions can orphan a lone word */
h1 { }
.description { }

/* ✅ prefer */
h1 { text-wrap: balance; }
.description { text-wrap: pretty; }
/* long-form body copy: neither, browsers already wrap it well */
```

## 23. break-word vs nowrap

```css
/* ❌ avoid — a long API key overflows its card, a badge label wraps */
.api-key { }
.badge { }

/* ✅ prefer */
.api-key { overflow-wrap: break-word; } /* e.g. ak_92hFqL7xVtN3mYc8RwJd5pZk */
.badge { white-space: nowrap; }
```

## 24. Font smoothing on the root

```css
/* ❌ avoid — default subpixel antialiasing on macOS looks heavier */
:root { }

/* ✅ prefer */
:root {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

## 25. Capitalize normally, transform for display

```html
<!-- ❌ avoid — typed in caps, so a screen reader spells it out letter by letter -->
<span class="eyebrow">TYPOGRAPHIC DETAIL</span>

<!-- ✅ prefer — normal case in markup, text-transform for display -->
<span class="eyebrow">Typographic detail</span>
<style>.eyebrow { text-transform: uppercase; }</style>
```

## 26. Smart punctuation

```html
<!-- ❌ avoid -->
<p>"web type" reads 2010-2020, type - clear, loading...</p>

<!-- ✅ prefer -->
<p>“web type” reads 2010–2020, type—clear, loading…</p>
```

## 27. Underlines that skip descenders

```css
/* ❌ avoid — the underline cuts through descenders like g and y */
a { text-decoration: underline; }

/* ✅ prefer */
a {
  text-decoration: underline;
  text-underline-position: from-font;
  text-decoration-skip-ink: auto;
}
```

## 28. Full text for truncated text

```html
<!-- ❌ avoid — the full filename is lost once it's truncated -->
<span class="truncate">design-review-notes-final-v3.docx</span>

<!-- ✅ prefer — full text stays available in a tooltip -->
<span class="truncate" title="design-review-notes-final-v3.docx">design-review-notes-final-v3.docx</span>
```

## 29. Every palette step has a use

```css
/* ❌ avoid — steps nothing in the app actually uses */
:root {
  --gray-50: #fafafa; --gray-150: #ececec; --gray-250: #dcdcdc; --gray-350: #c9c9c9;
}

/* ✅ prefer — each step maps to a real use */
:root {
  --gray-50: #fafafa;  /* page background */
  --gray-100: #f0f0f0; /* hover */
  --gray-200: #e2e2e2; /* border */
  --gray-900: #1a1a1a; /* body text */
}
```

## 30. Semantic tokens, not primitives

```css
/* ❌ avoid — component reaches for the raw primitive */
.subtitle { color: var(--blue-500); }

/* ✅ prefer — component uses the semantic token */
.subtitle { color: var(--color-text-secondary); }
```

## 31. Name tokens by purpose

```css
/* ❌ avoid — the name locks in a color or a location */
:root { --color-blue-button: #3b82f6; --color-sidebar-gray: #6b7280; }

/* ✅ prefer — named by purpose, survives a rebrand */
:root { --color-accent-solid: #3b82f6; --color-surface-muted: #6b7280; }
```

## 32. Accent for brand, primary for text

```css
/* ❌ avoid — "primary" means both the brand color and the main text */
:root { --color-primary: #3b82f6; }
h1 { color: var(--color-primary); }
.button { background: var(--color-primary); }

/* ✅ prefer */
:root { --color-text-primary: #111827; --color-accent-solid: #3b82f6; }
h1 { color: var(--color-text-primary); }
.button { background: var(--color-accent-solid); }
```

## 33. Contrast against the real background

```css
/* ❌ avoid — checked against the page background, not the card behind it */
.page { background: #ffffff; }
.card { background: #f3f4f6; }
.card .label { color: #9ca3af; } /* 2.8:1 on the card, not the page */

/* ✅ prefer — contrast measured against the card */
.card .label { color: #6b7280; } /* 4.6:1 on #f3f4f6 */
```

## 34. A separate dark palette

```css
/* ❌ avoid — light palette inverted, midtones go muddy */
.dark { --color-surface: #050505; --color-border: #1a1a1a; }

/* ✅ prefer — a dark palette designed on its own */
.dark { --color-surface: #171717; --color-border: #2e2e2e; }
```

## 35. One theme switch mechanism

```css
/* ❌ avoid — some tokens follow the system, others follow a class */
@media (prefers-color-scheme: dark) { :root { --color-surface: #171717; } }
.dark { --color-text: #f5f5f5; }

/* ✅ prefer — every token follows the same switch */
.dark { --color-surface: #171717; --color-text: #f5f5f5; }
```

## 36. Choosing a gradient color space

```css
/* ✅ prefer — pick the interpolation space for the effect you want */
.brightness-even { background: linear-gradient(in oklab, #fbbf24, #ef4444); }
.vivid-midtones { background: linear-gradient(in oklch, #fbbf24, #ef4444); }
.muted-midtones { background: linear-gradient(in srgb, #fbbf24, #ef4444); }
```

## 37. Native elements over divs

```html
<!-- ❌ avoid — loses keyboard, right-click, middle-click, hover preview -->
<div class="link" onclick="navigate('/pricing')">Pricing</div>

<!-- ✅ prefer -->
<a href="/pricing">Pricing</a>
```

## 38. Style :focus-visible

```css
/* ❌ avoid — removes the outline for every input method */
button:focus { outline: none; }

/* ✅ prefer — only for keyboard focus, with a visible replacement */
button:focus-visible { outline: 2px solid var(--color-accent-solid); outline-offset: 2px; }
```

## 39. tabindex only 0 or -1

```html
<!-- ❌ avoid — positive values force an unexpected tab order -->
<button tabindex="3">Save</button>
<button tabindex="1">Cancel</button>

<!-- ✅ prefer — DOM order sets the order, roving items get -1 -->
<button tabindex="0">Save</button>
<button tabindex="-1">Cancel</button>
```

## 40. aria-label on icon-only buttons

```html
<!-- ❌ avoid — no label for a screen reader, aria-hidden on a focusable button -->
<button aria-hidden="true"><svg /></button>

<!-- ✅ prefer -->
<button aria-label="Close dialog"><svg /></button>
```

## 41. Alt text with purpose

```html
<!-- ❌ avoid — restates the filename; the decorative image isn't skipped -->
<img src="focus-ring.png" alt="focus-ring.png" />
<img src="divider.svg" alt="divider" />

<!-- ✅ prefer -->
<img src="focus-ring.png" alt="Close up of a focus ring curving around an element's rounded corner" />
<img src="divider.svg" alt="" />
```

## 42. Visible labels and matching input types

```html
<!-- ❌ avoid — placeholder disappears, wrong keyboard on touch -->
<input placeholder="Phone number" type="text" />

<!-- ✅ prefer -->
<label for="phone">Phone number</label>
<input id="phone" type="tel" inputmode="tel" />
```

## 43. Never block paste

```tsx
// ❌ avoid — blocks pasting a one-time code
<input onPaste={(e) => e.preventDefault()} />

// ✅ prefer — paste is never blocked
<input />
```

## 44. Submit stays enabled, validate on submit

```tsx
// ❌ avoid — disabled until every field is valid, no error linking
<button disabled={!isValid}>Save</button>

// ✅ prefer — enabled until submit, errors linked and focused
<button disabled={isSubmitting}>Save</button>
<input ref={emailRef} aria-invalid={hasError} aria-describedby={hasError ? "email-error" : undefined} />
<span id="email-error">Enter a valid email address</span>
// on submit: firstInvalidRef.current?.focus()
```

## 45. Minimum hit areas

```css
/* ❌ avoid — a 16px icon button, buttons touch each other */
.icon-button { width: 16px; height: 16px; }

/* ✅ prefer — 44px on touch, spaced so targets never overlap */
.icon-button { width: 44px; height: 44px; margin: 0 2px; }
```

## 46. pointer-events: none on decoration

```css
/* ❌ avoid — the glow sits above the button and swallows the click */
.button-glow { position: absolute; inset: -8px; }

/* ✅ prefer */
.button-glow { position: absolute; inset: -8px; pointer-events: none; }
```

## 47. Hover styles behind a media query

```css
/* ❌ avoid — :hover stays "on" after a tap on touch screens */
.card:hover { background: var(--color-surface-hover); }

/* ✅ prefer */
@media (hover: hover) {
  .card:hover { background: var(--color-surface-hover); }
}
/* Tailwind v4: `hover:` already wraps in @media (hover: hover); raw :hover in CSS does not */
```

## 48. Reduced motion media query

```css
/* ❌ avoid — animation always plays, ignoring the setting */
.card { animation: slide-in 300ms ease-out; }

/* ✅ prefer */
@media (prefers-reduced-motion: no-preference) {
  .card { animation: slide-in 300ms ease-out; }
}
```

## 49. role="status" vs role="alert"

```html
<!-- ❌ avoid — role="alert" for a routine save confirmation -->
<div role="alert">Draft saved</div>

<!-- ✅ prefer -->
<div role="status">Draft saved</div>
<div role="alert">Enter a valid email address</div>
```

## 50. Never color alone for status

```html
<!-- ❌ avoid — red text is the only signal -->
<p style="color: red;">Enter a valid email address</p>

<!-- ✅ prefer — an icon accompanies the color -->
<p style="color: red;"><svg aria-hidden="true" /> Enter a valid email address</p>
```

## 51. Skip-to-content as first Tab stop

```html
<!-- ❌ avoid — the nav gets focus before any skip link exists -->
<body>
  <nav>...</nav>
  <main id="content">...</main>
</body>

<!-- ✅ prefer -->
<body>
  <a href="#content" class="skip-link">Skip to content</a>
  <nav>...</nav>
  <main id="content">...</main>
</body>
```

## 52. scroll-margin-top on headings

```css
/* ❌ avoid — a followed link hides the heading under a sticky header */
h2 { }

/* ✅ prefer */
h2 { scroll-margin-top: 72px; }
```

## 53. Space between groups vs items

```css
/* ❌ avoid — groups and items use the same gap */
.group { display: flex; flex-direction: column; gap: 8px; }
.section { display: flex; flex-direction: column; gap: 8px; }

/* ✅ prefer — group gap at least twice the item gap */
.group { display: flex; flex-direction: column; gap: 8px; }
.section { display: flex; flex-direction: column; gap: 16px; }
```

## 54. Verb-first button labels

```html
<!-- ❌ avoid -->
<button>OK!</button>
<button>Yes</button>

<!-- ✅ prefer -->
<button>Save draft</button>
<button>Delete project</button>
```

## 55. Confirmation buttons say what happens

```html
<!-- ❌ avoid — "OK" gives no idea what it commits to -->
<p>This removes the project and all of its files.</p>
<button>Cancel</button>
<button>OK</button>

<!-- ✅ prefer -->
<p>This removes the project and all of its files.</p>
<button>Cancel</button>
<button>Delete project</button>
```

## 56. One label to move forward

```html
<!-- ❌ avoid — the forward action's label changes every step -->
Step 1: <button>Next</button>
Step 2: <button>Proceed</button>
Step 3: <button>Continue</button>

<!-- ✅ prefer — the same label every step -->
Step 1: <button>Continue</button>
Step 2: <button>Continue</button>
Step 3: <button>Continue</button>
```

## 57. Links say where they go

```html
<!-- ❌ avoid -->
<a href="/docs">Click here</a>

<!-- ✅ prefer -->
<a href="/docs">Read the docs</a>
```

## 58. Consistent capitalization

```html
<!-- ❌ avoid — Title Case in one place, sentence case elsewhere -->
<h2>Choose Where We Send Updates</h2>
<button>Save Changes</button>

<!-- ✅ prefer — sentence case everywhere -->
<h2>Choose where we send updates</h2>
<button>Save changes</button>
```

## 59. Toggle labels describe the "on" state

```html
<!-- ❌ avoid — the label describes the off state -->
<label><input type="checkbox" /> Disable read receipts</label>

<!-- ✅ prefer -->
<label><input type="checkbox" /> Send read receipts</label>
```

## 60. Empty views with one action

```html
<!-- ❌ avoid — a blank list with nothing to do -->
<div class="empty-state"></div>

<!-- ✅ prefer -->
<div class="empty-state">
  <p>Projects keep your files, notes and tasks in one place.</p>
  <button>Create a project</button>
</div>
```

## 61. Address the reader as "you"

```html
<!-- ❌ avoid -->
<p>The user will receive an email.</p>

<!-- ✅ prefer -->
<p>You will receive an email.</p>
```

---

Snippets are original, written for the rules adapted from the interfaces.dev Interface Cheat Sheet.
