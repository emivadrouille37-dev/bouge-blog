// Réglages communs à tous les articles
export default {
  layout: "post.njk",
  eleventyComputed: {
    // Adresse propre (sans la date) ; un brouillon n'est pas publié sur le site
    permalink: (data) =>
      data.brouillon ? false : `/m-informer/${data.page.fileSlug.replace(/^\d{4}-\d{2}-\d{2}-/, "")}/`,
  },
};
