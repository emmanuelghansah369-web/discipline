
import { useEffect, useState } from "react";
import "./ProductivityInsights.css";

function ProductivityInsights() {
  const [habits, setHabits] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    try {
      const savedHabits = JSON.parse(
        localStorage.getItem("discipline-habits") || "[]"
      );

      const savedSessions = JSON.parse(
        localStorage.getItem("discipline-focus-sessions") || "[]"
      );

      setHabits(Array.isArray(savedHabits) ? savedHabits : []);
      setSessions(Array.isArray(savedSessions) ? savedSessions : []);
    } catch {
      setHabits([]);
      setSessions([]);
    }
  }, []);

  const today = new Date();

  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    return getDateKey(date);
  });

  const activeHabits = habits.filter((habit) => {
    return habit.completedDates && Array.isArray(habit.completedDates);
  });

  const totalCompletions = activeHabits.reduce(
    (total, habit) =>
      total +
      habit.completedDates.filter((date) => lastSevenDays.includes(date))
        .length,
    0
  );

  const totalPossible = activeHabits.reduce((total, habit) => {
    return total + lastSevenDays.filter((date) => {
      const weekday = new Date(`${date}T12:00:00`).getDay();
      const schedule = habit.frequency || "daily";

      if (schedule === "daily") return true;
      if (schedule === "weekdays") return weekday >= 1 && weekday <= 5;
      if (schedule === "weekends") return weekday === 0 || weekday === 6;

      if (schedule === "weekly") {
        return weekday === 0;
      }

      if (schedule === "custom") {
        return Array.isArray(habit.weekdays) &&
          habit.weekdays.includes(weekday);
      }

      return false;
    }).length;
  }, 0);

  const consistency = totalPossible > 0
    ? Math.round((totalCompletions / totalPossible) * 100)
    : 0;

  const habitScores = activeHabits.map((habit) => {
    const completions = habit.completedDates.filter((date) =>
      lastSevenDays.includes(date)
    ).length;

    return {
      name: habit.name,
      completions,
    };
  });

  const bestHabit = [...habitScores].sort(
    (a, b) => b.completions - a.completions
  )[0];

  const totalFocusMinutes = sessions.reduce((total, session) => {
    return total + (Number(session.duration) || 0);
  }, 0);

  const weeklyData = lastSevenDays.map((date) => {
    const count = activeHabits.reduce((total, habit) => {
      return total + habit.completedDates.filter(
        (completedDate) => completedDate === date
      ).length;
    }, 0);

    return {
      date,
      count,
      label: new Date(`${date}T12:00:00`).toLocaleDateString("en", {
        weekday: "short",
      }),
    };
  });

  const maxDailyCompletions = Math.max(
    1,
    ...weeklyData.map((day) => day.count)
  );

  let insight = "Start small. Every completed habit is a step forward.";

  if (consistency >= 80) {
    insight = "Outstanding consistency. You're building a powerful routine.";
  } else if (consistency >= 50) {
    insight = "Good progress. Keep showing up and strengthen your routine.";
  } else if (consistency > 0) {
    insight = "Your journey is underway. Focus on being consistent, not perfect.";
  }

  return (
    <section className="insights-section" id="insights">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">YOUR PERFORMANCE</span>
          <h2>Productivity Insights</h2>
          <p>Understand your progress and build better habits.</p>
        </div>
      </div>

      <div className="insights-grid">
        <div className="insight-card">
          <span className="insight-label">7-DAY CONSISTENCY</span>
          <strong>{consistency}%</strong>
          <span className="insight-note">Habit completion rate</span>
        </div>

        <div className="insight-card">
          <span className="insight-label">BEST HABIT</span>
          <strong className="insight-small">
            {bestHabit ? bestHabit.name : "Not yet available"}
          </strong>
          <span className="insight-note">
            {bestHabit
              ? `${bestHabit.completions} completions this week`
              : "Complete a habit to see your result"}
          </span>
        </div>

        <div className="insight-card">
          <span className="insight-label">TOTAL FOCUS TIME</span>
          <strong>{Math.floor(totalFocusMinutes / 60)}h {totalFocusMinutes % 60}m</strong>
          <span className="insight-note">Recorded focus sessions</span>
        </div>
      </div>

      <div className="weekly-insight-panel">
        <h3>Last 7 Days</h3>
        <p>Your daily completed habits</p>

        <div className="weekly-bars">
          {weeklyData.map((day) => (
            <div className="weekly-bar-item" key={day.date}>
              <strong>{day.count}</strong>
              <div className="weekly-bar-track">
                <div
                  className="weekly-bar-fill"
                  style={{
                    height: `${(day.count / maxDailyCompletions) * 100}%`,
                  }}
                />
              </div>
              <span>{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="insight-message">
        <span>✦ YOUR DAILY INSIGHT</span>
        <p>{insight}</p>
      </div>
    </section>
  );
}

export default ProductivityInsights;
