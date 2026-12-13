import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { TbFileDownload } from "react-icons/tb";
import HoverLinks from "./HoverLinks";
import "./styles/Navbar.css";
import { profile } from "../data/profile";
import Logo from "./Logo";

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
export let smoother: ScrollSmoother;

const LINKS = [
  { href: "#about", label: "À propos" },
  { href: "#career", label: "Parcours" },
  { href: "#work", label: "Projets" },
  { href: "#techstack", label: "Stack" },
  { href: "#contact", label: "Contact" },
];

const Navbar = () => {
  useEffect(() => {
    smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.4,
      speed: 1.5,
      effects: true,
      autoResize: true,
      ignoreMobileResize: true,
    });

    smoother.scrollTop(0);
    smoother.paused(true);

    const links = document.querySelectorAll<HTMLAnchorElement>(".header [data-href]");
    const onClick = (e: Event) => {
      if (window.innerWidth > 1024) {
        e.preventDefault();
        const section = (e.currentTarget as HTMLAnchorElement).getAttribute("data-href");
        if (section) smoother.scrollTo(section, true, "top top");
      }
    };
    links.forEach((l) => l.addEventListener("click", onClick));
    const onResize = () => ScrollSmoother.refresh(true);
    window.addEventListener("resize", onResize);
    return () => {
      links.forEach((l) => l.removeEventListener("click", onClick));
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <header className="header">
        <a href="#" data-href="#landingDiv" className="navbar-title" data-cursor="disable" aria-label="Retour en haut">
          <Logo className="navbar-mark" />
          <span className="navbar-name">{profile.fullName}</span>
        </a>
        <nav aria-label="Navigation principale">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a data-href={l.href} href={l.href}>
                  <HoverLinks text={l.label} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="navbar-cv" href={profile.cv} target="_blank" rel="noopener noreferrer" data-cursor="disable">
          <TbFileDownload aria-hidden="true" />
          <span>Mon CV</span>
        </a>
      </header>
      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
