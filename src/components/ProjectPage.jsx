import { Navigate, Route, Routes, useParams } from "react-router-dom";
import RewardHubEmbed from "./RewardHubEmbed";
import UserCards from "./UserCards";
import InquiriesPage from "./InquiriesPage";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import { ChatAuthProvider } from "../context/ChatAuthContext.jsx";
import { SocketProvider } from "../context/SocketContext.jsx";
import ChatLoginPage from "../pages/chat/ChatLoginPage.jsx";
import ChatRegisterPage from "../pages/chat/ChatRegisterPage.jsx";
import ForgotPasswordPage from "../pages/chat/ForgotPasswordPage.jsx";
import ResetPasswordPage from "../pages/chat/ResetPasswordPage.jsx";
import VerifyEmailPage from "../pages/chat/VerifyEmailPage.jsx";
import ChatApp from "../pages/chat/ChatApp.jsx";
import ChatProtectedRoute from "./chat/ChatProtectedRoute.jsx";

const PROJECT_COMPONENTS = {
  "1": UserCards,
  "2": InquiriesPage,
};

export default function ProjectPage() {
  const { id } = useParams();

  // Project 3: Register & Login (existing flow)
  if (id === "3") {
    return (
      <Routes>
        <Route index element={<Navigate to="register" replace />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="register" replace />} />
      </Routes>
    );
  }

  // Project 4: Real-Time Chat & Messaging System
  if (id === "4") {
    return (
      <ChatAuthProvider>
        <SocketProvider>
          <Routes>
            <Route index element={<Navigate to="login" replace />} />
            <Route path="login" element={<ChatLoginPage />} />
            <Route path="register" element={<ChatRegisterPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="verify/:token" element={<VerifyEmailPage />} />
            <Route
              path="chat/*"
              element={
                <ChatProtectedRoute>
                  <ChatApp />
                </ChatProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="login" replace />} />
          </Routes>
        </SocketProvider>
      </ChatAuthProvider>
    );
  }

  if (id === "5") return <RewardHubEmbed />;

  const Component = PROJECT_COMPONENTS[id];

  return Component ? <Component /> : <h2>Project not found</h2>;
}
