
import { useEffect, useState } from "react";
import "./DailyGoals.css";

const STORAGE_KEY = "discipline-daily-goals";
const REFLECTION_KEY = "discipline-daily-reflections";

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function DailyGoals() {
  const [goals, setGoals] = useState(() =>
    loadData(STORAGE_KEY, [])
  );
  const [goalName, setGoalName] = useState("");
  const [target, setTarget] = useState(60);
  const [reflection, setReflection] = useState(() =>
    loadData(REFLECTION_KEY, {})
  );
  const [win, setWin] = useState("");
  const [challenge, setChallenge] = useState("");
  const today = todayKey();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem(REFLECTION_KEY, JSON.stringify(reflection));
  }, [reflection]);

  const todayGoals = goals.filter((goal) => goal.date === today);

  const totalTarget = todayGoals.reduce(
    (sum, goal) => sum + goal.target, 0
  );

  const totalCompleted = todayGoals.reduce(
    (sum, goal) => sum + goal.completed, 0
  );

  const overallProgress = totalTarget
    ? Math.min(100, Math.round((totalCompleted / totalTarget) * 100))
    : 0;

  function addGoal(event) {
    event.preventDefault();
    if (!goalName.trim()) return;

    setGoals((current) => [
      ...current,
      {
        id: Date.now(),
        name: goalName.trim(),
        target: Number(target),
        completed: 0,
        date: today,
      },
    ]);

    setGoalName("");
    setTarget(60);
  }

  function updateProgress(id, amount) {
    setGoals((current) =>
      current.map((goal) =>
        goal.id === id
          ? {
              ...goal,
              completed: Math.min(
                goal.target,
                Math.max(0, goal.completed + amount)
              ),
            }
          : goal
      )
    );
  }

  function deleteGoal(id) {
    setGoals((current) => current.filter((goal) => goal.id !== id));
  }

  function saveReflection() {
    setReflection((current) => ({
      ...current,
      [today]: { win, challenge },
    }));
  }

  const todayReflection = reflection[today] || {};

  return (
    <section className="goals-section" id="goals">
      <div className="section-heading">
        <span className="eyebrow">PLAN WITH PURPOSE</span>
        <h2>Daily goals.</h2>
        <p>Turn your intentions into measurable progress.</p>
      </div>

      <div className="goals-overview">
        <div>
          <span className="stat-label">TODAY'S GOAL PROGRESS</span>
          <strong>{overallProgress}%</strong>
          <small>{totalCompleted} of {totalTarget} minutes completed</small>
        </div>
        <div className="goal-progress-track">
          <div style={{ width: `${overallProgress}%` }} />
        </div>
      </div>

      <div className="goals-layout">
        <div className="panel goals-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR PRIORITIES</span>
              <h2>Today's goals</h2>
            </div>
            <span className="goal-count">{todayGoals.length} goals</span>
          </div>

          <form className="goal-form" onSubmit={addGoal}>
            <input
              value={goalName}
              onChange={(event) => setGoalName(event.target.value)}
              placeholder="e.g. Learn web development"
              required
            />
            <input
              type="number"
              min="1"
              max="1440"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              required
              aria-label="Target minutes"
            />
            <button type="submit">+ Add goal</button>
          </form>

          <div className="goal-list">
            {todayGoals.length ? todayGoals.map((goal) => {
              const percent = Math.round(
                (goal.completed / goal.target) * 100
              );

              return (
                <div className="goal-item" key={goal.id}>
                  <div className="goal-item-heading">
                    <strong>{goal.name}</strong>
                    <button onClick={() => deleteGoal(goal.id)} type="button">
                      ×
                    </button>
                  </div>

                  <div className="goal-progress-track">
                    <div style={{ width: `${percent}%` }} />
                  </div>

                  <div className="goal-item-footer">
                    <span>{goal.completed} / {goal.target} min · {percent}%</span>
                    <div>
                      <button
                        type="button"
                        onClick={() => updateProgress(goal.id, -15)}
                      >
                        −15
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProgress(goal.id, 15)}
                      >
                        +15 min
                      </button>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <p className="empty-habits">
                No goals yet. Add your first goal above.
              </p>
            )}
          </div>
        </div>

        <div className="panel reflection-panel">
          <span className="eyebrow">END-OF-DAY REVIEW</span>
          <h2>Daily reflection.</h2>
          <p>Take a moment to learn from your day.</p>

          <label htmlFor="daily-win">What went well today?</label>
          <textarea
            id="daily-win"
            value={win}
            onChange={(event) => setWin(event.target.value)}
            placeholder="What are you proud of?"
          />

          <label htmlFor="daily-challenge">What could you improve?</label>
          <textarea
            id="daily-challenge"
            value={challenge}
            onChange={(event) => setChallenge(event.target.value)}
            placeholder="What challenged you today?"
          />

          <button
            type="button"
            className="save-reflection-btn"
            onClick={saveReflection}
          >
            Save reflection
          </button>

          {todayReflection.win || todayReflection.challenge ? (
            <small className="reflection-saved">
              Your reflection is saved for today.
            </small>
          ) : null}
        </div>
      </div>
    </section>
  );
}
