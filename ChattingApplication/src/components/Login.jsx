// src/components/Login/Login.jsx
import React, { useRef, useState } from "react";
import { useAuth } from "../utils/constants";
import "../styles/Login.scss";

const Login = () => {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login, serverUrl } = useAuth();
  const ws = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validate inputs
    if (!username.trim()) {
      setError("Username is required");
      setIsLoading(false);
      return;
    }

    // Validate username format (alphanumeric, 3-20 chars)
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      setError(
        "Username must be 3-20 characters and can only contain letters, numbers, and underscores"
      );
      setIsLoading(false);
      return;
    }

    const trimmedUsername = username.trim();

    try {
      // Create WebSocket connection
      ws.current = new WebSocket(serverUrl); // Browser api to communicate to the server
      // Set up event handlers
      ws.current.onopen = () => {
        console.log("WebSocket connected, checking username availability...");
        // Send username data and check request to the server
        ws.current.send(
          JSON.stringify({
            type: "check_username",
            username: trimmedUsername,
          })
        );
        // login(trimmedUsername) it worked;
        console.log("server received the username");
      };

      // this is an event handler that the server sends message back to the clients
      ws.current.onmessage = (event) => {
        console.log("Raw server message:", event.data);

        try {
          const response = JSON.parse(event.data);
          console.log("Parsed server response:", response);

          if (response.type === "username_available") {
            console.log("✅ Username available, logging in...");
            login(trimmedUsername);
            // keep socket open for chat, don’t close here
          } else if (response.type === "username_taken") {
            console.error("❌ Username already taken");
            setError("Username is already taken. Please choose another one.");
            setIsLoading(false);
            // don’t close if this socket is reused for retries
          } else {
            console.warn("⚠️ Unexpected server response:", response);
            setError("Unexpected server response");
            setIsLoading(false);
          }
        } catch (error) {
          console.error("Error parsing server response:", error);
          setError("Invalid server response");
          setIsLoading(false);
        }
      };

      ws.current.onerror = (error) => {
        console.error("WebSocket error:", error);
        setError(
          "Failed to connect to the server. Please make sure the server is running on port 8080."
        );
        setIsLoading(false);
      };

      ws.current.onclose = (event) => {
        console.log("WebSocket connection closed", event.code, event.reason);
      };

      // Set timeout for connection attempt
      setTimeout(() => {
        if (ws.current.readyState !== WebSocket.OPEN) {
          setError(
            "Connection timeout. Please check if the server is running on port 8080."
          );
          setIsLoading(false);
          ws.current.close();
        }
      }, 5000);
    } catch (error) {
      console.error("Connection error:", error);
      setError("Failed to establish connection: " + error.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Chat Application</h1>
        <p className="login-subtitle">Enter your username to join the chat</p>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter unique username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              autoComplete="off"
              maxLength={20}
              autoFocus
            />
            <div className="input-hint">
              3-20 characters, letters, numbers, and underscores only
            </div>
          </div>

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? "Connecting..." : "Join Chat"}
          </button>
        </form>

        <div className="login-footer">
          <p>Server: {serverUrl}</p>
          <p>Make sure the server is running before connecting.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
