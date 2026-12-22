import { useState } from "react";
import { motion } from "motion/react";
import { BsArrowLeft, BsEnvelope, BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ServerUrl } from "../utils/serverUrl";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(
        ServerUrl + "/api/auth/forgot-password",
        { email },
        { withCredentials: true },
      );
      setMessage(
        response.data?.message || "Password reset instructions sent.",
      );
      setEmail("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Password reset is not available right now. Please try again later.",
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
                Secure account recovery
              </div>

              <h2 className="text-4xl sm:text-5xl font-semibold text-gray-900 leading-tight mb-5">
                Reset your password
              </h2>
              <p className="text-gray-500 text-base sm:text-lg leading-relaxed">
                Enter the email connected to your account and we will send reset
                instructions so you can get back to practicing.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">1</p>
                <p className="text-xs text-gray-400 mt-1">Email</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">2</p>
                <p className="text-xs text-gray-400 mt-1">Verify</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">3</p>
                <p className="text-xs text-gray-400 mt-1">Reset</p>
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
                Forgot password?
              </h1>
              <p className="text-gray-500 leading-relaxed">
                No worries. We will email a password reset link if an account
                exists for this address.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">
                  Email address
                </span>
                <div className="mt-2 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-500 transition">
                  <BsEnvelope className="text-gray-400" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setMessage("");
                      setError("");
                    }}
                    placeholder="Enter your email"
                    className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                    required
                  />
                </div>
              </label>

              {message && (
                <p className="bg-green-50 text-green-700 border border-green-100 rounded-2xl px-4 py-3 text-sm">
                  {message}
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
                {loading ? "Sending..." : "Send reset link"}
              </motion.button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
