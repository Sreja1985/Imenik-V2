import React, { useEffect } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "./App.css";
import Admin from "./pages/Admin/Admin";
import Client from "./pages/Client/Client";
import { useLoginContext } from "../src/context/login.context";

function App() {
  const { isAuthenticated, checkingAuth } = useLoginContext();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (checkingAuth) return;

    if (isAuthenticated && !location.pathname.startsWith("/dashboard")) {
      navigate("/dashboard", { replace: true });
    } else if (!isAuthenticated && location.pathname.startsWith("/dashboard")) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, checkingAuth, location.pathname, navigate]);

  if (checkingAuth) {
    return (
      <div className="App d-flex justify-content-center align-items-center vh-100">
        <span>Učitavanje...</span>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        {isAuthenticated ? (
          <>
            <Route path="/dashboard/*" element={<Admin />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </>
        ) : (
          <>
            <Route path="/*" element={<Client />} />
          </>
        )}
      </Routes>
    </div>
  );
}

export default App;