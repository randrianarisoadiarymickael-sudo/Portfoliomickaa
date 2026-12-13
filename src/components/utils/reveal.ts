// Affichage de secours : rend toujours le site visible et défilable,
// même si une animation d'introduction échoue.
export const forceReveal = () => {
  document.body.style.overflowY = "auto";
  document.getElementsByTagName("main")[0]?.classList.add("main-active");
  document
    .querySelectorAll<HTMLElement>(
      ".landing-intro, .landing-info, .landing-info-h2, .landing-h2-info, .header, .landing-meta, .nav-fade"
    )
    .forEach((el) => {
      el.style.opacity = "1";
    });
  document.querySelectorAll<HTMLElement>(".what-box-in").forEach((el) => {
    el.style.display = "flex";
  });
};
