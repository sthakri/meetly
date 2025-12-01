import { io } from "socket.io-client";

class SocketService {
  constructor() {
    this.socket = null;
    this.callbacks = {};
  }

  /**
   * Connect to the socket server
   * @param {string} url - Server URL to connect to
   * @param {object} options - Socket connection options
   */
  connect(url, options = { secure: false }) {
    if (this.socket && this.socket.connected) {
      console.log("Socket already connected");
      return this.socket;
    }

    this.socket = io.connect(url, options);
    console.log(`🔌 Connecting to socket server at ${url}`);

    this.socket.on("connect", () => {
      console.log(
        "✅ Socket connected successfully! Socket ID:",
        this.socket.id
      );
    });

    this.socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
    });

    this.socket.on("error", (error) => {
      console.error("Socket error:", error);
    });

    return this.socket;
  }

  /**
   * Setup socket event listeners with callbacks
   * @param {object} callbacks - Object containing event listeners
   * Example: { 'signal': handleSignal, 'chat-message': handleChat, ... }
   */
  setupListeners(callbacks) {
    if (!this.socket) {
      console.error("Socket not initialized. Call connect() first.");
      return;
    }

    this.callbacks = callbacks;

    // Setup all provided listeners
    Object.keys(callbacks).forEach((event) => {
      this.socket.on(event, callbacks[event]);
      console.log(`📡 Listener registered for event: ${event}`);
    });
  }

  /**
   * Join a call room
   * @param {string} path - The room path/URL to join
   */
  joinCall(path) {
    if (!this.socket) {
      console.error("Socket not initialized. Call connect() first.");
      return;
    }

    console.log(`📞 Joining call: ${path}`);
    this.socket.emit("join-call", path);
  }

  /**
   * Send a signal (WebRTC SDP/ICE) to another peer
   * @param {string} toId - Target socket ID
   * @param {string} message - Stringified signal data
   */
  sendSignal(toId, message) {
    if (!this.socket) {
      console.error("Socket not initialized. Call connect() first.");
      return;
    }

    console.log(`📤 Sending signal to ${toId}`);
    this.socket.emit("signal", toId, message);
  }

  /**
   * Send a chat message
   * @param {string} data - Message content
   * @param {string} sender - Sender's username
   */
  sendChatMessage(data, sender) {
    if (!this.socket) {
      console.error("Socket not initialized. Call connect() first.");
      return;
    }

    console.log(`💬 Sending chat message from ${sender}: ${data}`);
    this.socket.emit("chat-message", data, sender);
  }

  /**
   * Disconnect from the socket server
   */
  disconnect() {
    if (!this.socket) {
      console.warn("Socket not initialized.");
      return;
    }

    console.log("🔌 Disconnecting socket...");

    // Remove all listeners
    Object.keys(this.callbacks).forEach((event) => {
      this.socket.off(event);
    });

    this.socket.disconnect();
    this.socket = null;
    this.callbacks = {};
  }

  /**
   * Get the current socket instance
   */
  getSocket() {
    return this.socket;
  }

  /**
   * Get the current socket ID
   */
  getSocketId() {
    return this.socket ? this.socket.id : null;
  }

  /**
   * Check if socket is connected
   */
  isConnected() {
    return this.socket && this.socket.connected;
  }

  /**
   * Remove a specific event listener
   * @param {string} event - Event name to remove listener for
   */
  removeListener(event) {
    if (!this.socket) {
      console.warn("Socket not initialized.");
      return;
    }

    this.socket.off(event);
    delete this.callbacks[event];
    console.log(`🔇 Removed listener for event: ${event}`);
  }
}

const socketService = new SocketService();
export default socketService;
