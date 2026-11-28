
import { useRef, useState } from "react";
import "./DataBackup.css";

const BACKUP_KEYS = [
  "discipline-habits",
  "discipline-focus-sessions",
  "discipline-daily-goals",
  "discipline-daily-reflections",
  "discipline-notifications",
  "discipline-reminders",
  "discipline-user-profile",
  "discipline-personal-targets",
  "discipline-app-settings",
];

function DataBackup() {
  const fileInput = useRef(null);
  const [message, setMessage] = useState("");
  const [backupDate, setBackupDate] = useState("");

  const exportBackup = () => {
    const backup = {
      app: "DISCIPLINE 2.0",
      version: 1,
      createdAt: new Date().toISOString(),
      data: {},
    };

    BACKUP_KEYS.forEach((key) => {
      const value = localStorage.getItem(key);

      if (value !== null) {
        backup.data[key] = value;
      }
    });

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `discipline-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    link.click();
    URL.revokeObjectURL(url);

    setMessage("Your backup has been downloaded successfully.");
  };

  const importBackup = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const backup = JSON.parse(reader.result);

        if (
          backup.app !== "DISCIPLINE 2.0" ||
          !backup.data ||
          typeof backup.data !== "object" ||
          Array.isArray(backup.data)
        ) {
          throw new Error("Invalid backup file.");
        }

        const validEntries = Object.entries(backup.data).filter(
          ([key, value]) =>
            BACKUP_KEYS.includes(key) && typeof value === "string"
        );

        if (validEntries.length === 0) {
          throw new Error("No valid app data found in this backup.");
        }

        const confirmed = window.confirm(
          "Restoring this backup will replace your current saved data for the included sections. Continue?"
        );

        if (!confirmed) return;

        validEntries.forEach(([key, value]) => {
          localStorage.setItem(key, value);
        });

        setBackupDate(backup.createdAt || "");
        setMessage(
          "Backup restored successfully! Refresh the app to see your restored data."
        );
      } catch (error) {
        setMessage(error.message || "Could not restore this backup.");
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      setMessage("Could not read the selected backup file.");
      event.target.value = "";
    };

    reader.readAsText(file);
  };

  return (
    <section className="data-backup">
      <div className="backup-heading">
        <span className="backup-icon">✦</span>
        <div>
          <h2>Data Backup & Restore</h2>
          <p>Keep your discipline journey safe.</p>
        </div>
      </div>

      <div className="backup-actions">
        <div className="backup-card">
          <h3>Export Backup</h3>
          <p>Download your saved app data as a backup file.</p>
          <button onClick={exportBackup}>
            Download Backup
          </button>
        </div>

        <div className="backup-card">
          <h3>Restore Backup</h3>
          <p>Restore your saved data from a previous backup.</p>
          <button onClick={() => fileInput.current?.click()}>
            Choose Backup File
          </button>

          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            onChange={importBackup}
            hidden
          />
        </div>
      </div>

      {message && <p className="backup-message">{message}</p>}

      {backupDate && (
        <p className="backup-date">
          Backup created: {new Date(backupDate).toLocaleString()}
        </p>
      )}

      <p className="backup-warning">
        Keep your downloaded backup file somewhere safe. Restoring replaces
        the saved data for the sections included in that file.
      </p>
    </section>
  );
}

export default DataBackup;
