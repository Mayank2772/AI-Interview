import razorpay from "../services/razorpay.service.js";
import Payment from "../models/payment.model.js";
import crypto from "crypto";
import User from "../models/usermodel.js";
export const createOrder = async (req, res) => {
  try {
    const { planId } = req.body || {};
    const plans = { Basic: [100, 150], Pro: [500, 650] };
    if (typeof planId !== "string" || !Object.hasOwn(plans, planId)) {
      return res.status(400).json({ message: "Invalid plan data" });
    }
    if (!razorpay) return res.status(503).json({ message: "Payments are not configured." });
    const [amount, credits] = plans[planId];
    const options = {
      amount: amount * 100, // convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);
    await Payment.create({
      userId: req.userId,
      planId,
      amount,
      credits,
      razorpayOrderId: order.id,
      status: "created",
    });
    return res.json(order);
  } catch (error) {
    console.log(error);
    console.log(error.message);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    // sha256 is hashing algo
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }
    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      userId: req.userId,
    });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }
    if (payment.status === "paid") {
      return res.json({ success: true, message: "Already processed", user: await User.findById(req.userId) });
    }

    //update payment record
    payment.status = "paid";
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save();

    //Add credits to user
    const updatedUser = await User.findByIdAndUpdate(
      payment.userId,
      {
        $inc: { credits: payment.credits },
      },
      { new: true },
    );

    res.json({
      success: true,
      message: "Payment verified and credits added",
      user: updatedUser,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Failed to verify razorpay payment ${error}` });
  }
};
