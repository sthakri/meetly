import React from "react";
import styles from "./ChatMessage.module.css";

/**
 * ChatMessage Component
 * Displays a single chat message with sender and timestamp
 * @param {object} props
 * @param {string} props.sender - Sender name
 * @param {string} props.text - Message text
 * @param {string} [props.timestamp] - ISO timestamp string
 * @param {boolean} [props.isOwn] - Whether this message is from the current user
 */
export default function ChatMessage({
  sender,
  text,
  timestamp,
  isOwn = false,
}) {
  // Format timestamp as HH:MM (24h) with leading zeros
  const formatTimestamp = (ts) => {
    if (!ts) return "";
    const date = new Date(ts);
    if (Number.isNaN(date.getTime())) return "";
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const timeLabel = formatTimestamp(timestamp);

  return (
    <div className={`${styles.message} ${isOwn ? styles.own : styles.other}`}>
      <div className={styles.headerRow}>
        <span className={styles.sender}>{sender || "Unknown"}</span>
        {timeLabel && <span className={styles.timestamp}>{timeLabel}</span>}
      </div>
      <div className={styles.bodyRow}>
        <p className={styles.text}>{text}</p>
      </div>
    </div>
  );
}
