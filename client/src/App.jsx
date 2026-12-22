import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import InterviewPage from "./pages/InterviewPage";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUserData } from "./redux/userSlice";
import InterviewHistory from "./pages/InterviewHistory";
import InterviewReport from "./pages/InterviewReport";
import Pricing from "./pages/Pricing";
import ThankYou from "./pages/ThankYou";
import LogoutPage from "./pages/LogoutPage";
import LoginPage from "./pages/LoginPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import GuestRoute from "./components/GuestRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import VerifyOtp from "./pages/VerifyOtp";
import InterviewCompletedRoute from "./components/InterviewCompletedRoute";
import { ServerUrl } from "./utils/serverUrl";
import NotFound from "./pages/NotFound";
const App = () => {
  const dispatch = useDispatch();
  const [checkingUser, setCheckingUser] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    const getUser = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", {
          withCredentials: true,
          signal: controller.signal,
        });
        dispatch(setUserData(result.data));
      } catch {
        if (controller.signal.aborted) return;
        dispatch(setUserData(null));
      } finally {
        if (!controller.signal.aborted) setCheckingUser(false);
      }
    };
    getUser();
    return () => controller.abort();
  }, [dispatch]);

  if (checkingUser) return <p className="p-6 text-center">Loading...</p>;
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/pricing" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />

      <Route path="/auth" element={<GuestRoute><Auth /></GuestRoute>} />
      <Route path="/interview" element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><InterviewHistory /></ProtectedRoute>} />
      <Route path="/report/:id" element={<ProtectedRoute><InterviewReport /></ProtectedRoute>} />
      <Route path="/logout" element={<ProtectedRoute><LogoutPage /></ProtectedRoute>} />
      <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
      <Route path="/payment-failed" element={<ProtectedRoute><PaymentFailed /></ProtectedRoute>} />
      <Route path="/thank-you" element={<InterviewCompletedRoute><ThankYou /></InterviewCompletedRoute>} />
      {/* Guest */}
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/signup" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
      <Route path="/reset-password/:token" element={<GuestRoute><ResetPassword /></GuestRoute>} />
      <Route path="/verify-otp" element={<GuestRoute><VerifyOtp /></GuestRoute>
  }
/>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;
