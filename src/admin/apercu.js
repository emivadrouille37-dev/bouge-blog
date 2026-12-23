// Remplit la page d'aperçu avec le brouillon. Tout se passe dans le navigateur.
const CLE = "bouge-apercu";
const BRUT = "https://raw.githubusercontent.com/emivadrouille37-dev/bouge-blog/main/src";
const $ = (s) => document.querySelector(s);
// Mêmes réglages Markdown que le site (Eleventy)
const md = window.markdownit({ html: true }).disable("code");
const params = new URLSearchParams(location.search);

const prose = $(".prose"), figure = $(".article__image"), source = $(".source"), pastille = $(".pastille");
$('.nav a[href="/m-informer/"]').setAttribute("aria-current", "page");

const bandeau = document.createElement("p");
bandeau.style.cssText =
  "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);margin:0;z-index:20;width:max-content;max-width:calc(100% - 28px);" +
  "padding:.45rem 1.1rem;border-radius:999px;background:#0C5F4E;color:#FEFCF2;font-size:1rem;font-weight:700;text-align:center";
document.body.append(bandeau);

function message(texte) {
  $(".article__tete h1").textContent = "Aperçu";
  $(".chapo").textContent = texte;
  for (const e of [figure, source, pastille, $(".meta"), prose]) e.hidden = true;
  figure.style.display = pastille.style.display = "none";
  bandeau.hidden = true;
}

function remplir({ data, images = {} }, note) {
  const y = scrollY;
  const img = (c) => images[c] || c;
  bandeau.hidden = false;
  bandeau.textContent = note;
  document.title = `Aperçu : ${data.title || "sans titre"}`;
  $(".article__tete h1").textContent = data.title || "Sans titre";
  $(".chapo").textContent = data.description || "";
  $(".chapo").hidden = !data.description;

  pastille.hidden = false;
  pastille.style.display = data.categorie ? "" : "none";
  pastille.textContent = data.categorie || "";
  const cat = (data.categorie || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  pastille.className = `pastille pastille--${cat}`;

  prose.hidden = false;
  prose.innerHTML = md.render(String(data.body || ""));
  for (const i of prose.querySelectorAll("img")) i.src = img(i.getAttribute("src"));

  const mots = prose.textContent.split(/\s+/).filter(Boolean).length;
  const date = new Date(data.date || Date.now());
  const jour = isNaN(date) ? "" : new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(date);
  $(".meta").hidden = false;
  $(".meta").textContent = `${jour} · ${Math.max(1, Math.round(mots / 220))} min de lecture`;

  figure.style.display = data.image ? "" : "none";
  figure.hidden = false;
  if (data.image) { $(".article__image img").src = img(data.image); $(".article__image img").alt = data.image_alt || ""; }

  source.hidden = false;
  source.style.display = data.source ? "" : "none";
  source.innerHTML = "<strong>Source :</strong> ";
  const lien = document.createElement(/^https?:/.test(data.source_lien || "") ? "a" : "span");
  if (lien.tagName === "A") lien.href = data.source_lien;
  lien.textContent = data.source || "";
  source.append(lien);
  scrollTo(0, y);
}

// Image enregistrée mais pas encore déployée : on la prend sur GitHub
document.addEventListener("error", (e) => {
  const i = e.target, c = i.tagName === "IMG" && new URL(i.src).pathname;
  if (c && c.startsWith("/img/uploads/") && !i.dataset.secours) { i.dataset.secours = "1"; i.src = BRUT + c; }
}, true);

async function depuisGitHub(fichier) {
  if (!/^[\w-]+$/.test(fichier)) return message("Article introuvable.");
  try {
    const r = await fetch(`${BRUT}/articles/${fichier}.md?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const [, entete, body] = (await r.text()).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    remplir({ data: { ...window.jsyaml.load(entete), body } }, "Aperçu de la dernière version enregistrée");
  } catch {
    message("Impossible de charger l'article. Vérifie qu'il est bien enregistré, puis réessaie dans une minute.");
  }
}

function depuisEditeur() {
  let contenu = null;
  try { contenu = JSON.parse(localStorage.getItem(CLE)); } catch { /* rien */ }
  if (contenu) remplir(contenu, "Aperçu : toi seule vois cette page");
  else message("Ouvre un article dans l'admin, puis clique sur « Aperçu ».");
}

if (params.has("fichier")) depuisGitHub(params.get("fichier"));
else {
  depuisEditeur();
  addEventListener("storage", (e) => { if (e.key === CLE) depuisEditeur(); });
}
