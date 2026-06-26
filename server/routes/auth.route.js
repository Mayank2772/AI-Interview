import express from "express"
import { googleAuth, login, logout, signup } from "../controllers/auth.controller.js"

const authRouter = express.Router()

authRouter.post("/google",googleAuth)
authRouter.post('/login',login)
authRouter.post('/signup',signup)
authRouter.get("/logout",logout)

export default authRouter