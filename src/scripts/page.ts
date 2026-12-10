// Page behaviour: header state, phone action bar, language tabs with "stairs", jump-to-price highlight,
// menu closing, cookie strip. Everything is progressive: without JS the content is complete and visible.

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

/* ---------- header and action bar follow the hero ---------- */
const header = $("[data-header]");
const bar = $("[data-actionbar]");
const hero = $("#hero");
if (hero && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => {
    const past = !e.isIntersecting;
    header?.classList.toggle("is-scrolled", past);
    bar?.classList.toggle("is-shown", past);
    document.body.classList.toggle("bar-on", past);
  }, { rootMargin: "-72px 0px 0px 0px", threshold: 0 }).observe(hero);
} else {
  bar?.classList.add("is-shown");
}

/* ---------- menu (<details>): close after choosing a section or on Escape ---------- */
const menu = $<HTMLDetailsElement>("[data-menu]");
$$("[data-menu-link]").forEach((a) => a.addEventListener("click", () => { if (menu) menu.open = false; }));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu?.open) { menu.open = false; $("summary", menu)?.focus(); }
});

/* ---------- language tabs ---------- */
const tablist = $("[data-tabs]");
const tabs = $$<HTMLButtonElement>("[role=tab]", tablist ?? document);
const panels = $$("[data-panel]");
let current = tabs.find((t) => t.getAttribute("aria-selected") === "true")?.dataset.lang ?? "en";

const heightOf = (panel: Element | undefined, col: string) => {
  const step = panel?.querySelector<HTMLElement>(`.step[data-col="${col}"]`);
  return step ? parseFloat(step.style.getPropertyValue("--h")) || 0 : 0;
};

function activate(lang: string, opts: { focus?: boolean; animate?: boolean } = {}) {
  const prev = panels.find((p) => p.dataset.panel === current);
  const next = panels.find((p) => p.dataset.panel === lang);
  if (!next) return;
  tabs.forEach((t) => {
    const on = t.dataset.lang === lang;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    if (on && opts.focus) t.focus();
  });
  panels.forEach((p) => { p.hidden = p !== next; });

  // motion 3: crossfade numbers, steps grow or shrink from their previous height (transform only)
  if (opts.animate !== false && !reduce && prev && prev !== next && "animate" in next) {
    const stageEl = next.querySelector<HTMLElement>(".step__stage");
    const stageH = stageEl ? parseFloat(getComputedStyle(stageEl).getPropertyValue("--stage")) || 0 : 0;
    const desktop = window.matchMedia("(min-width: 900px)").matches;
    $$(".step[data-col]", next).forEach((step) => {
      const col = step.dataset.col ?? "";
      const from = heightOf(prev, col);
      const to = heightOf(next, col);
      const bar = $(".step__bar", step);
      const price = $(".step__price", step);
      if (from && to && bar) {
        const k = desktop ? `scaleY(${from})` : `scaleX(${from})`;
        const k2 = desktop ? `scaleY(${to})` : `scaleX(${to})`;
        bar.animate([{ transform: k }, { transform: k2 }], { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" });
        if (desktop && price) {
          const dy = (to - from) * stageH;
          price.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" });
        }
      }
    });
    $$(".step__num, .step__vars, .step--none p, .step__note", next).forEach((el) =>
      el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" }));
  }
  current = lang;
}

if (tablist && tabs.length && panels.length) {
  tablist.hidden = false;
  activate(current, { animate: false });
  $("#prices")?.classList.add("is-ready");
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => activate(t.dataset.lang ?? "en"));
    t.addEventListener("keydown", (e) => {
      let j = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j < 0) return;
      e.preventDefault();
      activate(tabs[j].dataset.lang ?? "en", { focus: true });
    });
  });
}

/* ---------- motion 2: greeting or goal → prices, the right tab opens, the chosen column or line lights up ---------- */
function flash(el: Element) {
  el.classList.remove("is-flash");
  void (el as HTMLElement).offsetWidth;
  el.classList.add("is-flash");
  window.setTimeout(() => el.classList.remove("is-flash"), reduce ? 2000 : 950);
}

function goTo(lang: string, cols: string[], variant: string) {
  if (!tablist || !tabs.length) return false;
  activate(lang, { animate: lang !== current });
  const section = $(".prices__head") ?? $("#tsiny");
  section?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  const panel = panels.find((p) => p.dataset.panel === lang);
  if (!panel) return true;
  const targets: Element[] = [];
  if (variant) {
    const li = $(`[data-variant="${variant}"]`, panel);
    if (li) targets.push(li);
  } else {
    (cols.length ? cols : []).forEach((c) => { const s = $(`.step[data-col="${c}"]`, panel); if (s) targets.push(s); });
  }
  window.setTimeout(() => targets.forEach(flash), reduce ? 0 : 420);
  history.replaceState(null, "", "#tsiny");
  return true;
}

$$<HTMLAnchorElement>("[data-goto-lang]").forEach((a) => {
  a.addEventListener("click", (e) => {
    const lang = a.dataset.gotoLang;
    if (!lang) return;
    const cols = (a.dataset.gotoCol ?? "").split(" ").filter(Boolean);
    if (goTo(lang, cols, a.dataset.gotoVariant ?? "")) e.preventDefault();
  });
});

// direct link to a language panel (#tsiny-ja)
const m = /^#tsiny-(en|es|ja|ar)$/.exec(location.hash);
if (m) activate(m[1], { animate: false });

/* ---------- cookie strip: one button, remembered ---------- */
const cookie = $("[data-cookie]");
const KEY = "linguist-cookie-ok";
try {
  if (cookie && !localStorage.getItem(KEY)) {
    cookie.hidden = false;
    $("[data-cookie-ok]", cookie)?.addEventListener("click", () => {
      cookie.hidden = true;
      try { localStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    });
  }
} catch { /* storage blocked: no strip */ }

/* ---------- FutureLink: a tap focuses the item, so its note shows on touch screens too (CSS :focus) ---------- */
$$(".future-link").forEach((el) => el.addEventListener("click", () => el.focus()));
