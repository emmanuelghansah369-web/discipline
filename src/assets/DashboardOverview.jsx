
import { useEffect, useState } from "react";
import "./DashboardOverview.css";

function DashboardOverview() {
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    try {
      const savedHabits = JSON.parse(
        localStorage.getItem("discipline-habits") || "[]"
      );
      setHabits(Array.isArray(savedHabits) ? savedHabits : []);
    } catch {
      setHabits([]);
    }
  }, []);

  const today = new Date();

  const dateKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const scheduledHabits = habits.filter((habit) => {
    const weekday = today.getDay();
    const frequency = habit.frequency || "daily";

    if (frequency === "daily") return true;
    if (frequency === "weekdays") return weekday >= 1 && weekday <= 5;
    if (frequency === "weekends") return weekday === 0 || weekday === 6;
    if (frequency === "weekly") return weekday === 0;

    if (frequency === "custom") {
      return Array.isArray(habit.weekdays) &&
        habit.weekdays.includes(weekday);
    }

    return false;
  });

  const completedCount = scheduledHabits.filter((habit) =>
    Array.isArray(habit.completedDates) &&
    habit.completedDates.includes(dateKey)
  ).length;

  const progress = scheduledHabits.length > 0
    ? Math.round((completedCount / scheduledHabits.length) * 100)
    : 0;

  const hour = today.getHours();

  const greeting =
    hour < 12 ? "Good morning" :
    hour < 17 ? "Good afternoon" :
    "Good evening";

  const dateLabel = today.toLocaleDateString("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  let message = "Every small action builds the person you're becoming.";

  if (progress === 100 && scheduledHabits.length > 0) {
    message = "You showed up for yourself today. Excellent work.";
  } else if (progress >= 50) {
    message = "You're making progress. Keep the momentum going.";
  } else if (progress > 0) {
    message = "Good start. Keep taking the next small step.";
  }

  return (
    <section className="dashboard-overview">
      <div className="overview-top">
        <div>
          <span className="overview-eyebrow">DISCIPLINE 2.0</span>
          <h1>{greeting}.</h1>
          <p className="overview-date">{dateLabel}</p>
        </div>

        <div className="overview-day">
          <span>TODAY'S PROGRESS</span>
          <strong>{progress}%</strong>
        </div>
      </div>

      <div className="overview-progress">
        <div className="overview-progress-track">
          <div
            className="overview-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="overview-progress-details">
          <span>{completedCount} of {scheduledHabits.length} habits completed</span>
          <span>{progress}%</span>
        </div>
      </div>

      <div className="overview-message">
        <span>✦ DAILY REMINDER</span>
        <p>{message}</p>
      </div>
    </section>
  );
}

export default DashboardOverview;
