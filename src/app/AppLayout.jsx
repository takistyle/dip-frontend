import { Outlet } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";

/**
 * AppLayout - Main layout wrapper
 * Provides consistent header, footer, and content area structure
 */
export default function AppLayout() {
  return (
    <div className="page">
      <Header />
      <main className="main">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
