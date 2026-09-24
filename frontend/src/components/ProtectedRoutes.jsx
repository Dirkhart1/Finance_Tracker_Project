import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

function ProtectedRoute({ children }) {
  const [authenticated, setAuthenticated] = useState(null);

  const API_URL = `http://${window.location.hostname}:5000`;
  
  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const response = await fetch(`${API_URL}/me`, {
          method: "GET",
          credentials: "include"
        });

        if (response.ok) {
          setAuthenticated(true);
        } else {
          setAuthenticated(false);
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        setAuthenticated(false);
      }
    };

    checkAuthentication();
  }, []);

  // Still checking with Flask
  if (authenticated === null) {
    return <div>Loading...</div>;
  }

  // Flask says the user isn't authenticated
  if (!authenticated) {
    return <Navigate to="/" replace />;
  }

  // Flask says the user is authenticated
  return children;
}

export default ProtectedRoute;