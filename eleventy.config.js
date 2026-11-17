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

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
}
