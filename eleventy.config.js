export default function (eleventyConfig) {
  // Fichiers copiés tels quels
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/img");
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.addPassthroughCopy("src/robots.txt");
  // Bibliothèques de l'aperçu des brouillons (les mêmes que celles d'Eleventy)
  eleventyConfig.addPassthroughCopy({
    "node_modules/markdown-it/dist/markdown-it.min.js": "admin/lib/markdown-it.min.js",
    "node_modules/js-yaml/dist/js-yaml.min.js": "admin/lib/js-yaml.min.js",
  });

  // Articles publiés (hors brouillons), du plus récent au plus ancien
  eleventyConfig.addCollection("articles", (api) =>
    api
      .getFilteredByGlob("src/articles/*.md")
      .filter((a) => !a.data.brouillon)
      .sort((a, b) => b.date - a.date)
  );

  // Date en français : « 9 décembre 2026 »
  eleventyConfig.addFilter("dateFr", (d) =>
    new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(new Date(d))
  );
  eleventyConfig.addFilter("dateIso", (d) => new Date(d).toISOString());

  // Temps de lecture estimé
  eleventyConfig.addFilter("lecture", (contenu = "") => {
    const mots = String(contenu).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(mots / 220));
  });

  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
