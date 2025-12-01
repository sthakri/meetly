import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

/**
 * Higher-Order Component (HOC) that allows both authenticated and guest users
 * to access the wrapped component.
 *
 * This HOC checks if the user is either:
 * 1. Authenticated with a regular token (localStorage)
 * 2. Has a valid guest session (sessionStorage)
 *
 * If neither is present, redirects to the landing page.
 *
 * Usage:
 *   export default withGuestOrAuth(YourComponent);
 *
 * Use Cases:
 * - /home - Allow both authenticated and guest users
 * - /:meetingCode - Allow anyone (guest or authenticated)
 *
 * For auth-only routes (like /history), use the regular withAuth HOC.
 */
const withGuestOrAuth = (WrappedComponent) => {
  const GuestOrAuthComponent = (props) => {
    const router = useNavigate();
    const { getUserType, validateGuestSession } = useContext(AuthContext);

    useEffect(() => {
      const checkAuthentication = async () => {
        const userType = getUserType();

        // Check if user has regular authentication token
        if (userType === "authenticated") {
          return; // User is authenticated, allow access
        }

        // Check if user has a guest session
        if (userType === "guest") {
          try {
            // Validate the guest session to ensure it's still valid
            const validation = await validateGuestSession();

            if (validation.valid) {
              return; // Guest session is valid, allow access
            } else {
              // Guest session is invalid/expired, redirect to landing
              console.warn("Guest session invalid:", validation.message);
              router("/");
            }
          } catch (error) {
            console.error("Error validating guest session:", error);
            router("/");
          }
        } else {
          // No authentication found (neither regular nor guest)
          router("/");
        }
      };

      checkAuthentication();
    }, [router, getUserType, validateGuestSession]);

    // Alternative simpler check without async validation (faster but less secure)
    // Uncomment this and remove the above if you want faster initial load
    /*
    useEffect(() => {
      if (!isAuthenticated()) {
        router("/");
      }
    }, [router, isAuthenticated]);
    */

    return <WrappedComponent {...props} />;
  };

  return GuestOrAuthComponent;
};

export default withGuestOrAuth;
