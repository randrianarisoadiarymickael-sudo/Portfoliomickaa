import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/WhatIDo.css";
import { whatIDo } from "../data/profile";

function toggle(container: HTMLDivElement) {
  container.classList.toggle("what-content-active");
  container.classList.remove("what-sibling");
  Array.from(container.parentElement?.children ?? []).forEach((sibling) => {
    if (sibling !== container) {
      sibling.classList.remove("what-content-active");
      sibling.classList.toggle("what-sibling");
    }
  });
}

const WhatIDo = () => {
  const items = useRef<(HTMLDivElement | null)[]>([]);

  // Sur écran tactile, pas de survol : un appui ouvre la carte.
  useEffect(() => {
    if (!ScrollTrigger.isTouch) return;
    const nodes = [...items.current];
    const handlers = nodes.map((el) => {
      if (!el) return null;
      el.classList.remove("what-noTouch");
      const h = () => toggle(el);
      el.addEventListener("click", h);
      return h;
    });
    return () => {
      nodes.forEach((el, i) => {
        const h = handlers[i];
        if (el && h) el.removeEventListener("click", h);
      });
    };
  }, []);

  return (
    <section className="whatIDO">
      <div className="what-box">
        <div className="section-head">
          <span className="section-kicker">Expertise</span>
          <h2 className="section-title">
            Ce que
            <br />
            je fais
          </h2>
        </div>
      </div>
      <div className="what-box">
        <div className="what-box-in">
          {whatIDo.map((w, i) => (
            <div
              className="what-content what-noTouch"
              key={w.title}
              ref={(el) => {
                items.current[i] = el;
              }}
            >
              <div className="what-content-in">
                <div className="what-head">
                  <h3>{w.title}</h3>
                  <span className="what-arrow" aria-hidden="true" />
                </div>
                <p>{w.description}</p>
                <ul className="what-content-flex" aria-label={`Outils ${w.title}`}>
                  {w.tags.map((t) => (
                    <li className="what-tags" key={t}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhatIDo;
