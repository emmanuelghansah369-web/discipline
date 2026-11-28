
import { useEffect, useState } from "react";
import "./PersonalTargets.css";

function PersonalTargets() {
  const [targets, setTargets] = useState(() => {
    const saved = localStorage.getItem("discipline-personal-targets");

    return saved
      ? JSON.parse(saved)
      : {
          dailyHabits: 5,
          weeklyHabits: 25,
          monthlyFocusHours: 20,
        };
  });

  const [progress, setProgress] = useState({
    dailyHabits: 0,
    weeklyHabits: 0,
    monthlyFocusHours: 0,
  });

  useEffect(() => {
    localStorage.setItem(
      "discipline-personal-targets",
      JSON.stringify(targets)
    );
  }, [targets]);

  useEffect(() => {
    const updateProgress = () => {
      const habits = JSON.parse(
        localStorage.getItem("discipline-habits") || "[]"
      );

      const sessions = JSON.parse(
        localStorage.getItem("discipline-focus-sessions") || "[]"
      );

      const today = new Date();
      const todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      const todayCount = habits.filter((habit) =>
        (habit.completedDates || []).includes(todayKey)
      ).length;

      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      let weeklyCount = 0;

      habits.forEach((habit) => {
        (habit.completedDates || []).forEach((date) => {
          const completedDate = new Date(`${date}T00:00:00`);

          if (completedDate >= weekStart && completedDate <= today) {
            weeklyCount++;
          }
        });
      });

      const monthStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      );

      const monthlyMinutes = sessions.reduce((total, session) => {
        const sessionDate = new Date(session.date);

        if (sessionDate >= monthStart && sessionDate <= today) {
          return total + (Number(session.duration) || 0);
        }

        return total;
      }, 0);

      setProgress({
        dailyHabits: todayCount,
        weeklyHabits: weeklyCount,
        monthlyFocusHours: Math.floor(monthlyMinutes / 60),
      });
    };

    updateProgress();

    window.addEventListener("focus", updateProgress);
    window.addEventListener("storage", updateProgress);

    return () => {
      window.removeEventListener("focus", updateProgress);
      window.removeEventListener("storage", updateProgress);
    };
  }, []);

  const updateTarget = (field, value) => {
    setTargets((previous) => ({
      ...previous,
      [field]: Math.max(1, Number(value) || 1),
    }));
  };

  const targetCards = [
    {
      key: "dailyHabits",
      title: "Daily Habits",
      description: "Complete habits today",
      value: progress.dailyHabits,
      target: targets.dailyHabits,
      unit: "habits",
    },
    {
      key: "weeklyHabits",
      title: "Weekly Habits",
      description: "Complete habits over 7 days",
      value: progress.weeklyHabits,
      target: targets.weeklyHabits,
      unit: "completions",
    },
    {
      key: "monthlyFocusHours",
      title: "Monthly Focus",
      description: "Accumulate focused hours",
      value: progress.monthlyFocusHours,
      target: targets.monthlyFocusHours,
      unit: "hours",
    },
  ];

  return (
    <section className="targets-section" id="targets">
      <div className="targets-heading">
        <div>
          <span className="section-eyebrow">YOUR NEXT LEVEL</span>
          <h2>Personal Targets</h2>
          <p>Set your standards. Track your progress.</p>
        </div>
      </div>

      <div className="targets-grid">
        {targetCards.map((item) => {
          const percentage = Math.min(
            100,
            Math.round((item.value / item.target) * 100)
          );

          return (
            <div className="target-card" key={item.key}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <div className="target-progress">
                <strong>{item.value}</strong>
                <span>/ {item.target} {item.unit}</span>
              </div>

              <div className="target-track">
                <div
                  className="target-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="target-percentage">
                {percentage}% completed
              </span>

              <label>Set your target</label>
              <input
                type="number"
                min="1"
                value={item.target}
                onChange={(e) => updateTarget(item.key, e.target.value)}
              />

              {percentage >= 100 && (
                <span className="target-complete">
                  Target achieved!
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default PersonalTargets;
