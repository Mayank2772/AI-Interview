import express from "express"
import { forgotPassword, googleAuth, login, logout, signup, verifyResetToken,resetPassword, verifyOtp, resendSignupOtp } from "../controllers/auth.controller.js"

const authRouter = express.Router()

authRouter.post("/google",googleAuth)
authRouter.post('/login',login)
authRouter.post('/signup',signup)
authRouter.post("/forgot-password",forgotPassword)
authRouter.get("/verify-reset-token/:token",verifyResetToken)
authRouter.post("/reset-password/:token",resetPassword)
authRouter.post("/resend-signup-otp", resendSignupOtp);
authRouter.post("/verify-otp",verifyOtp)
authRouter.get("/logout",logout)

export default authRouter