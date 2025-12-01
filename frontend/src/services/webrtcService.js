class WebRTCService {
  constructor() {
    // Peer connection configuration
    this.peerConfig = {
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    };

    // Store all peer connections
    this.peerConnections = {};

    // Store local stream
    this.localStream = null;

    // Media permissions
    this.permissions = {
      video: false,
      audio: false,
      screen: false,
    };

    console.log("🎥 WebRTC Service initialized");
  }

  /**
   * Check and request media permissions
   * @returns {object} - Object with video, audio, and screen availability
   */
  async checkMediaPermissions() {
    console.log("🔍 Checking media permissions...");

    try {
      // Check video permission
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        this.permissions.video = true;
        console.log("✅ Video permission granted");
        videoStream.getTracks().forEach((track) => track.stop());
      } catch (error) {
        this.permissions.video = false;
        console.log("❌ Video permission denied");
      }

      // Check audio permission
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        this.permissions.audio = true;
        console.log("✅ Audio permission granted");
        audioStream.getTracks().forEach((track) => track.stop());
      } catch (error) {
        this.permissions.audio = false;
        console.log("❌ Audio permission denied");
      }

      // Check screen share availability
      if (navigator.mediaDevices.getDisplayMedia) {
        this.permissions.screen = true;
        console.log("✅ Screen share available");
      } else {
        this.permissions.screen = false;
        console.log("❌ Screen share not available");
      }

      return this.permissions;
    } catch (error) {
      console.error("❌ Error checking permissions:", error);
      return this.permissions;
    }
  }

  /**
   * Get user media (camera/microphone)
   * @param {object} constraints - Media constraints { video: boolean, audio: boolean }
   * @returns {Promise<MediaStream>} - Media stream
   */
  async getUserMedia(constraints = { video: true, audio: true }) {
    console.log("🎥 Getting user media with constraints:", constraints);

    try {
      if (!constraints.video && !constraints.audio) {
        console.log("⚠️ No media requested, returning null");
        return null;
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log("✅ User media obtained successfully");
      console.log(`   Video tracks: ${stream.getVideoTracks().length}`);
      console.log(`   Audio tracks: ${stream.getAudioTracks().length}`);

      return stream;
    } catch (error) {
      console.error("❌ Error getting user media:", error);
      throw error;
    }
  }

  /**
   * Get display media (screen share)
   * @param {object} constraints - Display constraints
   * @returns {Promise<MediaStream>} - Display media stream
   */
  async getDisplayMedia(constraints = { video: true, audio: true }) {
    console.log("🖥️ Getting display media (screen share)...");

    try {
      if (!navigator.mediaDevices.getDisplayMedia) {
        throw new Error("Screen sharing not supported");
      }

      const stream = await navigator.mediaDevices.getDisplayMedia(constraints);
      console.log("✅ Display media obtained successfully");
      console.log(`   Video tracks: ${stream.getVideoTracks().length}`);
      console.log(`   Audio tracks: ${stream.getAudioTracks().length}`);

      return stream;
    } catch (error) {
      console.error("❌ Error getting display media:", error);
      throw error;
    }
  }

  /**
   * Create a silent audio track (for placeholder)
   * @returns {MediaStreamTrack} - Silent audio track
   */
  createSilentAudioTrack() {
    console.log("🔇 Creating silent audio track");

    try {
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const dst = oscillator.connect(ctx.createMediaStreamDestination());
      oscillator.start();
      ctx.resume();

      const track = Object.assign(dst.stream.getAudioTracks()[0], {
        enabled: false,
      });

      console.log("✅ Silent audio track created");
      return track;
    } catch (error) {
      console.error("❌ Error creating silent audio track:", error);
      throw error;
    }
  }

  /**
   * Create a black video track (for placeholder)
   * @param {object} options - Video dimensions { width, height }
   * @returns {MediaStreamTrack} - Black video track
   */
  createBlackVideoTrack(options = { width: 640, height: 480 }) {
    console.log(
      `🖤 Creating black video track (${options.width}x${options.height})`
    );

    try {
      const canvas = Object.assign(document.createElement("canvas"), {
        width: options.width,
        height: options.height,
      });

      canvas.getContext("2d").fillRect(0, 0, options.width, options.height);
      const stream = canvas.captureStream();

      const track = Object.assign(stream.getVideoTracks()[0], {
        enabled: false,
      });

      console.log("✅ Black video track created");
      return track;
    } catch (error) {
      console.error("❌ Error creating black video track:", error);
      throw error;
    }
  }

  /**
   * Create a media stream with black video and silent audio
   * @param {object} options - Video dimensions
   * @returns {MediaStream} - Stream with black video and silent audio
   */
  createBlackSilenceStream(options = { width: 640, height: 480 }) {
    console.log("🎭 Creating black silence stream");

    try {
      const blackTrack = this.createBlackVideoTrack(options);
      const silentTrack = this.createSilentAudioTrack();
      const stream = new MediaStream([blackTrack, silentTrack]);

      console.log("✅ Black silence stream created");
      return stream;
    } catch (error) {
      console.error("❌ Error creating black silence stream:", error);
      throw error;
    }
  }

  /**
   * Get the peer configuration
   * @returns {object} - Peer configuration
   */
  getPeerConfig() {
    return this.peerConfig;
  }

  /**
   * Get all peer connections
   * @returns {object} - All peer connections
   */
  getPeerConnections() {
    return this.peerConnections;
  }

  /**
   * Add a peer connection
   * @param {string} id - Peer ID
   * @param {RTCPeerConnection} connection - Peer connection
   */
  addPeerConnection(id, connection) {
    console.log(`➕ Adding peer connection: ${id}`);
    this.peerConnections[id] = connection;
  }

  /**
   * Remove a peer connection
   * @param {string} id - Peer ID
   */
  removePeerConnection(id) {
    console.log(`➖ Removing peer connection: ${id}`);

    if (this.peerConnections[id]) {
      this.peerConnections[id].close();
      delete this.peerConnections[id];
    }
  }

  /**
   * Get a specific peer connection
   * @param {string} id - Peer ID
   * @returns {RTCPeerConnection} - Peer connection
   */
  getPeerConnection(id) {
    return this.peerConnections[id];
  }

  /**
   * Set the local stream
   * @param {MediaStream} stream - Local media stream
   */
  setLocalStream(stream) {
    console.log("📹 Setting local stream");
    this.localStream = stream;
  }

  /**
   * Get the local stream
   * @returns {MediaStream} - Local media stream
   */
  getLocalStream() {
    return this.localStream;
  }

  /**
   * Stop all tracks in a stream
   * @param {MediaStream} stream - Stream to stop
   */
  stopStream(stream) {
    if (stream) {
      console.log("⏹️ Stopping stream tracks");
      stream.getTracks().forEach((track) => {
        track.stop();
        console.log(`   Stopped ${track.kind} track`);
      });
    }
  }

  /**
   * Clean up all peer connections
   */
  cleanup() {
    console.log("🧹 Cleaning up WebRTC service");

    // Close all peer connections
    Object.keys(this.peerConnections).forEach((id) => {
      this.removePeerConnection(id);
    });

    // Stop local stream
    if (this.localStream) {
      this.stopStream(this.localStream);
      this.localStream = null;
    }

    console.log("✅ WebRTC service cleaned up");
  }

  /**
   * Get media permissions status
   * @returns {object} - Permissions object
   */
  getPermissions() {
    return this.permissions;
  }

  // ==================== PEER CONNECTION METHODS ====================

  /**
   * Create a new peer connection
   * @param {string} peerId - ID of the peer
   * @param {object} callbacks - Event callbacks { onIceCandidate, onTrack, onConnectionStateChange }
   * @returns {RTCPeerConnection} - The created peer connection
   */
  createPeerConnection(peerId, callbacks = {}) {
    console.log(`🔗 Creating peer connection for: ${peerId}`);

    try {
      const peerConnection = new RTCPeerConnection(this.peerConfig);

      // Set up ICE candidate handler
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          console.log(`🧊 ICE candidate generated for ${peerId}`);
          if (callbacks.onIceCandidate) {
            callbacks.onIceCandidate(event.candidate, peerId);
          }
        } else {
          console.log(`✅ ICE gathering completed for ${peerId}`);
        }
      };

      // Set up track handler (modern approach)
      peerConnection.ontrack = (event) => {
        console.log(`📺 Track received from ${peerId}:`, event.track.kind);
        if (callbacks.onTrack) {
          callbacks.onTrack(event, peerId);
        }
      };

      // Set up legacy stream handler (for backward compatibility)
      peerConnection.onaddstream = (event) => {
        console.log(`📺 Stream received from ${peerId} (legacy)`);
        if (callbacks.onAddStream) {
          callbacks.onAddStream(event, peerId);
        }
      };

      // Connection state change handler
      peerConnection.onconnectionstatechange = () => {
        const state = peerConnection.connectionState;
        console.log(`🔄 Connection state for ${peerId}: ${state}`);

        if (callbacks.onConnectionStateChange) {
          callbacks.onConnectionStateChange(state, peerId);
        }

        // Auto cleanup on failed/closed connections
        if (state === "failed" || state === "closed") {
          console.log(`❌ Connection ${state} for ${peerId}, cleaning up`);
          this.removePeerConnection(peerId);
        }
      };

      // ICE connection state change handler
      peerConnection.oniceconnectionstatechange = () => {
        const iceState = peerConnection.iceConnectionState;
        console.log(`🧊 ICE state for ${peerId}: ${iceState}`);

        if (callbacks.onIceConnectionStateChange) {
          callbacks.onIceConnectionStateChange(iceState, peerId);
        }
      };

      // Store the peer connection
      this.peerConnections[peerId] = peerConnection;
      console.log(`✅ Peer connection created for ${peerId}`);

      return peerConnection;
    } catch (error) {
      console.error(`❌ Error creating peer connection for ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Create and send an offer to a peer
   * @param {string} peerId - ID of the peer
   * @param {MediaStream} stream - Local media stream to add
   * @returns {Promise<RTCSessionDescriptionInit>} - The created offer
   */
  async createOffer(peerId, stream = null) {
    console.log(`📤 Creating offer for ${peerId}`);

    try {
      const peerConnection = this.peerConnections[peerId];
      if (!peerConnection) {
        throw new Error(`No peer connection found for ${peerId}`);
      }

      // Add stream if provided
      if (stream) {
        console.log(`📹 Adding local stream to peer connection ${peerId}`);
        if (peerConnection.addStream) {
          peerConnection.addStream(stream);
        } else {
          // Modern API
          stream.getTracks().forEach((track) => {
            peerConnection.addTrack(track, stream);
          });
        }
      }

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      console.log(`✅ Offer created and set for ${peerId}`);
      console.log(`   Type: ${offer.type}`);

      return offer;
    } catch (error) {
      console.error(`❌ Error creating offer for ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Create and send an answer to a peer
   * @param {string} peerId - ID of the peer
   * @returns {Promise<RTCSessionDescriptionInit>} - The created answer
   */
  async createAnswer(peerId) {
    console.log(`📥 Creating answer for ${peerId}`);

    try {
      const peerConnection = this.peerConnections[peerId];
      if (!peerConnection) {
        throw new Error(`No peer connection found for ${peerId}`);
      }

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      console.log(`✅ Answer created and set for ${peerId}`);
      console.log(`   Type: ${answer.type}`);

      return answer;
    } catch (error) {
      console.error(`❌ Error creating answer for ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Handle incoming offer from a peer
   * @param {string} peerId - ID of the peer
   * @param {RTCSessionDescriptionInit} offer - The offer SDP
   * @returns {Promise<void>}
   */
  async handleOffer(peerId, offer) {
    console.log(`📨 Handling offer from ${peerId}`);

    try {
      const peerConnection = this.peerConnections[peerId];
      if (!peerConnection) {
        throw new Error(`No peer connection found for ${peerId}`);
      }

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
      );

      console.log(`✅ Remote description (offer) set for ${peerId}`);
    } catch (error) {
      console.error(`❌ Error handling offer from ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Handle incoming answer from a peer
   * @param {string} peerId - ID of the peer
   * @param {RTCSessionDescriptionInit} answer - The answer SDP
   * @returns {Promise<void>}
   */
  async handleAnswer(peerId, answer) {
    console.log(`📨 Handling answer from ${peerId}`);

    try {
      const peerConnection = this.peerConnections[peerId];
      if (!peerConnection) {
        throw new Error(`No peer connection found for ${peerId}`);
      }

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(answer)
      );

      console.log(`✅ Remote description (answer) set for ${peerId}`);
    } catch (error) {
      console.error(`❌ Error handling answer from ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Handle incoming ICE candidate from a peer
   * @param {string} peerId - ID of the peer
   * @param {RTCIceCandidateInit} candidate - The ICE candidate
   * @returns {Promise<void>}
   */
  async handleIceCandidate(peerId, candidate) {
    console.log(`🧊 Handling ICE candidate from ${peerId}`);

    try {
      const peerConnection = this.peerConnections[peerId];
      if (!peerConnection) {
        throw new Error(`No peer connection found for ${peerId}`);
      }

      await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));

      console.log(`✅ ICE candidate added for ${peerId}`);
    } catch (error) {
      console.error(`❌ Error handling ICE candidate from ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Handle signaling message (offer, answer, or ICE candidate)
   * @param {string} fromId - Sender's ID
   * @param {string} message - JSON stringified message
   * @param {string} currentUserId - Current user's socket ID
   * @returns {Promise<object|null>} - Response to send back (if any)
   */
  async handleSignalingMessage(fromId, message, currentUserId) {
    console.log(`📡 Handling signaling message from ${fromId}`);

    try {
      const signal = JSON.parse(message);

      // Ignore messages from self
      if (fromId === currentUserId) {
        console.log(`⚠️ Ignoring message from self`);
        return null;
      }

      const peerConnection = this.peerConnections[fromId];
      if (!peerConnection) {
        console.warn(`⚠️ No peer connection found for ${fromId}`);
        return null;
      }

      // Handle SDP (offer or answer)
      if (signal.sdp) {
        await peerConnection.setRemoteDescription(
          new RTCSessionDescription(signal.sdp)
        );
        console.log(
          `✅ Set remote description (${signal.sdp.type}) from ${fromId}`
        );

        // If it's an offer, create and return an answer
        if (signal.sdp.type === "offer") {
          const answer = await this.createAnswer(fromId);
          return {
            sdp: answer,
          };
        }
      }

      // Handle ICE candidate
      if (signal.ice) {
        await this.handleIceCandidate(fromId, signal.ice);
      }

      return null;
    } catch (error) {
      console.error(
        `❌ Error handling signaling message from ${fromId}:`,
        error
      );
      throw error;
    }
  }

  /**
   * Add a local stream to a peer connection
   * @param {string} peerId - ID of the peer
   * @param {MediaStream} stream - Local media stream
   */
  addStreamToPeer(peerId, stream) {
    console.log(`📹 Adding stream to peer ${peerId}`);

    try {
      const peerConnection = this.peerConnections[peerId];
      if (!peerConnection) {
        throw new Error(`No peer connection found for ${peerId}`);
      }

      if (peerConnection.addStream) {
        // Legacy API
        peerConnection.addStream(stream);
      } else {
        // Modern API
        stream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, stream);
        });
      }

      console.log(`✅ Stream added to peer ${peerId}`);
    } catch (error) {
      console.error(`❌ Error adding stream to peer ${peerId}:`, error);
      throw error;
    }
  }

  /**
   * Get connection state for a peer
   * @param {string} peerId - ID of the peer
   * @returns {string} - Connection state
   */
  getConnectionState(peerId) {
    const peerConnection = this.peerConnections[peerId];
    if (!peerConnection) {
      return "not-found";
    }
    return peerConnection.connectionState || peerConnection.iceConnectionState;
  }

  /**
   * Get all connection states
   * @returns {object} - Object with peerId as keys and states as values
   */
  getAllConnectionStates() {
    const states = {};
    Object.keys(this.peerConnections).forEach((peerId) => {
      states[peerId] = this.getConnectionState(peerId);
    });
    return states;
  }
}

const webRTCService = new WebRTCService();
export default webRTCService;
