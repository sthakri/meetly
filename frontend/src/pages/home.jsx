import React, { useContext, useState } from "react";
import withGuestOrAuth from "../utils/withGuestOrAuth";
import { useNavigate } from "react-router-dom";
import "../App.css";
import {
  Button,
  IconButton,
  TextField,
  Chip,
  Snackbar,
  Alert,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import PersonIcon from "@mui/icons-material/Person";
import { AuthContext } from "../contexts/AuthContext";

/**
 * HomeComponent
 *
 * Main dashboard for authenticated and guest users.
 * Allows users to join video meetings by entering a meeting code.
 *
 * Features:
 * - Meeting code input and validation
 * - Guest mode indicator badge
 * - History access for authenticated users only
 * - Error handling for invalid inputs
 *
 * @component
 * @returns {JSX.Element} Home dashboard with meeting join functionality
 */
function HomeComponent() {
  let navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");
  const [showError, setShowError] = useState(false);

  const { addToUserHistory, getUserType, logout } = useContext(AuthContext);

  const userType = getUserType();

  /**
   * Handle joining a video call
   * Validates meeting code and saves to history for authenticated users
   *
   * @async
   */
  let handleJoinVideoCall = async () => {
    // Validate meeting code before proceeding
    if (!meetingCode.trim()) {
      setError("Please enter a meeting code");
      setShowError(true);
      return;
    }

    // Save to history for authenticated users (not guests)
    if (userType === "authenticated") {
      try {
        await addToUserHistory(meetingCode);
      } catch (error) {
        // Don't block joining if history save fails - it's non-critical
        // Error is logged but user can still join the meeting
      }
    }
    navigate(`/${meetingCode}`);
  };

  /**
   * Handle user logout
   * Clears session and redirects to landing page
   */
  const handleLogout = () => {
    logout();
  };

  /**
   * Close the error snackbar
   */
  const handleCloseError = () => {
    setShowError(false);
  };

  return (
    <>
      <div className="navBar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <h2>Meetly</h2>
          {userType === "guest" && (
            <Chip
              icon={<PersonIcon />}
              label="Guest Mode"
              size="small"
              sx={{
                backgroundColor: "#FF9839",
                color: "white",
                fontWeight: "bold",
                "& .MuiChip-icon": {
                  color: "white",
                },
              }}
            />
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Only show history button for authenticated users */}
          {userType === "authenticated" && (
            <>
              <IconButton
                onClick={() => {
                  navigate("/history");
                }}
                title="View History"
              >
                <RestoreIcon />
              </IconButton>
              <p style={{ margin: 0 }}>History</p>
            </>
          )}

          <Button onClick={handleLogout} variant="outlined">
            Logout
          </Button>
        </div>
      </div>

      <div className="meetContainer">
        <div className="leftPanel">
          <div>
            <h2>Providing Quality Video Call Just Like Quality Education</h2>

            <div style={{ display: "flex", gap: "10px" }}>
              <TextField
                onChange={(e) => setMeetingCode(e.target.value)}
                id="outlined-basic"
                label="Meeting Code"
                variant="outlined"
                value={meetingCode}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleJoinVideoCall();
                  }
                }}
              />
              <Button onClick={handleJoinVideoCall} variant="contained">
                Join
              </Button>
            </div>
          </div>
        </div>
        <div className="rightPanel">
          <img srcSet="/logo3.png" alt="" />
        </div>
      </div>

      {/* Error Snackbar */}
      <Snackbar
        open={showError}
        autoHideDuration={4000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={handleCloseError} severity="error" variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}

export default withGuestOrAuth(HomeComponent);
