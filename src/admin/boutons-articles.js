// Boutons « Aperçu » et « Publier » dans la barre du haut de l'éditeur d'articles.
// Aperçu : ouvre l'article tel qu'il sera sur le site. Rien n'est envoyé en ligne, le texte passe d'un onglet à l'autre.
// Publier : demande confirmation, décoche « Brouillon », puis enregistre.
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


const style = document.createElement("style");
style.textContent = `
.bouge-btn{height:32px;padding:0 16px;margin:0 4px;border:0;border-radius:99px;font:700 14px system-ui,sans-serif;white-space:nowrap;cursor:pointer;flex:none}
.bouge-btn:focus-visible{outline:3px solid #28947F;outline-offset:2px}
.bouge-btn:disabled{cursor:default}
#bouton-apercu{background:#FEE231;color:#1B3B36}
#bouton-publier{background:#0C5F4E;color:#fff}
#bouton-publier:disabled{background:#DDEFD3;color:#0C5F4E}
#bouge-message{position:fixed;top:64px;right:16px;z-index:1000;max-width:min(380px,calc(100vw - 32px));padding:14px 18px;border-radius:14px;background:#0C5F4E;color:#fff;font:600 15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)}
#bouge-message a{color:#FEE231}
#bouge-flottants{position:fixed;right:12px;bottom:12px;z-index:1000;display:flex}
#bouge-flottants .bouge-btn{height:44px;box-shadow:0 4px 14px rgba(0,0,0,.25)}`;
document.head.append(style);

const creer = (id, texte, action) => {
  const b = document.createElement("button");
  Object.assign(b, { type: "button", id, className: "bouge-btn", textContent: texte });
  b.addEventListener("click", action);
  return b;
};
const attendre = async (condition, ms = 20000) => {
  for (const fin = Date.now() + ms; Date.now() < fin; ) {
    if (condition()) return true;
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
};
let minuterie;
function dire(texte, adresse) {
  document.getElementById("bouge-message")?.remove();
  const m = document.createElement("div");
  m.id = "bouge-message";
  m.setAttribute("role", "status");
  m.textContent = texte;
  if (adresse) {
    const a = document.createElement("a");
    Object.assign(a, { href: adresse, target: "_blank", rel: "noopener", textContent: "Voir l'article" });
    m.append(" ", a);
  }
  document.body.append(m);
  clearTimeout(minuterie);
  minuterie = setTimeout(() => m.remove(), 20000);
}

const visible = (e) => e && e.getClientRects().length > 0;
const dansEditeur = () => /^#\/collections\/articles\/(entries\/|new)/.test(location.hash);
const interrupteur = () => [...document.querySelectorAll('[data-key-path="brouillon"] [role="switch"]')].find(visible);
const enregistrer = () => [...document.querySelectorAll(".toolbar.primary button.primary")].find(visible);
const inactif = (b) => !b || b.disabled || b.getAttribute("aria-disabled") === "true";
const estBrouillon = () => interrupteur()?.getAttribute("aria-checked") === "true";
let occupe = false;

const apercu = creer("bouton-apercu", "👀 Aperçu", () => {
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

const publier = creer("bouton-publier", "Publier", async () => {
  const bascule = interrupteur();
  if (!bascule) return alert("Affiche le formulaire de l'article (et son champ « Brouillon »), puis reclique sur Publier.");
  const d = enCours?.data || {};
  if (/\[[A-ZÉÈÀÇ' ]{4,}/.test(d.body || "")) return alert("Il reste un passage entre crochets à compléter dans l'article. Remplace-le avant de publier.");
  const manque = [];
  if (enCours && !d.image) manque.push("l'image de couverture");
  if (enCours && d.image && !d.image_alt) manque.push("la description de l'image");
  if (enCours && !d.source) manque.push("la source");
  const rappel = manque.length ? `\n\nÀ savoir, il manque : ${manque.join(", ")}.` : "";
  if (!confirm(`Publier cet article ? Tout le monde pourra le lire sur ton site.${rappel}`)) return;

  const fichier = location.hash.match(/\/entries\/([^/?]+)/)?.[1];
  const etaitBrouillon = estBrouillon();
  occupe = true;
  document.getElementById("bouge-message")?.remove();
  majBoutons();
  if (etaitBrouillon) bascule.click();
  const pret = await attendre(() => !estBrouillon() && !inactif(enregistrer()), 5000);
  if (pret) enregistrer().click();
  // Enregistré : le bouton redevient inactif, ou l'admin revient à la liste
  const erreur = () => dansEditeur() && !!document.querySelector('[data-key-path] [aria-invalid="true"]');
  if (pret) await attendre(erreur, 1200);
  const fini = () => !dansEditeur() || (enregistrer() && inactif(enregistrer()));
  const fait = pret && !erreur() && (await attendre(fini, 30000));
  occupe = false;
  if (fait) {
    const slug = fichier?.replace(/^\d{4}-\d{2}-\d{2}-/, "");
    dire("C'est publié ! L'article sera en ligne dans 1 à 2 minutes.", slug && `/m-informer/${slug}/`);
  } else {
    // Échec : on remet « Brouillon » pour qu'un simple enregistrement ne publie rien par surprise
    if (etaitBrouillon && interrupteur() && !estBrouillon()) interrupteur().click();
    dire("L'article n'a pas été publié. Vérifie les champs en rouge, puis réessaie.");
  }
  majBoutons();
});

const flottants = document.createElement("div");
flottants.id = "bouge-flottants";

function majBoutons() {
  const save = enregistrer();
  if (!dansEditeur()) {
    for (const e of [apercu, publier, flottants]) e.remove();
    return;
  }
  // Barre du haut : Aperçu, Enregistrer, Publier. Sur téléphone, les deux boutons passent en bas.
  if (save && innerWidth >= 900) {
    flottants.remove();
    if (apercu.nextSibling !== save) save.before(apercu);
    if (publier.previousSibling !== save) save.after(publier);
  } else if (!flottants.isConnected || apercu.parentNode !== flottants) {
    flottants.append(apercu, publier);
    document.body.append(flottants);
  }
  const bascule = interrupteur();
  const enLigne = !!bascule && !estBrouillon() && /\/entries\//.test(location.hash);
  const texte = occupe ? "Publication…" : enLigne ? (inactif(save) ? "✓ En ligne" : "Publier les changements") : "Publier";
  if (publier.textContent !== texte) publier.textContent = texte;
  publier.disabled = occupe || (enLigne && inactif(save));
  // Un brouillon n'a pas encore de page publique : le lien « Afficher sur le site » ne mènerait nulle part
  for (const b of document.querySelectorAll(".toolbar.primary button[data-label]"))
    if (b.textContent.includes("open_in_new")) b.style.display = bascule && !enLigne ? "none" : "";
}
addEventListener("hashchange", majBoutons);
addEventListener("resize", majBoutons);
setInterval(majBoutons, 400); // l'admin redessine sa barre sans prévenir
majBoutons();
