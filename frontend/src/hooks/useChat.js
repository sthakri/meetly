import { useState, useCallback } from "react";

/**
 * Custom hook for managing chat functionality
 * @param {object} socketService - Socket service instance
 * @returns {object} - Chat state and functions
 */
const useChat = (socketService) => {
  // Chat state
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [newMessages, setNewMessages] = useState(0);

  /**
   * Add a new message to the chat
   * @param {string} data - Message content
   * @param {string} sender - Sender's username
   * @param {string} socketIdSender - Sender's socket ID
   */
  const addMessage = useCallback(
    (data, sender, socketIdSender) => {
      console.log("💬 Adding message from:", sender);
      console.log("   Content:", data);

      setMessages((prevMessages) => [
        ...prevMessages,
        { sender: sender, data: data, timestamp: new Date().toISOString() },
      ]);

      // Increment new messages count if from another user
      if (socketIdSender && socketIdSender !== socketService?.getSocketId()) {
        setNewMessages((prevNewMessages) => {
          const newCount = prevNewMessages + 1;
          console.log(`📬 New messages count: ${newCount}`);
          return newCount;
        });
      }
    },
    [socketService]
  );

  /**
   * Handle message input change
   * @param {Event} e - Input change event
   */
  const handleMessageChange = useCallback((e) => {
    setMessage(e.target.value);
  }, []);

  /**
   * Send a message through the socket
   * @param {string} username - Current user's username
   */
  const sendMessage = useCallback(
    (username) => {
      if (!message.trim()) {
        console.warn("⚠️ Cannot send empty message");
        return;
      }

      if (!socketService) {
        console.error("❌ Socket service not available");
        return;
      }

      console.log(`📤 Sending message: "${message}" from ${username}`);
      socketService.sendChatMessage(message, username);

      // Clear input
      setMessage("");
      console.log("✅ Message sent successfully");
    },
    [message, socketService]
  );

  /**
   * Clear new messages count (e.g., when opening chat)
   */
  const clearNewMessages = useCallback(() => {
    console.log("🔔 Clearing new messages badge");
    setNewMessages(0);
  }, []);

  /**
   * Clear all messages (e.g., when leaving call)
   */
  const clearAllMessages = useCallback(() => {
    console.log("🗑️ Clearing all messages");
    setMessages([]);
    setMessage("");
    setNewMessages(0);
  }, []);

  /**
   * Get message count
   * @returns {number} - Total number of messages
   */
  const getMessageCount = useCallback(() => {
    return messages.length;
  }, [messages]);

  /**
   * Get messages from a specific sender
   * @param {string} sender - Sender's username
   * @returns {Array} - Filtered messages
   */
  const getMessagesBySender = useCallback(
    (sender) => {
      return messages.filter((msg) => msg.sender === sender);
    },
    [messages]
  );

  return {
    // State
    messages,
    message,
    newMessages,

    // Functions
    addMessage,
    handleMessageChange,
    sendMessage,
    clearNewMessages,
    clearAllMessages,

    // Utility functions
    getMessageCount,
    getMessagesBySender,
  };
};

export default useChat;
