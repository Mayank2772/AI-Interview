import React from "react";
import { motion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BsArrowLeft,
  BsCreditCard2Front,
  BsExclamationTriangle,
  BsHouseDoor,
  BsRobot,
} from "react-icons/bs";
import { HiSparkles } from "react-icons/hi";

const PaymentFailed = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const planName = location.state?.planName || "Selected plan";
  const credits = location.state?.credits || 0;
  const amount = location.state?.amount;
  const reason =
    location.state?.reason ||
    "The payment could not be completed. No credits were added.";

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 via-white to-emerald-50 flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden"
      >
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-200 p-8 sm:p-10 flex flex-col justify-between gap-10">
            <div>
              <div
                onClick={() => navigate("/")}
                className="flex items-center gap-3 mb-10 cursor-pointer w-fit"
              >
                <div className="bg-black text-white p-3 rounded-xl shadow-md">
                  <BsRobot size={22} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Interview.AI
                </h1>
              </div>

              <div className="bg-white rounded-3xl border border-gray-200 shadow-md p-6">
                <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6 border border-rose-100">
                  <BsExclamationTriangle size={34} />
                </div>
                <p className="text-sm text-gray-500 mb-2">
                  Payment not completed
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                  Your credits were not added yet.
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-rose-600">{credits}</p>
                <p className="text-xs text-gray-400 mt-1">Pending Credits</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <p className="text-2xl font-bold text-rose-600">
                  {amount ? `₹${amount}` : "Unpaid"}
                </p>
                <p className="text-xs text-gray-400 mt-1">Amount</p>
              </div>
            </div>
          </div>

          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 border border-rose-100 text-sm px-4 py-2 rounded-full w-fit mb-6">
              <HiSparkles size={16} />
              No amount was confirmed
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl sm:text-5xl font-semibold text-gray-900 leading-tight mb-5"
            >
              Payment
              <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-full inline-block ml-2">
                failed
              </span>
            </motion.h2>

            <p className="text-gray-500 text-base sm:text-lg leading-relaxed max-w-2xl mb-8">
              The {planName} purchase did not go through. You can try again
              whenever you are ready.
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 sm:p-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="bg-white text-rose-600 rounded-xl p-3 shadow-sm border border-gray-200">
                  <BsCreditCard2Front size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    What happened?
                  </h3>
                  <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
                    {reason}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/pricing")}
                className="flex-1 cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-4 px-6 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold flex items-center justify-center gap-2"
              >
                <BsArrowLeft size={20} /> Try Again
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/")}
                className="flex-1 cursor-pointer bg-white border border-gray-300 text-gray-700 py-4 px-6 rounded-2xl hover:bg-gray-50 transition font-semibold flex items-center justify-center gap-2"
              >
                <BsHouseDoor size={20} /> Back Home
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentFailed;
