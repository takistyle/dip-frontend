import { Routes, Route } from "react-router-dom";
import AppLayout from "./AppLayout";

import Home from "../pages/Home/Home";
import Dashboard from "../pages/Dashboard/Dashboard";
import Indicators from "../pages/Indicators/Indicators";
import Reports from "../pages/Reports/Reports";
import TestPage from "../pages/Test/TestPage";
import ResultPage from "../pages/Test/ResultPage";
import Login from "../pages/Login/Login";
import Profile from "../pages/Profile/Profile";
import Register from "../pages/Register/Register";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/indicators" element={<Indicators />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/test/result" element={<ResultPage />} />
        <Route path="/register" element={<Register />} />
      </Route>
    </Routes>
  );
}
