import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { BsEnvelopeCheck, BsRobot } from "react-icons/bs";
import { FaArrowLeft } from "react-icons/fa";
import { IoSparkles } from "react-icons/io5";
import { ServerUrl } from "../utils/serverUrl";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
const VerifyOtp = () => {
  const [resendTimer, setResendTimer] = useState(120);
  const [resendLoading, setResendLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email =
    location.state?.email || sessionStorage.getItem("signupEmail") || "";
  const dispatch = useDispatch();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef([]);
  useEffect(() => {
    if (resendTimer <= 0) return;

    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [resendTimer]);
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };
  const handleResendOtp = async () => {
    if (resendTimer > 0 || resendLoading) return;

    if (!email) {
      setMessage("Email not found. Please signup again.");
      return;
    }

    setResendLoading(true);
    setMessage("");

    try {
      await axios.post(
        ServerUrl + "/api/auth/resend-signup-otp",
        { email },
        { withCredentials: true },
      );

      setOtp(["", "", "", "", "", ""]);
      setResendTimer(120);
      setMessage("New OTP sent successfully.");
      inputRefs.current[0]?.focus();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to resend OTP");

      if (error.response?.data?.secondsLeft) {
        setResendTimer(error.response.data.secondsLeft);
      }
    } finally {
      setResendLoading(false);
    }
  };
  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setMessage("");

    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedValue = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    const newOtp = ["", "", "", "", "", ""];

    pastedValue.split("").forEach((digit, index) => {
      newOtp[index] = digit;
    });

    setOtp(newOtp);

    const nextIndex = pastedValue.length >= 6 ? 5 : pastedValue.length;
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();

    const finalOtp = otp.join("");

    if (!email) {
      setMessage("Email not found. Please signup again.");
      return;
    }

    if (finalOtp.length !== 6) {
      setMessage("Please enter the complete OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        ServerUrl + "/api/auth/verify-otp",
        {
          email,
          otp: finalOtp,
        },
        { withCredentials: true },
      );

      dispatch(setUserData(response.data.user));
      sessionStorage.removeItem("signupEmail");
      navigate("/");
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gap-12 bg-[#f3f3f3] flex items-center justify-center px-5 py-16">
      <button
        onClick={() => navigate("/signup")}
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
                <div className="bg-black text-white p-3 rounded-xl shadow-md">
                  <BsRobot size={22} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Interview.AI
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 border border-green-100 text-sm px-4 py-2 rounded-full mb-6">
                <IoSparkles size={16} />
                Email verification
              </div>

              <h2 className="text-4xl sm:text-5xl font-semibold text-gray-900 leading-tight mb-5">
                Check your inbox
              </h2>

              <p className="text-gray-500 text-base sm:text-lg leading-relaxed">
                We sent a 6 digit verification code to your email. Enter it here
                to complete your signup.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">6</p>
                <p className="text-xs text-gray-400 mt-1">Digits</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">10m</p>
                <p className="text-xs text-gray-400 mt-1">Valid</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-emerald-600">AI</p>
                <p className="text-xs text-gray-400 mt-1">Ready</p>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-green-50 border border-green-100 mb-6">
              <BsEnvelopeCheck className="text-green-600" size={30} />
            </div>

            <h2 className="text-3xl font-semibold text-gray-900 mb-2">
              Verify OTP
            </h2>

            <p className="text-gray-500 mb-8">
              OTP sent to{" "}
              <span className="font-semibold text-gray-900">{email}</span>
            </p>

            <form onSubmit={handleVerifyOtp}>
              <div className="flex gap-3 mb-6" onPaste={handlePaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => (inputRefs.current[index] = element)}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    value={digit}
                    onChange={(event) =>
                      handleChange(event.target.value, index)
                    }
                    onKeyDown={(event) => handleKeyDown(event, index)}
                    className="w-12 h-14 sm:w-14 sm:h-16 text-center text-xl font-bold bg-gray-50 border border-gray-300 rounded-2xl outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
                  />
                ))}
              </div>

              {message && (
                <p className="bg-green-50 text-green-700 border border-green-100 rounded-2xl px-4 py-3 text-sm mb-5">
                  {message}
                </p>
              )}

              <motion.button
                whileHover={{ opacity: 0.9, scale: 1.02 }}
                whileTap={{ opacity: 1, scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer bg-black text-white py-4 rounded-full shadow-md font-semibold disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </motion.button>
              <div className="text-center mt-5">
                {resendTimer > 0 ? (
                  <p className="text-sm text-gray-500">
                    Resend OTP in{" "}
                    <span className="font-semibold text-gray-900">
                      {formatTime(resendTimer)}
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendLoading}
                    className="text-sm font-semibold text-green-600 hover:text-green-700 disabled:opacity-60 cursor-pointer"
                  >
                    {resendLoading ? "Sending..." : "Resend OTP"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyOtp;
