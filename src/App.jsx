
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import FocusTimer from "./assets/FocusTimer";
import DailyGoals from "./assets/DailyGoals";
import ProductivityInsights from "./assets/ProductivityInsights";
import DashboardOverview from "./assets/DashboardOverview";
import Notifications from "./assets/Notifications";
import Achievements from "./assets/Achievements";
import UserProfile from "./assets/UserProfile";
import PersonalTargets from "./assets/PersonalTargets";
import AppSettings from "./assets/AppSettings";
import DataBackup from "./assets/DataBackup";

const STORAGE_KEY = "discipline-habits";

const starterHabits = [
  { id: 1, name: "Wake up early", category: "Personal", frequency: "Daily", days: [], time: "06:00", icon: "🌅", completedDates: [] },
  { id: 2, name: "Study", category: "Learning", frequency: "Daily", days: [], time: "09:00", icon: "📚", completedDates: [] },
  { id: 3, name: "Web development", category: "Career", frequency: "Daily", days: [], time: "14:00", icon: "💻", completedDates: [] },
  { id: 4, name: "Exercise", category: "Health", frequency: "Daily", days: [], time: "17:00", icon: "💪", completedDates: [] },
  { id: 5, name: "Read", category: "Learning", frequency: "Daily", days: [], time: "20:00", icon: "📖", completedDates: [] },
];

const categories = ["All", "Health", "Learning", "Career", "Personal", "Finance", "Other"];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const icons = ["🎯", "📚", "💻", "💪", "🌅", "📖", "🧠", "💧", "🙏", "💰", "🎨", "🏃"];

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function isScheduled(habit, date) {
  const day = weekdays[(date.getDay() + 6) % 7];

  if (habit.frequency === "Daily") return true;
  if (habit.frequency === "Weekdays") return !["Sat", "Sun"].includes(day);
  if (habit.frequency === "Weekends") return ["Sat", "Sun"].includes(day);
  if (habit.frequency === "Custom") return (habit.days || []).includes(day);

  return true;
}

function isDone(habit, key) {
  return (habit.completedDates || []).includes(key);
}

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return starterHabits;

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return starterHabits;

    return parsed.map((habit) => ({
      ...habit,
      completedDates: Array.isArray(habit.completedDates)
        ? habit.completedDates
        : habit.done
          ? [dateKey(new Date())]
          : [],
      days: Array.isArray(habit.days) ? habit.days : [],
    }));
  } catch {
    return starterHabits;
  }
}

