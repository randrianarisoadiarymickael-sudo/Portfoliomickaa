import "./styles/Career.css";
import { career } from "../data/profile";

const Career = () => {
  return (
    <section className="career-section section-container" id="career">
      <div className="career-container">
        <div className="section-head career-head">
          <span className="section-kicker">Parcours</span>
          <h2 className="section-title">Expériences</h2>
        </div>
        <div className="career-info">
          <div className="career-timeline" aria-hidden="true">
            <div className="career-dot"></div>
          </div>
          <ol className="career-list">
          {career.map((c) => (
            <li className="career-info-box" key={c.company}>
              <span className="career-year">{c.year}</span>
              <div className="career-role">
                <h4>{c.role}</h4>
                <h5>{c.company}</h5>
              </div>
              <p>{c.text}</p>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Career;
