import { Navigate, Route, Routes, useParams } from "react-router-dom";
import UserCards from "./UserCards";
import InquiriesPage from "./InquiriesPage";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";

const PROJECT_COMPONENTS = {
  "1": UserCards,
  "2": InquiriesPage,
};

export default function ProjectPage() {
  const { id } = useParams();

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

  const Component = PROJECT_COMPONENTS[id];

  return Component ? <Component /> : <h2>Project not found</h2>;
}
