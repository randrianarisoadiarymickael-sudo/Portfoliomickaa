import "./styles/About.css";
import { profile } from "../data/profile";

const About = () => {
  return (
    <section className="about-section" id="about">
      <div className="about-me">
        <h3 className="title section-kicker">À propos</h3>
        <p className="para">{profile.about}</p>
        <dl className="about-facts">
          {profile.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default About;
