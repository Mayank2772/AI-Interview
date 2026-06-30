import React, { useState } from "react";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { plans } from "../assets/assetsData";
import { m, motion, scale } from "motion/react";
import { ServerUrl } from "../App";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
const Pricing = () => {
  const [selectedPlan, setSelectedPlan] = useState("free");
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState(null);
  const dispatch = useDispatch();
  const handlePayment = async (plan) => {
    try {
      setLoadingPlan(plan.id);
      const amount = plan.id === "Basic" ? 100 : plan.id === "Pro" ? 500 : 0;
      const result = await axios.post(
        ServerUrl + "/api/payment/order",
        {
          planId: plan.id,
          amount: amount,
          credits: plan.credits,
        },
        { withCredentials: true },
      );
      console.log(result.data);
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: result.data.amount,
        currency: "INR",
        name: "Interview.AI",
        description: `${plan.name} - ${plan.credits} Credits`,
        order_id: result.data.id,

        handler: async (response) => {
          try {
            const verifypay = await axios.post(
              ServerUrl + "/api/payment/verify",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true },
            );

            dispatch(setUserData(verifypay.data.user));
            navigate("/payment-success", {
              replace: true,
              state: {
                planName: plan.name,
                credits: plan.credits,
                amount,
                paymentId: response.razorpay_payment_id,
              },
            });
          } catch (error) {
            navigate("/payment-failed", {
              replace: true,
              state: {
                planName: plan.name,
                credits: plan.credits,
                amount,
                reason:
                  error.response?.data?.message ||
                  "Payment verification failed. No credits were added.",
              },
            });
          }
        },
        modal: {
          ondismiss: () => {
            navigate("/payment-failed", {
              state: {
                planName: plan.name,
                credits: plan.credits,
                amount,
                reason: "Payment was cancelled before completion.",
              },
            });
          },
        },
        theme: {
          color: "#10b981",
        },
      };
      //open razorpay
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        navigate("/payment-failed", {
          replace: true,
          state: {
            planName: plan.name,
            credits: plan.credits,
            amount,
            reason:
              response.error?.description ||
              response.error?.reason ||
              "Payment could not be completed.",
          },
        });
      });
      rzp.open();
      setLoadingPlan(null);
    } catch (error) {
      setLoadingPlan(null);
      navigate("/payment-failed", {
        state: {
          planName: plan.name,
          credits: plan.credits,
          reason:
            error.response?.data?.message ||
            "Unable to start payment. Please try again.",
        },
      });
    }
  };
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-emerald-50 py-16 px-6">
      <div className="max-w-6xl mx-auto mb-14 flex items-start gap-4">
        <button
          onClick={() => navigate("/")}
          className="mt- cursor-pointer p-3 rounded-full bg-white shadow hover:shadow-md transition"
        >
          <FaArrowLeft className="text-gray-600" />
        </button>
        <div className="text-center w-full">
          <h1 className="text-4xl font-bold text-gray-800">Choose Your Plan</h1>
          <p className="text-gray-500 mt-3 text-lg">
            Flexible pricing to match your interview preparation goals.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          return (
            <motion.div
              key={plan.id}
              whileHover={!plan.default && { scale: 1.05 }}
              onClick={() => !plan.default && setSelectedPlan(plan.id)}
              className={`relative rounded-3xl p-8 transition-all duration-300 
            border
              ${
                isSelected
                  ? "border-emerald-600 shadow-2xl bg-white"
                  : "border-gray-200 bg-white shadow-md"
              }
              ${plan.default ? "cursor-default" : "cursor-pointer"}
              `}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute top-6 right-6 bg-emerald-600 text-white text-xs px-4 py-1 rounded-full shadow">
                  {plan.badge}
                </div>
              )}
              {/* Default tag */}
              {plan.default && (
                <div className="absolute top-6 right-6 bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-full">
                  Default
                </div>
              )}
              {/* Plan Name */}
              <h3 className="text-xl font-semibold text-gray-800">
                {plan.name}
              </h3>
              {/* Price */}
              <div className="mt-4">
                <span className="text-3xl font-bold text-emerald-600">
                  {plan.price}
                </span>
                <p className="text-gray-500 mt-1">{plan.credits} Credits</p>
              </div>
              {/* Description */}
              <p className="text-gray-500 mt-4 text-sm leading-relaxed">
                {plan.description}
              </p>
              {/* Features */}
              <div className="mt-6 space-y-3 text-left">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <FaCheckCircle className="text-emerald-500 text-sm" />
                    <span className="text-gray-700 text-sm"> {feature}</span>
                  </div>
                ))}
              </div>
              {!plan.default && (
                <button
                  disabled={loadingPlan === plan.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isSelected) {
                      setSelectedPlan(plan.id);
                    } else {
                      handlePayment(plan);
                    }
                  }}
                  className={`w-full mt-8 py-3 rounded-xl font-semibold transition
                ${
                  isSelected
                    ? "bg-emerald-600 text-white hover:opacity-90"
                    : "bg-gray-200 border-1 text-gray-700 cursor-pointer"
                }`}
                >
                  {loadingPlan === plan.id
                    ? "Processing..."
                    : isSelected
                      ? "Proceed to pay"
                      : "Select Plan"}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Pricing;
