import { useEffect, useState } from "react";
import { forceReveal } from "./utils/reveal";
import "./styles/Loading.css";
import { useLoading } from "../context/LoadingProvider";
import { profile } from "../data/profile";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Logo from "./Logo";

// Écran de chargement : compteur, ligne de progression, puis le rideau remonte.
const Loading = ({ percent }: { percent: number }) => {
  const { setIsLoading } = useLoading();
  const [exiting, setExiting] = useState(false);
  const done = percent >= 100;

  useEffect(() => {
    if (!done) return;
    const t1 = setTimeout(() => setExiting(true), 250);
    const t2 = setTimeout(() => {
      import("./utils/initialFX")
        .then((module) => module.initialFX())
        .catch((error) => {
          console.error(error);
          forceReveal();
        });
    }, 450);
    const t3 = setTimeout(() => {
      setIsLoading(false);
      setTimeout(() => ScrollTrigger.refresh(), 300);
    }, 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [done, setIsLoading]);

  const shown = Math.min(100, percent - (percent % 5));

  return (
    <div className={`intro-loader ${exiting ? "intro-exit" : ""}`} role="progressbar" aria-valuenow={shown} aria-valuemin={0} aria-valuemax={100} aria-label="Chargement du portfolio">
      <div className="intro-top">
        <Logo className="intro-mark" />
        <span className="intro-name">{profile.fullName}</span>
      </div>
      <div className="intro-bottom">
        <p className="intro-role">Développeur Odoo et Full Stack</p>
        <p className="intro-percent">{String(shown).padStart(2, "0")}</p>
      </div>
      <div className="intro-bar">
        <div className="intro-bar-in" style={{ transform: `scaleX(${Math.min(100, percent) / 100})` }} />
      </div>
    </div>
  );
};

export default Loading;

export const setProgress = (setLoading: (value: number) => void) => {
  let percent: number = 0;

  let interval = setInterval(() => {
    if (percent <= 50) {
      const rand = Math.round(Math.random() * 5);
      percent = percent + rand;
      setLoading(percent);
    } else {
      clearInterval(interval);
      interval = setInterval(() => {
        percent = percent + Math.round(Math.random());
        setLoading(percent);
        if (percent > 91) {
          clearInterval(interval);
        }
      }, 2000);
    }
  }, 100);

  function clear() {
    clearInterval(interval);
    setLoading(100);
  }

  function loaded() {
    return new Promise<number>((resolve) => {
      clearInterval(interval);
      interval = setInterval(() => {
        if (percent < 100) {
          percent++;
          setLoading(percent);
        } else {
          resolve(percent);
          clearInterval(interval);
        }
      }, 2);
    });
  }
  return { loaded, percent, clear };
};
