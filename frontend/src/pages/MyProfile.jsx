import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  BookOpen,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const STUDENT_ID = 1;

function MyProfile() {
  const [profile, setProfile] = useState({
    name: "",
    preferred_format: "Video",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const response = await fetch(`/api/students/${STUDENT_ID}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load profile.");
      }

      setProfile({
        name: data.student.name,
        preferred_format: data.student.preferred_format,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSave(event) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/students/${STUDENT_ID}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      setMessage("Your profile was updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading student profile...</p>;
  }

  return (
    <div className="profile-page">
      <div className="panel profile-panel">
        <div className="panel-heading">
          <div>
            <h3>
              <UserRound size={19} />
              My Learning Profile
            </h3>
            <p>Manage your student information and learning preferences.</p>
          </div>
        </div>

        <div className="profile-avatar profile-avatar-styled">
          <UserRound size={38} />
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="profile-name">Student name</label>
            <div className="profile-input">
              <UserRound size={17} />
              <input
                id="profile-name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="profile-format">
              Preferred learning format
            </label>
            <div className="profile-input">
              <BookOpen size={17} />
              <select
                id="profile-format"
                name="preferred_format"
                value={profile.preferred_format}
                onChange={handleChange}
              >
                <option value="Video">Video lessons</option>
                <option value="Reading">Reading materials</option>
                <option value="Practical">Practical exercises</option>
              </select>
            </div>
          </div>

          {message && (
            <p className="profile-success">
              <CheckCircle2 size={17} />
              {message}
            </p>
          )}

          {error && (
            <p className="profile-error">
              <AlertCircle size={17} />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="profile-save-button"
            disabled={saving} >
           
           {saving ? (
            <LoaderCircle size={17} />
           ) : (
             <Save size={17} />
           )}
           {saving ? "Saving..." : "Save Changes"}
        </button>
        </form>
      </div>
    </div>
  );
}

export default MyProfile;