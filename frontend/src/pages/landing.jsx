import React, { useState, useContext } from "react";
import "../App.css";
import { Link, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { AuthContext } from "../contexts/AuthContext";

/**
 * LandingPage Component
 *
 * Main landing page with navigation options for guest join and authentication.
 * Features a modal dialog for guest users to join meetings without registration.
 *
 * @component
 * @returns {JSX.Element} Landing page with guest join modal
 */
export default function LandingPage() {
  const router = useNavigate();
  const { createGuestSession } = useContext(AuthContext);

  // Modal state management
  const [openGuestModal, setOpenGuestModal] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [meetingCode, setMeetingCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /**
   * Open the guest join modal and reset form state
   */
  const handleOpenGuestModal = () => {
    setOpenGuestModal(true);
    setError("");
    setGuestName("");
    setMeetingCode("");
  };

  /**
   * Close the guest join modal and clear form data
   */
  const handleCloseGuestModal = () => {
    setOpenGuestModal(false);
    setError("");
    setGuestName("");
    setMeetingCode("");
  };

  /**
   * Handle guest user joining a meeting
   * Creates a guest session and navigates to the meeting room
   *
   * @async
   */
  const handleGuestJoin = async () => {
    // Validate meeting code is provided
    if (!meetingCode.trim()) {
      setError("Meeting code is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Attempt to create guest session
      const result = await createGuestSession(
        guestName.trim() || "Guest User",
        meetingCode.trim()
      );

      if (result.success) {
        handleCloseGuestModal();
        router(`/${meetingCode.trim()}`);
      } else {
        setError("Failed to create guest session. Please try again.");
      }
    } catch (err) {
      // Handle different error types with appropriate messages
      if (err.code === "ERR_NETWORK" || err.message === "Network Error") {
        setError(
          "Cannot connect to server. Please check if the backend is running and try again."
        );
      } else if (err.response?.status === 500) {
        setError("Server error occurred. Please try again in a moment.");
      } else if (err.response?.status === 503) {
        setError("Service temporarily unavailable. Please try again later.");
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to create guest session. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle Enter key press to submit the form
   * @param {KeyboardEvent} event - Keyboard event
   */
  const handleKeyPress = (event) => {
    if (event.key === "Enter" && !loading) {
      handleGuestJoin();
    }
  };

  return (
    <div className="landingPageContainer">
      <nav>
        <div className="navHeader">
          <h2>Meetly</h2>
        </div>
        <div className="navlist">
          <p onClick={handleOpenGuestModal}>Join as Guest</p>
          <p
            onClick={() => {
              router("/auth");
            }}
          >
            Register
          </p>
          <div
            onClick={() => {
              router("/auth");
            }}
            role="button"
          >
            <p>Login</p>
          </div>
        </div>
      </nav>

      <div className="landingMainContainer">
        <div>
          <h1>
            <span style={{ color: "#FF9839" }}>Connect</span> with your loved
            Ones
          </h1>

          <p>Cover a distance by Meetly</p>
          <div role="button">
            <Link to={"/auth"}>Get Started</Link>
          </div>
        </div>
        <div>
          <img src="/mobile.png" alt="" />
        </div>
      </div>

      {/* Guest Join Modal */}
      <Dialog
        open={openGuestModal}
        onClose={handleCloseGuestModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            padding: 1,
          },
        }}
      >
        <DialogTitle>
          <Typography variant="h5" component="div" fontWeight="bold">
            Join as Guest
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Quick access without creating an account
          </Typography>
        </DialogTitle>

        <DialogContent>
          <Box
            sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2.5 }}
          >
            {error && (
              <Alert severity="error" onClose={() => setError("")}>
                {error}
              </Alert>
            )}

            <TextField
              label="Your Name (Optional)"
              placeholder="Guest User"
              variant="outlined"
              fullWidth
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              helperText="Leave empty to use default name"
            />

            <TextField
              label="Meeting Code *"
              placeholder="Enter meeting code"
              variant="outlined"
              fullWidth
              required
              value={meetingCode}
              onChange={(e) => setMeetingCode(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              error={error && !meetingCode.trim()}
              helperText={
                error && !meetingCode.trim() ? "Meeting code is required" : ""
              }
            />

            <Box
              sx={{
                backgroundColor: "#f5f5f5",
                padding: 2,
                borderRadius: 1,
                borderLeft: "4px solid #FF9839",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                <strong>Guest Access Limitations:</strong>
                <ul style={{ marginTop: 8, marginBottom: 0, paddingLeft: 20 }}>
                  <li>Session expires when browser closes</li>
                  <li>Meeting history not saved</li>
                  <li>24-hour session limit</li>
                </ul>
              </Typography>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Want full features?{" "}
                <Link
                  to="/auth"
                  style={{
                    color: "#FF9839",
                    textDecoration: "none",
                    fontWeight: "bold",
                  }}
                  onClick={handleCloseGuestModal}
                >
                  Sign up for free
                </Link>
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ padding: 3, paddingTop: 0 }}>
          <Button
            onClick={handleCloseGuestModal}
            disabled={loading}
            sx={{ minWidth: 100 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGuestJoin}
            variant="contained"
            disabled={loading || !meetingCode.trim()}
            sx={{
              minWidth: 140,
              backgroundColor: "#FF9839",
              "&:hover": {
                backgroundColor: "#d97500",
              },
            }}
          >
            {loading ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1, color: "white" }} />
                Joining...
              </>
            ) : (
              "Join Meeting"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
