import { Routes, Route } from "react-router-dom";
import AppLayout from "./AppLayout";
import ProtectedRoute from "../components/ProtectedRoute";

import Home from "../pages/Home/Home";
import Dashboard from "../pages/Dashboard/Dashboard";
import Indicators from "../pages/Indicators/Indicators";
import Reports from "../pages/Reports/Reports";
import TestPage from "../pages/Test/TestPage";
import ResultPage from "../pages/Test/ResultPage";
import Login from "../pages/Login/Login";
import Profile from "../pages/Profile/Profile";
import Settings from "../pages/Settings/Settings";
import Register from "../pages/Register/Register";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/indicators" element={<ProtectedRoute><Indicators /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/test" element={<ProtectedRoute><TestPage /></ProtectedRoute>} />
        <Route path="/test/result" element={<ProtectedRoute><ResultPage /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
