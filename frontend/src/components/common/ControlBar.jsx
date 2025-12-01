import React from "react";
import { Badge, IconButton, Tooltip } from "@mui/material";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ChatIcon from "@mui/icons-material/Chat";
import styles from "./ControlBar.module.css";

/**
 * ControlBar Component
 * Meeting control buttons for video conferencing
 * @param {object} props
 * @param {boolean} props.video - Video state (on/off)
 * @param {boolean} props.audio - Audio state (on/off)
 * @param {boolean} props.screen - Screen share state (on/off)
 * @param {boolean} props.screenAvailable - Whether screen share is available
 * @param {number} props.newMessages - Number of unread messages
 * @param {boolean} props.showChat - Whether chat is currently shown
 * @param {function} props.onVideoToggle - Handler for video toggle
 * @param {function} props.onAudioToggle - Handler for audio toggle
 * @param {function} props.onScreenToggle - Handler for screen share toggle
 * @param {function} props.onEndCall - Handler for ending call
 * @param {function} props.onChatToggle - Handler for chat toggle
 * @param {boolean} props.disabled - Whether controls are disabled
 */
export default function ControlBar({
  video = false,
  audio = false,
  screen = false,
  screenAvailable = false,
  newMessages = 0,
  showChat = false,
  onVideoToggle,
  onAudioToggle,
  onScreenToggle,
  onEndCall,
  onChatToggle,
  disabled = false,
}) {
  console.log("🎛️ ControlBar rendered:", {
    video,
    audio,
    screen,
    screenAvailable,
  });

  return (
    <div className={styles.controlBar}>
      <div className={styles.controlButtons}>
        {/* Video Toggle Button */}
        <Tooltip title={video ? "Turn off camera" : "Turn on camera"} arrow>
          <span>
            <IconButton
              onClick={onVideoToggle}
              disabled={disabled}
              className={`${styles.controlButton} ${
                video ? styles.active : styles.inactive
              }`}
              aria-label={video ? "Turn off camera" : "Turn on camera"}
            >
              {video ? (
                <VideocamIcon className={styles.icon} />
              ) : (
                <VideocamOffIcon className={styles.icon} />
              )}
            </IconButton>
          </span>
        </Tooltip>

        {/* Audio Toggle Button */}
        <Tooltip title={audio ? "Mute microphone" : "Unmute microphone"} arrow>
          <span>
            <IconButton
              onClick={onAudioToggle}
              disabled={disabled}
              className={`${styles.controlButton} ${
                audio ? styles.active : styles.inactive
              }`}
              aria-label={audio ? "Mute microphone" : "Unmute microphone"}
            >
              {audio ? (
                <MicIcon className={styles.icon} />
              ) : (
                <MicOffIcon className={styles.icon} />
              )}
            </IconButton>
          </span>
        </Tooltip>

        {/* End Call Button */}
        <Tooltip title="Leave call" arrow>
          <span>
            <IconButton
              onClick={onEndCall}
              disabled={disabled}
              className={`${styles.controlButton} ${styles.endCallButton}`}
              aria-label="Leave call"
            >
              <CallEndIcon className={styles.icon} />
            </IconButton>
          </span>
        </Tooltip>

        {/* Screen Share Button */}
        {screenAvailable && (
          <Tooltip
            title={screen ? "Stop sharing screen" : "Share screen"}
            arrow
          >
            <span>
              <IconButton
                onClick={onScreenToggle}
                disabled={disabled}
                className={`${styles.controlButton} ${
                  screen ? styles.active : styles.inactive
                }`}
                aria-label={screen ? "Stop sharing screen" : "Share screen"}
              >
                {screen ? (
                  <ScreenShareIcon className={styles.icon} />
                ) : (
                  <StopScreenShareIcon className={styles.icon} />
                )}
              </IconButton>
            </span>
          </Tooltip>
        )}

        {/* Chat Toggle Button */}
        <Tooltip title={showChat ? "Close chat" : "Open chat"} arrow>
          <span>
            <Badge
              badgeContent={newMessages}
              max={99}
              color="error"
              className={styles.chatBadge}
            >
              <IconButton
                onClick={onChatToggle}
                disabled={disabled}
                className={`${styles.controlButton} ${
                  showChat ? styles.active : styles.inactive
                }`}
                aria-label={showChat ? "Close chat" : "Open chat"}
              >
                <ChatIcon className={styles.icon} />
              </IconButton>
            </Badge>
          </span>
        </Tooltip>
      </div>
    </div>
  );
}
