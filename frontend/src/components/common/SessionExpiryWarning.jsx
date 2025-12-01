import React, { useContext, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import useSessionExpiry from "../../hooks/useSessionExpiry";
import { Snackbar, Alert, AlertTitle, Button, Box } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * SessionExpiryWarning Component
 *
 * Displays warning notifications to guest users when their session is about to expire.
 * Shows two levels of warnings:
 * - Warning (5 minutes before expiry): Encourages user to create an account
 * - Critical (1 minute before expiry): Urgent prompt to sign up
 *
 * Features:
 * - Auto-logout on session expiry
 * - Special messaging for users in active video calls
 * - Non-intrusive snackbar notifications
 *
 * @component
 * @returns {JSX.Element|null} Warning snackbars or null if not a guest user
 */
const SessionExpiryWarning = () => {
  const { getUserType, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [warningOpen, setWarningOpen] = useState(false);
  const [criticalOpen, setCriticalOpen] = useState(false);

  // Check if user is currently in a video call
  const isInCall =
    location.pathname !== "/" &&
    location.pathname !== "/auth" &&
    location.pathname !== "/home" &&
    location.pathname !== "/history";

  const {
    timeRemaining,
    isExpired,
    warningShown,
    criticalShown,
    formatTimeRemaining,
  } = useSessionExpiry({
    warningTime: 5,
    criticalTime: 1,
    onExpiry: () => {
      // Auto-logout and redirect when session expires
      logout();
      navigate("/", {
        state: {
          message:
            "Your guest session has expired. Please join again or create an account.",
        },
      });
    },
    onWarning: () => {
      setWarningOpen(true);
    },
    onCritical: () => {
      setCriticalOpen(true);
      setWarningOpen(false); // Close warning, show critical
    },
  });

  // Only show for guest users
  const userType = getUserType();
  if (userType !== "guest") {
    return null;
  }

  // Don't render if expired (will be redirected)
  if (isExpired) {
    return null;
  }

  const handleSignUp = () => {
    navigate("/auth");
  };

  const handleWarningClose = (event, reason) => {
    // Don't close on clickaway for important warnings
    if (reason === "clickaway") {
      return;
    }
    setWarningOpen(false);
  };

  const handleCriticalClose = (event, reason) => {
    // Don't allow closing critical alert on clickaway
    if (reason === "clickaway") {
      return;
    }
    setCriticalOpen(false);
  };

  return (
    <>
      {/* Warning Toast (5 minutes) */}
      <Snackbar
        open={warningOpen && warningShown && !criticalShown}
        onClose={handleWarningClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ mt: 2 }}
      >
        <Alert
          severity="warning"
          variant="filled"
          onClose={handleWarningClose}
          sx={{
            width: "100%",
            maxWidth: 500,
            "& .MuiAlert-action": {
              alignItems: "center",
            },
          }}
        >
          <AlertTitle sx={{ fontWeight: "bold" }}>
            Session Expiring Soon
          </AlertTitle>
          <Box sx={{ mb: 1 }}>
            Your guest session will expire in{" "}
            <strong>{formatTimeRemaining(timeRemaining)}</strong>.
            {isInCall && (
              <>
                <br />
                <em style={{ fontSize: "0.9em" }}>
                  Note: Your video call will continue to work, but you'll be
                  logged out.
                </em>
              </>
            )}
          </Box>
          <Button
            size="small"
            variant="contained"
            onClick={handleSignUp}
            sx={{
              mt: 1,
              bgcolor: "white",
              color: "#FF9839",
              "&:hover": {
                bgcolor: "#f5f5f5",
              },
            }}
          >
            Create Account
          </Button>
        </Alert>
      </Snackbar>

      {/* Critical Alert (1 minute) */}
      <Snackbar
        open={criticalOpen && criticalShown}
        onClose={handleCriticalClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ mt: 2 }}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={handleCriticalClose}
          sx={{
            width: "100%",
            maxWidth: 500,
            "& .MuiAlert-action": {
              alignItems: "center",
            },
          }}
        >
          <AlertTitle sx={{ fontWeight: "bold", fontSize: "1.1rem" }}>
            ⚠️ Session Expiring!
          </AlertTitle>
          <Box sx={{ mb: 1, fontSize: "0.95rem" }}>
            Your guest session will expire in{" "}
            <strong>{formatTimeRemaining(timeRemaining)}</strong>. You will be
            logged out automatically.
            {isInCall && (
              <>
                <br />
                <strong>
                  Your call will continue, but please create an account to save
                  your session!
                </strong>
              </>
            )}
          </Box>
          <Button
            size="small"
            variant="contained"
            onClick={handleSignUp}
            sx={{
              mt: 1,
              bgcolor: "white",
              color: "#d32f2f",
              fontWeight: "bold",
              "&:hover": {
                bgcolor: "#f5f5f5",
              },
            }}
          >
            Sign Up Now
          </Button>
        </Alert>
      </Snackbar>
    </>
  );
};

export default SessionExpiryWarning;
