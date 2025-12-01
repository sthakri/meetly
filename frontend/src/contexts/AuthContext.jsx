import axios from "axios";
import httpStatus from "http-status";
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// import server from "../environment";

const server = "http://localhost:8000";

export const AuthContext = createContext({});

const client = axios.create({
  baseURL: `${server}/api/v1/users`,
});

const guestClient = axios.create({
  baseURL: `${server}/api/v1/guest`,
});

export const AuthProvider = ({ children }) => {
  const authContext = useContext(AuthContext);

  const [userData, setUserData] = useState(authContext);
  const [isGuest, setIsGuest] = useState(false);

  const router = useNavigate();

  // Initialize authentication state from storage on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const guestToken = sessionStorage.getItem("guestSessionToken");
    const guestData = sessionStorage.getItem("guestUserData");

    if (token) {
      setIsGuest(false);
    } else if (guestToken && guestData) {
      setIsGuest(true);
      try {
        const parsedGuestData = JSON.parse(guestData);
        setUserData(parsedGuestData);
      } catch (error) {
        console.error("Failed to parse guest data:", error);
        sessionStorage.removeItem("guestSessionToken");
        sessionStorage.removeItem("guestUserData");
      }
    }
  }, []);

  const handleRegister = async (name, username, password) => {
    try {
      let request = await client.post("/register", {
        name: name,
        username: username,
        password: password,
      });

      if (request.status === httpStatus.CREATED) {
        return request.data.message;
      }
    } catch (err) {
      throw err;
    }
  };

  const handleLogin = async (username, password) => {
    try {
      let request = await client.post("/login", {
        username: username,
        password: password,
      });

      console.log(username, password);
      console.log(request.data);

      if (request.status === httpStatus.OK) {
        localStorage.setItem("token", request.data.token);
        router("/home");
      }
    } catch (err) {
      throw err;
    }
  };

  const getHistoryOfUser = async () => {
    try {
      let request = await client.get("/get_all_activity", {
        params: {
          token: localStorage.getItem("token"),
        },
      });
      return request.data;
    } catch (err) {
      throw err;
    }
  };

  const addToUserHistory = async (meetingCode) => {
    try {
      let request = await client.post("/add_to_activity", {
        token: localStorage.getItem("token"),
        meeting_code: meetingCode,
      });
      return request;
    } catch (e) {
      throw e;
    }
  };

  // Guest user functions
  const createGuestSession = async (name, meetingCode) => {
    try {
      const request = await guestClient.post("/create", {
        guestName: name || "Guest User",
        meetingCode: meetingCode || "",
      });

      if (request.status === httpStatus.CREATED) {
        const {
          sessionToken,
          username,
          name: guestName,
          expiresAt,
        } = request.data;

        // Store guest session in sessionStorage (cleared on browser close)
        sessionStorage.setItem("guestSessionToken", sessionToken);
        sessionStorage.setItem(
          "guestUserData",
          JSON.stringify({
            username,
            name: guestName,
            expiresAt,
            isGuest: true,
          })
        );

        // Update state
        setIsGuest(true);
        setUserData({
          username,
          name: guestName,
          expiresAt,
          isGuest: true,
        });

        return {
          success: true,
          sessionToken,
          username,
          name: guestName,
          expiresAt,
        };
      }
    } catch (error) {
      console.error("Failed to create guest session:", error);
      throw error;
    }
  };

  const validateGuestSession = async () => {
    try {
      const sessionToken = sessionStorage.getItem("guestSessionToken");

      if (!sessionToken) {
        return { valid: false, message: "No guest session found" };
      }

      const request = await guestClient.post("/validate", {
        sessionToken,
      });

      if (request.status === httpStatus.OK && request.data.valid) {
        // Update user data with validated info
        const { user } = request.data;
        setUserData({
          ...user,
          isGuest: true,
        });
        setIsGuest(true);

        return {
          valid: true,
          user: {
            ...user,
            isGuest: true,
          },
        };
      } else {
        // Invalid or expired session
        clearGuestSession();
        return { valid: false, message: request.data.message };
      }
    } catch (error) {
      if (
        error.response?.status === httpStatus.NOT_FOUND ||
        error.response?.status === httpStatus.UNAUTHORIZED
      ) {
        // Session expired or invalid
        clearGuestSession();
        return {
          valid: false,
          message: error.response?.data?.message || "Guest session invalid",
        };
      }
      console.error("Failed to validate guest session:", error);
      throw error;
    }
  };

  const clearGuestSession = () => {
    sessionStorage.removeItem("guestSessionToken");
    sessionStorage.removeItem("guestUserData");
    setIsGuest(false);
    setUserData({});
  };

  const logout = () => {
    // Clear authenticated user session
    localStorage.removeItem("token");

    // Clear guest session
    clearGuestSession();

    // Reset state
    setUserData({});
    setIsGuest(false);

    // Navigate to landing page
    router("/");
  };

  // Helper function to check if user is authenticated (either regular or guest)
  const isAuthenticated = () => {
    const hasRegularToken = !!localStorage.getItem("token");
    const hasGuestToken = !!sessionStorage.getItem("guestSessionToken");
    return hasRegularToken || hasGuestToken;
  };

  // Helper function to get user type
  const getUserType = () => {
    if (localStorage.getItem("token")) {
      return "authenticated";
    } else if (sessionStorage.getItem("guestSessionToken")) {
      return "guest";
    }
    return "none";
  };

  // Get current user info
  const getCurrentUser = () => {
    const userType = getUserType();

    if (userType === "authenticated") {
      return {
        type: "authenticated",
        token: localStorage.getItem("token"),
        data: userData,
      };
    } else if (userType === "guest") {
      return {
        type: "guest",
        sessionToken: sessionStorage.getItem("guestSessionToken"),
        data: userData,
      };
    }

    return {
      type: "none",
      token: null,
      data: null,
    };
  };

  const data = {
    userData,
    setUserData,
    isGuest,
    setIsGuest,
    addToUserHistory,
    getHistoryOfUser,
    handleRegister,
    handleLogin,
    createGuestSession,
    validateGuestSession,
    clearGuestSession,
    logout,
    isAuthenticated,
    getUserType,
    getCurrentUser,
  };

  return <AuthContext.Provider value={data}>{children}</AuthContext.Provider>;
};
