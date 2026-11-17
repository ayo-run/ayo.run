import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/pico.min.css");
  eleventyConfig.addPassthroughCopy("src/logo.png");
  eleventyConfig.addPassthroughCopy("src/status.js");
  eleventyConfig.addPassthroughCopy({
    "node_modules/@ayo-run/status-indicator/dist/status-indicator.js":
      "vendor/status-indicator.js",
    "node_modules/web-component-base/dist/index.js":
      "vendor/web-component-base.js",
  });

  // Cloudflare caches .js at the edge for hours, so an asset's URL has to
  // change with its content: `{{ "status.js" | hashed }}` -> `status.js?v=<hash>`
  eleventyConfig.addFilter("hashed", (path) => {
    const hash = createHash("sha256")
      .update(readFileSync(`src/${path}`))
      .digest("hex")
      .slice(0, 10);
    return `${path}?v=${hash}`;
  });
  eleventyConfig.addWatchTarget("src/status.js");

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
}
