import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Custom hook for managing WebRTC functionality
 * Orchestrates WebRTC and Socket services for video conferencing
 * @param {object} webRTCService - WebRTC service instance
 * @param {object} socketService - Socket service instance
 * @param {object} socketIdRef - Ref containing current socket ID
 * @param {object} localVideoRef - Ref to local video element
 * @returns {object} - WebRTC state and functions
 */
const useWebRTC = (
  webRTCService,
  socketService,
  socketIdRef,
  localVideoRef
) => {
  // Media availability states
  const [videoAvailable, setVideoAvailable] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(false);
  const [screenAvailable, setScreenAvailable] = useState(false);

  // Media toggle states
  const [video, setVideo] = useState(false);
  const [audio, setAudio] = useState(false);
  const [screen, setScreen] = useState(false);

  // Peer videos state
  const [videos, setVideos] = useState([]);
  const videoRef = useRef([]);
  const peerUsernames = useRef({}); // Track peer usernames by socketId

  /**
   * Check media permissions and availability
   */
  const checkPermissions = useCallback(async () => {
    console.log("🔐 Checking media permissions...");
    try {
      const permissions = await webRTCService.checkMediaPermissions();

      setVideoAvailable(permissions.video);
      setAudioAvailable(permissions.audio);
      setScreenAvailable(permissions.screen);

      console.log("✅ Permissions checked:", permissions);

      // Get initial user media if available
      if (permissions.video || permissions.audio) {
        const userMediaStream = await webRTCService.getUserMedia({
          video: permissions.video,
          audio: permissions.audio,
        });

        if (userMediaStream) {
          window.localStream = userMediaStream;
          webRTCService.setLocalStream(userMediaStream);

          if (localVideoRef.current) {
            localVideoRef.current.srcObject = userMediaStream;
          }
          console.log("✅ Initial media stream obtained");
        }
      }

      return permissions;
    } catch (error) {
      console.error("❌ Error checking permissions:", error);
      return { video: false, audio: false, screen: false };
    }
  }, [webRTCService, localVideoRef]);

  /**
   * Handle successful user media acquisition
   */
  const handleUserMediaSuccess = useCallback(
    (stream) => {
      console.log("✅ User media stream acquired");

      try {
        // Stop old tracks
        if (window.localStream) {
          window.localStream.getTracks().forEach((track) => track.stop());
        }
      } catch (e) {
        console.log(e);
      }

      // Set new stream
      window.localStream = stream;
      webRTCService.setLocalStream(stream);
      localVideoRef.current.srcObject = stream;

      // Update stream for all peer connections
      const connections = webRTCService.getPeerConnections();
      for (let id in connections) {
        if (id === socketIdRef.current) continue;

        webRTCService.addStreamToPeer(id, window.localStream);

        webRTCService
          .createOffer(id)
          .then((offer) => {
            socketService.sendSignal(id, JSON.stringify({ sdp: offer }));
            console.log(`📤 Offer sent to ${id}`);
          })
          .catch((e) => console.error("Error creating offer:", e));
      }

      // Handle track ended events
      stream.getTracks().forEach((track) => {
        track.onended = () => {
          console.log(`⚠️ Track ended: ${track.kind}`);
          setVideo(false);
          setAudio(false);

          try {
            let tracks = localVideoRef.current.srcObject.getTracks();
            tracks.forEach((track) => track.stop());
          } catch (e) {
            console.log(e);
          }

          // Replace with black/silence stream
          window.localStream = webRTCService.createBlackSilenceStream();
          webRTCService.setLocalStream(window.localStream);
          localVideoRef.current.srcObject = window.localStream;

          // Update all peer connections
          const connections = webRTCService.getPeerConnections();
          for (let id in connections) {
            webRTCService.addStreamToPeer(id, window.localStream);

            webRTCService
              .createOffer(id)
              .then((offer) => {
                socketService.sendSignal(id, JSON.stringify({ sdp: offer }));
              })
              .catch((e) => console.log(e));
          }
        };
      });
    },
    [webRTCService, socketService, socketIdRef, localVideoRef]
  );

  /**
   * Get user media (camera/microphone)
   */
  const getUserMedia = useCallback(() => {
    console.log(`🎥 Getting user media - Video: ${video}, Audio: ${audio}`);

    if ((video && videoAvailable) || (audio && audioAvailable)) {
      const constraints = {
        video: video && videoAvailable,
        audio: audio && audioAvailable,
      };

      webRTCService
        .getUserMedia(constraints)
        .then(handleUserMediaSuccess)
        .catch((e) => console.error("Error getting user media:", e));
    } else {
      console.log(
        "⏹️ Both video and audio off - creating black/silence stream"
      );
      try {
        // Stop current tracks
        if (localVideoRef.current && localVideoRef.current.srcObject) {
          let tracks = localVideoRef.current.srcObject.getTracks();
          tracks.forEach((track) => track.stop());
        }

        // Create black/silence stream
        const blackSilenceStream = webRTCService.createBlackSilenceStream();
        window.localStream = blackSilenceStream;
        webRTCService.setLocalStream(blackSilenceStream);

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = blackSilenceStream;
        }

        // Update all peer connections with the black/silence stream
        const connections = webRTCService.getPeerConnections();
        for (let id in connections) {
          if (id === socketIdRef.current) continue;

          webRTCService.addStreamToPeer(id, blackSilenceStream);

          webRTCService
            .createOffer(id)
            .then((offer) => {
              socketService.sendSignal(id, JSON.stringify({ sdp: offer }));
              console.log(`📤 Offer with black/silence stream sent to ${id}`);
            })
            .catch((e) => console.error("Error creating offer:", e));
        }
      } catch (e) {
        console.error("Error handling media off state:", e);
      }
    }
  }, [
    video,
    audio,
    videoAvailable,
    audioAvailable,
    webRTCService,
    handleUserMediaSuccess,
    localVideoRef,
    socketIdRef,
    socketService,
  ]);

  /**
   * Handle successful display media (screen share) acquisition
   */
  const handleDisplayMediaSuccess = useCallback(
    (stream) => {
      console.log("✅ Display media stream acquired (screen share)");

      try {
        window.localStream.getTracks().forEach((track) => track.stop());
      } catch (e) {
        console.log(e);
      }

      window.localStream = stream;
      webRTCService.setLocalStream(stream);
      localVideoRef.current.srcObject = stream;

      // Update stream for all peer connections
      const connections = webRTCService.getPeerConnections();
      for (let id in connections) {
        if (id === socketIdRef.current) continue;

        webRTCService.addStreamToPeer(id, window.localStream);

        webRTCService
          .createOffer(id)
          .then((offer) => {
            socketService.sendSignal(id, JSON.stringify({ sdp: offer }));
            console.log(`📤 Screen share offer sent to ${id}`);
          })
          .catch((e) => console.log(e));
      }

      // Handle track ended (user stops sharing)
      stream.getTracks().forEach((track) => {
        track.onended = () => {
          console.log("⚠️ Screen share stopped");
          setScreen(false);

          try {
            let tracks = localVideoRef.current.srcObject.getTracks();
            tracks.forEach((track) => track.stop());
          } catch (e) {
            console.log(e);
          }

          // Replace with black/silence stream and get user media back
          window.localStream = webRTCService.createBlackSilenceStream();
          webRTCService.setLocalStream(window.localStream);
          localVideoRef.current.srcObject = window.localStream;

          getUserMedia();
        };
      });
    },
    [webRTCService, socketService, socketIdRef, localVideoRef, getUserMedia]
  );

  /**
   * Get display media (screen share)
   */
  const getDisplayMedia = useCallback(() => {
    console.log("🖥️ Getting display media (screen share)");

    if (screen && screenAvailable) {
      webRTCService
        .getDisplayMedia({ video: true, audio: true })
        .then(handleDisplayMediaSuccess)
        .catch((e) => {
          console.error("Error getting display media:", e);
          setScreen(false);
        });
    }
  }, [screen, screenAvailable, webRTCService, handleDisplayMediaSuccess]);

  /**
   * Toggle video on/off
   */
  const handleVideo = useCallback(() => {
    console.log(`🎥 Toggling video: ${!video}`);
    setVideo((prev) => !prev);
  }, [video]);

  /**
   * Toggle audio on/off
   */
  const handleAudio = useCallback(() => {
    console.log(`🎤 Toggling audio: ${!audio}`);
    setAudio((prev) => !prev);
  }, [audio]);

  /**
   * Toggle screen share on/off
   */
  const handleScreen = useCallback(() => {
    console.log(`🖥️ Toggling screen share: ${!screen}`);
    setScreen((prev) => !prev);
  }, [screen]);

  /**
   * Handle peer video stream
   */
  const handlePeerStream = useCallback((event, peerId) => {
    console.log(`📺 Received stream from peer: ${peerId}`);

    setVideos((prevVideos) => {
      const videoExists = prevVideos.find((video) => video.socketId === peerId);

      // Get username from stored peer usernames
      const username = peerUsernames.current[peerId] || null;

      if (videoExists) {
        console.log(`🔄 Updating existing video for ${peerId}`);
        const updatedVideos = prevVideos.map((video) =>
          video.socketId === peerId
            ? {
                ...video,
                stream: event.stream,
                username: username || video.username,
              }
            : video
        );
        videoRef.current = updatedVideos;
        return updatedVideos;
      } else {
        console.log(`➕ Adding new video for ${peerId}`);
        const newVideo = {
          socketId: peerId,
          stream: event.stream,
          username: username,
          autoplay: true,
          playsinline: true,
        };
        const updatedVideos = [...prevVideos, newVideo];
        videoRef.current = updatedVideos;
        return updatedVideos;
      }
    });
  }, []);

  /**
   * Remove peer video
   */
  const removePeerVideo = useCallback((peerId) => {
    console.log(`➖ Removing video for peer: ${peerId}`);
    setVideos((prevVideos) =>
      prevVideos.filter((video) => video.socketId !== peerId)
    );
  }, []);

  /**
   * Setup connection with peer
   */
  const setupPeerConnection = useCallback(
    (socketListId) => {
      console.log(`🔗 Setting up peer connection for: ${socketListId}`);

      webRTCService.createPeerConnection(socketListId, {
        onIceCandidate: (candidate, peerId) => {
          socketService.sendSignal(peerId, JSON.stringify({ ice: candidate }));
        },
        onAddStream: handlePeerStream,
        onConnectionStateChange: (state, peerId) => {
          console.log(`🔄 Connection state for ${peerId}: ${state}`);
          if (state === "disconnected" || state === "failed") {
            removePeerVideo(peerId);
          }
        },
      });

      // Add local stream to peer
      if (window.localStream !== undefined && window.localStream !== null) {
        webRTCService.addStreamToPeer(socketListId, window.localStream);
      } else {
        window.localStream = webRTCService.createBlackSilenceStream();
        webRTCService.addStreamToPeer(socketListId, window.localStream);
      }
    },
    [webRTCService, socketService, handlePeerStream, removePeerVideo]
  );

  /**
   * Handle end call - cleanup and redirect
   */
  const handleEndCall = useCallback(() => {
    console.log("📞 Ending call...");

    try {
      // Stop all local tracks
      if (localVideoRef.current && localVideoRef.current.srcObject) {
        let tracks = localVideoRef.current.srcObject.getTracks();
        tracks.forEach((track) => {
          track.stop();
          console.log(`⏹️ Stopped ${track.kind} track`);
        });
      }

      // Cleanup WebRTC service
      webRTCService.cleanup();

      // Disconnect socket
      socketService.disconnect();

      console.log("✅ Call ended, cleaning up");
    } catch (e) {
      console.error("Error ending call:", e);
    }

    // Redirect to home
    window.location.href = "/home";
  }, [webRTCService, socketService, localVideoRef]);

  /**
   * Initialize media - get initial permissions and media
   */
  const initializeMedia = useCallback(() => {
    console.log("🚀 Initializing media...");
    setVideo(videoAvailable);
    setAudio(audioAvailable);
  }, [videoAvailable, audioAvailable]);

  /**
   * Cleanup on unmount
   */
  const cleanup = useCallback(() => {
    console.log("🧹 Cleaning up useWebRTC...");

    try {
      // Stop all local tracks
      if (window.localStream) {
        window.localStream.getTracks().forEach((track) => track.stop());
      }

      // Cleanup WebRTC service
      webRTCService.cleanup();
    } catch (e) {
      console.error("Error during cleanup:", e);
    }
  }, [webRTCService]);

  // Effect: Get user media when video/audio state changes
  useEffect(() => {
    if (video !== undefined && audio !== undefined) {
      getUserMedia();
    }
  }, [video, audio, getUserMedia]);

  // Effect: Get display media when screen state changes
  useEffect(() => {
    if (screen !== undefined) {
      getDisplayMedia();
    }
  }, [screen, getDisplayMedia]);

  /**
   * Handle signaling message from server
   */
  const gotMessageFromServer = useCallback(
    async (fromId, message) => {
      try {
        const response = await webRTCService.handleSignalingMessage(
          fromId,
          message,
          socketIdRef.current
        );

        // If we need to send back an answer
        if (response && response.sdp) {
          socketService.sendSignal(fromId, JSON.stringify(response));
        }
      } catch (error) {
        console.error("Error handling signaling message:", error);
      }
    },
    [webRTCService, socketService, socketIdRef]
  );

  /**
   * Connect to socket server and setup listeners
   */
  const connectToSocketServer = useCallback(
    (serverUrl, onChatMessage, usernameForSelf) => {
      // Connect to socket server
      socketService.connect(serverUrl, { secure: false });

      // Setup socket event listeners
      const socket = socketService.getSocket();

      socket.on("signal", gotMessageFromServer);

      socket.on("connect", () => {
        socketService.joinCall(window.location.href);
        socketIdRef.current = socketService.getSocketId();

        // Immediately announce our username to peers
        if (usernameForSelf) {
          try {
            socket.emit("set-username", usernameForSelf);
          } catch (e) {
            console.log("Error emitting set-username:", e);
          }
        }

        if (onChatMessage) {
          socket.on("chat-message", onChatMessage);
        }

        // Receive peer username updates
        socket.on("peer-username", (peerId, peerUsername) => {
          try {
            // Store locally and update videos state
            peerUsernames.current[peerId] = peerUsername;
            setVideos((prev) =>
              prev.map((v) =>
                v.socketId === peerId ? { ...v, username: peerUsername } : v
              )
            );
          } catch (e) {
            console.log("Error handling peer-username:", e);
          }
        });

        socket.on("user-left", (id) => {
          console.log(`User left: ${id}`);
          webRTCService.removePeerConnection(id);
          removePeerVideo(id);
        });

        socket.on("user-joined", (id, clients) => {
          clients.forEach((socketListId) => {
            setupPeerConnection(socketListId);
          });

          if (id === socketIdRef.current) {
            const connections = webRTCService.getPeerConnections();

            for (let id2 in connections) {
              if (id2 === socketIdRef.current) continue;

              try {
                webRTCService.addStreamToPeer(id2, window.localStream);
              } catch (e) {
                console.error("Error adding stream to peer:", e);
              }

              // Create and send offer
              webRTCService
                .createOffer(id2)
                .then((offer) => {
                  socketService.sendSignal(id2, JSON.stringify({ sdp: offer }));
                })
                .catch((e) => console.error("Error creating offer:", e));
            }
          }
        });
      });
    },
    [
      socketService,
      socketIdRef,
      gotMessageFromServer,
      setupPeerConnection,
      removePeerVideo,
      webRTCService,
      setVideos,
      peerUsernames,
    ]
  );

  /**
   * Update peer username from chat messages
   */
  const updatePeerUsername = useCallback((socketId, username) => {
    if (socketId && username) {
      peerUsernames.current[socketId] = username;

      // Update the videos array with the username
      setVideos((prevVideos) =>
        prevVideos.map((video) =>
          video.socketId === socketId ? { ...video, username: username } : video
        )
      );
    }
  }, []);

  return {
    // Media availability
    videoAvailable,
    audioAvailable,
    screenAvailable,

    // Media states
    video,
    audio,
    screen,

    // Peer videos
    videos,
    videoRef,

    // Functions
    checkPermissions,
    initializeMedia,
    handleVideo,
    handleAudio,
    handleScreen,
    handleEndCall,
    setupPeerConnection,
    handlePeerStream,
    removePeerVideo,
    cleanup,
    connectToSocketServer,
    updatePeerUsername,

    // Internal functions (exposed for flexibility)
    getUserMedia,
    getDisplayMedia,
  };
};

export default useWebRTC;
