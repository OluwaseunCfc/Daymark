import { Link } from "react-router-dom";

const features = [
  {
    icon: "bi-list-check",
    title: "Tasks that stay on track",
    description:
      "Capture what needs doing, set priorities and due dates, and keep completed work in one place.",
    to: "/tasks",
    linkText: "Explore My Tasks",
  },
  {
    icon: "bi-calendar3",
    title: "A clearer view of your time",
    description:
      "Use the calendar to see your schedule and plan work around the days that matter.",
    to: "/calendar",
    linkText: "Open Calendar",
  },
  {
    icon: "bi-bar-chart",
    title: "Progress you can see",
    description:
      "Reports and productivity stats make it easier to recognize progress and spot what needs attention.",
    to: "/reports",
    linkText: "View Reports",
  },
  {
    icon: "bi-hourglass-split",
    title: "Important moments, in view",
    description:
      "Countdowns help you keep upcoming events and milestones in mind as you plan your next steps.",
    to: "/countdowns",
    linkText: "See Countdowns",
  },
];

function About() {
  return (
    <div className="dashboard-content about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="about-eyebrow">
            <i className="bi bi-sparkle"></i>
            ABOUT DAYMARK
          </span>
          <h1>Make room for what matters.</h1>
          <p>
            Daymark is a product of Techsle, built by famous Nigerian software
            developer Oluwaseun Adebola, popularly known as Oluwaseun Dev. It
            was created to make everyday planning feel simpler and help people
            turn their goals into steady progress.
          </p>
          <Link to="/dashboard" className="about-primary-link">
            Start with your dashboard
            <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        <div className="about-hero-art" aria-hidden="true">
          <div className="about-art-orbit about-art-orbit-one"></div>
          <div className="about-art-orbit about-art-orbit-two"></div>
          <div className="about-art-check">
            <i className="bi bi-check-lg"></i>
          </div>
          <div className="about-art-note">
            <i className="bi bi-calendar-check"></i>
            <span>One step at a time</span>
          </div>
        </div>
      </section>

      <section className="about-story">
        <div className="about-section-heading">
          <span className="about-eyebrow">THE IDEA</span>
          <h2>Less juggling. More doing.</h2>
        </div>
        <p>
          Busy days can make it hard to remember every task, deadline, and
          personal goal. Daymark brings those pieces together in one workspace,
          so you can focus on what matters now, plan what comes next, and
          celebrate what you have finished.
        </p>
      </section>

      <section className="about-features-section">
        <div className="about-section-heading">
          <span className="about-eyebrow">YOUR WORKSPACE</span>
          <h2>Everything you need to move forward</h2>
          <p>
            Simple tools to help you stay organized, make progress, and spend
            your energy with intention.
          </p>
        </div>

        <div className="about-features-grid">
          {features.map((feature) => (
            <article className="about-feature-card" key={feature.title}>
              <div className="about-feature-icon">
                <i className={`bi ${feature.icon}`}></i>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <Link to={feature.to}>
                {feature.linkText}
                <i className="bi bi-arrow-right"></i>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="about-callout">
        <div>
          <span className="about-eyebrow">YOUR NEXT STEP</span>
          <h2>Progress starts with one small step.</h2>
          <p>
            Pick a priority, make a plan, and let Daymark help you keep going.
          </p>
        </div>
        <Link to="/tasks" className="about-primary-link">
          Go to My Tasks
          <i className="bi bi-arrow-right"></i>
        </Link>
      </section>
    </div>
  );
}

export default About;
