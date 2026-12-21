const Coupon = require("../models/Coupon");

const validateAndComputeCoupon = async (couponCode, subtotal) => {
  const cleanCode = String(couponCode || "").trim().toUpperCase();
  const baseAmount = Math.max(0, Number(subtotal) || 0);

  if (!cleanCode) {
    return { valid: false, discount: 0, finalAmount: baseAmount, code: null };
  }

  const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });
  if (!coupon) {
    return {
      valid: false,
      reason: "Invalid or inactive coupon code",
      discount: 0,
      finalAmount: baseAmount,
      code: cleanCode
    };
  }

  let rawDiscount = 0;
  if (coupon.type === "percent") {
    const pct = Math.max(0, Math.min(100, Number(coupon.value) || 0));
    rawDiscount = (baseAmount * pct) / 100;
    if (coupon.maxDiscount && Number(coupon.maxDiscount) > 0) {
      rawDiscount = Math.min(rawDiscount, Number(coupon.maxDiscount));
    }
  } else if (coupon.type === "fixed") {
    rawDiscount = Math.max(0, Number(coupon.value) || 0);
  }

  const discount = Math.min(baseAmount, Math.round(rawDiscount * 100) / 100);
  const finalAmount = Math.max(0, Math.round((baseAmount - discount) * 100) / 100);

  return {
    valid: true,
    discount,
    finalAmount,
    code: coupon.code,
    couponId: coupon._id
  };
};

module.exports = { validateAndComputeCoupon };