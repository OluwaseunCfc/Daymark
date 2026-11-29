import { useEffect, useState } from "react";

const events = [
  {
    id: 1,
    title: "Christmas",
    subtitle: "Christmas Day 2026",
    date: new Date(2026, 11, 25, 0, 0, 0),
    icon: "bi-gift",
    theme: "christmas",
    label: "Celebration",
  },
  {
    id: 2,
    title: "New Year",
    subtitle: "Welcome to 2027",
    date: new Date(2027, 0, 1, 0, 0, 0),
    icon: "bi-stars",
    theme: "newyear",
    label: "New beginning",
  },
  {
    id: 3,
    title: "Nigeria Presidential Election",
    subtitle: "2027 General Election",
    date: new Date(2027, 0, 16, 0, 0, 0),
    icon: "bi-flag",
    theme: "election",
    label: "National event",
    link: "https://www.inecnigeria.org/elections/calendar/",
  },
];

function getCountdown(targetDate, currentTime) {
  const difference = targetDate.getTime() - currentTime;

  if (difference <= 0) {
    return null;
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function CountdownCard({ event, currentTime }) {
  const countdown = getCountdown(event.date, currentTime);

  return (
    <div className={`countdown-card ${event.theme}`}>
      <div className="countdown-card-top">
        <div className="countdown-event-icon">
          <i className={`bi ${event.icon}`}></i>
        </div>

        <div className="countdown-card-decoration">
          {event.theme === "christmas" && (
            <>
              <i className="bi bi-tree-fill"></i>
              <i className="bi bi-bell-fill"></i>
            </>
          )}

          {event.theme === "newyear" && (
            <>
              <i className="bi bi-stars"></i>
              <i className="bi bi-gift-fill"></i>
            </>
          )}

          {event.theme === "election" && <i className="bi bi-flag-fill"></i>}
        </div>

        <span className="countdown-event-label">{event.label}</span>
      </div>

      <div className="countdown-event-info">
        <h3>{event.title}</h3>
        <p>{event.subtitle}</p>
      </div>

      {countdown ? (
        <div className="countdown-timer">
          {[
            { value: countdown.days, label: "Days" },
            { value: countdown.hours, label: "Hours" },
            { value: countdown.minutes, label: "Minutes" },
            { value: countdown.seconds, label: "Seconds" },
          ].map((unit) => (
            <div className="countdown-unit" key={unit.label}>
              <strong>{String(unit.value).padStart(2, "0")}</strong>
              <span>{unit.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="countdown-completed">
          <i className="bi bi-check-circle-fill"></i>
          Event has arrived!
        </div>
      )}

      <div className="countdown-card-footer">
        <span>
          <i className="bi bi-calendar-event"></i>
          {event.date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>

        {event.link && (
          <a href={event.link} target="_blank" rel="noreferrer">
            Official details
            <i className="bi bi-arrow-up-right"></i>
          </a>
        )}
      </div>
    </div>
  );
}

function Countdowns() {
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="countdowns-page">
      <div className="countdowns-header">
        <div>
          <span className="countdowns-eyebrow">
            <i className="bi bi-hourglass-split"></i>
            UPCOMING EVENTS
          </span>

          <h2>Countdowns</h2>

          <p>Keep track of important moments and events coming your way.</p>
        </div>
      </div>

      <div className="countdowns-grid">
        {events.map((event) => (
          <CountdownCard
            key={event.id}
            event={event}
            currentTime={currentTime}
          />
        ))}
      </div>

      <div className="countdowns-note">
        <i className="bi bi-info-circle"></i>
        <p>
          Countdown timers update automatically every second. Election
          information is based on the published INEC timetable and may change if
          officially revised.
        </p>
      </div>
    </div>
  );
}

export default Countdowns;
