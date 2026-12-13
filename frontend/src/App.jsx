import Auth from "./Auth";
import { useState, useEffect } from "react";
import API from "./services/api";
import ExploreSkills from "./ExploreSkills";
import MySkillsPage from "./MySkills";
import WalletPage from "./Wallet";
import ExchangeRequests from "./ExchangeRequests";
import LearningSessions from "./LearningSessions";
import Reviews from "./Reviews";



import {
  Home,
  Search,
  BookOpen,
  Repeat,
  Calendar,
  Wallet,
  Star,
  Menu,
  Bell,
  User,
  LogOut,
} from "lucide-react";

import "./index.css";

function App() {
  // Authentication
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("accessToken"))
  );

  // Navigation
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(true);

  // Dashboard states
  const [walletBalance, setWalletBalance] = useState(0);
  const [mySkills, setMySkills] = useState(0);
  const [activeExchanges, setActiveExchanges] = useState(0);
  const [reviewsReceived, setReviewsReceived] = useState(0);
  const [username, setUsername] = useState("User");
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    if (!isLoggedIn) return;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setDashboardError("");

        const results = await Promise.all([
          API.get("wallet/"),
          API.get("skills/?mine=true"),
          API.get("exchanges/"),
          API.get("reviews/"),
          API.get("accounts/profile/"),
        ]);

        const walletData = results[0].data;
        const skillsData = results[1].data;
        const exchangesData = results[2].data;
        const reviewsData = results[3].data;
        const profileData = results[4].data;

        setWalletBalance(walletData.balance || 0);

        setMySkills(
          Array.isArray(skillsData) ? skillsData.length : 0
        );

        setActiveExchanges(
          Array.isArray(exchangesData)
            ? exchangesData.filter(
                (item) =>
                  item.status === "pending" ||
                  item.status === "accepted"
              ).length
            : 0
        );

        setReviewsReceived(
          Array.isArray(reviewsData) ? reviewsData.length : 0
        );

        setUsername(profileData.username || "User");

      } catch (error) {
        console.error("Dashboard API Error:", error);

        setDashboardError(
          "Unable to load dashboard data. Please check your backend connection."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isLoggedIn]);

  // Navigation menu
  const navigation = [
    { name: "Dashboard", icon: Home },
    { name: "Explore Skills", icon: Search },
    { name: "My Skills", icon: BookOpen },
    { name: "Exchanges", icon: Repeat },
    { name: "Learning Sessions", icon: Calendar },
    { name: "My Wallet", icon: Wallet },
    { name: "Reviews", icon: Star },
  ];

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setIsLoggedIn(false);
  };

  // Login page
  if (!isLoggedIn) {
    return <Auth onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? "" : "collapsed"}`}>

        <div className="logo">
          <span className="logo-icon">T</span>
          {menuOpen && <h2>TIMEBANK</h2>}
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activePage === item.name
                    ? "nav-item active"
                    : "nav-item"
                }
                onClick={() => setActivePage(item.name)}
                title={item.name}
              >
                <Icon size={20} />
                {menuOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          {menuOpen && <span>Logout</span>}
        </button>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={24} />
          </button>

          <div className="topbar-right">
            <Bell size={21} />

            <div className="profile">
              <User size={20} />
              <span>{username}</span>
            </div>
          </div>

        </header>

        {/* Page Content */}
        <section className="page-content">

          {/* Welcome Section */}
          <div className="welcome-section">

            <div>
              <h1>Welcome to TIMEBANK 👋</h1>
              <p>
                Exchange your skills. Share your knowledge. Grow together.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setActivePage("My Skills")}
            >
              + Add New Skill
            </button>

          </div>

          {/* API Error */}
          {dashboardError && (
            <div className="auth-error">
              {dashboardError}
            </div>
          )}

          <h2 className="section-title">{activePage}</h2>

          {/* Dashboard */}
          {activePage === "Dashboard" && (
            <>
              <div className="dashboard-grid">

                <div className="stat-card">
                  <span>💰</span>
                  <h3>{loading ? "..." : walletBalance}</h3>
                  <p>Available Credits</p>
                </div>

                <div className="stat-card">
                  <span>📚</span>
                  <h3>{loading ? "..." : mySkills}</h3>
                  <p>My Skills</p>
                </div>

                <div className="stat-card">
                  <span>🔄</span>
                  <h3>{loading ? "..." : activeExchanges}</h3>
                  <p>Active Exchanges</p>
                </div>

                <div className="stat-card">
                  <span>⭐</span>
                  <h3>{loading ? "..." : reviewsReceived}</h3>
                  <p>Reviews Received</p>
                </div>

              </div>

              {/* How TIMEBANK Works */}
              <div className="bottom-card">

                <h2>How TIMEBANK Works</h2>

                <div className="steps-grid">

                  <div>
                    <h3>01. Share Skills</h3>
                    <p>List the skills you can teach.</p>
                  </div>

                  <div>
                    <h3>02. Learn Skills</h3>
                    <p>Discover skills from other people.</p>
                  </div>

                  <div>
                    <h3>03. Exchange Time</h3>
                    <p>Earn and spend time credits.</p>
                  </div>

                </div>
              </div>
            </>
          )}

          {/* Explore Skills */}
          {activePage === "Explore Skills" && (
            <ExploreSkills />
          )}

          {/* My Skills */}
          {activePage === "My Skills" && (
            <MySkillsPage />
          )}

          {/* my wallet */}
          {activePage === "My Wallet" && (
            <WalletPage />
          )}

          {/* ExchangeRequests*/}

          {activePage === "Exchanges" && (
            <ExchangeRequests />
          )} 
          {activePage === "Learning Sessions" && (
            <LearningSessions />
          )}
          {activePage === "Reviews" && (
            <Reviews />
          )}

          {/* Other Pages */}
          {activePage !== "Dashboard" &&
            activePage !== "Explore Skills" &&
            activePage !== "My Skills" &&
            activePage !== "My Wallet" &&
            activePage !== "Exchanges" &&
            activePage !== "Learning Sessions" &&
            activePage !== "Reviews" && (
              <div className="placeholder-card">
                <h2>{activePage}</h2>
                <p>This section will be connected to your Django backend.</p>
              </div>
            )}

        </section>

      </main>
    </div>
  );
}

export default App;