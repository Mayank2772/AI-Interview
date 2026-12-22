import { useState } from "react";
import { motion } from "motion/react";
import { BsArrowRight, BsCheck2Circle, BsHouseDoor, BsRobot } from "react-icons/bs";
import { HiOutlineLogout } from "react-icons/hi";
import { IoSparkles } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ServerUrl } from "../utils/serverUrl";
import { setUserData } from "../redux/userSlice";

const LogoutPage = () => {
  const { userData } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      setLoading(true);
      setError("");
      await axios.get(ServerUrl + "/api/auth/logout", {
        withCredentials: true,
      });
      dispatch(setUserData(null));
      setLoggedOut(true);
    } catch (err) {
      console.log(err);
      setError("Logout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center px-5 py-16">
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-4xl bg-white rounded-[32px] shadow-2xl border border-gray-200 overflow-hidden"
      >
        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 p-8 sm:p-10 flex flex-col justify-between gap-10">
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

              <div className="bg-white rounded-3xl border border-gray-200 shadow-md p-6">
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border ${
                    loggedOut
                      ? "bg-green-50 text-green-600 border-green-100"
                      : "bg-red-50 text-red-500 border-red-100"
                  }`}
                >
                  {loggedOut ? (
                    <BsCheck2Circle size={34} />
                  ) : (
                    <HiOutlineLogout size={34} />
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-2">
                  {loggedOut ? "Session ended" : "Secure logout"}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                  {loggedOut
                    ? "You have been logged out successfully."
                    : "Ready to leave your interview workspace?"}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">
                  {userData?.credits || 0}
                </p>
                <p className="text-xs text-gray-400 mt-1">Credits</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">AI</p>
                <p className="text-xs text-gray-400 mt-1">Saved</p>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 border border-green-100 text-sm px-4 py-2 rounded-full w-fit mb-6">
              <IoSparkles size={16} />
              Your progress stays safe
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl sm:text-5xl font-semibold text-gray-900 leading-tight mb-5"
            >
              {loggedOut ? "See you soon" : "Logout"}
              <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full inline-block ml-2">
                {userData?.name || "candidate"}
              </span>
            </motion.h2>

            <p className="text-gray-500 text-base sm:text-lg leading-relaxed mb-8">
              {loggedOut
                ? "You can come back anytime to continue practicing interviews and reviewing reports."
                : "End this session on your current device. Your reports, history, and credits will remain attached to your account."}
            </p>

            {error && (
              <p className="bg-red-50 text-red-600 border border-red-100 rounded-2xl px-4 py-3 text-sm mb-6">
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              {!loggedOut && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogout}
                  disabled={loading}
                  className="flex-1 cursor-pointer bg-black text-white py-4 px-6 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <HiOutlineLogout size={20} />
                  {loading ? "Logging out..." : "Logout Now"}
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(loggedOut ? "/login" : "/")}
                className="flex-1 cursor-pointer bg-white border border-gray-300 text-gray-700 py-4 px-6 rounded-2xl hover:bg-gray-50 transition font-semibold flex items-center justify-center gap-2"
              >
                {loggedOut ? (
                  <>
                    Login Again <BsArrowRight size={20} />
                  </>
                ) : (
                  <>
                    <BsHouseDoor size={20} /> Back Home
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LogoutPage;
