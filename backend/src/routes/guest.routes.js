import { Router } from "express";
import {
  createGuestSession,
  validateGuestSession,
  endGuestSession,
  getActiveGuestSessions,
} from "../controllers/guest.controller.js";

const router = Router();

// Create a new guest session
// POST /api/v1/guest/create
router.route("/create").post(createGuestSession);

// Validate an existing guest session
// POST /api/v1/guest/validate
router.route("/validate").post(validateGuestSession);

// End/terminate a guest session (optional)
// POST /api/v1/guest/end
router.route("/end").post(endGuestSession);

// Get active guest sessions for a meeting (optional utility)
router.route("/active-sessions/:meetingCode").get(getActiveGuestSessions);

export default router;
