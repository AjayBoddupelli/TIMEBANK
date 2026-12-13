import { useEffect, useState } from "react";
import API from "./services/api";
import { Send, Inbox, CheckCircle, XCircle, RefreshCw } from "lucide-react";

function ExchangeRequests() {
    const [exchanges, setExchanges] = useState([]);
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [skillId, setSkillId] = useState("");
    const [requestMessage, setRequestMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Load exchange requests
    const fetchExchanges = async () => {
        try {
            setLoading(true);
            setError("");

            const [exchangeResponse, profileResponse] = await Promise.all([
                API.get("exchanges/"),
                API.get("accounts/profile/")
            ]);

            setExchanges(exchangeResponse.data);
            setUsername(profileResponse.data.username);

        } catch (err) {
            console.error("Exchange loading error:", err);
            setError("Unable to load exchange requests.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExchanges();
    }, []);

    // Send exchange request
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!skillId.trim()) {
            setMessage("Please enter a valid Skill ID.");
            return;
        }

        try {
            setSubmitting(true);
            setMessage("");

            await API.post("exchanges/", {
                skill: Number(skillId),
                message: requestMessage
            });

            setMessage("Exchange request sent successfully!");

            setSkillId("");
            setRequestMessage("");

            fetchExchanges();

        } catch (err) {
            console.error("Request creation error:", err);

            const errorData = err.response?.data;

            setMessage(
                typeof errorData === "string"
                    ? errorData
                    : JSON.stringify(errorData || "Unable to send request.")
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Accept or reject request
    const handleResponse = async (id, status) => {
        try {
            await API.patch(`exchanges/${id}/respond/`, {
                status: status
            });

            setMessage(`Request ${status} successfully!`);

            fetchExchanges();

        } catch (err) {
            console.error("Exchange response error:", err);

            setMessage(
                JSON.stringify(
                    err.response?.data || "Unable to update request."
                )
            );
        }
    };

    const sentRequests = exchanges.filter(
        (item) => item.requester_username === username
    );

    const receivedRequests = exchanges.filter(
        (item) => item.recipient_username === username
    );

    const getStatusClass = (status) => {
        return `exchange-status ${status}`;
    };

    if (loading) {
        return <div className="exchange-container">Loading exchange requests...</div>;
    }

    return (
        <div className="exchange-container">

            <div className="exchange-header">
                <div>
                    <h2>Skill Exchange Requests</h2>
                    <p>Connect with people and exchange your knowledge.</p>
                </div>

                <button
                    className="exchange-refresh"
                    onClick={fetchExchanges}
                >
                    <RefreshCw size={18} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="auth-error">{error}</div>
            )}

            {message && (
                <div className="exchange-message">{message}</div>
            )}

            {/* Create Request */}
            <div className="exchange-form-card">

                <h3>
                    <Send size={20} />
                    Send New Request
                </h3>

                <form onSubmit={handleSubmit}>

                    <label>Skill ID</label>

                    <input
                        type="number"
                        min="1"
                        placeholder="Enter the Skill ID"
                        value={skillId}
                        onChange={(e) => setSkillId(e.target.value)}
                        required
                    />

                    <label>Message</label>

                    <textarea
                        placeholder="Write a message to the skill owner..."
                        value={requestMessage}
                        onChange={(e) => setRequestMessage(e.target.value)}
                        rows="4"
                    />

                    <button
                        type="submit"
                        className="exchange-submit"
                        disabled={submitting}
                    >
                        {submitting ? "Sending..." : "Send Request"}
                    </button>

                </form>

            </div>

            {/* Sent Requests */}
            <div className="exchange-section">

                <h3>
                    <Send size={20} />
                    Sent Requests ({sentRequests.length})
                </h3>

                {sentRequests.length === 0 ? (
                    <p className="exchange-empty">
                        You haven't sent any exchange requests yet.
                    </p>
                ) : (

                    sentRequests.map((item) => (

                        <div className="exchange-card" key={item.id}>

                            <div className="exchange-card-info">

                                <h4>{item.skill_name}</h4>

                                <p>
                                    Recipient: {item.recipient_username}
                                </p>

                                <p>
                                    {item.message || "No message provided."}
                                </p>

                            </div>

                            <span className={getStatusClass(item.status)}>
                                {item.status}
                            </span>

                        </div>

                    ))

                )}

            </div>

            {/* Received Requests */}
            <div className="exchange-section">

                <h3>
                    <Inbox size={20} />
                    Received Requests ({receivedRequests.length})
                </h3>

                {receivedRequests.length === 0 ? (
                    <p className="exchange-empty">
                        You haven't received any requests yet.
                    </p>
                ) : (

                    receivedRequests.map((item) => (

                        <div className="exchange-card" key={item.id}>

                            <div className="exchange-card-info">

                                <h4>{item.skill_name}</h4>

                                <p>
                                    Requester: {item.requester_username}
                                </p>

                                <p>
                                    {item.message || "No message provided."}
                                </p>

                            </div>

                            <div className="exchange-actions">

                                <span className={getStatusClass(item.status)}>
                                    {item.status}
                                </span>

                                {item.status === "pending" && (

                                    <>
                                        <button
                                            className="exchange-accept"
                                            onClick={() =>
                                                handleResponse(item.id, "accepted")
                                            }
                                        >
                                            <CheckCircle size={16} />
                                            Accept
                                        </button>

                                        <button
                                            className="exchange-reject"
                                            onClick={() =>
                                                handleResponse(item.id, "rejected")
                                            }
                                        >
                                            <XCircle size={16} />
                                            Reject
                                        </button>
                                    </>

                                )}

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default ExchangeRequests;