import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import App from "./App.jsx";
import Login from "./Login.jsx";
import Register from "./Register.jsx";

function AuthApp() {
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [showRegister, setShowRegister] = useState(false);

  const handleLogin = () => {
    const savedToken = localStorage.getItem("token");
    setToken(savedToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  if (!token) {
    if (showRegister) {
      return (
        <Register
          onLogin={() => setShowRegister(false)}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onRegister={() => setShowRegister(true)}
      />
    );
  }

  return <App />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthApp />
  </StrictMode>
);