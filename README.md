# Cosmic UI

![Cosmic UI: sci-fi components for React and Vue](.github/readme-hero.jpg)

Sci-fi components for React and Vue, built on Tailwind CSS 4. Angular frames,
glowing lines and HUD panels, as source files you copy into your project and own.

**[cosmic-ui.com](https://cosmic-ui.com)** · [Docs](https://cosmic-ui.com/docs/) · [Editor](https://cosmic-ui.com/editor/) · [Templates](https://cosmic-ui.com/templates/)

## Use it

Pick a design for each component you want at [cosmic-ui.com](https://cosmic-ui.com)
and copy its command, or start with every component in the plain look:

```bash
npx @left4code/cosmic-ui-cli@latest use default
```

In a React (Vite, Next.js) or Vue project it sets up Tailwind CSS if it isn't
there yet, writes the components to `src/components/ui/`, and leaves a `COSMIC.md`
that tells you, or the AI you build with, how to use them. Adding one at a time
works too: `npx @left4code/cosmic-ui-cli@latest add dialog`.

**26 components:** Accordion, Alert, Alert Dialog, Avatar, Breadcrumb, Button,
Button Group, Card, Chart, Checkbox, Combobox, Date Picker, Date Range Picker,
Dialog, Input, Menu, Number Input, Pagination, Radio Group, Select, Sheet,
Switch, Table, Tabs, Textarea, Toast.

Every frame is a shape you can redraw. The [editor](https://cosmic-ui.com/editor/)
changes them, with sizes and colors, and exports a preset the CLI applies.

## Cosmic UI Pro

[![Veltro, an online store's back office built with Cosmic UI](https://cosmic-ui.com/templates/veltro/cover.jpg)](https://cosmic-ui.com/templates/veltro/)

Whole apps built with these components. The first is **Veltro**, the back office
of an online store: 31 pages, from orders and chat to reports and payouts, in
five color tones. One payment covers every template, now and later.
[See the templates](https://cosmic-ui.com/templates/) or
[open the live preview](https://cosmic-ui.com/templates/dashboard/).

## Working on this repository

This repository is the library and its docs site (Astro, React islands).

### Dev

```bash
npm install
npm run dev
```

### Build

```bash
npm run build
npm run preview
```

### Structure

- `src/components/ui/` — the component library itself (Button, Dialog, Menu,
  Combobox, Toast, Tabs, Accordion, Alert, Checkbox, RadioGroup, Switch,
  Input, Textarea, Chart, Frame). Mostly thin wrappers around `@zag-js/*`
  state machines plus the custom `Frame` SVG decoration system.
- `src/components/docs/` — shared doc-page building blocks (`Wrapper`,
  `Title`, `Preview` tabs, `PreviewCode`, `InstallPackage`, TOC `Menu`).
- `src/components/pages/` — one file per route's actual content (near-1:1
  port of the old page's content), mounted as a React island.
- `src/components/SiteChrome.tsx` — header nav + mobile sidebar drawer,
  global across every page via `BaseLayout.astro`.
- `src/layouts/BaseLayout.astro` / `DocsLayout.astro` — page shells.
- `src/pages/` — thin Astro route files, one per `/docs/<name>` page plus
  `index.astro` (home).

### Adding a new component

1. Add the component to `src/components/ui/<name>.tsx` (`@zag-js/*` + `Frame` +
   `cva`/`twMerge`, matching the existing components' style).
2. Add its doc content to `src/components/pages/<name>.tsx` (copy an existing
   one as a template — `Preview`/`Installation`/`Usage` sections).
3. Add the route: `src/pages/docs/<name>.astro`, rendering
   `<DocsLayout><YourPage client:load /></DocsLayout>`.
4. Add a nav link in `src/components/SiteChrome.tsx`'s `docLinks`.

## License

[MIT](LICENSE). Free for personal and commercial projects.
