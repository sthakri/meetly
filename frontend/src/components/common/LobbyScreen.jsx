import React, { useState, useEffect } from "react";
import { TextField, Button, Chip } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import styles from "./LobbyScreen.module.css";

/**
 * LobbyScreen Component
 * Displays username entry form before joining video call
 * @param {object} props
 * @param {function} props.onJoin - Callback when user joins with username
 * @param {object} props.localVideoRef - Ref for local video preview
 * @param {string} props.defaultUsername - Pre-filled username (for guests)
 * @param {boolean} props.isGuest - Whether user is a guest
 */
export default function LobbyScreen({
  onJoin,
  localVideoRef,
  defaultUsername = "",
  isGuest = false,
}) {
  const [username, setUsername] = useState(defaultUsername);
  const [error, setError] = useState("");

  // Update username when defaultUsername changes
  useEffect(() => {
    if (defaultUsername) {
      setUsername(defaultUsername);
    }
  }, [defaultUsername]);

  /**
   * Handle join button click
   * Validates username and calls onJoin callback
   */
  const handleJoin = () => {
    // Validate username
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setError("Please enter a username");
      return;
    }

    if (trimmedUsername.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }

    if (trimmedUsername.length > 20) {
      setError("Username must be less than 20 characters");
      return;
    }

    // Clear any errors and call onJoin
    setError("");
    onJoin(trimmedUsername);
  };

  /**
   * Handle username input change
   */
  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  /**
   * Handle Enter key press
   */
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleJoin();
    }
  };

  return (
    <div className={styles.lobbyContainer}>
      <div className={styles.lobbyContent}>
        <h2 className={styles.lobbyTitle}>Enter into Lobby</h2>

        {/* Guest indicator */}
        {isGuest && (
          <div style={{ marginBottom: "16px", textAlign: "center" }}>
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
          </div>
        )}

        <div className={styles.formGroup}>
          <TextField
            id="outlined-basic"
            label={isGuest ? "Your Name (Guest)" : "Username"}
            value={username}
            onChange={handleUsernameChange}
            onKeyPress={handleKeyPress}
            variant="outlined"
            fullWidth
            error={!!error}
            helperText={
              error ||
              (isGuest && defaultUsername
                ? "You can change this name if you like"
                : "")
            }
            autoFocus
            placeholder={
              isGuest ? defaultUsername || "Enter your name" : "Enter your name"
            }
          />
        </div>

        <Button
          variant="contained"
          onClick={handleJoin}
          fullWidth
          size="large"
          disabled={!username.trim()}
          className={styles.joinButton}
        >
          Join Call
        </Button>

        <div className={styles.videoPreview}>
          <video
            ref={localVideoRef}
            autoPlay
            muted
            className={styles.previewVideo}
          ></video>
        </div>
      </div>
    </div>
  );
}
