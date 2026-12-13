import { useEffect, useState } from "react";
import API from "./services/api";
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";

function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const response = await API.get("wallet/");
        setWallet(response.data);
      } catch (err) {
        console.error(err);
        setError("Unable to load wallet. Please login again.");
      } finally {
        setLoading(false);
      }
    };

    fetchWallet();
  }, []);

  if (loading) return <p>Loading wallet...</p>;

  if (error) return <div className="auth-error">{error}</div>;

  if (!wallet) return <p>Wallet information unavailable.</p>;

  const earned = wallet.transactions
    .filter((item) => item.transaction_type === "EARNED")
    .reduce((total, item) => total + item.amount, 0);

  const spent = wallet.transactions
    .filter((item) => item.transaction_type === "SPENT")
    .reduce((total, item) => total + item.amount, 0);

  return (
    <div className="wallet-container">
      <h2>My Wallet</h2>
      <p>Manage your TIMEBANK credits.</p>

      <div className="wallet-cards">
        <div className="wallet-card">
          <Wallet size={30} />
          <h3>{wallet.balance}</h3>
          <p>Available Credits</p>
        </div>

        <div className="wallet-card">
          <TrendingUp size={30} />
          <h3>{earned}</h3>
          <p>Total Earned</p>
        </div>

        <div className="wallet-card">
          <TrendingDown size={30} />
          <h3>{spent}</h3>
          <p>Total Spent</p>
        </div>
      </div>

      <div className="wallet-history">
        <h3>Transaction History</h3>

        {wallet.transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          wallet.transactions.map((item) => (
            <div className="transaction-item" key={item.id}>
              <div>
                <strong>{item.description}</strong>
                <p>{new Date(item.created_at).toLocaleString()}</p>
              </div>

              <strong>
                {item.transaction_type === "EARNED" ? "+" : "-"}
                {item.amount} credits
              </strong>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default WalletPage;