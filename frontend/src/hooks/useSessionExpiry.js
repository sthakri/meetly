import { useState, useEffect, useCallback } from "react";

/**
 * useSessionExpiry Hook
 *
 * Custom hook to monitor guest session expiry time and trigger warnings at
 * configurable thresholds. Checks session expiry every 30 seconds and provides
 * formatted time remaining.
 *
 * @param {Object} options - Configuration options
 * @param {number} [options.warningTime=5] - Minutes before expiry to show warning
 * @param {number} [options.criticalTime=1] - Minutes before expiry to show critical alert
 * @param {Function} [options.onExpiry] - Callback when session expires
 * @param {Function} [options.onWarning] - Callback when warning threshold is reached
 * @param {Function} [options.onCritical] - Callback when critical threshold is reached
 *
 * @returns {Object} Session expiry state and helpers
 * @returns {number|null} returns.timeRemaining - Minutes remaining until expiry
 * @returns {boolean} returns.isExpired - Whether session has expired
 * @returns {boolean} returns.warningShown - Whether warning has been shown
 * @returns {boolean} returns.criticalShown - Whether critical alert has been shown
 * @returns {Function} returns.formatTimeRemaining - Format minutes as human-readable string
 * @returns {Function} returns.resetWarnings - Reset warning states
 *
 * @example
 * const { timeRemaining, isExpired, formatTimeRemaining } = useSessionExpiry({
 *   warningTime: 5,
 *   criticalTime: 1,
 *   onExpiry: () => logout(),
 *   onWarning: () => showWarning(),
 * });
 */
const useSessionExpiry = ({
  warningTime = 5,
  criticalTime = 1,
  onExpiry,
  onWarning,
  onCritical,
} = {}) => {
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [warningShown, setWarningShown] = useState(false);
  const [criticalShown, setCriticalShown] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  /**
   * Calculate remaining time until session expiry
   * Reads expiry time from sessionStorage and computes difference
   *
   * @returns {number|null} Minutes remaining, 0 if expired, null if no session
   */
  const calculateTimeRemaining = useCallback(() => {
    const guestData = sessionStorage.getItem("guestUserData");

    if (!guestData) {
      return null;
    }

    try {
      const { expiresAt } = JSON.parse(guestData);
      const expiryTime = new Date(expiresAt).getTime();
      const currentTime = Date.now();
      const remainingMs = expiryTime - currentTime;

      if (remainingMs <= 0) {
        return 0;
      }

      // Return remaining time in minutes
      return Math.floor(remainingMs / 1000 / 60);
    } catch (error) {
      // Silently handle parse errors - session data may be corrupted
      return null;
    }
  }, []);

  /**
   * Format time remaining as human-readable string
   *
   * @param {number|null} minutes - Minutes to format
   * @returns {string} Formatted time string (e.g., "5 minutes", "1h 30m")
   */
  const formatTimeRemaining = useCallback((minutes) => {
    if (minutes === null) return "";
    if (minutes < 1) return "less than a minute";
    if (minutes === 1) return "1 minute";
    if (minutes < 60) return `${minutes} minutes`;

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (mins === 0) {
      return hours === 1 ? "1 hour" : `${hours} hours`;
    }

    return `${hours}h ${mins}m`;
  }, []);

  /**
   * Monitor session expiry and trigger callbacks at configured thresholds
   * Runs every 30 seconds to check remaining time and update state
   */
  useEffect(() => {
    /**
     * Check current expiry status and trigger appropriate callbacks
     */
    const checkExpiry = () => {
      const remaining = calculateTimeRemaining();
      setTimeRemaining(remaining);

      // If no guest session exists, reset all states
      if (remaining === null) {
        setWarningShown(false);
        setCriticalShown(false);
        setIsExpired(false);
        return;
      }

      // Session has expired - trigger expiry callback once
      if (remaining === 0) {
        if (!isExpired) {
          setIsExpired(true);
          if (onExpiry) {
            onExpiry();
          }
        }
        return;
      }

      // Critical warning threshold reached (default: 1 minute)
      if (remaining <= criticalTime && !criticalShown) {
        setCriticalShown(true);
        if (onCritical) {
          onCritical(remaining);
        }
      }

      // Warning threshold reached (default: 5 minutes)
      if (remaining <= warningTime && !warningShown) {
        setWarningShown(true);
        if (onWarning) {
          onWarning(remaining);
        }
      }
    };

    // Check immediately on mount
    checkExpiry();

    // Set up interval to check every 30 seconds
    const interval = setInterval(checkExpiry, 30000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [
    calculateTimeRemaining,
    warningTime,
    criticalTime,
    warningShown,
    criticalShown,
    isExpired,
    onExpiry,
    onWarning,
    onCritical,
  ]);

  /**
   * Reset all warning states
   * Useful for testing or when session is renewed
   */
  const resetWarnings = useCallback(() => {
    setWarningShown(false);
    setCriticalShown(false);
    setIsExpired(false);
  }, []);

  return {
    timeRemaining,
    isExpired,
    warningShown,
    criticalShown,
    formatTimeRemaining,
    resetWarnings,
  };
};

export default useSessionExpiry;
