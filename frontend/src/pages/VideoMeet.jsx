import React, { useEffect, useRef, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/videoComponent.module.css";
import socketService from "../services/socketService";
import webRTCService from "../services/webrtcService";
import useChat from "../hooks/useChat";
import useWebRTC from "../hooks/useWebRTC";
import LobbyScreen from "../components/common/LobbyScreen";
import VideoGrid from "../components/video/VideoGrid";
import VideoPlayer from "../components/video/VideoPlayer";
import ControlBar from "../components/common/ControlBar";
import ChatPanel from "../components/chat/ChatPanel";
import withGuestOrAuth from "../utils/withGuestOrAuth";
import { AuthContext } from "../contexts/AuthContext";
import { Chip } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";

const server_url = "http://localhost:8000";

/**
 * VideoMeetComponent
 *
 * Main video conferencing component that handles the entire meeting experience.
 * Supports both authenticated users and guest users with session validation.
 *
 * Features:
 * - WebRTC peer-to-peer video/audio communication
 * - Real-time chat functionality
 * - Screen sharing capabilities
 * - Guest user support with session validation
 * - Lobby screen with username entry
 * - Video grid for multiple participants
 * - Control bar for media controls
 *
 * @component
 * @returns {JSX.Element} Video meeting interface with lobby or call screen
 */
function VideoMeetComponent() {
  // Refs for socket and video element
  let socketIdRef = useRef();
  let localVideoref = useRef();
  const navigate = useNavigate();

  // Component state
  let [showModal, setModal] = useState(true);
  let [askForUsername, setAskForUsername] = useState(true);
  let [username, setUsername] = useState("");
  let [guestUsername, setGuestUsername] = useState("");
  let [sessionValidated, setSessionValidated] = useState(false);

  const { getUserType, getCurrentUser, validateGuestSession } =
    useContext(AuthContext);

  // WebRTC hook
  const {
    screenAvailable,
    video,
    audio,
    screen,
    videos,
    checkPermissions,
    initializeMedia,
    handleVideo,
    handleAudio,
    handleScreen,
    handleEndCall,
    connectToSocketServer,
    updatePeerUsername,
  } = useWebRTC(webRTCService, socketService, socketIdRef, localVideoref);

  // Chat hook
  const {
    messages,
    message,
    newMessages,
    addMessage: originalAddMessage,
    handleMessageChange,
    sendMessage: sendChatMessage,
  } = useChat(socketService);

  // Wrap addMessage to also update peer usernames
  const addMessage = (data, sender, socketIdSender) => {
    originalAddMessage(data, sender, socketIdSender);
    // Update peer username when we receive a message
    if (socketIdSender && sender) {
      updatePeerUsername(socketIdSender, sender);
    }
  };

  /**
   * Initialize user session and validate guest access on component mount
   * - Checks media permissions
   * - Validates guest session if applicable
   * - Pre-fills username for guest users
   * - Redirects to landing if session is invalid
   */
  useEffect(() => {
    checkPermissions();

    const initializeUser = async () => {
      const userType = getUserType();

      if (userType === "guest") {
        try {
          // Validate guest session to ensure it's still valid
          const validation = await validateGuestSession();

          if (validation.valid && validation.user) {
            // Extract and set guest username from validation response
            const guestName =
              validation.user.guestName ||
              validation.user.name ||
              validation.user.username ||
              "Guest User";
            setGuestUsername(guestName);
            setSessionValidated(true);
          } else {
            // Session expired or invalid - redirect to landing
            navigate("/");
          }
        } catch (error) {
          // On validation error, safely redirect to landing page
          navigate("/");
        }
      } else if (userType === "authenticated") {
        // Authenticated user - session already validated by HOC
        setSessionValidated(true);
      } else {
        // No authentication found - redirect to landing
        navigate("/");
      }
    };

    initializeUser();
    // eslint-disable-next-line
  }, []);

  /**
   * Handle user joining the video call from lobby
   *
   * For guest users:
   * - Uses pre-filled guest username if no username entered
   * - Falls back to guest session data if available
   *
   * For authenticated users:
   * - Uses the entered username directly
   *
   * After username is set:
   * - Initializes media devices (camera/microphone)
   * - Connects to socket server for WebRTC signaling
   *
   * @param {string} enteredUsername - Username entered by user in lobby
   */
  const handleJoinCall = (enteredUsername) => {
    const userType = getUserType();
    const currentUser = getCurrentUser();

    let finalUsername = enteredUsername;

    // Auto-fill username for guest users if not provided
    if (userType === "guest") {
      if (!enteredUsername && guestUsername) {
        // Use pre-filled guest username from session
        finalUsername = guestUsername;
      } else if (!enteredUsername && currentUser.data) {
        // Fallback to current user data
        finalUsername =
          currentUser.data.name || currentUser.data.username || "Guest User";
      }
    }

    // Set username and proceed to call
    setUsername(finalUsername);
    setAskForUsername(false);
    initializeMedia();
    connectToSocketServer(server_url, addMessage, finalUsername);
  };

  // Show loading while validating session
  if (!sessionValidated) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "18px",
          color: "#666",
        }}
      >
        Validating session...
      </div>
    );
  }

  return (
    <div>
      {askForUsername === true ? (
        <div>
          {/* Guest Badge in Lobby */}
          {getUserType() === "guest" && guestUsername && (
            <div
              style={{
                position: "fixed",
                top: "20px",
                right: "20px",
                zIndex: 1000,
              }}
            >
              <Chip
                icon={<PersonIcon />}
                label={`Joining as: ${guestUsername}`}
                sx={{
                  backgroundColor: "#FF9839",
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "14px",
                  padding: "8px",
                  "& .MuiChip-icon": {
                    color: "white",
                  },
                }}
              />
            </div>
          )}
          <LobbyScreen
            onJoin={handleJoinCall}
            localVideoRef={localVideoref}
            defaultUsername={guestUsername}
            isGuest={getUserType() === "guest"}
          />
        </div>
      ) : (
        <div className={styles.meetVideoContainer}>
          <ChatPanel
            isOpen={showModal}
            onClose={() => setModal(false)}
            messages={messages}
            username={username}
            message={message}
            onMessageChange={handleMessageChange}
            onSendMessage={() => sendChatMessage(username)}
          />

          <ControlBar
            video={video}
            audio={audio}
            screen={screen}
            screenAvailable={screenAvailable}
            newMessages={newMessages}
            showChat={showModal}
            onVideoToggle={handleVideo}
            onAudioToggle={handleAudio}
            onScreenToggle={handleScreen}
            onEndCall={handleEndCall}
            onChatToggle={() => setModal(!showModal)}
          />

          <VideoGrid
            videos={videos}
            localStream={window.localStream}
            localUsername={username}
            audio={audio}
            video={video}
            localVideoRef={localVideoref}
            showLocalVideo={false}
          />

          <div className={styles.localVideoContainer}>
            <VideoPlayer
              stream={window.localStream}
              muted={true}
              isLocal={true}
              username={username}
              audioMuted={!audio}
              videoOff={!video}
              videoRef={localVideoref}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default withGuestOrAuth(VideoMeetComponent);
