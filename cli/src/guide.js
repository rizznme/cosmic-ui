/**
 * COSMIC.md: what whoever works on the project next has to know, which is mostly
 * an AI that has forgotten everything about the last conversation. Short rules
 * first, then one working example per component.
 */

const CLI = "npx @left4code/cosmic-ui-cli@latest";

/**
 * @param {{
 *   style: string | null,
 *   framework: "react" | "vue",
 *   uiDir: string,
 *   importFrom: string,
 *   relativeImports: boolean,
 *   cssFile: string,
 *   items: { name: string, description: string, example?: string }[],
 *   others: { name: string, description: string }[],
 * }} project
 */
export function renderGuide({ style, framework, uiDir, importFrom, relativeImports, cssFile, items, others }) {
  const language = framework === "vue" ? "vue" : "tsx";
  const shown = items.filter((item) => item.example);
  return `# Cosmic UI

This project is built with Cosmic UI${style ? `, in the "${style}" style` : ""}. Read this before adding or changing any
interface. It is generated: run \`${CLI} guide\` to write it again.

## Rules

- Use these components for everything they cover. Don't write your own button, input,
  dialog, dropdown and so on, and don't add another component library.
- They live in \`${uiDir}/\`. ${
    relativeImports
      ? "The imports in the examples are written from the project's root; use the relative path from your file."
      : `Import them from \`${importFrom}/...\`.`
  }
- Don't edit the files in \`${uiDir}/\`, or \`cosmic-*.css\`, to change how things look. To
  adjust a single one, pass it classes: \`${framework === "vue" ? 'class="w-full"' : 'className="w-full"'}\`.
- To change the colors everywhere, set \`--color-primary\` or \`--color-accent\` at the very
  end of \`${cssFile}\`: \`:root { --color-primary: #14a0e6; }\`
- The look is dark, angular and glowing. Around the components, use the same colors:
  \`bg-background\`, \`text-foreground\`, \`text-foreground/70\` for quieter text,
  \`border-primary/30\` for lines, \`bg-primary/10\` for surfaces. No rounded corners, no
  white cards, no gradients, no drop shadows.
- Keep the text short. The font is wide.
- Icons come from \`${framework === "vue" ? "@lucide/vue" : "lucide-react"}\`, at \`size-4\` with \`me-2.5\` in front of text.

## Commands

\`\`\`bash
${CLI} use <style>   # change the look of everything
${CLI} add <name>    # add a component
\`\`\`
${
  others.length
    ? `
Not installed yet, but available: ${others.map((o) => `\`${o.name}\` (${lower(o.description)})`).join(", ")}.
`
    : ""
}
## Components
${shown.map((item) => `\n### ${item.name}\n\n${item.description}\n\n\`\`\`${language}\n${shorten(item.example.trim())}\n\`\`\`\n`).join("")}`;
}

/** Filler text in an example costs an AI room for things that matter. */
const shorten = (code) => code.replace(/"([^"\n]{50})[^"\n]{50,}"/g, (_, start) => `"${start.trimEnd()}..."`);
const lower = (text) => text.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase());
