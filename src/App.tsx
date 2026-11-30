import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import { GuestOnly, RequireAuth } from "./components/RouteGuards";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import RoomsPage from "./pages/rooms/RoomsPage";
import RoomPage from "./pages/rooms/RoomPage";
import { AuthProvider } from "./hooks/authProvider";
import { useTranslation } from "react-i18next";

function AppFrame() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    document.documentElement.lang = i18n.language.toLowerCase().startsWith("en") ? "en" : "pl";
  }, [i18n.language]);

  return (
    <div className="min-h-screen bg-[#f3f5f2] text-[#17241f]">
      <Navbar />
      <main
        className={`mx-auto w-full px-4 pb-14 pt-8 sm:px-7 lg:px-10 ${
          isAuthPage ? "max-w-6xl" : "max-w-[1440px]"
        }`}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={
              <GuestOnly>
                <LoginPage />
              </GuestOnly>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnly>
                <RegisterPage />
              </GuestOnly>
            }
          />
          <Route
            path="/rooms"
            element={
              <RequireAuth>
                <RoomsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/rooms/:roomId"
            element={
              <RequireAuth>
                <RoomPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="border-t border-[#e2e8e3] bg-white/70">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-5 text-xs text-[#738078] sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-10">
          <span>{t("footer.brand")}</span>
          <span>{t("footer.tagline")}</span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <AppFrame />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
