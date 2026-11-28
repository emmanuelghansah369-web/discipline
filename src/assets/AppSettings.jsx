
import { useEffect, useState } from "react";
import "./AppSettings.css";

function AppSettings() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("discipline-app-settings");

    return saved
      ? JSON.parse(saved)
      : {
          theme: "dark",
          accent: "gold",
          notifications: true,
        };
  });

  useEffect(() => {
    localStorage.setItem(
      "discipline-app-settings",
      JSON.stringify(settings)
    );
  }, [settings]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
    document.documentElement.setAttribute("data-accent", settings.accent);
  }, [settings.theme, settings.accent]);

  const updateSetting = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <section className="app-settings-section" id="settings">
      <div className="settings-heading">
        <span className="section-eyebrow">MAKE IT YOURS</span>
        <h2>App Settings</h2>
        <p>Customise your DISCIPLINE 2.0 experience.</p>
      </div>

      <div className="settings-card">
        <div className="setting-item">
          <div>
            <h3>Appearance</h3>
            <p>Choose your preferred interface.</p>
          </div>

          <select
            value={settings.theme}
            onChange={(e) => updateSetting("theme", e.target.value)}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>

        <div className="setting-divider" />

        <div className="setting-item">
          <div>
            <h3>Accent Colour</h3>
            <p>Choose your preferred highlight colour.</p>
          </div>

          <select
            value={settings.accent}
            onChange={(e) => updateSetting("accent", e.target.value)}
          >
            <option value="gold">Gold</option>
            <option value="green">Green</option>
            <option value="blue">Blue</option>
            <option value="purple">Purple</option>
          </select>
        </div>

        <div className="setting-divider" />

        <div className="setting-item">
          <div>
            <h3>Notifications</h3>
            <p>Enable or disable app notification preferences.</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(e) =>
                updateSetting("notifications", e.target.checked)
              }
            />
            <span className="settings-slider" />
          </label>
        </div>

        <p className="settings-saved">
          <span>●</span> Settings saved automatically
        </p>
      </div>
    </section>
  );
}

export default AppSettings;
