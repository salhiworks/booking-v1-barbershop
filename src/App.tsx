import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { isSupabaseConfigured } from "@/lib/supabase";
import { ConfigNotice } from "@/components/ui/ConfigNotice";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { AdminLayout } from "@/components/admin/Layout";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Overview from "@/pages/admin/Overview";
import Appointments from "@/pages/admin/Appointments";
import ServicesAdmin from "@/pages/admin/Services";
import BusinessHoursPage from "@/pages/admin/BusinessHours";
import BlockedDatesPage from "@/pages/admin/BlockedDates";
import SettingsPage from "@/pages/admin/Settings";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        {!isSupabaseConfigured && <DemoBanner />}
        <Routes>
          <Route path="/" element={<Home />} />

          {/* Admin routes require real Supabase. Show a friendly notice
              instead of bricking them with placeholder credentials. */}
          {isSupabaseConfigured ? (
            <>
              <Route path="/admin/login" element={<Login />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Overview />} />
                <Route path="appointments" element={<Appointments />} />
                <Route path="services" element={<ServicesAdmin />} />
                <Route path="hours" element={<BusinessHoursPage />} />
                <Route path="blocked" element={<BlockedDatesPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </>
          ) : (
            <Route path="/admin/*" element={<ConfigNotice />} />
          )}

          <Route path="*" element={<Home />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
