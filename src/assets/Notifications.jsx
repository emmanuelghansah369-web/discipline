
import { useEffect, useState } from "react";
import "./Notifications.css";

function Notifications() {
  const [enabled, setEnabled] = useState(
    localStorage.getItem("discipline-notifications") !== "false"
  );

  const [reminders, setReminders] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("discipline-reminders") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [habit, setHabit] = useState("");
  const [time, setTime] = useState("08:00");
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("discipline-notifications", String(enabled));
  }, [enabled]);

  useEffect(() => {
    localStorage.setItem("discipline-reminders", JSON.stringify(reminders));
  }, [reminders]);

useEffect(() => {
  const checkReminders = () => {
    const appSettings = JSON.parse(
  localStorage.getItem("discipline-app-settings") || "{}"
);

if (appSettings.notifications === false) {
  return;
}
    if (
      !enabled ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    const now = new Date();
    const currentTime = [
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
    ].join(":");

    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    reminders.forEach((reminder) => {
      const firedKey = `discipline-fired-${today}-${reminder.id}`;

      if (
        reminder.active &&
        reminder.time === currentTime &&
        !localStorage.getItem(firedKey)
      ) {
        new Notification("Discipline 2.0", {
          body: `Time for: ${reminder.habit}. Stay disciplined!`,
        });

        localStorage.setItem(firedKey, "true");
      }
    });
  };

  checkReminders();

  const interval = setInterval(checkReminders, 15000);

  return () => clearInterval(interval);
}, [enabled, reminders]);


  const requestPermission = async () => {
    if (!("Notification" in window)) {
      setMessage("Your browser does not support notifications.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setEnabled(true);
      setMessage("Browser notifications enabled!");
      new Notification("Discipline 2.0", {
        body: "Your reminders are ready. Stay disciplined!",
      });
    } else {
      setMessage("Notification permission was not granted.");
    }
  };

  const addReminder = (event) => {
    event.preventDefault();

    if (!habit.trim()) {
      setMessage("Please enter a reminder name.");
      return;
    }

    setReminders((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random()}`,
        habit: habit.trim(),
        time,
        active: true,
      },
    ]);

    setHabit("");
    setMessage("Reminder added successfully.");
  };

  const toggleReminder = (id) => {
    setReminders((previous) =>
      previous.map((reminder) =>
        reminder.id === id
          ? { ...reminder, active: !reminder.active }
          : reminder
      )
    );
  };

  const deleteReminder = (id) => {
    setReminders((previous) =>
      previous.filter((reminder) => reminder.id !== id)
    );
  };

  return (
    <section className="notifications-section" id="notifications">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">STAY ACCOUNTABLE</span>
          <h2>Notifications & Reminders</h2>
          <p>Build consistency by reminding yourself what matters.</p>
        </div>
      </div>

      <div className="notification-settings">
        <div>
          <h3>Browser Notifications</h3>
          <p>Allow Discipline 2.0 to send browser notifications.</p>
        </div>

        <button
          className="notification-permission-btn"
          type="button"
          onClick={requestPermission}
        >
          Enable Notifications
        </button>
      </div>

      <div className="reminders-panel">
        <h3>Your Daily Reminders</h3>

        <form className="reminder-form" onSubmit={addReminder}>
          <input
            type="text"
            placeholder="e.g. Study, Exercise, Coding..."
            value={habit}
            onChange={(event) => setHabit(event.target.value)}
          />

          <input
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
          />

          <button type="submit">Add Reminder</button>
        </form>

        {message && <p className="notification-message">{message}</p>}

        <div className="reminder-list">
          {reminders.length === 0 ? (
            <p className="empty-reminders">
              No reminders yet. Add your first reminder above.
            </p>
          ) : (
            reminders.map((reminder) => (
              <div className="reminder-item" key={reminder.id}>
                <div>
                  <strong>{reminder.habit}</strong>
                  <span>{reminder.time}</span>
                </div>

                <div className="reminder-actions">
                  <button
                    type="button"
                    onClick={() => toggleReminder(reminder.id)}
                  >
                    {reminder.active ? "On" : "Off"}
                  </button>

                  <button
                    type="button"
                    className="delete-reminder"
                    onClick={() => deleteReminder(reminder.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default Notifications;
