import React, { createContext, useContext, useState, useCallback } from "react";
import { Snackbar, Alert, IconButton } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

/**
 * Error Context for global error handling
 * Provides centralized error management across the application
 */
const ErrorContext = createContext();

/**
 * Custom hook to access error context
 *
 * @throws {Error} If used outside of ErrorProvider
 * @returns {Object} Error context with showError and hideError functions
 */
export const useError = () => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error("useError must be used within ErrorProvider");
  }
  return context;
};

/**
 * ErrorProvider Component
 *
 * Provides global error handling functionality through context.
 * Displays error messages in a snackbar at the bottom of the screen.
 *
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 *
 * @example
 * // Wrap your app with ErrorProvider
 * <ErrorProvider>
 *   <App />
 * </ErrorProvider>
 *
 * // Use in components
 * const { showError } = useError();
 * showError("Something went wrong", "error", 6000, retryFunction);
 */
export const ErrorProvider = ({ children }) => {
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);

  /**
   * Display an error message
   *
   * @param {string} message - Error message to display
   * @param {string} [severity="error"] - Severity level (error, warning, info, success)
   * @param {number} [duration=6000] - How long to display the message in milliseconds
   * @param {Function} [action=null] - Optional retry action callback
   */
  const showError = useCallback(
    (message, severity = "error", duration = 6000, action = null) => {
      setError({
        message,
        severity,
        duration,
        action,
      });
      setOpen(true);
    },
    []
  );

  /**
   * Hide the currently displayed error
   */
  const hideError = useCallback(() => {
    setOpen(false);
  }, []);

  /**
   * Handle snackbar close event
   * Prevents closing on clickaway to ensure user sees the error
   */
  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    hideError();
  };

  /**
   * Execute the retry action if provided
   */
  const handleAction = () => {
    if (error?.action) {
      error.action();
    }
    hideError();
  };

  return (
    <ErrorContext.Provider value={{ showError, hideError }}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={error?.duration}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleClose}
          severity={error?.severity || "error"}
          variant="filled"
          sx={{ width: "100%" }}
          action={
            error?.action && (
              <IconButton
                size="small"
                aria-label="retry"
                color="inherit"
                onClick={handleAction}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            )
          }
        >
          {error?.message}
        </Alert>
      </Snackbar>
    </ErrorContext.Provider>
  );
};
