import httpStatus from "http-status";
import crypto from "crypto";
import { GuestSession } from "../models/guestSession.model.js";

/**
 * Create a new guest session
 * @route POST /api/guest/create-session
 * @body { guestName?: string, meetingCode?: string }
 * @returns { sessionToken, username, name, expiresAt, guestId }
 */
const createGuestSession = async (req, res) => {
  try {
    const { guestName, meetingCode } = req.body;

    // Generate unique guest username with random string
    const randomString = crypto.randomBytes(8).toString("hex");
    const username = `guest_${randomString}`;

    // Generate session token (32 bytes for security)
    const sessionToken = crypto.randomBytes(32).toString("hex");

    // Set expiry to 24 hours from now
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // Use provided guest name or generate default
    const finalGuestName = guestName || `Guest ${randomString.substring(0, 6)}`;

    // Create new guest session
    const guestSession = new GuestSession({
      guestId: sessionToken, // Using session token as unique guest ID
      guestName: finalGuestName,
      meetingCode: meetingCode || "",
      joinedAt: new Date(),
      expiresAt: expiresAt,
      isActive: true,
    });

    await guestSession.save();

    return res.status(httpStatus.CREATED).json({
      sessionToken: sessionToken,
      username: username,
      name: finalGuestName,
      expiresAt: expiresAt,
      guestId: sessionToken,
      message: "Guest session created successfully",
    });
  } catch (e) {
    console.error("Error creating guest session:", e);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: `Failed to create guest session: ${e.message}`,
    });
  }
};

/**
 * Validate an existing guest session
 * @route POST /api/guest/validate-session
 * @body { sessionToken: string }
 * @returns { valid: boolean, user?: { guestId, guestName, username, expiresAt } }
 */
const validateGuestSession = async (req, res) => {
  try {
    const { sessionToken } = req.body;

    if (!sessionToken) {
      return res.status(httpStatus.BAD_REQUEST).json({
        valid: false,
        message: "Session token is required",
      });
    }

    // Find session in database
    const guestSession = await GuestSession.findOne({ guestId: sessionToken });

    if (!guestSession) {
      return res.status(httpStatus.NOT_FOUND).json({
        valid: false,
        message: "Session not found",
      });
    }

    // Check if session is expired
    const now = new Date();
    if (guestSession.expiresAt < now) {
      // Mark as inactive if expired
      guestSession.isActive = false;
      await guestSession.save();

      return res.status(httpStatus.UNAUTHORIZED).json({
        valid: false,
        message: "Session has expired",
      });
    }

    // Check if session is active
    if (!guestSession.isActive) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        valid: false,
        message: "Session is inactive",
      });
    }

    // Update last activity
    await guestSession.updateActivity();

    // Generate username for response
    const randomString = guestSession.guestId.substring(0, 16);
    const username = `guest_${randomString}`;

    // Return valid session with user details
    return res.status(httpStatus.OK).json({
      valid: true,
      user: {
        guestId: guestSession.guestId,
        guestName: guestSession.guestName,
        username: username,
        expiresAt: guestSession.expiresAt,
        meetingCode: guestSession.meetingCode,
        joinedAt: guestSession.joinedAt,
      },
      message: "Session is valid",
    });
  } catch (e) {
    console.error("Error validating guest session:", e);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      valid: false,
      message: `Failed to validate session: ${e.message}`,
    });
  }
};

/**
 * End/terminate a guest session
 * @route POST /api/guest/end-session
 * @body { sessionToken: string }
 * @returns { success: boolean, message: string }
 */
const endGuestSession = async (req, res) => {
  try {
    const { sessionToken } = req.body;

    if (!sessionToken) {
      return res.status(httpStatus.BAD_REQUEST).json({
        success: false,
        message: "Session token is required",
      });
    }

    // Find and deactivate session
    const updatedSession = await GuestSession.deactivateSession(sessionToken);

    if (!updatedSession) {
      return res.status(httpStatus.NOT_FOUND).json({
        success: false,
        message: "Session not found",
      });
    }

    return res.status(httpStatus.OK).json({
      success: true,
      message: "Guest session ended successfully",
    });
  } catch (e) {
    console.error("Error ending guest session:", e);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: `Failed to end session: ${e.message}`,
    });
  }
};

/**
 * Get active guest sessions for a meeting (optional utility)
 * @route GET /api/guest/active-sessions/:meetingCode
 * @param meetingCode
 * @returns { sessions: [...] }
 */
const getActiveGuestSessions = async (req, res) => {
  try {
    const { meetingCode } = req.params;

    if (!meetingCode) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "Meeting code is required",
      });
    }

    const activeSessions = await GuestSession.findActiveSessions(meetingCode);

    return res.status(httpStatus.OK).json({
      count: activeSessions.length,
      sessions: activeSessions.map((session) => ({
        guestId: session.guestId,
        guestName: session.guestName,
        joinedAt: session.joinedAt,
        lastActiveAt: session.lastActiveAt,
      })),
    });
  } catch (e) {
    console.error("Error fetching active sessions:", e);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: `Failed to fetch active sessions: ${e.message}`,
    });
  }
};

export {
  createGuestSession,
  validateGuestSession,
  endGuestSession,
  getActiveGuestSessions,
};
