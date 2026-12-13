import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { skills } from "../data/profile";
import { useLoading } from "../context/LoadingProvider";

// La scène 3D (three/fiber) n'est téléchargée que lorsque la section approche.
const KeyboardScene = lazy(() => import("./KeyboardScene"));

const COLS = 6;
// Touches du clavier physique associées à la grille (lignes de haut en bas).
const SHORTCUT_ROWS = [
  ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN"],
];
const shortcutIndex = new Map<string, number>();
skills.forEach((_, i) => {
  const code = SHORTCUT_ROWS[Math.floor(i / COLS)]?.[i % COLS];
  if (code) shortcutIndex.set(code, i);
});


function useKeySounds(enabled: boolean) {
  const audio = useRef<{ press: HTMLAudioElement; release: HTMLAudioElement } | null>(null);
  return useCallback(
    (down: boolean) => {
      if (!enabled) return;
      if (!audio.current) {
        audio.current = {
          press: new Audio("/keyboard/sounds/press.mp3"),
          release: new Audio("/keyboard/sounds/release.mp3"),
        };
      }
      const clone = (down ? audio.current.press : audio.current.release).cloneNode() as HTMLAudioElement;
      clone.volume = 0.4;
      clone.play().catch(() => {});
    },
    [enabled]
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const TechStack = () => {
  const wrapper = useRef<HTMLDivElement>(null);
  const sources = useRef(new Map<string, number>());
  const visibleRef = useRef(false);
  const { isLoading } = useLoading();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState<number[]>([]);
  const [taps, setTaps] = useState(0);
  const [sound, setSound] = useState(true);
  const [webgl] = useState(hasWebGL);
  const playSound = useKeySounds(sound);

  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const early = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          early.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );
    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting;
        setVisible(e.isIntersecting);
        if (!e.isIntersecting) {
          sources.current.clear();
          setPressed([]);
        }
      },
      { threshold: 0.15 }
    );
    early.observe(el);
    io.observe(el);
    return () => {
      early.disconnect();
      io.disconnect();
    };
  }, []);

  const onPress = useCallback(
    (source: string, index: number | null) => {
      const map = sources.current;
      const before = new Set(map.values());
      if (index === null) {
        if (!map.has(source)) return;
        map.delete(source);
      } else {
        if (map.get(source) === index) return;
        map.set(source, index);
      }
      const after = new Set(map.values());
      if ([...after].some((i) => !before.has(i))) {
        setTaps((t) => t + 1);
        playSound(true);
      }
      if ([...before].some((i) => !after.has(i))) playSound(false);
      setPressed([...after]);
    },
    [playSound]
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (!visibleRef.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select")) return;
      const i = shortcutIndex.get(e.code);
      if (i !== undefined) onPress(`key:${e.code}`, i);
    };
    const up = (e: KeyboardEvent) => onPress(`key:${e.code}`, null);
    const release = () => {
      [...sources.current.keys()]
        .filter((s) => s.startsWith("pointer:") || s.startsWith("key:"))
        .forEach((s) => onPress(s, null));
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, [onPress]);

  const selected = pressed.length ? skills[pressed[pressed.length - 1]] : null;
  const ready = webgl && near && !isLoading;

  return (
    <section className="techstack" id="techstack" ref={wrapper}>
      <div className="section-head">
        <span className="section-kicker">Compétences</span>
        <h2 className="section-title">Ma stack technique</h2>
      </div>

      {webgl ? (
        <>
          <div className="keyboard-canvas">
            {ready ? (
              <Suspense fallback={<div className="keyboard-loading">Chargement du clavier…</div>}>
                <KeyboardScene visible={visible} pressed={pressed} taps={taps} onPress={onPress} />
              </Suspense>
            ) : (
              <div className="keyboard-loading">Chargement du clavier…</div>
            )}
          </div>
          <div className="keyboard-info" aria-live="polite">
            <h3>{selected ? selected.label : "Explore mes compétences"}</h3>
            <p>
              {selected
                ? selected.description
                : "Survole une touche, touche l'écran ou tape sur ton clavier."}
            </p>
          </div>
          <button
            type="button"
            className="keyboard-sound"
            data-cursor="disable"
            aria-pressed={sound}
            onClick={() => setSound((v) => !v)}
          >
            Son : {sound ? "activé" : "coupé"}
          </button>
          <ul className="sr-only">
            {skills.map((s) => (
              <li key={s.name}>
                {s.label} : {s.description}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <ul className="keyboard-fallback">
          {skills.map((s) => (
            <li key={s.name} style={{ borderColor: s.color }}>
              <strong>{s.label}</strong>
              <span>{s.description}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default TechStack;
