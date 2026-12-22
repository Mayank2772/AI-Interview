import { useState } from "react";
import { motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { BsEnvelope, BsLock, BsPerson, BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ServerUrl } from "../utils/serverUrl";
import { setUserData } from "../redux/userSlice";
import { FaArrowLeft } from "react-icons/fa";
const LoginPage = () => {
  const location = useLocation();
  const [isSignup, setIsSignup] = useState(location.pathname === "/signup");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState(location.state?.message || "");
  const [submitLoading, setSubmitLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  };

  const handleGoogleAuth = () => {
    navigate("/auth");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitLoading) return;
    setSubmitLoading(true);
    setMessage("");
    try {
      if (isSignup) {
        await axios.post(
          ServerUrl + "/api/auth/signup",
          {
            name: formData.username,
            email: formData.email,
            password: formData.password,
          },
          { withCredentials: true },
        );

        setSubmitLoading(false);
        sessionStorage.setItem("signupEmail", formData.email);
        navigate("/verify-otp", {
          state: {
            email: formData.email,
          },
        });
      } else {
        const response = await axios.post(
          ServerUrl + "/api/auth/login",
          {
            email: formData.email,
            password: formData.password,
          },
          { withCredentials: true },
        );
        if (!response.data?._id) throw new Error("Invalid login response");
        const session = await axios.get(ServerUrl + "/api/user/current-user", {
          withCredentials: true,
        });
        if (!session.data?._id) throw new Error("Invalid session response");
        dispatch(setUserData(session.data));
        setFormData({
          username: "",
          email: "",
          password: "",
        });
        setSubmitLoading(false);
        navigate("/");
      }
    } catch (error) {
      const status = error.response?.status;
      setMessage(error.response?.data?.message ||
        (status ? `Sign-in service unavailable (HTTP ${status}). Please retry shortly.`
          : "Could not confirm your session. Check your connection and try again."));
      dispatch(setUserData(null));
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="min-h-screen gap-12 bg-[#f3f3f3] flex items-center justify-center px-5 py-16">
      <button
        onClick={() => navigate("/")}
        className="mt-2.5 md:p-3 rounded-full bg-gray-300 shadow hover:shadow-md transition"
      >
        <FaArrowLeft className="text-gray-800 cursor-pointer" size={25} />
      </button>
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
                <div
                  onClick={() => navigate("/")}
                  className="bg-black text-white p-3 rounded-xl shadow-md"
                >
                  <BsRobot size={22} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Interview.AI
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 border border-green-100 text-sm px-4 py-2 rounded-full mb-6">
                <IoSparkles size={16} />
                AI powered interview practice
              </div>

              <h2 className="text-4xl sm:text-5xl font-semibold text-gray-900 leading-tight mb-5">
                {isSignup ? "Create your account" : "Welcome back"}
              </h2>
              <p className="text-gray-500 text-base sm:text-lg leading-relaxed">
                Practice mock interviews, review performance history, and unlock
                detailed AI feedback from one clean workspace.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">AI</p>
                <p className="text-xs text-gray-400 mt-1">Coach</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">24/7</p>
                <p className="text-xs text-gray-400 mt-1">Practice</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">PDF</p>
                <p className="text-xs text-gray-400 mt-1">Report</p>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-12">
            <div className="bg-gray-100 rounded-full p-1 flex mb-8">
              <button
                onClick={() => {
                  setIsSignup(false);
                  setMessage("");
                }}
                className={`flex-1 cursor-pointer py-3 rounded-full text-sm font-semibold transition ${
                  !isSignup
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Login
              </button>
              <button
                onClick={() => {
                  setIsSignup(true);
                  setMessage("");
                }}
                className={`flex-1 cursor-pointer py-3 rounded-full text-sm font-semibold transition ${
                  isSignup
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Signup
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignup && (
                <label className="block">
                  <span className="text-sm font-medium text-gray-700">
                    Username
                  </span>
                  <div className="mt-2 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-500 transition">
                    <BsPerson className="text-gray-400" size={18} />
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Enter your username"
                      className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                      required={isSignup}
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="text-sm font-medium text-gray-700">
                  Email
                </span>
                <div className="mt-2 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-500 transition">
                  <BsEnvelope className="text-gray-400" size={18} />
                  <input
                    type="email"
                    autoComplete="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-gray-700">
                  Password
                </span>
                <div className="mt-2 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-green-500 transition">
                  <BsLock className="text-gray-400" size={18} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                    required
                  />
                </div>
              </label>

              {message && (
                <p className="bg-red-50 text-red-700 border border-red-100 rounded-2xl px-4 py-3 text-sm">
                  {message}
                </p>
              )}

              <motion.button
                whileHover={{ opacity: 0.9, scale: 1.02 }}
                whileTap={{ opacity: 1, scale: 0.98 }}
                type="submit"
                disabled={submitLoading}
                className="w-full cursor-pointer bg-black text-white py-4 rounded-full shadow-md font-semibold"
              >
                {isSignup ? "Create Account" : "Login"}
              </motion.button>
              <div className="text-right">
                <span
                  onClick={() => navigate("/forgot-password")}
                  className="inline-block text-sm cursor-pointer hover:text-blue-500"
                >
                  Forgot Password?
                </span>
              </div>
            </form>

            <div className="flex items-center gap-4 my-8">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-sm text-gray-400">or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <motion.button
              onClick={handleGoogleAuth}
              whileHover={{ opacity: 0.9, scale: 1.02 }}
              whileTap={{ opacity: 1, scale: 0.98 }}
              className="w-full flex items-center justify-center cursor-pointer gap-3 py-4 bg-white border border-gray-300 text-gray-800 rounded-full shadow-sm hover:bg-gray-50 transition disabled:opacity-60"
            >
              <FcGoogle size={22} />
              Continue with Google
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
