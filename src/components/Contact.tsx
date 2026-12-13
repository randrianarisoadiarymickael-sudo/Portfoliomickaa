import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { MdArrowOutward, MdLocationOn, MdMailOutline, MdPhone, MdSend } from "react-icons/md";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import "./styles/Contact.css";
import { profile } from "../data/profile";
import { useLoading } from "../context/LoadingProvider";

// Le globe 3D n'est téléchargé que lorsque la section approche.
const ContactGlobe = lazy(() => import("./ContactGlobe"));

const LIMITS = { name: 80, email: 120, message: 2000 } as const;
const COOLDOWN_MS = 60_000; // un envoi par minute et par visiteur
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Field = keyof typeof LIMITS;
type Status = "idle" | "sending" | "success" | "error" | "invalid" | "wait" | "mailto";

// Retire les caractères de contrôle (hors retours à la ligne) et coupe à la longueur maximale.
const clean = (value: string, max: number) =>
  Array.from(value)
    .filter((ch) => ch === "\n" || ch.charCodeAt(0) >= 32)
    .join("")
    .trim()
    .slice(0, max);

const Contact = () => {
  const section = useRef<HTMLElement>(null);
  const lastSent = useRef(0);
  const { isLoading } = useLoading();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [botcheck, setBotcheck] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const el = section.current;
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
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    early.observe(el);
    io.observe(el);
    return () => {
      early.disconnect();
      io.disconnect();
    };
  }, []);

  const update = (field: Field) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (status !== "sending") setStatus("idle");
    setForm({ ...form, [field]: e.target.value.slice(0, LIMITS[field]) });
  };

  // Envoi via Web3Forms ; sans clé, repli sur la messagerie du visiteur.
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (botcheck) return; // champ piège : seul un robot le coche

    const data = {
      name: clean(form.name, LIMITS.name),
      email: clean(form.email, LIMITS.email),
      message: clean(form.message, LIMITS.message),
    };
    if (!data.name || !data.message || !EMAIL_RE.test(data.email)) {
      setStatus("invalid");
      return;
    }
    if (Date.now() - lastSent.current < COOLDOWN_MS) {
      setStatus("wait");
      return;
    }

    const key = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) || profile.web3formsKey;
    if (!key) {
      const subject = encodeURIComponent(`Contact depuis le portfolio - ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`);
      setStatus("mailto");
      setPulse((p) => p + 1);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: `Nouveau message du portfolio - ${data.name}`,
          from_name: "Portfolio",
          botcheck: false,
          ...data,
        }),
      });
      const json = (await res.json()) as { success?: boolean };
      if (res.ok && json.success) {
        lastSent.current = Date.now();
        setStatus("success");
        setPulse((p) => p + 1);
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const links = [
    { icon: <MdMailOutline />, label: profile.email, href: `mailto:${profile.email}` },
    { icon: <MdPhone />, label: profile.phone, href: profile.phoneHref },
    { icon: <MdPhone />, label: profile.phone2, href: profile.phone2Href },
    ...(profile.github ? [{ icon: <FaGithub />, label: "GitHub", href: profile.github }] : []),
    ...(profile.linkedin ? [{ icon: <FaLinkedinIn />, label: "LinkedIn", href: profile.linkedin }] : []),
    { icon: <MdArrowOutward />, label: "Mon CV (PDF)", href: profile.cv },
  ];

  const messages: Partial<Record<Status, { text: string; error?: boolean }>> = {
    success: { text: "Message envoyé. Je vous réponds rapidement." },
    mailto: { text: `Votre messagerie s'ouvre avec le message prêt à partir. Adresse directe : ${profile.email}` },
    invalid: { text: "Renseignez votre nom, un e-mail valide et un message.", error: true },
    wait: { text: "Message déjà envoyé. Patientez une minute avant d'en envoyer un autre.", error: true },
    error: { text: `L'envoi n'a pas abouti. Réessayez ou écrivez à ${profile.email}.`, error: true },
  };
  const msg = messages[status];

  return (
    <section className="contact-section section-container" id="contact" ref={section}>
      <div className="contact-stage" aria-hidden="true">
        {near && !isLoading && (
          <Suspense fallback={null}>
            <ContactGlobe visible={visible} pulse={pulse} />
          </Suspense>
        )}
        <div className="contact-place">
          <MdLocationOn />
          <span>
            Antananarivo, Madagascar
            <small>Glissez le globe pour le faire tourner</small>
          </span>
        </div>
      </div>

      <div className="contact-container">
        <form className="contact-card" onSubmit={submit} noValidate>
          <div className="section-head">
            <span className="section-kicker">Contact</span>
            <h2 className="section-title">Parlons de votre projet</h2>
          </div>
          <p className="contact-lead">
            Un module Odoo à créer, une application à développer ou une question : écrivez-moi.
          </p>

          <div className="contact-row">
            <label>
              <span>Nom</span>
              <input
                type="text"
                name="name"
                required
                maxLength={LIMITS.name}
                autoComplete="name"
                placeholder="Votre nom"
                value={form.name}
                onChange={update("name")}
              />
            </label>
            <label>
              <span>E-mail</span>
              <input
                type="email"
                name="email"
                required
                maxLength={LIMITS.email}
                autoComplete="email"
                placeholder="vous@exemple.com"
                value={form.email}
                onChange={update("email")}
              />
            </label>
          </div>
          <label>
            <span>Message</span>
            <textarea
              name="message"
              required
              rows={5}
              maxLength={LIMITS.message}
              placeholder="Décrivez votre besoin en quelques lignes"
              value={form.message}
              onChange={update("message")}
            />
          </label>

          {/* champ piège anti-robots, invisible et hors navigation clavier */}
          <input
            type="checkbox"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="contact-trap"
            checked={botcheck}
            onChange={(e) => setBotcheck(e.target.checked)}
          />

          <div className="contact-actions">
            <button type="submit" className="contact-submit" data-cursor="disable" disabled={status === "sending"}>
              {status === "sending" ? "Envoi en cours…" : "Envoyer le message"} <MdSend aria-hidden="true" />
            </button>
            {msg && (
              <p className={`contact-status${msg.error ? " error" : ""}`} role={msg.error ? "alert" : "status"}>
                {msg.text}
              </p>
            )}
          </div>

          <ul className="contact-links">
            {links.map((l) => {
              const external = l.href.startsWith("http") || l.href.endsWith(".pdf");
              return (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    data-cursor="disable"
                  >
                    {l.icon}
                    <span>{l.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </form>
      </div>

      <footer className="contact-footer">
        <span>
          © {new Date().getFullYear()} {profile.fullName}
        </span>
      </footer>
    </section>
  );
};

export default Contact;
