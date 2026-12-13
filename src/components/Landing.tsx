import { PropsWithChildren, useEffect, useState } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import "./styles/Landing.css";
import { profile } from "../data/profile";

const localTime = () =>
  new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Indian/Antananarivo",
  }).format(new Date());

const Landing = ({ children }: PropsWithChildren) => {
  const [time, setTime] = useState(localTime);
  useEffect(() => {
    const id = window.setInterval(() => setTime(localTime()), 20000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="landing-section" id="landingDiv">
      <div className="landing-container">
        <div className="landing-intro">
          <h2>Bonjour, je suis</h2>
          <h1>
            {profile.firstName}
            <br />
            <span>{profile.lastName}</span>
          </h1>
        </div>
        <div className="landing-info">
          <h3>Développeur</h3>
          <h2 className="landing-info-h2">
            <div className="landing-h2-1">Odoo</div>
            <div className="landing-h2-2">Full Stack</div>
          </h2>
          <h2>
            <div className="landing-h2-info">Full Stack</div>
            <div className="landing-h2-info-1">Odoo</div>
          </h2>
        </div>

        <div className="landing-meta">
          <p className="landing-status">
            <span className="landing-pulse" aria-hidden="true" />
            {profile.status}
          </p>
          <p className="landing-place">
            Antananarivo, {time} (GMT+3)
          </p>
          <div className="landing-social">
            {profile.github && (
              <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" data-cursor="disable">
                <FaGithub />
              </a>
            )}
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" data-cursor="disable">
                <FaLinkedinIn />
              </a>
            )}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
};

export default Landing;
