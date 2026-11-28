
import { useEffect, useState } from "react";
import "./Achievements.css";

function Achievements() {
  const [habits, setHabits] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const loadData = () => {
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
    };

    loadData();
    window.addEventListener("focus", loadData);

    return () => window.removeEventListener("focus", loadData);
  }, []);

  const getStreak = (habit) => {
    const completed = new Set(habit.completedDates || []);
    const date = new Date();

    let streak = 0;

    // Count from today, or yesterday if today isn't completed yet.
    const todayKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    if (!completed.has(todayKey)) {
      date.setDate(date.getDate() - 1);
    }

    while (true) {
      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      if (!completed.has(key)) break;

      streak++;
      date.setDate(date.getDate() - 1);
    }

    return streak;
  };

  const longestStreak = Math.max(
    0,
    ...habits.map((habit) => getStreak(habit))
  );

  const totalCompletions = habits.reduce(
    (total, habit) =>
      total + (Array.isArray(habit.completedDates)
        ? habit.completedDates.length
        : 0),
    0
  );

  const totalFocusMinutes = sessions.reduce(
    (total, session) => total + (Number(session.duration) || 0),
    0
  );

  const definitions = [
    {
      id: "first-step",
      title: "First Step",
      description: "Complete your first habit.",
      icon: "🌱",
      unlocked: totalCompletions >= 1,
    },
    {
      id: "seven-completions",
      title: "Getting Started",
      description: "Complete 7 habits.",
      icon: "⭐",
      unlocked: totalCompletions >= 7,
    },
    {
      id: "thirty-completions",
      title: "Consistency Builder",
      description: "Complete 30 habits.",
      icon: "🏅",
      unlocked: totalCompletions >= 30,
    },
    {
      id: "hundred-completions",
      title: "Unstoppable",
      description: "Complete 100 habits.",
      icon: "🔥",
      unlocked: totalCompletions >= 100,
    },
    {
      id: "three-day-streak",
      title: "Three-Day Streak",
      description: "Maintain a 3-day habit streak.",
      icon: "⚡",
      unlocked: longestStreak >= 3,
    },
    {
      id: "seven-day-streak",
      title: "One Week Strong",
      description: "Maintain a 7-day habit streak.",
      icon: "💎",
      unlocked: longestStreak >= 7,
    },
    {
      id: "fourteen-day-streak",
      title: "Two Weeks Strong",
      description: "Maintain a 14-day habit streak.",
      icon: "👑",
      unlocked: longestStreak >= 14,
    },
    {
      id: "thirty-day-streak",
      title: "Thirty-Day Discipline",
      description: "Maintain a 30-day habit streak.",
      icon: "🏆",
      unlocked: longestStreak >= 30,
    },
    {
      id: "first-focus",
      title: "Deep Focus",
      description: "Complete 25 minutes of focus time.",
      icon: "🎯",
      unlocked: totalFocusMinutes >= 25,
    },
    {
      id: "five-hours-focus",
      title: "Focus Master",
      description: "Complete 5 hours of focus time.",
      icon: "🧠",
      unlocked: totalFocusMinutes >= 300,
    },
    {
      id: "ten-hours-focus",
      title: "Locked In",
      description: "Complete 10 hours of focus time.",
      icon: "🚀",
      unlocked: totalFocusMinutes >= 600,
    },
  ];

  const unlockedCount = definitions.filter(
    (achievement) => achievement.unlocked
  ).length;

  return (
    <section className="achievements-section" id="achievements">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">RECOGNIZE YOUR PROGRESS</span>
          <h2>Achievements & Rewards</h2>
          <p>Every milestone is proof that you're showing up.</p>
        </div>

        <div className="achievement-count">
          <strong>{unlockedCount}/{definitions.length}</strong>
          <span>UNLOCKED</span>
        </div>
      </div>

      <div className="achievement-summary">
        <div>
          <span>Total Completions</span>
          <strong>{totalCompletions}</strong>
        </div>

        <div>
          <span>Current Best Streak</span>
          <strong>{longestStreak} days</strong>
        </div>

        <div>
          <span>Total Focus</span>
          <strong>
            {Math.floor(totalFocusMinutes / 60)}h {totalFocusMinutes % 60}m
          </strong>
        </div>
      </div>

      <div className="achievements-grid">
        {definitions.map((achievement) => (
          <article
            className={`achievement-card ${
              achievement.unlocked ? "unlocked" : "locked"
            }`}
            key={achievement.id}
          >
            <div className="achievement-icon">
              {achievement.unlocked ? achievement.icon : "🔒"}
            </div>

            <div className="achievement-info">
              <h3>{achievement.title}</h3>
              <p>{achievement.description}</p>
            </div>

            <span className="achievement-status">
              {achievement.unlocked ? "UNLOCKED" : "LOCKED"}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Achievements;
