import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { isSupabaseConfigured } from "./lib/supabase";
import { SetupScreen } from "./components/ui/SetupScreen";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {import.meta.env.PROD && !isSupabaseConfigured ? (
      // A live site never falls back to demo data or a demo dashboard.
      <SetupScreen />
    ) : (
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )}
  </React.StrictMode>,
);
