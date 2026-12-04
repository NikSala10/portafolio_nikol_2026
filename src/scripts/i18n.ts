/**
 * Cambio de idioma ES/EN sin recargar.
 * - El texto visible está duplicado en el HTML ([data-lang="es"|"en"], ver
 *   components/T.astro) y el CSS oculta el idioma inactivo según <html lang>.
 * - Los atributos (alt, aria-label, title) se cambian aquí desde
 *   data-es-<attr> / data-en-<attr>.
 * - El idioma elegido se recuerda en localStorage (el <head> lo aplica antes de pintar).
 */
export type Lang = "es" | "en";

const KEY = "nikol-lang";
const ATTRS = ["alt", "aria-label", "title"] as const;

export const getLang = (): Lang => (document.documentElement.lang === "en" ? "en" : "es");

function applyAttrs(lang: Lang) {
  for (const attr of ATTRS) {
    document.querySelectorAll<HTMLElement>(`[data-${lang}-${attr}]`).forEach((el) => {
      el.setAttribute(attr, el.getAttribute(`data-${lang}-${attr}`)!);
    });
  }
  const title = document.documentElement.getAttribute(`data-${lang}-title`);
  if (title) document.title = title;
  const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  const d = desc?.getAttribute(`data-${lang}-content`);
  if (desc && d) desc.content = d;
}

export function setLang(lang: Lang) {
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  applyAttrs(lang);
  document.querySelectorAll<HTMLElement>("[data-set-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.setLang === lang));
  });
  window.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}

document.addEventListener("click", (e) => {
  const btn = (e.target as Element).closest<HTMLElement>("[data-set-lang]");
  if (btn) setLang(btn.dataset.setLang as Lang);
});

setLang(getLang());
