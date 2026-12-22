import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BsArrowLeft, BsLock, BsRobot, BsShieldCheck } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { ServerUrl } from "../utils/serverUrl";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const response = await axios.get(
          `${ServerUrl}/api/auth/verify-reset-token/${token}`,
        );
        setVerified(Boolean(response.data?.success));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "This reset link is invalid or has expired.",
        );
        setVerified(false);
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${ServerUrl}/api/auth/reset-password/${token}`,
        { password },
      );
      setMessage(response.data?.message || "Password reset successfully.");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. Please request a new link.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f3f3] flex items-center justify-center px-5 py-16">
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl bg-white rounded-4xl shadow-2xl border border-gray-200 overflow-hidden"
      >
        <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
          <div className="bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-200 p-8 sm:p-10 flex flex-col justify-between gap-10">
            <div>
              <div
                onClick={() => navigate("/")}
                className="flex items-center gap-3 mb-12 cursor-pointer w-fit"
              >
                <div className="bg-black text-white p-3 rounded-xl shadow-md">
                  <BsRobot size={22} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Interview.AI
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 border border-green-100 text-sm px-4 py-2 rounded-full mb-6">
                <IoSparkles size={16} />
                Verified password reset
              </div>

              <h2 className="text-4xl sm:text-5xl font-semibold text-gray-900 leading-tight mb-5">
                Create a new password
              </h2>
              <p className="text-gray-500 text-base sm:text-lg leading-relaxed">
                We will verify your reset link first. If it is valid, you can
                choose a fresh password and return to login.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">1</p>
                <p className="text-xs text-gray-400 mt-1">Open Link</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">2</p>
                <p className="text-xs text-gray-400 mt-1">Verify</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">3</p>
                <p className="text-xs text-gray-400 mt-1">Login</p>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mb-8 inline-flex w-fit items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer transition"
            >
              <BsArrowLeft size={16} />
              Back to login
            </button>

            <div className="mb-8">
              <h1 className="text-3xl font-semibold text-gray-900 mb-3">
                Reset password
              </h1>
              <p className="text-gray-500 leading-relaxed">
                {verifying
                  ? "Checking your reset link..."
                  : verified
                    ? "Your link is verified. Enter your new password below."
                    : "This reset link could not be verified."}
              </p>
            </div>

            {verifying && (
              <div className="bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm text-gray-500">
                Verifying reset link...
              </div>
            )}

            {!verifying && !verified && (
              <div className="space-y-5">
                <p className="bg-red-50 text-red-600 border border-red-100 rounded-2xl px-4 py-3 text-sm">
                  {error || "This reset link is invalid or has expired."}
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="w-full cursor-pointer bg-black text-white py-4 rounded-full shadow-md font-semibold"
                >
                  Request new link
                </button>
              </div>
            )}

            {!verifying && verified && (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="bg-green-50 text-green-700 border border-green-100 rounded-2xl px-4 py-3 text-sm flex items-center gap-2">
                  <BsShieldCheck size={18} />
                  Email verified. You can reset your password now.
                </div>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">
                    New password
                  </span>
                  <div className="mt-2 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-500 transition">
                    <BsLock className="text-gray-400" size={18} />
                    <input
                      type="password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setError("");
                        setMessage("");
                      }}
                      placeholder="Enter new password"
                      className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                      required
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700">
                    Confirm password
                  </span>
                  <div className="mt-2 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-500 transition">
                    <BsLock className="text-gray-400" size={18} />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        setError("");
                        setMessage("");
                      }}
                      placeholder="Confirm new password"
                      className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                      required
                    />
                  </div>
                </label>

                {message && (
                  <p className="bg-green-50 text-green-700 border border-green-100 rounded-2xl px-4 py-3 text-sm">
                    {message} Redirecting to login...
                  </p>
                )}

                {error && (
                  <p className="bg-red-50 text-red-600 border border-red-100 rounded-2xl px-4 py-3 text-sm">
                    {error}
                  </p>
                )}

                <motion.button
                  whileHover={{ opacity: 0.9, scale: 1.02 }}
                  whileTap={{ opacity: 1, scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full cursor-pointer bg-black text-white py-4 rounded-full shadow-md font-semibold disabled:opacity-60"
                >
                  {loading ? "Updating..." : "Update password"}
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
