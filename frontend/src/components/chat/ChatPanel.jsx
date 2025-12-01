import React, { useEffect, useRef } from "react";
import { TextField, Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import ChatMessage from "./ChatMessage";
import styles from "./ChatPanel.module.css";

const ChatPanel = ({
  isOpen,
  onClose,
  messages,
  username,
  message,
  onMessageChange,
  onSendMessage,
}) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!isOpen) return null;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className={styles.chatPanel}>
      <div className={styles.header}>
        <h3>Chat</h3>
        <button
          onClick={onClose}
          className={styles.closeButton}
          aria-label="Close chat"
        >
          <CloseIcon fontSize="small" />
        </button>
      </div>

      <div className={styles.messageList}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((item, index) => (
            <ChatMessage
              key={index}
              sender={item.sender}
              text={item.data}
              timestamp={item.timestamp}
              isOwn={item.sender === username}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={styles.inputArea}>
        <TextField
          className={styles.textField}
          id="outlined-basic"
          label="Type a message..."
          variant="outlined"
          size="small"
          value={message}
          onChange={onMessageChange}
          onKeyDown={handleKeyDown}
          multiline
          maxRows={3}
        />
        <Button
          variant="contained"
          color="primary"
          onClick={onSendMessage}
          className={styles.sendButton}
          disabled={!message.trim()}
        >
          <SendIcon />
        </Button>
      </div>
    </div>
  );
};

export default ChatPanel;
