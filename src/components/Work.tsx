import "./styles/Work.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { gsap } from "gsap";
import { MdArrowOutward } from "react-icons/md";
import { works } from "../data/profile";
import WorkImage from "./WorkImage";

/* Défilement horizontal piloté par le défilement vertical (comme avant), mais sans
   épinglage GSAP : la section réserve elle-même sa hauteur (écran + distance à parcourir),
   donc elle ne peut plus se superposer aux sections suivantes. */
const Work = () => {
  const section = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const flex = useRef<HTMLUListElement>(null);
  const distRef = useRef(0);
  const [distance, setDistance] = useState(0);

  // distance horizontale à parcourir (recalculée si la taille change)
  const measure = useCallback(() => {
    const f = flex.current;
    const v = viewport.current;
    if (!f || !v) return;
    const d = Math.max(0, Math.round(f.scrollWidth - v.clientWidth));
    if (d !== distRef.current) {
      distRef.current = d;
      setDistance(d);
    }
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (flex.current) ro.observe(flex.current);
    if (viewport.current) ro.observe(viewport.current);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // À chaque image : on lit la position réelle de la section à l'écran (défilement fluide inclus)
  // et on la garde collée en haut pendant que les cartes glissent sur le côté.
  useEffect(() => {
    const tick = () => {
      const s = section.current;
      const st = sticky.current;
      const f = flex.current;
      if (!s || !st || !f) return;
      const top = s.getBoundingClientRect().top;
      const y = Math.min(Math.max(-top, 0), distRef.current);
      st.style.transform = `translate3d(0, ${y}px, 0)`;
      f.style.transform = `translate3d(${-y}px, 0, 0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <section
      className="work-section"
      id="work"
      ref={section}
      style={{ "--work-dist": `${distance}px` } as CSSProperties}
    >
      <div className="work-sticky" ref={sticky}>
        <div className="work-container section-container">
          <div className="section-head">
            <span className="section-kicker">Réalisations</span>
            <h2 className="section-title">Projets choisis</h2>
          </div>
        </div>

        <div className="work-viewport" ref={viewport}>
          <ul className="work-flex" ref={flex}>
            {works.map((w) => (
              <li className="work-box" key={w.name}>
                <WorkImage image={w.image} alt={w.name} link={w.link} />
                <div className="work-info">
                  <p className="work-category">{w.category}</p>
                  <h3>{w.name}</h3>
                  <ul className="work-tools" aria-label="Technologies">
                    {w.tools.split(",").map((t) => (
                      <li key={t}>{t.trim()}</li>
                    ))}
                  </ul>
                  {w.link && (
                    <a className="work-code" href={w.link} target="_blank" rel="noopener noreferrer" data-cursor="disable">
                      {w.link.includes("github.com") ? "Voir le code sur GitHub" : "Voir le site"} <MdArrowOutward aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Work;
