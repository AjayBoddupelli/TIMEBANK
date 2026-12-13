import { useEffect, useState } from "react";
import API from "./services/api";
import { Star, Send, RefreshCw, MessageSquare } from "lucide-react";

function Reviews() {
    const [sessions, setSessions] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [username, setUsername] = useState("");

    const [selectedSession, setSelectedSession] = useState("");
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [sessionResponse, reviewResponse, profileResponse] =
                await Promise.all([
                    API.get("learning-sessions/"),
                    API.get("reviews/"),
                    API.get("accounts/profile/")
                ]);

            const sessionData = Array.isArray(sessionResponse.data)
                ? sessionResponse.data
                : sessionResponse.data.results || [];

            const reviewData = Array.isArray(reviewResponse.data)
                ? reviewResponse.data
                : reviewResponse.data.results || [];

            setSessions(sessionData);
            setReviews(reviewData);
            setUsername(profileResponse.data.username || "");

        } catch (err) {
            console.error(err);
            setError("Unable to load reviews. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const eligibleSessions = sessions.filter(
        (session) => session.status === "completed"
    );

    const alreadyReviewed = (sessionId) => {
        return reviews.some(
            (review) =>
                review.learning_session === sessionId &&
                review.reviewer_username === username
        );
    };

    const availableSessions = eligibleSessions.filter(
        (session) => !alreadyReviewed(session.id)
    );

    const submitReview = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setMessage("");

            if (!selectedSession) {
                setError("Please select a completed learning session.");
                return;
            }

            await API.post("reviews/", {
                learning_session: Number(selectedSession),
                rating: Number(rating),
                comment: comment
            });

            setMessage("Review submitted successfully!");

            setSelectedSession("");
            setRating(5);
            setComment("");

            await fetchData();

        } catch (err) {
            console.error(err);

            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : JSON.stringify(data || "Unable to submit review.")
            );
        }
    };

    if (loading) {
        return <p>Loading reviews...</p>;
    }

    return (
        <div className="reviews-container">

            <div className="reviews-heading">
                <div>
                    <h2>Reviews & Ratings</h2>
                    <p>Share your learning experience with others.</p>
                </div>

                <button
                    className="reviews-refresh"
                    onClick={fetchData}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {message && (
                <div className="reviews-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="reviews-error">
                    {error}
                </div>
            )}

            <div className="review-form-card">

                <h3>
                    <MessageSquare size={20} />
                    Write a Review
                </h3>

                <form onSubmit={submitReview}>

                    <label>Completed Learning Session</label>

                    <select
                        value={selectedSession}
                        onChange={(e) => setSelectedSession(e.target.value)}
                        required
                    >
                        <option value="">
                            Select a completed session
                        </option>

                        {availableSessions.map((session) => (
                            <option
                                key={session.id}
                                value={session.id}
                            >
                                {session.skill_name} - Session #{session.id}
                            </option>
                        ))}
                    </select>

                    {availableSessions.length === 0 && (
                        <p className="reviews-hint">
                            No completed sessions available for review.
                        </p>
                    )}

                    <label>Your Rating</label>

                    <div className="rating-stars">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                type="button"
                                key={value}
                                onClick={() => setRating(value)}
                                className={
                                    value <= rating
                                        ? "rating-star active"
                                        : "rating-star"
                                }
                                aria-label={`${value} stars`}
                            >
                                <Star
                                    size={28}
                                    fill={value <= rating ? "currentColor" : "none"}
                                />
                            </button>
                        ))}
                    </div>

                    <p className="rating-text">
                        {rating} out of 5 stars
                    </p>

                    <label>Your Comment</label>

                    <textarea
                        rows="4"
                        placeholder="Write your experience..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />

                    <button
                        type="submit"
                        className="review-submit"
                        disabled={availableSessions.length === 0}
                    >
                        <Send size={17} />
                        Submit Review
                    </button>

                </form>
            </div>

            <div className="reviews-list-heading">
                <h3>Reviews Received</h3>
                <span>{reviews.length} Reviews</span>
            </div>

            {reviews.length === 0 ? (
                <div className="reviews-empty">
                    <Star size={35} />
                    <h3>No Reviews Yet</h3>
                    <p>You haven't received any reviews.</p>
                </div>
            ) : (
                <div className="reviews-grid">

                    {reviews.map((review) => (
                        <div
                            className="review-card"
                            key={review.id}
                        >

                            <div className="review-card-heading">
                                <h3>{review.reviewer_username}</h3>

                                <span>
                                    {review.rating}/5
                                </span>
                            </div>

                            <div className="review-display-stars">
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <Star
                                        key={value}
                                        size={17}
                                        fill={
                                            value <= review.rating
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />
                                ))}
                            </div>

                            <p>{review.comment || "No comment provided."}</p>

                            <small>
                                {new Date(review.created_at).toLocaleDateString()}
                            </small>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Reviews;