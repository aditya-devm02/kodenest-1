# KodNest Premium Build System

Design system for KodNest. Calm, intentional, coherent, confident.

## Contents

| File | Purpose |
|------|---------|
| `DESIGN_SYSTEM.md` | Single source of truth: philosophy, colors, typography, spacing, layout, components, interactions, error/empty states |
| `tokens.css` | CSS custom properties (colors, typography, spacing, layout, transition) |
| `base.css` | Base layout structure and component classes using tokens |

## Usage

1. Import **tokens** first, then **base** in your app root (e.g. main HTML or root layout):

   ```html
   <link rel="stylesheet" href="design-system/tokens.css" />
   <link rel="stylesheet" href="design-system/base.css" />
   ```

   Or in CSS:

   ```css
   @import "design-system/tokens.css";
   @import "design-system/base.css";
   ```

2. Wrap the page in the app container:

   ```html
   <div class="kn-app">
     <header class="kn-topbar">…</header>
     <div class="kn-context-header">…</div>
     <main class="kn-main">
       <div class="kn-workspace">…</div>
       <aside class="kn-panel">…</aside>
     </main>
     <footer class="kn-proof-footer">…</footer>
   </div>
   ```

3. Use the class names and tokens defined in `DESIGN_SYSTEM.md` and `base.css`. Do not introduce new spacing values or colors outside the token set.

All class names are prefixed with `kn-` to avoid collisions.
