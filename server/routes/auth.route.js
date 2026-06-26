import express from "express"
import { forgotPassword, googleAuth, login, logout, signup, verifyResetToken,resetPassword } from "../controllers/auth.controller.js"

const authRouter = express.Router()

authRouter.post("/google",googleAuth)
authRouter.post('/login',login)
authRouter.post('/signup',signup)
authRouter.post("/forgot-password",forgotPassword)
authRouter.get("/verify-reset-token/:token",verifyResetToken)
authRouter.post("/reset-password/:token",resetPassword)
authRouter.get("/logout",logout)
export default authRouter