import "./App.css";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import LandingPage from "./pages/landing";
import Authentication from "./pages/authentication";
import { AuthProvider } from "./contexts/AuthContext";
import { ErrorProvider } from "./contexts/ErrorContext";
import VideoMeetComponent from "./pages/VideoMeet";
import HomeComponent from "./pages/home";
import History from "./pages/history";
import withAuth from "./utils/withAuth";
import withGuestOrAuth from "./utils/withGuestOrAuth";
import SessionExpiryWarning from "./components/common/SessionExpiryWarning";
import NetworkStatusMonitor from "./components/common/NetworkStatusMonitor";
import ErrorBoundary from "./components/common/ErrorBoundary";

// Wrap components with authentication HOCs
const ProtectedHome = withGuestOrAuth(HomeComponent);
const ProtectedHistory = withAuth(History);
const ProtectedVideoMeet = withGuestOrAuth(VideoMeetComponent);

function App() {
  return (
    <ErrorBoundary>
      <div className="App">
        <Router>
          <ErrorProvider>
            <AuthProvider>
              <NetworkStatusMonitor />
              <SessionExpiryWarning />
              <Routes>
                <Route path="/" element={<LandingPage />} />

                <Route path="/auth" element={<Authentication />} />

                <Route path="/home" element={<ProtectedHome />} />
                <Route path="/history" element={<ProtectedHistory />} />
                <Route path="/:url" element={<ProtectedVideoMeet />} />
              </Routes>
            </AuthProvider>
          </ErrorProvider>
        </Router>
      </div>
    </ErrorBoundary>
  );
}

export default App;
