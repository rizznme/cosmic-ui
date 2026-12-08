import type { APIRoute } from "astro";

// What has to be around the components for them to look the way they do on this
// site: the font, the animations they use, and a dark page. Separate from the
// tokens, because a project with a page design of its own only wants those.
const body = `/* The page around Cosmic UI. Written by \`cosmic-ui use\`.
   Already have your own page background and font? Delete this file's import
   from cosmic-ui.css, or run \`use\` with --no-page. */
@import "tw-animate-css";
@import "@fontsource/orbitron/400.css";
@import "@fontsource/orbitron/600.css";
@import "@fontsource/orbitron/700.css";

/* Not in a layer, or the page design a new project comes with would win. */
body {
  background-color: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-cosmic, var(--font-orbitron));
  font-size: var(--font-cosmic-size, var(--text-sm));
  line-height: var(--text-sm--line-height);
  letter-spacing: 0.05em;
  -webkit-font-smoothing: antialiased;
}
/* In Tailwind's base layer, so a class on a heading (font-roboto, text-primary)
   still wins: outside a layer this would beat every utility. */
@layer base {
  h1, h2, h3, h4, h5, h6 {
    color: inherit;
    font-family: inherit;
  }
}
`;

export const GET: APIRoute = () =>
  new Response(body, {
    headers: { "Content-Type": "text/css; charset=utf-8", "Access-Control-Allow-Origin": "*" },
  });
