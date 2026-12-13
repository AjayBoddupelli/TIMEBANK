import { useEffect, useState } from "react";
import API from "./services/api";
import { BookOpen, Plus, Trash2 } from "lucide-react";

function MySkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Programming",
    skill_type: "TEACH",
  });

  // Fetch my skills
  const fetchSkills = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("skills/?mine=true");

      setSkills(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error(err);
      setError("Unable to load your skills.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add new skill
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      await API.post("skills/", form);

      setMessage("Skill added successfully!");

      setForm({
        name: "",
        description: "",
        category: "Programming",
        skill_type: "TEACH",
      });

      fetchSkills();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Unable to add skill."
      );
    }
  };

  // Delete skill
  const deleteSkill = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`skills/${id}/`);

      setMessage("Skill deleted successfully!");

      fetchSkills();
    } catch (err) {
      console.error(err);
      setError("Unable to delete skill.");
    }
  };

  return (
    <div className="my-skills-container">
      <div className="my-skills-heading">
        <div>
          <h2>My Skills</h2>
          <p>Share your knowledge and discover new learning opportunities.</p>
        </div>
      </div>

      {/* Add Skill Form */}
      <div className="add-skill-card">
        <h3>
          <Plus size={20} />
          Add a New Skill
        </h3>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Skill name (e.g. Python Programming)"
            value={form.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Describe your skill..."
            value={form.description}
            onChange={handleChange}
            required
          />

          <div className="skill-form-row">
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="Programming">Programming</option>
              <option value="Design">Design</option>
              <option value="Communication">Communication</option>
              <option value="Marketing">Marketing</option>
              <option value="Education">Education</option>
              <option value="Other">Other</option>
            </select>

            <select
              name="skill_type"
              value={form.skill_type}
              onChange={handleChange}
            >
              <option value="TEACH">I can Teach</option>
              <option value="LEARN">I want to Learn</option>
            </select>
          </div>

          <button type="submit" className="primary-button">
            <Plus size={17} />
            Add Skill
          </button>
        </form>
      </div>

      {/* Messages */}
      {message && (
        <div className="explore-message">{message}</div>
      )}

      {error && (
        <div className="auth-error">{error}</div>
      )}

      {/* My Skills List */}
      <div className="my-skills-list">
        <h3>My Listed Skills</h3>

        {loading ? (
          <p>Loading your skills...</p>
        ) : skills.length === 0 ? (
          <div className="placeholder-card">
            <BookOpen size={35} />
            <h3>No skills added yet</h3>
            <p>Add your first skill using the form above.</p>
          </div>
        ) : (
          <div className="skills-grid">
            {skills.map((skill) => (
              <div className="skill-card" key={skill.id}>
                <div className="skill-card-icon">
                  <BookOpen size={25} />
                </div>

                <h3>{skill.name}</h3>

                <p>{skill.description}</p>

                <div className="skill-category">
                  {skill.category}
                </div>

                <div className="skill-type">
                  {skill.skill_type === "TEACH"
                    ? "I can Teach"
                    : "I want to Learn"}
                </div>

                <button
                  className="delete-skill-button"
                  onClick={() => deleteSkill(skill.id)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MySkills;