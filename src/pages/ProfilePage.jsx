import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet } from "../services/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

const ProfilePage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const response = await apiGet("/api/auth/profile");
        setEmail(response.email);
        setStatus({ type: "", message: "" });
      } catch (error) {
        setStatus({
          type: "error",
          message: error.message || "Unable to load profile.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white font-[Inter]">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-300">Profile</p>
            <h1 className="text-3xl font-semibold text-white">Welcome back</h1>
            <p className="text-sm text-slate-300">
              Your session is protected with JWT and HMAC signed requests.
            </p>
          </div>

          {status.message && (
            <div className="mt-6 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
              {status.message}
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-4 py-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Account Email</p>
            <p className="mt-2 text-lg font-medium text-white">
              {loading ? "Loading..." : email || "Not available"}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex-1 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              Go to dashboard
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/60"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
