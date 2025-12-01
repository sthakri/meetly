import React, { useEffect, useRef, useState } from "react";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import styles from "./VideoPlayer.module.css";

/**
 * VideoPlayer Component
 * Displays individual video stream with optional mute indicators
 * @param {object} props
 * @param {MediaStream} props.stream - Media stream to display
 * @param {boolean} props.muted - Whether video should be muted (for local video)
 * @param {boolean} props.isLocal - Whether this is the local user's video
 * @param {string} props.socketId - Socket ID for peer videos
 * @param {string} props.username - Username to display
 * @param {boolean} props.audioMuted - Whether audio is muted (for indicators)
 * @param {boolean} props.videoOff - Whether video is off (for indicators)
 * @param {string} props.className - Additional CSS class
 * @param {boolean} props.autoPlay - Whether video should autoplay (default: true)
 * @param {React.Ref} props.videoRef - External ref for video element
 */
export default function VideoPlayer({
  stream,
  muted = false,
  isLocal = false,
  socketId,
  username,
  audioMuted = false,
  videoOff = false,
  className = "",
  autoPlay = true,
  videoRef: externalRef,
}) {
  const internalRef = useRef(null);
  const videoRef = externalRef || internalRef;
  const [isVideoTrackEnabled, setIsVideoTrackEnabled] = useState(true);

  /**
   * Set video stream when component mounts or stream changes
   */
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      console.log(
        `🎥 Video stream set for ${isLocal ? "local user" : socketId}`
      );
    }
  }, [stream, videoRef, isLocal, socketId]);

  /**
   * Monitor video track enabled state for remote peers
   */
  useEffect(() => {
    if (!stream) {
      setIsVideoTrackEnabled(false);
      return;
    }

    const videoTracks = stream.getVideoTracks();
    if (videoTracks.length === 0) {
      setIsVideoTrackEnabled(false);
      return;
    }

    const videoTrack = videoTracks[0];

    // Listen for track state changes
    const checkTrackState = () => {
      try {
        const isEnabled = videoTrack.enabled;
        const isLive = videoTrack.readyState === "live";

        // Try to get video dimensions
        let hasValidDimensions = false;
        try {
          const settings = videoTrack.getSettings();
          hasValidDimensions =
            settings && (settings.width > 0 || settings.height > 0);
        } catch (e) {
          // If getSettings fails, assume dimensions are valid if track is enabled and live
          hasValidDimensions = isEnabled && isLive;
        }

        // Consider video enabled if track is enabled, live, and has valid dimensions
        const videoEnabled = isEnabled && isLive && hasValidDimensions;

        setIsVideoTrackEnabled(videoEnabled);
      } catch (error) {
        console.error("Error checking track state:", error);
        setIsVideoTrackEnabled(false);
      }
    };

    // Set initial state
    checkTrackState();

    // Check periodically (for remote streams that might not fire events)
    const interval = setInterval(checkTrackState, 1000);

    videoTrack.addEventListener("ended", checkTrackState);
    videoTrack.addEventListener("mute", checkTrackState);
    videoTrack.addEventListener("unmute", checkTrackState);

    return () => {
      clearInterval(interval);
      videoTrack.removeEventListener("ended", checkTrackState);
      videoTrack.removeEventListener("mute", checkTrackState);
      videoTrack.removeEventListener("unmute", checkTrackState);
    };
  }, [stream, isLocal, socketId]);

  /**
   * Cleanup stream on unmount
   */
  useEffect(() => {
    const currentVideoRef = videoRef.current;
    return () => {
      if (currentVideoRef) {
        currentVideoRef.srcObject = null;
      }
    };
  }, [videoRef]);

  /**
   * Get user initials from username
   */
  const getInitials = (name) => {
    if (!name) return "?";
    const names = name.trim().split(" ");
    if (names.length >= 2) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  /**
   * Generate consistent color based on username with better contrast
   */
  const getAvatarColor = (name) => {
    if (!name) return "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    const gradients = [
      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", // Purple
      "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", // Pink-Red
      "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", // Blue
      "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)", // Green-Cyan
      "linear-gradient(135deg, #fa709a 0%, #fee140 100%)", // Rose-Yellow
      "linear-gradient(135deg, #30cfd0 0%, #330867 100%)", // Cyan-Purple
      "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)", // Mint-Pink
      "linear-gradient(135deg, #ff9a56 0%, #ff6a88 100%)", // Orange-Pink
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
  };

  // Determine if video should be shown
  const shouldShowVideo = isLocal ? !videoOff : isVideoTrackEnabled;

  return (
    <div className={`${styles.videoPlayerContainer} ${className}`}>
      <video
        ref={videoRef}
        autoPlay={autoPlay}
        muted={muted}
        playsInline
        className={`${styles.videoElement} ${
          !shouldShowVideo ? styles.hidden : ""
        }`}
        data-socket={socketId}
      />

      {/* Avatar with Initials (shown when video is off) */}
      {!shouldShowVideo && username && (
        <div
          className={styles.avatarContainer}
          style={{ background: getAvatarColor(username) }}
        >
          <div className={styles.avatarInitials}>{getInitials(username)}</div>
        </div>
      )}

      {/* Audio Muted Indicator */}
      {audioMuted && (
        <div className={styles.muteIndicator}>
          <MicOffIcon className={styles.muteIcon} />
        </div>
      )}

      {/* Username Label */}
      {username && (
        <div className={styles.usernameLabel}>
          <span>{username}</span>
        </div>
      )}

      {/* Local Video Badge */}
      {isLocal && (
        <div className={styles.localBadge}>
          <span>You</span>
        </div>
      )}
    </div>
  );
}
