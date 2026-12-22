import { useState } from "react";
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../utils/firebase";
import { ServerUrl } from "../utils/serverUrl";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
const Auth = ({ isModel = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const handleGoogleAuth = async () => {
    setMessage("");
    setLoading(true);

    try {
      const response = await signInWithPopup(auth, provider);

      const idToken = await response.user.getIdToken(true);

      const result = await axios.post(
        ServerUrl + "/api/auth/google",
        { idToken },
        { withCredentials: true },
      );

      if (!result.data?._id) {
        throw new Error("Invalid sign-in response");
      }
      // Confirm the browser retained the session before opening protected pages.
      await axios.get(ServerUrl + "/api/user/current-user", { withCredentials: true });
      dispatch(setUserData(result.data));
      navigate("/");
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
        ({
          "auth/unauthorized-domain": "This domain isn't authorized for Google sign-in.",
          "auth/popup-blocked": "Allow pop-ups for this site and try again.",
          "auth/popup-closed-by-user": "Google sign-in was cancelled.",
          "ERR_NETWORK": "Could not reach the sign-in server. Please try again.",
        }[error.code]) ||
        (error.code?.startsWith("auth/")
          ? `Google sign-in failed (${error.code}).`
          : "The sign-in server did not return a valid account.");

      setMessage(errorMessage);
      dispatch(setUserData(null));

      if (errorMessage === "User already exists") {
        setTimeout(() => {
          navigate("/login", {
            state: {
              message:
                "Account already exists. Please login with email and password.",
            },
          });
        }, 1200);
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className={`w-full ${isModel ? "py-4" : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"}`}
    >
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`relative w-full ${isModel ? "max-w-md p-8 rounded-3xl" : "max-w-lg p-12 rounded-4xl"} bg-white shadow-2xl border border-gray-200`}
      >
        <button
          onClick={() => navigate("/login")}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <IoClose size={22} />
        </button>
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="bg-black text-white p-2 rounded-lg">
            <BsRobot size={18} />
          </div>
          <h2 className="font-semibold text-lg">Interview.AI</h2>
        </div>
        <h1 className="text-2xl md:text-3xl font-semibold text-center leading-snug mb-4">
          Continue with{" "}
          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2">
            <IoSparkles size={16} />
            AI smart Interview
          </span>
        </h1>
        <p className="text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8">
          Sign in to start AI-powered mock interviews, track your progress and
          unlock detailed performance insights.
        </p>
        {message && (
          <p role="alert" className="bg-red-50 text-red-700 border border-red-100 rounded-2xl px-4 py-3 text-sm mb-5 text-center">
            {message}
          </p>
        )}
        <motion.button
          onClick={handleGoogleAuth}
          disabled={loading}
          whileHover={{ opacity: 0.9, scale: 1.03 }}
          whileTap={{ opacity: 1, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="w-full flex items-center justify-center cursor-pointer gap-3 py-3 bg-black text-white rounded-full shadow-md disabled:opacity-60"
        >
          <FcGoogle size={20} />
          {loading ? "Checking..." : "Continue with Google"}
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Auth;
