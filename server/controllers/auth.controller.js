import genToken from "../config/token.js";
import User from "../models/usermodel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import SignupOtp from "../models/signupOtpModel.js";
import transporter from "../config/mail.js";

import { verifyFirebaseIdentity } from "../services/firebaseIdentity.js";

export const googleAuth = async (req, res) => {
  const idToken = req.body?.idToken;
  if (typeof idToken !== "string" || !idToken) {
    return res.status(400).json({ message: "Missing Google sign-in token. Reload and try again." });
  }
  let identity;
  try {
    identity = await verifyFirebaseIdentity(idToken);
  } catch (error) {
    const code = error.code || error.name;
    console.warn("Firebase verification:", code, error.claim || "");
    if (code === "ERR_JWT_EXPIRED") {
      return res.status(401).json({ message: "Google sign-in expired. Sign in again." });
    }
    if (["aud", "iss"].includes(error.claim)) {
      return res.status(401).json({ message: "Google sign-in is configured for a different Firebase project." });
    }
    if (/^ERR_(JWT_|JWS_|JOSE_ALG_NOT_ALLOWED|JWKS_NO_MATCHING_KEY)/.test(code)) {
      return res.status(401).json({ message: "Invalid Google sign-in token. Sign in again." });
    }
    return res.status(503).json({ message: "Google verification service unavailable. Please retry shortly." });
  }
  if (identity.email_verified !== true || typeof identity.email !== "string" || !identity.email || identity.firebase?.sign_in_provider !== "google.com") {
    return res.status(401).json({ message: "A verified Google account is required." });
  }
  try {
    const { name, email } = identity;
    let user = await User.findOne({ email });
    if (user?.password) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }
    if (!user) {
      user = await User.create({ name: name || email, email, isVerified: true });
    }
    const token = await genToken(user._id);
    if (!token) throw new Error("Session creation failed");
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" || !!process.env.VERCEL,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "Could not start a session. Please try again." });
  }
};
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedpassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await SignupOtp.findOneAndUpdate(
      { email },
      {
        name,
        email,
        password: hashedpassword,
        otp,
        otpExpiry: new Date(Date.now() + 10 * 60 * 1000),
      },
      {
        upsert: true,
        new: true,
      },
    );

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Your Interview.AI verification code",
      html: `
        <div style="font-family: Arial, sans-serif; background:#f4f4f5; padding:32px;">
          <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:16px; padding:32px; border:1px solid #e5e7eb;">
            <h2 style="margin:0 0 12px; color:#111827; font-size:24px;">
              Verify your Interview.AI account
            </h2>
            <p style="margin:0 0 16px; color:#4b5563; font-size:15px; line-height:1.6;">
              Thanks for signing up for Interview.AI.
            </p>
            <p style="margin:0 0 24px; color:#4b5563; font-size:15px; line-height:1.6;">
              Use the verification code below to complete your signup.
            </p>
            <div style="display:inline-block; padding:14px 22px; background:#f9fafb; color:#111827; border:1px solid #e5e7eb; border-radius:10px; font-weight:700; font-size:28px; letter-spacing:6px;">
              ${otp}
            </div>
            <p style="margin:24px 0 0; color:#6b7280; font-size:14px; line-height:1.6;">
              This code will expire in <strong>10 minutes</strong>.
            </p>
          </div>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent to email.",
      email,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Signup Error ${error.message}`,
    });
  }
};
export const resendSignupOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const pendingSignup = await SignupOtp.findOne({ email });

    if (!pendingSignup) {
      return res.status(400).json({
        success: false,
        message: "Signup session expired. Please signup again.",
      });
    }

    const twoMinutes = 2 * 60 * 1000;
    const lastSentAt = pendingSignup.updatedAt?.getTime() || 0;
    const timePassed = Date.now() - lastSentAt;

    if (timePassed < twoMinutes) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP.",
        secondsLeft: Math.ceil((twoMinutes - timePassed) / 1000),
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    pendingSignup.otp = otp;
    pendingSignup.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await pendingSignup.save();

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: pendingSignup.email,
      subject: "Your Interview.AI verification code",
      html: `
        <div style="font-family: Arial, sans-serif; background:#f4f4f5; padding:32px;">
          <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:16px; padding:32px; border:1px solid #e5e7eb;">
            <h2 style="margin:0 0 12px; color:#111827; font-size:24px;">
              Verify your Interview.AI account
            </h2>
            <p style="margin:0 0 24px; color:#4b5563; font-size:15px; line-height:1.6;">
              Use the new verification code below to complete your signup.
            </p>
            <div style="display:inline-block; padding:14px 22px; background:#f9fafb; color:#111827; border:1px solid #e5e7eb; border-radius:10px; font-weight:700; font-size:28px; letter-spacing:6px;">
              ${otp}
            </div>
            <p style="margin:24px 0 0; color:#6b7280; font-size:14px; line-height:1.6;">
              This code will expire in <strong>10 minutes</strong>.
            </p>
          </div>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "New OTP sent successfully.",
      resendAfter: 120,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to resend OTP",
    });
  }
};
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const pendingSignup = await SignupOtp.findOne({ email });

    if (!pendingSignup) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or signup not found. Please signup again.",
      });
    }

    if (pendingSignup.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (pendingSignup.otpExpiry < Date.now()) {
      await SignupOtp.deleteOne({ email });

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please signup again.",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      await SignupOtp.deleteOne({ email });

      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const user = await User.create({
      name: pendingSignup.name,
      email: pendingSignup.email,
      password: pendingSignup.password,
      isVerified: true,
    });

    await SignupOtp.deleteOne({ email });

    const token = await genToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" || !!process.env.VERCEL,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "Signup successful",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error occurred",
    });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Enter your email and password." });
    }
    const user = await User.findOne({ email: email.trim() });
    if (!user) {
      return res.status(400).json({ message: "User Not Found" });
    }
    if (user.isVerified === false) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }
    if (!user.password) {
      return res.status(400).json({ message: "This account uses Google. Select Continue with Google." });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }
    let token = await genToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" || !!process.env.VERCEL,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "Could not start a session. Please try again." });
  }
};

export const logout = async (req, res) => {
  try {
    await res.clearCookie("token");
    return res.status(200).json({ message: "Log Out Successfully" });
  } catch (error) {
    return res.status(500).json({ message: `Logout Error ${error}` });
  }
};
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email: email.trim() });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists, a password reset link has been sent.",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "15m",
    });
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetLink = `${clientUrl}/reset-password/${token}`;

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: user.email,
      subject: "Reset Your Password",
      html: `
        <div style="font-family: Arial, sans-serif; background:#f4f4f5; padding:32px;">
          <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:16px; padding:32px; border:1px solid #e5e7eb;">
            <h2 style="margin:0 0 12px; color:#111827; font-size:24px;">
              Reset your Interview.AI password
            </h2>
            <p style="margin:0 0 16px; color:#4b5563; font-size:15px; line-height:1.6;">
              We received a request to reset the password for your Interview.AI account.
            </p>
            <p style="margin:0 0 24px; color:#4b5563; font-size:15px; line-height:1.6;">
              Click the button below to create a new password.
            </p>
            <a href="${resetLink}" style="display:inline-block; padding:13px 22px; background:#111827; color:#ffffff; text-decoration:none; border-radius:10px; font-weight:600; font-size:15px;">
              Reset Password
            </a>
            <p style="margin:24px 0 0; color:#6b7280; font-size:14px; line-height:1.6;">
              This link will expire in <strong>15 minutes</strong>.
            </p>
            <p style="margin:12px 0 0; color:#6b7280; font-size:14px; line-height:1.6;">
              If you did not request this password reset, you can safely ignore this email.
            </p>
            <div style="margin-top:28px; padding-top:20px; border-top:1px solid #e5e7eb;">
              <p style="margin:0; color:#9ca3af; font-size:12px;">
                Interview.AI
              </p>
            </div>
          </div>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Password reset link sent successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reset link verified",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Reset link is invalid or expired",
    });
  }
};
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.findByIdAndUpdate(
      decoded.id,
      { password: hashedPassword },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Reset link is invalid or expired",
    });
  }
};
