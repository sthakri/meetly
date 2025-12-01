import React from "react";
import VideoPlayer from "./VideoPlayer";
import styles from "./VideoGrid.module.css";

/**
 * VideoGrid Component
 * Displays video players in a responsive grid layout
 * Automatically adjusts grid columns based on number of participants
 * @param {object} props
 * @param {Array} props.videos - Array of video objects with stream, socketId, username
 * @param {MediaStream} props.localStream - Local user's video stream
 * @param {string} props.localUsername - Local user's username
 * @param {boolean} props.audio - Local audio state
 * @param {boolean} props.video - Local video state
 * @param {React.Ref} props.localVideoRef - Ref for local video element
 * @param {boolean} props.showLocalVideo - Whether to show local video in grid (default: true)
 */
export default function VideoGrid({
  videos = [],
  localStream,
  localUsername,
  audio = true,
  video = true,
  localVideoRef,
  showLocalVideo = true,
}) {
  // Calculate total participants (peers + local user if shown)
  const totalParticipants = showLocalVideo ? videos.length + 1 : videos.length;

  /**
   * Determine grid layout class based on number of participants
   * Uses Bootstrap-inspired responsive grid system
   */
  const getGridClass = () => {
    if (totalParticipants === 1) return styles.grid1;
    if (totalParticipants === 2) return styles.grid2;
    if (totalParticipants <= 4) return styles.grid4;
    if (totalParticipants <= 6) return styles.grid6;
    if (totalParticipants <= 9) return styles.grid9;
    return styles.gridMany;
  };

  console.log(`📊 VideoGrid: ${totalParticipants} participants in grid`);

  return (
    <div className={`${styles.videoGrid} ${getGridClass()}`}>
      {/* Local Video */}
      {showLocalVideo && localStream && (
        <div className={styles.videoWrapper}>
          <VideoPlayer
            stream={localStream}
            muted={true}
            isLocal={true}
            username={localUsername}
            audioMuted={!audio}
            videoOff={!video}
            videoRef={localVideoRef}
          />
        </div>
      )}

      {/* Peer Videos */}
      {videos.map((videoItem) => {
        // Generate username from socketId if not provided
        const peerUsername =
          videoItem.username || `User${videoItem.socketId.slice(-4)}`;

        return (
          <div key={videoItem.socketId} className={styles.videoWrapper}>
            <VideoPlayer
              stream={videoItem.stream}
              socketId={videoItem.socketId}
              username={peerUsername}
              muted={false}
              isLocal={false}
              audioMuted={videoItem.audioMuted}
              videoOff={videoItem.videoOff}
            />
          </div>
        );
      })}

      {/* Empty State */}
      {totalParticipants === 0 && (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateContent}>
            <h3>Waiting for participants...</h3>
            <p>Share the meeting link to invite others</p>
          </div>
        </div>
      )}
    </div>
  );
}
