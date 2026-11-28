
import { useEffect, useState } from "react";
import "./FocusTimer.css";

const SESSION_STORAGE_KEY = "discipline-focus-sessions";

const presets = [
  { label: "25 / 5", focus: 25, break: 5 },
  { label: "50 / 10", focus: 50, break: 10 },
  { label: "15 / 3", focus: 15, break: 3 },
];

function getTodayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadSessions() {
  try {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function FocusTimer() {
  const [mode, setMode] = useState("focus");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(loadSessions);
  const [showSettings, setShowSettings] = useState(false);

  const duration = (mode === "focus" ? focusMinutes : breakMinutes) * 60;
  const progress = duration > 0
    ? ((duration - remaining) / duration) * 100
    : 0;

  useEffect(() => {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (!running) return undefined;

    const interval = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (remaining !== 0 || !running) return;

    setRunning(false);

    if (mode === "focus") {
      setSessions((current) => [
        ...current,
        {
          id: Date.now(),
          date: getTodayKey(),
          minutes: focusMinutes,
          completedAt: new Date().toISOString(),
        },
      ]);
    }
  }, [remaining, running, mode, focusMinutes]);

  function selectMode(nextMode) {
    setRunning(false);
    setMode(nextMode);
    setRemaining(
      (nextMode === "focus" ? focusMinutes : breakMinutes) * 60
    );
  }

  function selectPreset(preset) {
    setRunning(false);
    setFocusMinutes(preset.focus);
    setBreakMinutes(preset.break);
    setMode("focus");
    setRemaining(preset.focus * 60);
  }

  function toggleTimer() {
    if (remaining === 0) {
      setRemaining(duration);
      setRunning(true);
      return;
    }
    setRunning((current) => !current);
  }

  function resetTimer() {
    setRunning(false);
    setRemaining(duration);
  }

  function updateDuration(type, value) {
    const number = Math.min(180, Math.max(1, Number(value) || 1));
    setRunning(false);

    if (type === "focus") {
      setFocusMinutes(number);
      if (mode === "focus") setRemaining(number * 60);
    } else {
      setBreakMinutes(number);
      if (mode === "break") setRemaining(number * 60);
    }
  }

  const todaySessions = sessions.filter(
    (session) => session.date === getTodayKey()
  );

  const todayFocusMinutes = todaySessions.reduce(
    (total, session) => total + session.minutes,
    0
  );

  const allFocusMinutes = sessions.reduce(
    (total, session) => total + session.minutes,
    0
  );

  return (
    <section className="focus-section" id="focus">
      <div className="focus-heading">
        <div>
          <span className="eyebrow">TRAIN YOUR ATTENTION</span>
          <h2>Deep focus.</h2>
          <p>Protect your time. Give one task your full attention.</p>
        </div>
        <button
          className="focus-settings-button"
          onClick={() => setShowSettings((current) => !current)}
        >
          ⚙ Settings
        </button>
      </div>

      {showSettings && (
        <div className="focus-settings">
          <div>
            <label htmlFor="focus-duration">Focus duration (minutes)</label>
            <input
              id="focus-duration"
              type="number"
              min="1"
              max="180"
              value={focusMinutes}
              onChange={(event) => updateDuration("focus", event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="break-duration">Break duration (minutes)</label>
            <input
              id="break-duration"
              type="number"
              min="1"
              max="180"
              value={breakMinutes}
              onChange={(event) => updateDuration("break", event.target.value)}
            />
          </div>
        </div>
      )}

      <div className="focus-layout">
        <div className="focus-timer-card">
          <div className="focus-mode-switch">
            <button
              className={mode === "focus" ? "active" : ""}
              onClick={() => selectMode("focus")}
            >
              Focus
            </button>
            <button
              className={mode === "break" ? "active" : ""}
              onClick={() => selectMode("break")}
            >
              Break
            </button>
          </div>

          <div className="timer-ring">
            <svg viewBox="0 0 220 220" aria-hidden="true">
              <circle className="timer-ring-track" cx="110" cy="110" r="96" />
              <circle
                className="timer-ring-progress"
                cx="110"
                cy="110"
                r="96"
                style={{
                  strokeDasharray: `${2 * Math.PI * 96}`,
                  strokeDashoffset: `${2 * Math.PI * 96 * (1 - progress / 100)}`,
                }}
              />
            </svg>
            <div className="timer-display">
              <span>{mode === "focus" ? "FOCUS SESSION" : "REST SESSION"}</span>
              <strong style={{ color: "red", fontSize: "60px", display: "block", visibility: "visible" }}>
  TEST 25:00
</strong>
              <small>
                {running ? "STAY IN THE ZONE" : remaining === 0 ? "SESSION COMPLETE" : "READY WHEN YOU ARE"}
              </small>
            </div>
          </div>

          <div className="timer-controls">
            <button className="timer-reset" onClick={resetTimer} title="Reset timer">
              ↺
            </button>
            <button className="timer-start" onClick={toggleTimer}>
              {running ? "Pause" : remaining === 0 ? "Start again" : "Start focus"}
            </button>
            <button
              className="timer-reset"
              onClick={() => selectMode(mode === "focus" ? "break" : "focus")}
              title="Switch session"
            >
              ⇄
            </button>
          </div>

          <div className="focus-presets">
            <span>QUICK PRESETS</span>
            <div>
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  className={
                    focusMinutes === preset.focus && breakMinutes === preset.break
                      ? "selected"
                      : ""
                  }
                  onClick={() => selectPreset(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="focus-summary">
          <div className="focus-summary-top">
            <span className="eyebrow">YOUR FOCUS RECORD</span>
            <span className="focus-summary-icon">✦</span>
          </div>

          <div className="focus-stat">
            <span>SESSIONS TODAY</span>
            <strong>{todaySessions.length}</strong>
            <small>Completed focus sessions</small>
          </div>

          <div className="focus-stat">
            <span>FOCUS TIME TODAY</span>
            <strong>{todayFocusMinutes} <small>min</small></strong>
            <small>Time invested today</small>
          </div>

          <div className="focus-stat">
            <span>ALL-TIME FOCUS</span>
            <strong>{allFocusMinutes} <small>min</small></strong>
            <small>Total recorded focus time</small>
          </div>

          <div className="focus-quote">
            "You don't rise to the level of your goals. You fall to the level of your systems."
          </div>
        </div>
      </div>
    </section>
  );
}