function getStreak(habit) {
  const completed = new Set(habit.completedDates || []);
  let cursor = new Date();
  if (!completed.has(dateKey(cursor))) cursor = addDays(cursor, -1);

  let streak = 0;
  for (let i = 0; i < 5000; i++) {
    if (isScheduled(habit, cursor)) {
      if (!completed.has(dateKey(cursor))) break;
      streak++;
    }
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function getLongestStreak(habit) {
  const completed = new Set(habit.completedDates || []);
  if (!completed.size) return 0;

  const dates = [...completed].sort();
  let best = 0;
  let current = 0;
  let cursor = fromKey(dates[0]);
  const last = fromKey(dates[dates.length - 1]);

  while (cursor <= last) {
    if (isScheduled(habit, cursor)) {
      if (completed.has(dateKey(cursor))) {
        current++;
        best = Math.max(best, current);
      } else {
        current = 0;
      }
    }
    cursor = addDays(cursor, 1);
  }
  return best;
}

function monthLabel(date) {
  return date.toLocaleDateString("en", { month: "long", year: "numeric" });
}

function App() {
  const [habits, setHabits] = useState(loadHabits);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const emptyForm = {
    name: "",
    category: "Personal",
    frequency: "Daily",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    time: "08:00",
    icon: "🎯",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  const today = dateKey(new Date());
  const todayDate = new Date();
  const todayHabits = habits.filter((habit) => isScheduled(habit, todayDate));
  const todayCompleted = todayHabits.filter((habit) => isDone(habit, today)).length;
  const todayPercent = todayHabits.length
    ? Math.round((todayCompleted / todayHabits.length) * 100)
    : 0;

  const totalStreak = habits.reduce((max, habit) => Math.max(max, getStreak(habit)), 0);

  const filteredHabits = habits.filter(
    (habit) => activeCategory === "All" || habit.category === activeCategory
  );

  function toggleHabit(id, key = today) {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;
        const dates = new Set(habit.completedDates || []);
        if (dates.has(key)) dates.delete(key);
        else dates.add(key);
        return { ...habit, completedDates: [...dates].sort(), done: undefined };
      })
    );
  }

  function openNewHabit() {
    setEditingId(null);
    setForm(emptyForm);
    setShowEditor(true);
  }

  function openEditHabit(habit) {
    setEditingId(habit.id);
    setForm({
      name: habit.name,
      category: habit.category,
      frequency: habit.frequency,
      days: habit.days || [],
      time: habit.time || "08:00",
      icon: habit.icon || "🎯",
    });
    setShowEditor(true);
  }

  function saveHabit(event) {
    event.preventDefault();
    if (!form.name.trim()) return;

    if (editingId !== null) {
      setHabits((current) =>
        current.map((habit) =>
          habit.id === editingId ? { ...habit, ...form, name: form.name.trim() } : habit
        )
      );
    } else {
      setHabits((current) => [
        ...current,
        {
          ...form,
          id: Date.now(),
          name: form.name.trim(),
          completedDates: [],
        },
      ]);
    }

    setShowEditor(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function deleteHabit(id) {
    if (!window.confirm("Delete this habit and its progress history?")) return;
    setHabits((current) => current.filter((habit) => habit.id !== id));
  }

  function changeMonth(amount) {
    setCalendarMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + amount, 1)
    );
  }

  const monthStats = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let scheduled = 0;
    let completed = 0;
    let bestDay = null;
    let bestDayPercent = -1;
    let totalCompletionDays = 0;

    const dailyData = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const scheduledHabits = habits.filter((habit) => isScheduled(habit, date));
      const doneCount = scheduledHabits.filter((habit) => isDone(habit, key)).length;
      const dayPercent = scheduledHabits.length
        ? Math.round((doneCount / scheduledHabits.length) * 100)
        : 0;

      scheduled += scheduledHabits.length;
      completed += doneCount;

      if (scheduledHabits.length > 0) {
        totalCompletionDays++;
        if (dayPercent > bestDayPercent) {
          bestDayPercent = dayPercent;
          bestDay = { date, percent: dayPercent, done: doneCount, total: scheduledHabits.length };
        }
      }

      dailyData.push({ date, key, done: doneCount, total: scheduledHabits.length, percent: dayPercent });
    }

    return {
      scheduled,
      completed,
      percent: scheduled ? Math.round((completed / scheduled) * 100) : 0,
      bestDay,
      totalCompletionDays,
      dailyData,
    };
  }, [habits, calendarMonth]);

  const selectedDayHabits = habits.filter((habit) =>
    isScheduled(habit, fromKey(selectedDate))
  );
  const selectedDayCompleted = selectedDayHabits.filter((habit) =>
    isDone(habit, selectedDate)
  ).length;

  const habitReports = habits.map((habit) => {
    let scheduled = 0;
    let completed = 0;

    monthStats.dailyData.forEach((day) => {
      if (isScheduled(habit, day.date)) {
        scheduled++;
        if (isDone(habit, day.key)) completed++;
      }
    });

    return {
      ...habit,
      scheduled,
      completed,
      percent: scheduled ? Math.round((completed / scheduled) * 100) : 0,
      longestStreak: getLongestStreak(habit),
    };
  });

  const longestPersonalStreak = habitReports.reduce(
    (best, habit) => Math.max(best, habit.longestStreak),
    0
  );

  const bestHabit = [...habitReports].sort((a, b) => b.percent - a.percent)[0];

  const calendarStart = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  );
  const mondayOffset = (calendarStart.getDay() + 6) % 7;
  const calendarCells = [
    ...Array(mondayOffset).fill(null),
    ...monthStats.dailyData,
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">D.</span>
          <div>
            <strong>DISCIPLINE</strong>
            <small>YOUR LIFE. YOUR RULES.</small>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <a className="nav-item active" href="#dashboard">◈ <span>Dashboard</span></a>
        <a className="nav-item" href="#calendar">▦ <span>Activity calendar</span></a>
        <a className="nav-item" href="#analytics">◷ <span>Analytics</span></a>
<a className="nav-item" href="#goals">◎ <span>Daily Goals</span></a>
<a className="nav-item" href="#achievements">
  🏆 <span>Achievements</span>
</a>
<a className="nav-item" href="#backup">
  💾 <span>Data Backup</span>
</a>

        <div className="sidebar-bottom">
          <span className="sidebar-label">YOUR STANDARD</span>
          <p>Small actions. Repeated daily. Extraordinary results.</p>
          <span className="sidebar-version">DISCIPLINE 2.0</span>
        </div>
      </aside>

      <main className="main" id="dashboard">
        <header className="topbar">
          <span className="topbar-date">
            {todayDate.toLocaleDateString("en", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}
          </span>
          <span className="topbar-status"><i /> SYSTEM ACTIVE</span>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">THE ONLY COMPETITION IS YOU</span>
            <h1>Build discipline.<br /><em>Become unstoppable.</em></h1>
            <p>Your future is shaped by what you do consistently.</p>
          </div>
          <div className="welcome-score">
            <span>TODAY'S SCORE</span>
            <strong>{todayPercent}%</strong>
            <small>{todayCompleted} of {todayHabits.length} completed</small>
          </div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span className="stat-label">TODAY'S PROGRESS</span>
            <strong>{todayCompleted}/{todayHabits.length}</strong>
            <small>Habits completed</small>
          </div>
          <div className="stat-card">
            <span className="stat-label">CURRENT BEST STREAK</span>
            <strong>{totalStreak} <small>days</small></strong>
            <small>Across your habits</small>
          </div>
          <div className="stat-card">
            <span className="stat-label">TOTAL HABITS</span>
            <strong>{habits.length}</strong>
            <small>Habits you're tracking</small>
          </div>
          <div className="stat-card">
            <span className="stat-label">MONTHLY COMPLETION</span>
            <strong>{monthStats.percent}%</strong>
            <small>{monthStats.completed} completed sessions</small>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel habits-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">DAILY EXECUTION</span>
                <h2>Your habits</h2>
              </div>
              <button className="create-habit-btn" onClick={openNewHabit}>+ Add habit</button>
            </div>

            <div className="habit-toolbar">
              <div className="filter-list">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={`filter-chip ${activeCategory === category ? "selected" : ""}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="habit-list">
              {filteredHabits.map((habit) => {
                const scheduledToday = isScheduled(habit, todayDate);
                const done = isDone(habit, today);

                return (
                  <div className={`habit ${done ? "completed" : ""}`} key={habit.id}>
                    <button
                      className={`habit-toggle ${done ? "checked" : ""}`}
                      onClick={() => toggleHabit(habit.id)}
                      disabled={!scheduledToday}
                      title={scheduledToday ? "Toggle today's completion" : "Not scheduled today"}
                    >
                      {done ? "✓" : ""}
                    </button>
                    <span className="habit-icon">{habit.icon}</span>
                    <div className="habit-info">
                      <strong>{habit.name}</strong>
                      <small>{habit.category} · {habit.time || "No time set"}</small>
                    </div>
                    <span className="habit-streak">🔥 {getStreak(habit)}</span>
                    <div className="habit-actions">
                      <button onClick={() => openEditHabit(habit)} title="Edit">✎</button>
                      <button onClick={() => deleteHabit(habit.id)} title="Delete">×</button>
                    </div>
                  </div>
                );
              })}
              {filteredHabits.length === 0 && (
                <div className="empty-habits">No habits in this category yet.</div>
              )}
            </div>
          </div>

          <div className="panel daily-reminder">
            <span className="eyebrow">A REMINDER</span>
            <div className="reminder-symbol">✦</div>
            <h2>Keep your promises to yourself.</h2>
            <p>You don't need to feel motivated. You need to show up, especially on the days you don't feel like it.</p>
            <div className="reminder-line" />
            <small>CONSISTENCY OVER INTENSITY</small>
          </div>
        </section>

        <section className="panel calendar-panel" id="calendar">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR HISTORY</span>
              <h2>Activity calendar</h2>
              <p className="panel-subtitle">Select any date to review your recorded progress.</p>
            </div>
            <div className="month-controls">
              <button onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
              <strong>{monthLabel(calendarMonth)}</strong>
              <button onClick={() => changeMonth(1)} aria-label="Next month">›</button>
            </div>
          </div>

          <div className="calendar-grid">
            {weekdays.map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
            {calendarCells.map((day, index) => (
              <div className="calendar-cell" key={day ? day.key : `blank-${index}`}>
                {day && (
                  <button
                    className={[
                      "calendar-day",
                      day.key === today ? "is-today" : "",
                      day.key === selectedDate ? "is-selected" : "",
                      day.total > 0 && day.done === day.total ? "is-complete" : "",
                      day.done > 0 && day.done < day.total ? "is-partial" : "",
                    ].join(" ")}
                    onClick={() => setSelectedDate(day.key)}
                    title={`${day.done} of ${day.total} habits completed`}
                  >
                    <span>{day.date.getDate()}</span>
                    {day.total > 0 && <i />}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="calendar-legend">
            <span><i className="legend-complete" /> All completed</span>
            <span><i className="legend-partial" /> Some completed</span>
            <span><i className="legend-empty" /> No completions</span>
          </div>

          <div className="selected-day-report">
            <div>
              <span className="eyebrow">SELECTED DAY</span>
              <h3>{fromKey(selectedDate).toLocaleDateString("en", {
                weekday: "long", day: "numeric", month: "long", year: "numeric",
              })}</h3>
              <p>{selectedDayCompleted} of {selectedDayHabits.length} scheduled habits completed</p>
            </div>
            <div className="selected-day-list">
              {selectedDayHabits.length ? selectedDayHabits.map((habit) => (
                <div className="selected-day-habit" key={habit.id}>
                  <span>{habit.icon} {habit.name}</span>
                  <span className={isDone(habit, selectedDate) ? "report-done" : "report-pending"}>
                    {isDone(habit, selectedDate) ? "Completed" : "Not completed"}
                  </span>
                </div>
              )) : <p>No habits were scheduled for this date.</p>}
            </div>
          </div>
        </section>

        <section className="analytics-section" id="analytics">
          <div className="section-heading">
            <span className="eyebrow">MEASURE YOUR GROWTH</span>
            <h2>Personal analytics</h2>
            <p>Use your history to understand your consistency.</p>
          </div>

          <div className="analytics-cards">
            <div className="panel analytics-card">
              <span className="stat-label">MONTHLY COMPLETION RATE</span>
              <strong>{monthStats.percent}%</strong>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${monthStats.percent}%` }} />
              </div>
              <small>{monthStats.completed} completed out of {monthStats.scheduled} scheduled habits</small>
            </div>
            <div className="panel analytics-card">
              <span className="stat-label">BEST DAY THIS MONTH</span>
              <strong>{monthStats.bestDay ? `${monthStats.bestDay.percent}%` : "—"}</strong>
              <small>
                {monthStats.bestDay
                  ? monthStats.bestDay.date.toLocaleDateString("en", { day: "numeric", month: "short" })
                  : "No scheduled habits this month"}
              </small>
            </div>
            <div className="panel analytics-card">
              <span className="stat-label">LONGEST PERSONAL STREAK</span>
              <strong>{longestPersonalStreak} <small>days</small></strong>
              <small>Your longest recorded scheduled-day streak</small>
            </div>
          </div>

          <div className="panel performance-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">MONTHLY REPORT</span>
                <h2>Habit performance</h2>
              </div>
              <span className="report-month">{monthLabel(calendarMonth)}</span>
            </div>

            {habitReports.length ? (
              <div className="performance-list">
                {habitReports.map((habit) => (
                  <div className="performance-row" key={habit.id}>
                    <div className="performance-name">
                      <span>{habit.icon}</span>
                      <div>
                        <strong>{habit.name}</strong>
                        <small>{habit.completed}/{habit.scheduled} completed</small>
                      </div>
                    </div>
                    <div className="performance-bar">
                      <div style={{ width: `${habit.percent}%` }} />
                    </div>
                    <strong className="performance-percent">{habit.percent}%</strong>
                    <span className="performance-record">Best streak: {habit.longestStreak}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-habits">Add a habit to start tracking performance.</p>
            )}
          </div>

          <div className="panel personal-record-panel">
            <span className="eyebrow">YOUR PERSONAL RECORDS</span>
            <h2>Progress is proof.</h2>
            <div className="record-items">
              <div>
                <span>Longest streak</span>
                <strong>{longestPersonalStreak} days</strong>
              </div>
              <div>
                <span>Best habit this month</span>
                <strong>{bestHabit ? bestHabit.name : "—"}</strong>
              </div>
              <div>
                <span>Days with scheduled habits</span>
                <strong>{monthStats.totalCompletionDays}</strong>
              </div>
            </div>
          </div>
        </section>
      

<DashboardOverview />

<FocusTimer />

<DailyGoals />

<ProductivityInsights />

<Notifications />

<Achievements />

<UserProfile />

<PersonalTargets />

<AppSettings />

<div id="backup">
  <DataBackup />
</div>
<footer className="app-footer">
  DISCIPLINE 2.0 · BUILT ONE DAY AT A TIME
</footer>

</main>
      {showEditor && (
        <div className="editor-overlay">
          <form className="habit-editor" onSubmit={saveHabit}>
            <div className="panel-heading">
              <div>
                <span className="eyebrow">BUILD YOUR ROUTINE</span>
                <h2>{editingId !== null ? "Edit habit" : "Create a habit"}</h2>
              </div>
              <button type="button" className="editor-close" onClick={() => setShowEditor(false)}>×</button>
            </div>

            <label>Habit name</label>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Learn JavaScript"
              required
              autoFocus
            />

            <div className="editor-row">
              <div>
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                >
                  {categories.filter((item) => item !== "All").map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Frequency</label>
                <select
                  value={form.frequency}
                  onChange={(event) => setForm({ ...form, frequency: event.target.value })}
                >
                  {["Daily", "Weekdays", "Weekends", "Custom"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            {form.frequency === "Custom" && (
              <>
                <label>Choose your days</label>
                <div className="weekday-picker">
                  {weekdays.map((day) => (
                    <button
                      type="button"
                      key={day}
                      className={form.days.includes(day) ? "selected" : ""}
                      onClick={() => setForm({
                        ...form,
                        days: form.days.includes(day)
                          ? form.days.filter((item) => item !== day)
                          : [...form.days, day],
                      })}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </>
            )}

            <label>Reminder time</label>
            <input
              type="time"
              value={form.time}
              onChange={(event) => setForm({ ...form, time: event.target.value })}
            />

            <label>Choose an icon</label>
            <div className="icon-picker">
              {icons.map((icon) => (
                <button
                  type="button"
                  key={icon}
                  className={form.icon === icon ? "selected" : ""}
                  onClick={() => setForm({ ...form, icon })}
                >
                  {icon}
                </button>
              ))}
            </div>

            <div className="editor-actions">
              <button type="button" onClick={() => setShowEditor(false)}>Cancel</button>
              <button type="submit" className="create-habit-btn">
                {editingId !== null ? "Save changes" : "Create habit"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
