import { Routes, Route } from "react-router-dom";
import AppLayout from "./AppLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminRoute from "../components/AdminRoute";

import Home from "../pages/Home/Home";
import Reports from "../pages/Reports/Reports";
import TestPage from "../pages/Test/TestPage";
import ResultPage from "../pages/Test/ResultPage";
import Login from "../pages/Login/Login";
import Profile from "../pages/Profile/Profile";
import Settings from "../pages/Settings/Settings";
import Register from "../pages/Register/Register";
import Admin from "../pages/Admin/Admin";

import ConfirmEmailPage from "../pages/ConfirmEmailPage/ConfirmEmailPage";
import ResetPasswordPage from "../pages/ResetPasswordPage/ResetPasswordPage";
import NewPasswordPage from "../pages/NewPasswordPage/NewPasswordPage";
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portal/confirm-email/:uidb64/:token" element={<ConfirmEmailPage />} />
        <Route path="/portal/confirm-email/:uidb64/:token/" element={<ConfirmEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/portal/reset-password/:uidb64/:token/" element={<NewPasswordPage />} />

        <Route path="/portal/new-password/:uidb64/:token/" element={<NewPasswordPage />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/test" element={<ProtectedRoute><TestPage /></ProtectedRoute>} />
        <Route path="/test/result" element={<ProtectedRoute><ResultPage /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
      </Route>
    </Routes>
  );
}
