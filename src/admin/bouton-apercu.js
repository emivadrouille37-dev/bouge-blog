// Bouton « Aperçu » dans l'admin : ouvre l'article en cours, tel qu'il sera sur le site.
// Rien n'est envoyé en ligne : le texte passe d'un onglet à l'autre dans le même navigateur.
const CLE = "bouge-apercu";
const { createElement: h, useEffect } = CMS.React;
let enCours = null; // article ouvert dans l'éditeur, modifications non enregistrées comprises

function lire({ entry, getAsset }) {
  const data = entry.get("data").toJS();
  // Une image tout juste ajoutée n'est pas encore sur le site : on prend sa version locale
  const locale = (chemin) => {
    try { return String(getAsset(chemin) || chemin); } catch { return chemin; }
  };
  const images = {};
  const chemins = String(data.body || "").match(/\/img\/uploads\/[^\s)"']+/g) || [];
  for (const c of [data.image, ...chemins]) if (c) images[c] = locale(c);
  return { data, images };
}

function transmettre() {
  try { localStorage.setItem(CLE, JSON.stringify(enCours)); } catch { /* stockage indisponible */ }
}

// Volet de droite de l'éditeur : le vrai rendu du site, mis à jour pendant la frappe
function Volet(props) {
  const contenu = lire(props);
  const texte = JSON.stringify(contenu);
  useEffect(() => { enCours = contenu; transmettre(); }, [texte]);
  useEffect(() => () => { enCours = null; }, []);
  return h("iframe", {
    src: `${location.origin}/admin/apercu/?direct`,
    title: "Aperçu de l'article",
    style: { position: "fixed", inset: 0, width: "100%", height: "100%", border: 0 },
  });
}
CMS.registerPreviewTemplate("articles", Volet);

const bouton = document.createElement("button");
bouton.type = "button";
bouton.id = "bouton-apercu";
bouton.textContent = "👀 Aperçu";
bouton.style.cssText =
  "position:fixed;right:24px;bottom:24px;z-index:1000;padding:14px 24px;border:0;border-radius:999px;" +
  "background:#FEE231;color:#1B3B36;font:800 16px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)";
bouton.addEventListener("click", () => {
  if (enCours) {
    transmettre();
    window.open("/admin/apercu/?direct", "bouge-apercu");
  } else {
    // Volet masqué (ou téléphone) : on montre la dernière version enregistrée
    const fichier = location.hash.match(/\/entries\/([^/?]+)/)?.[1];
    if (fichier) window.open(`/admin/apercu/?fichier=${fichier}`, "bouge-apercu");
    else alert("Enregistre d'abord l'article en brouillon, puis reclique sur Aperçu.");
  }
});
document.body.append(bouton);

const afficher = () => {
  bouton.hidden = !/^#\/collections\/articles\/(entries\/|new)/.test(location.hash);
};
addEventListener("hashchange", afficher);
addEventListener("popstate", afficher);
setInterval(afficher, 500); // l'admin change parfois de page sans prévenir
afficher();
