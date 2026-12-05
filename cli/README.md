# @left4code/cosmic-ui-cli

Add [Cosmic UI](https://cosmic-ui.com) sci-fi components to a React or Vue
project. Zero dependencies.

```bash
npx @left4code/cosmic-ui-cli@latest use <code>
```

Pick designs for the components you want at [cosmic-ui.com](https://cosmic-ui.com),
and it gives you the code. That is all of it, in a React (Vite, Next.js) or Vue
project: Tailwind CSS if there is none yet, those components in their designs, and
`COSMIC.md`, which tells whoever builds on it next (an AI, most likely) how to use
them. It asks nothing. Running it again with another code adds those designs and
keeps the ones you have; `use default` installs every component in the plain look.

Rather choose yourself? `init` once, then add what you need:

```bash
npx @left4code/cosmic-ui-cli@latest init
npx @left4code/cosmic-ui-cli@latest add dialog
```

`add dialog` writes `dialog` **and** the components it imports (`button`,
`frame`, `portal`, `presence`), then installs the npm packages they need.

## Commands

| | |
|---|---|
| `use <code>` | Set up components in designs from cosmic-ui.com, or add more: a code, a design's name, a preset file, or `default` |
| `guide` | Write `COSMIC.md` again |
| `init` | Create `cosmic.json` and write the design tokens to `cosmic-ui.css` |
| `add <component...>` | Add components plus their dependencies |
| `add --all` | Add every component for the configured framework |
| `apply <preset.json>` | Restyle installed components from a preset exported at cosmic-ui.com |
| `list` | Show every available component |

## Options

| | |
|---|---|
| `--framework <react\|vue>` | Override the framework (`init` detects it from your `package.json`) |
| `--dir <path>` | Components directory. Default `src/components` |
| `--alias <path>` | Import alias written into the files. Default `@/components` |
| `--only <a,b>` | `use` only: just these components |
| `--no-page` | `use` only: leave the page's background and font alone |
| `--preset <file>` | With `add`: apply a preset too. Adds the preset's components if you name none |
| `--overwrite` | Replace files that already exist. Without it they are skipped |
| `--no-install` | Print the install command instead of running it |
| `-y, --yes` | Never prompt |
| `--json` | `list` only: machine-readable output |
| `--force` | `init` only: overwrite an existing `cosmic.json` |

## cosmic.json

```json
{
  "framework": "react",
  "componentsDir": "src/components",
  "alias": "@/components"
}
```

## Presets

A preset is the JSON file the editor on cosmic-ui.com exports: the frames,
sizes, and colors of the components you edited, and the font. Parts you left alone keep their
stock look.

```bash
npx @left4code/cosmic-ui-cli@latest add --preset cosmic-preset.json          # the edited ones
npx @left4code/cosmic-ui-cli@latest add select dialog --preset cosmic-preset.json
npx @left4code/cosmic-ui-cli@latest apply cosmic-preset.json   # after changing it
```

Applying one writes two generated files and no others, so edits you made to the
components stay:

- `components/ui/preset.ts` - the frames
- `cosmic-preset.css` - the sizes and colors, imported from `cosmic-ui.css`

## For AI agents

Non-interactive by default: when stdin is not a TTY, prompts resolve to "no"
rather than hanging, so use `--yes` to install dependencies unattended.

The registry can also be read directly, without the CLI:

- `https://cosmic-ui.com/r/index.json` - all components with their dependencies
- `https://cosmic-ui.com/r/{framework}/{name}.json` - one component, all file contents
- `https://cosmic-ui.com/r/theme.css` - the design tokens
- `https://cosmic-ui.com/llms.txt` - the short version of all of this

## Notes

Components need Tailwind CSS v4 and the design tokens in the same CSS file as
`@import "tailwindcss"`. `init` writes `cosmic-ui.css` next to your components
directory; import it yourself:

```css
@import "tailwindcss";
@import "./cosmic-ui.css";
```

Point `COSMIC_UI_REGISTRY` at another origin to test against a local build of
the docs site.
