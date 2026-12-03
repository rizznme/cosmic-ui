import type { APIRoute } from "astro";
import { presetSchema } from "@/lib/preset-schema";

// How the CLI turns an exported preset into CSS variables. Served rather than
// built into the CLI, so a component that gains presets works with the CLI
// people already have installed.
export const GET: APIRoute = () =>
  new Response(JSON.stringify(presetSchema, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
