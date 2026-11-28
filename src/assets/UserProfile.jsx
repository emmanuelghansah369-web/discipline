
import { useEffect, useState } from "react";
import "./UserProfile.css";

function UserProfile() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("discipline-user-profile");

    return saved
      ? JSON.parse(saved)
      : {
          name: "Manuel",
          mission: "Become disciplined, focused and financially independent.",
          goal: "Build a better version of myself every day.",
        };
  });

  useEffect(() => {
    localStorage.setItem("discipline-user-profile", JSON.stringify(profile));
  }, [profile]);

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <section className="profile-section" id="profile">
      <div className="profile-heading">
        <div>
          <span className="section-eyebrow">YOUR IDENTITY</span>
          <h2>Personal Profile</h2>
          <p>Define who you're becoming.</p>
        </div>
        <div className="profile-avatar">
          {profile.name.charAt(0).toUpperCase()}
        </div>
      </div>

      <div className="profile-card">
        <label>Your Name</label>
        <input
          value={profile.name}
          onChange={(e) => updateProfile("name", e.target.value)}
          placeholder="Enter your name"
        />

        <label>Your Mission</label>
        <textarea
          value={profile.mission}
          onChange={(e) => updateProfile("mission", e.target.value)}
          placeholder="What are you working towards?"
          rows={3}
        />

        <label>Your Main Goal</label>
        <textarea
          value={profile.goal}
          onChange={(e) => updateProfile("goal", e.target.value)}
          placeholder="What do you want to achieve?"
          rows={3}
        />

        <p className="profile-saved">Your changes are saved automatically.</p>
      </div>
    </section>
  );
}

export default UserProfile;
