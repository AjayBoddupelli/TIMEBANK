import { useEffect, useState } from "react";
import API from "./services/api";
import {
    Search,
    BookOpen,
    User,
    Send,
    X
} from "lucide-react";

function ExploreSkills() {
    const [skills, setSkills] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [selectedSkill, setSelectedSkill] = useState(null);
    const [requestMessage, setRequestMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [username, setUsername] = useState("");

    // Get current user
    useEffect(() => {
        API.get("accounts/profile/")
            .then(response => {
                setUsername(response.data.username);
            })
            .catch(error => {
                console.error("Profile error:", error);
            });
    }, []);

    // Fetch skills
    const fetchSkills = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("skills/", {
                params: {
                    search,
                    category,
                    skill_type: "TEACH",
                },
            });

            setSkills(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error(err);
            setError("Unable to load skills. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSkills();
    }, [search, category]);

    // Open request popup
    const openRequest = (skill) => {
        setSelectedSkill(skill);
        setRequestMessage(
            `I am interested in learning ${skill.name}.`
        );
        setMessage("");
    };

    // Send exchange request
    const sendRequest = async () => {
        if (!selectedSkill) return;

        try {
            setSubmitting(true);
            setMessage("");

            await API.post("exchanges/", {
                skill: selectedSkill.id,
                message: requestMessage,
            });

            setMessage(
                `Request sent successfully to ${selectedSkill.username}!`
            );

            setSelectedSkill(null);
            setRequestMessage("");

        } catch (err) {
            const data = err.response?.data;

            setMessage(
                data ? JSON.stringify(data) : "Unable to send request."
            );

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="explore-container">

            <div className="explore-heading">
                <div>
                    <h2>Explore Skills</h2>
                    <p>Discover skills and learn from other people.</p>
                </div>
            </div>

            {/* Search and Category */}
            <div className="explore-filters">

                <div className="search-box">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search skills..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Programming">Programming</option>
                    <option value="Design">Design</option>
                    <option value="Communication">Communication</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Education">Education</option>
                    <option value="Other">Other</option>
                </select>

            </div>

            {message && (
                <div className="explore-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="auth-error">{error}</div>
            )}

            {/* Skills */}
            {loading ? (
                <p>Loading skills...</p>

            ) : skills.length === 0 ? (

                <div className="placeholder-card">
                    <BookOpen size={35} />
                    <h3>No skills found</h3>
                    <p>Try another search or category.</p>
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

                            <div className="skill-teacher">
                                <User size={17} />
                                <span>{skill.username}</span>
                            </div>

                            {skill.username === username ? (

                                <button
                                    className="primary-button"
                                    disabled
                                >
                                    Your Skill
                                </button>

                            ) : (

                                <button
                                    className="primary-button"
                                    onClick={() => openRequest(skill)}
                                >
                                    <Send size={16} />
                                    Request Exchange
                                </button>

                            )}

                        </div>

                    ))}

                </div>
            )}

            {/* Request Popup */}
            {selectedSkill && (

                <div className="exchange-modal-overlay">

                    <div className="exchange-modal">

                        <button
                            className="exchange-modal-close"
                            onClick={() => setSelectedSkill(null)}
                        >
                            <X size={22} />
                        </button>

                        <h2>Request Skill Exchange</h2>

                        <p>
                            Skill: <strong>{selectedSkill.name}</strong>
                        </p>

                        <p>
                            Teacher: <strong>{selectedSkill.username}</strong>
                        </p>

                        <label>Write your message</label>

                        <textarea
                            rows="5"
                            value={requestMessage}
                            onChange={(e) =>
                                setRequestMessage(e.target.value)
                            }
                            placeholder="Write your request message..."
                        />

                        <button
                            className="primary-button"
                            onClick={sendRequest}
                            disabled={submitting || !requestMessage.trim()}
                        >
                            {submitting ? "Sending..." : "Send Request"}
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default ExploreSkills;