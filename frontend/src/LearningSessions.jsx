import { useEffect, useState } from "react";
import API from "./services/api";
import {
    Calendar,
    Clock,
    Video,
    CheckCircle,
    RefreshCw,
    PlusCircle
} from "lucide-react";

function LearningSessions() {

    const [sessions, setSessions] = useState([]);
    const [exchanges, setExchanges] = useState([]);
    const [username, setUsername] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        exchange_request: "",
        scheduled_at: "",
        duration_minutes: 60,
        meeting_link: ""
    });

    const getList = (data) => {
        if (Array.isArray(data)) return data;
        return data?.results || [];
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [sessionResponse, exchangeResponse, profileResponse] =
                await Promise.all([
                    API.get("learning-sessions/"),
                    API.get("exchanges/"),
                    API.get("accounts/profile/")
                ]);

            setSessions(getList(sessionResponse.data));
            setExchanges(getList(exchangeResponse.data));
            setUsername(profileResponse.data.username || "");

        } catch (err) {
            console.error(err);
            setError("Unable to load learning sessions.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const acceptedExchanges = exchanges.filter(
        (exchange) => exchange.status === "accepted"
    );

    const availableExchanges = acceptedExchanges.filter(
        (exchange) =>
            !sessions.some(
                (session) =>
                    session.exchange_request === exchange.id &&
                    session.status === "scheduled"
            )
    );

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const scheduleSession = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setMessage("");

            await API.post("learning-sessions/", {
                exchange_request: Number(form.exchange_request),
                scheduled_at: new Date(form.scheduled_at).toISOString(),
                duration_minutes: Number(form.duration_minutes),
                meeting_link: form.meeting_link
            });

            setMessage("Learning session scheduled successfully!");

            setForm({
                exchange_request: "",
                scheduled_at: "",
                duration_minutes: 60,
                meeting_link: ""
            });

            await fetchData();

        } catch (err) {
            console.error(err);

            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : JSON.stringify(data || "Unable to schedule session.")
            );
        }
    };

    const confirmSession = async (sessionId) => {
        try {
            setError("");
            setMessage("");

            await API.post(
                `learning-sessions/${sessionId}/confirm/`
            );

            setMessage("Your confirmation was submitted successfully!");

            await fetchData();

        } catch (err) {
            console.error(err);

            const data = err.response?.data;

            setError(
                data?.error ||
                JSON.stringify(data || "Unable to confirm session.")
            );
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    if (loading) {
        return <p>Loading learning sessions...</p>;
    }

    return (
        <div className="learning-container">

            <div className="learning-heading">
                <div>
                    <h2>Learning Sessions</h2>
                    <p>Schedule and manage your learning sessions.</p>
                </div>

                <button
                    className="learning-refresh"
                    onClick={fetchData}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {message && (
                <div className="learning-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="learning-error">
                    {error}
                </div>
            )}

            <div className="learning-form-card">

                <h3>
                    <PlusCircle size={20} />
                    Schedule New Session
                </h3>

                <form onSubmit={scheduleSession}>

                    <label>Accepted Exchange</label>

                    <select
                        name="exchange_request"
                        value={form.exchange_request}
                        onChange={handleChange}
                        required
                    >
                        <option value="">
                            Select an accepted exchange
                        </option>

                        {availableExchanges.map((exchange) => (
                            <option
                                key={exchange.id}
                                value={exchange.id}
                            >
                                {exchange.skill_name} -
                                {exchange.requester_username} /
                                {exchange.recipient_username}
                            </option>
                        ))}
                    </select>

                    <label>Session Date and Time</label>

                    <input
                        type="datetime-local"
                        name="scheduled_at"
                        value={form.scheduled_at}
                        onChange={handleChange}
                        required
                    />

                    <label>Duration (Minutes)</label>

                    <input
                        type="number"
                        name="duration_minutes"
                        min="1"
                        value={form.duration_minutes}
                        onChange={handleChange}
                        required
                    />

                    <label>Meeting Link</label>

                    <input
                        type="url"
                        name="meeting_link"
                        placeholder="https://meet.google.com/..."
                        value={form.meeting_link}
                        onChange={handleChange}
                    />

                    <button
                        type="submit"
                        className="learning-submit"
                        disabled={availableExchanges.length === 0}
                    >
                        Schedule Session
                    </button>

                </form>
            </div>

            <h3>My Learning Sessions</h3>

            <div className="learning-grid">

                {sessions.length === 0 ? (
                    <p>No learning sessions available.</p>
                ) : (

                    sessions.map((session) => {

                        const isRequester =
                            session.requester_username === username;

                        const isConfirmed = isRequester
                            ? session.requester_confirmed
                            : session.recipient_confirmed;

                        return (
                            <div
                                className="learning-session-card"
                                key={session.id}
                            >

                                <h3>{session.skill_name}</h3>

                                <p>
                                    Session ID: #{session.id}
                                </p>

                                <p>
                                    Teacher: {session.recipient_username}
                                </p>

                                <p>
                                    Learner: {session.requester_username}
                                </p>

                                <p>
                                    <Calendar size={16} />
                                    {formatDate(session.scheduled_at)}
                                </p>

                                <p>
                                    <Clock size={16} />
                                    {session.duration_minutes} minutes
                                </p>

                                <p>
                                    Status: {session.status}
                                </p>

                                {session.meeting_link && (
                                    <a
                                        href={session.meeting_link}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <Video size={16} />
                                        Join Meeting
                                    </a>
                                )}

                                <p>
                                    Learner: {session.requester_confirmed
                                        ? "Confirmed"
                                        : "Waiting"}
                                </p>

                                <p>
                                    Teacher: {session.recipient_confirmed
                                        ? "Confirmed"
                                        : "Waiting"}
                                </p>

                                {session.status === "scheduled" && (
                                    <button
                                        onClick={() =>
                                            confirmSession(session.id)
                                        }
                                        disabled={isConfirmed}
                                        className="learning-confirm-button"
                                    >
                                        <CheckCircle size={17} />
                                        {isConfirmed
                                            ? "You Confirmed"
                                            : "Confirm Session"}
                                    </button>
                                )}

                            </div>
                        );
                    })
                )}

            </div>

        </div>
    );
}

export default LearningSessions;