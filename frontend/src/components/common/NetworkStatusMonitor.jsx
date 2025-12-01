import React, { useState, useEffect } from "react";
import { Snackbar, Alert, Box, LinearProgress } from "@mui/material";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import WifiIcon from "@mui/icons-material/Wifi";

/**
 * NetworkStatusMonitor Component
 *
 * Monitors the user's network connection status and displays alerts when
 * the connection is lost or restored.
 *
 * Features:
 * - Detects online/offline events using browser APIs
 * - Shows error alert when offline
 * - Shows success alert with progress indicator when reconnecting
 * - Automatically dismisses reconnecting message after 3 seconds
 *
 * @component
 * @returns {JSX.Element|null} Alert snackbar or null if online
 */
const NetworkStatusMonitor = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);
  const [showReconnecting, setShowReconnecting] = useState(false);

  useEffect(() => {
    /**
     * Handle browser online event
     * Shows reconnecting message if was previously offline
     */
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        setShowReconnecting(true);
        // Show reconnecting message briefly (3 seconds)
        setTimeout(() => {
          setShowReconnecting(false);
          setWasOffline(false);
        }, 3000);
      }
    };

    /**
     * Handle browser offline event
     * Tracks offline state for reconnection logic
     */
    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
    };

    // Register event listeners
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Cleanup listeners on unmount
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [wasOffline]);

  if (!isOnline) {
    return (
      <Snackbar
        open={true}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ top: 70 }}
      >
        <Alert
          severity="error"
          icon={<WifiOffIcon />}
          sx={{ width: "100%", alignItems: "center" }}
        >
          <Box>
            <strong>No Internet Connection</strong>
            <br />
            Check your network and try again
          </Box>
        </Alert>
      </Snackbar>
    );
  }

  if (showReconnecting) {
    return (
      <Snackbar
        open={true}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ top: 70 }}
      >
        <Alert severity="success" icon={<WifiIcon />} sx={{ width: "100%" }}>
          <Box>
            <strong>Back Online</strong>
            <br />
            Reconnecting...
            <LinearProgress sx={{ mt: 1, bgcolor: "rgba(255,255,255,0.3)" }} />
          </Box>
        </Alert>
      </Snackbar>
    );
  }

  return null;
};

export default NetworkStatusMonitor;
