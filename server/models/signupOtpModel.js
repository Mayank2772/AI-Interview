import mongoose from "mongoose";

const signupOtpSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
      required: true,
    },
    otpExpiry: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

signupOtpSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 });

const SignupOtp = mongoose.model("SignupOtp", signupOtpSchema);

export default SignupOtp;