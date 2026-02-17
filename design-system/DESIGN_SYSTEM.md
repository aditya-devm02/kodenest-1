# KodNest Premium Build System

A design system for a serious B2C product. One mind. No visual drift.

---

## Design Philosophy

- **Calm** — No visual noise. Breathing room.
- **Intentional** — Every element has a purpose.
- **Coherent** — Same rules everywhere.
- **Confident** — Clear hierarchy, no hedging.

**Do not use:** Gradients, glassmorphism, neon colors, decorative animation, hackathon-style effects, hype language.

---

## Color System

Maximum four colors across the entire system. Semantic success and warning are muted extensions of the palette.

| Role | Hex | Usage |
|------|-----|--------|
| **Background** | `#F7F6F3` | Page and card backgrounds |
| **Primary text** | `#111111` | Headings, body, labels |
| **Accent** | `#8B0000` | Primary actions, key highlights, links |
| **Success** | `#4A6741` | Success states, confirmations, completed |
| **Warning** | `#8B6914` | Warnings, in-progress, attention needed |

- No other brand or UI colors. No grayscale scale beyond what’s needed for borders (use very light borders from background/text).
- Borders: use `#E8E6E2` (derived from background) for subtle separation.

---

## Typography

### Headings
- **Font:** Serif. Large, confident, generous letter-spacing and spacing.
- **Sizes:** One clear scale (e.g. 2rem, 1.5rem, 1.25rem) — no random sizes.
- **Spacing:** Extra margin below headings; no cramped titles.

### Body
- **Font:** Clean sans-serif. Neutral, readable.
- **Size:** 16–18px.
- **Line height:** 1.6–1.8.
- **Max width:** 720px for any continuous text block.

No decorative or novelty fonts. No one-off font sizes.

---

## Spacing System

Use only this scale. No values like 13px, 27px, or 33px.

| Token | Value | Use |
|-------|--------|-----|
| `space-1` | 8px | Inline gaps, tight padding |
| `space-2` | 16px | Default padding, gaps between related items |
| `space-3` | 24px | Section spacing, card padding |
| `space-4` | 40px | Between major sections |
| `space-5` | 64px | Page-level vertical rhythm |

Whitespace is part of the design. When in doubt, use the next step up.

---

## Global Layout Structure

Every page follows this order, top to bottom:

1. **Top Bar**
2. **Context Header**
3. **Primary Workspace + Secondary Panel** (side by side)
4. **Proof Footer**

---

### 1. Top Bar

- **Height:** Consistent (e.g. 56px or 64px from spacing scale).
- **Left:** Project name (text only, primary text color).
- **Center:** Progress indicator — “Step X / Y” (e.g. Step 2 / 5). Clear, minimal.
- **Right:** Status badge: **Not Started** | **In Progress** | **Shipped**. One of three; no custom labels.
- **Background:** Same as page background or one step darker for minimal separation.
- **Border:** Optional subtle bottom border using border color.

---

### 2. Context Header

- **Headline:** Large serif, one line when possible. States the purpose of the screen.
- **Subtext:** One line. Clarifies scope or outcome. No hype or marketing copy.
- **Spacing:** Generous margin below (e.g. space-4 or space-5) before workspace.

---

### 3. Primary Workspace (70% width)

- Where the main product interaction happens.
- **Content:** Clean cards, predictable components. No crowding.
- **Cards:** Subtle border, no drop shadows, padding from spacing scale (e.g. space-3).
- **Grid:** Use spacing scale for gaps between cards or blocks.

---

### 4. Secondary Panel (30% width)

- **Content:**
  - Short step explanation (few sentences).
  - Copyable prompt/code block.
  - Actions: **Copy**, **Build in Lovable**, **It Worked**, **Error**, **Add Screenshot**.
- **Style:** Calm; same typography and spacing as rest of system. No heavy borders or shadows.

---

### 5. Proof Footer (persistent bottom section)

- **Pattern:** Checklist. User must provide proof for each item.
- **Items:**  
  □ UI Built  
  □ Logic Working  
  □ Test Passed  
  □ Deployed  
- Each checkbox requires user proof input (e.g. link, confirmation). Not decorative.

---

## Component Rules

### Buttons
- **Primary:** Solid background `#8B0000`. Text white or off-white. One style only.
- **Secondary:** Outlined; border color from palette (e.g. primary text or accent). Transparent or background fill.
- **Hover:** Same treatment everywhere — slight darkening or opacity change, no scale or bounce.
- **Border radius:** Single value (e.g. 4px or 6px) for all buttons.

### Inputs
- Clean borders (1px, border color).
- No heavy shadows.
- Clear focus state (e.g. accent border or subtle ring). 150–200ms transition.

### Cards
- Subtle border (`#E8E6E2`).
- No drop shadows.
- Padding: space-2 or space-3. Consistent across cards.

### Badges / Status
- Use only the three statuses in Top Bar. Same style: text + optional light background tint. No neon.

---

## Interaction Rules

- **Transitions:** 150–200ms, ease-in-out. Use for hover, focus, and state changes.
- **No:** Bounce, parallax, decorative motion, or animation for its own sake.

---

## Error and Empty States

### Errors
- Explain **what went wrong** and **how to fix it**.
- Never blame the user. Tone: calm, helpful.

### Empty states
- Provide a **clear next action** (e.g. “Add your first project” with one primary button).
- Never feel dead or abandoned. Short copy + one action.

---

## Summary

- **Colors:** 4 (+ semantic success/warning). Background, text, accent, borders.
- **Typography:** Serif headlines, sans-serif body, 16–18px, line-height 1.6–1.8, max 720px text.
- **Spacing:** 8, 16, 24, 40, 64px only.
- **Layout:** Top Bar → Context Header → Workspace (70%) + Panel (30%) → Proof Footer.
- **Components:** Primary = solid deep red; secondary = outlined; same hover and radius everywhere.
- **Motion:** 150–200ms ease-in-out only.
- **Tone:** Calm, intentional, coherent, confident. One mind designed it.
