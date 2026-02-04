// Email Service — Vyon London
// All outbound emails: OTP, order confirmed, order delivered, rider approval, etc.

const nodemailer = require('nodemailer');

// Gmail SMTP transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'onsolve.com.au@gmail.com',
        pass: 'uinipjoddjcxorfh'
    }
});

// ─── Shared HTML wrapper ───────────────────────────────────────────────
function wrapEmail(title, content) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;500;600;700&display=swap');
  body { margin: 0; padding: 0; background: #f5f5f5; font-family: 'Inter', Arial, sans-serif; }
  .email-wrapper { max-width: 600px; margin: 0 auto; background: #ffffff; box-shadow: 0 10px 40px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #9f1239 0%, #7c0a2e 100%); padding: 55px 50px 40px; text-align: center; position: relative; overflow: hidden; }
  .header::before { content: ''; position: absolute; top: -50%; right: -10%; width: 200px; height: 200px; background: rgba(201,169,110,0.15); border-radius: 50%; }
  .header::after { content: ''; position: absolute; bottom: -30%; left: -5%; width: 150px; height: 150px; background: rgba(201,169,110,0.1); border-radius: 50%; }
  .logo-box { margin-bottom: 20px; position: relative; z-index: 1; text-align: center; }
  .logo-v { width: 56px; height: 56px; background: #c9a96e; border-radius: 50%; display: inline-block; vertical-align: middle; text-align: center; line-height: 56px; font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: #fff; box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
  .logo-text { display: inline-block; text-align: left; vertical-align: middle; margin-left: 16px; }
  .logo-name { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: #fff; text-shadow: 0 2px 10px rgba(0,0,0,0.3); letter-spacing: 0.03em; line-height: 1.2; }
  .logo-sub { font-size: 10px; color: #c9a96e; letter-spacing: 0.3em; text-transform: uppercase; display: block; font-weight: 700; margin-top: 4px; }
  .gold-line { width: 80px; height: 3px; background: linear-gradient(90deg, #c9a96e, rgba(201,169,110,0.3)); margin: 24px 0 0; border-radius: 2px; position: relative; z-index: 1; box-shadow: 0 2px 10px rgba(201,169,110,0.4); }
  .body { padding: 50px; background: #ffffff; }
  .title { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: #1a1a1a; margin: 0 0 8px; }
  .subtitle { font-size: 15px; color: #666; margin: 0 0 32px; }
  .gold-divider { width: 50px; height: 2px; background: linear-gradient(90deg, #c9a96e, transparent); margin: 0 0 32px; border-radius: 2px; }
  .text { font-size: 15px; color: #444; line-height: 1.8; margin: 0 0 20px; }
  .otp-box { background: linear-gradient(135deg, #fef9f3 0%, #fdf3e4 100%); border: 2px solid #c9a96e; border-radius: 16px; padding: 30px; text-align: center; margin: 28px 0; box-shadow: 0 4px 20px rgba(201,169,110,0.15); }
  .otp-label { font-size: 12px; color: #9f1239; letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 16px; display: block; font-weight: 600; }
  .otp-code { font-family: 'Playfair Display', serif; font-size: 52px; font-weight: 700; color: #9f1239; letter-spacing: 0.2em; text-shadow: 0 2px 8px rgba(159,18,57,0.15); }
  .otp-expire { font-size: 13px; color: #999; margin-top: 12px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #9f1239 0%, #7c0a2e 100%); color: #fff; font-size: 14px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 16px 36px; border-radius: 50px; text-decoration: none; margin: 20px 0; box-shadow: 0 4px 15px rgba(159,18,57,0.3); }
  .info-card { background: #fafafa; border: 1px solid #e5e5e5; border-radius: 14px; padding: 24px; margin: 20px 0; }
  .info-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
  .info-row:last-child { border-bottom: none; }
  .info-label { color: #888; }
  .info-value { color: #1a1a1a; font-weight: 600; }
  .highlight { color: #9f1239; font-weight: 700; }
  .status-badge { display: inline-block; padding: 8px 20px; border-radius: 50px; font-size: 13px; font-weight: 600; }
  .status-green { background: #e8f5e9; color: #2e7d32; border: 1px solid #a5d6a7; }
  .status-gold { background: #fef9f3; color: #9f1239; border: 1px solid #c9a96e; }
  .order-item { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-size: 14px; color: #444; }
  .order-item:last-child { border-bottom: none; }
  .total-row { display: flex; justify-content: space-between; padding: 16px 0 0; font-size: 17px; font-weight: 700; color: #1a1a1a; }
  .promo-box { background: linear-gradient(135deg, #fef9f3 0%, #fdf3e4 100%); border: 2px solid #c9a96e; border-radius: 14px; padding: 24px; text-align: center; margin: 24px 0; box-shadow: 0 4px 20px rgba(201,169,110,0.15); }
  .promo-code { font-family: monospace; font-size: 24px; font-weight: 700; color: #9f1239; letter-spacing: 0.15em; background: #fff; padding: 12px 24px; border-radius: 8px; display: inline-block; margin: 12px 0; border: 2px dashed #c9a96e; }
  .footer { background: #fafafa; padding: 30px 50px; text-align: center; border-top: 1px solid #e5e5e5; }
  .footer-text { font-size: 12px; color: #888; line-height: 1.8; }
  .footer-links { margin-top: 12px; }
  .footer-link { color: #9f1239; font-size: 12px; text-decoration: none; margin: 0 10px; font-weight: 600; }
  .warning-box { background: #ffebee; border: 1px solid #ef9a9a; border-radius: 12px; padding: 16px 20px; margin: 20px 0; font-size: 13px; color: #c62828; }
</style>
</head>
<body>
<div class="email-wrapper">
  <div class="header">
  <div class="logo-box">
       <div class="logo-v" style="display:inline-block; vertical-align:middle; width:56px; height:56px; line-height:56px; text-align:center;">V</div>
       <div class="logo-text" style="display:inline-block; vertical-align:middle; margin-left:16px; text-align:left;">
         <span class="logo-name">Vyon</span><br>
         <span class="logo-sub">London</span>
       </div>
     </div>
    <div class="gold-line"></div>
  </div>
  <div class="body">${content}</div>
  <div class="footer">
    <p class="footer-text">
      © 2026 Vyon London. All rights reserved.<br>
      123 Oxford Street, London, W1D 2JD<br>
      📞 (+94) 777 864 864 &nbsp;|&nbsp; ✉️ orders@vyonlondon.com
    </p>
    <div class="footer-links">
      <a href="#" class="footer-link">Privacy Policy</a>
      <a href="#" class="footer-link">Terms of Service</a>
      <a href="#" class="footer-link">Unsubscribe</a>
    </div>
  </div>
</div>
</body>
</html>`;
}

// ─── 1. OTP Registration Email ───────────────────────────────────────────────
async function sendOTPEmail(toEmail, name, otpCode) {
    const content = `
<h1 class="title">Verify Your Email 🔐</h1>
<p class="subtitle">You're almost there!</p>
<div class="gold-divider"></div>
<p class="text">Hello <strong>${name}</strong>,</p>
<p class="text">Welcome to Vyon London! To complete your registration, please use the one-time password (OTP) below. This code expires in <strong>10 minutes</strong>.</p>
<div class="otp-box">
  <span class="otp-label">Your Verification Code</span>
  <div class="otp-code">${otpCode}</div>
  <p class="otp-expire">⏱️ Valid for 10 minutes only</p>
</div>
<div class="warning-box">
  🔒 <strong>Security Notice:</strong> Never share this code with anyone. Vyon London will never ask for your OTP via phone or chat.
</div>
<p class="text">If you did not request this, please ignore this email. Your account will not be created without verification.</p>`;
    
    await transporter.sendMail({
        from: '"Vyon London" <onsolve.com.au@gmail.com>',
        to: toEmail,
        subject: `${otpCode} — Your Vyon London Verification Code`,
        html: wrapEmail('Email Verification - Vyon London', content)
    });
}

// ─── 2. Order Confirmed Email ────────────────────────────────────────────────
async function sendOrderConfirmedEmail(toEmail, customerName, order) {
    const itemsHtml = (order.items || []).map(item => `
<div class="order-item">
  <span>${item.name} × ${item.quantity}</span>
  <span class="highlight">LKR ${(item.price * item.quantity).toLocaleString()}</span>
</div>`).join('');

    const paymentBadge = order.paymentMethod === 'Cash on Delivery'
        ? '<span class="status-badge status-gold">💵 Cash on Delivery</span>'
        : `<span class="status-badge status-green">💳 ${order.paymentMethod || 'Card Payment'}</span>`;

    const content = `
<h1 class="title">Order Confirmed! 🎉</h1>
<p class="subtitle">We've received your order and our chefs are on it!</p>
<div class="gold-divider"></div>
<p class="text">Hello <strong>${customerName}</strong>,</p>
<p class="text">Your order has been confirmed and is now being prepared by our master chefs. Estimated delivery time is <strong>30–45 minutes</strong>.</p>

<div class="info-card">
  <div class="info-row">
    <span class="info-label">Order ID</span>
    <span class="info-value highlight">#ORD-${String(order.id).padStart(4, '0')}</span>
  </div>
  <div class="info-row">
    <span class="info-label">Status</span>
    <span class="status-badge status-green">✅ Confirmed</span>
  </div>
  <div class="info-row">
    <span class="info-label">Delivery Address</span>
    <span class="info-value">${order.address}, ${order.city || 'London'}</span>
  </div>
  <div class="info-row">
    <span class="info-label">Payment</span>
    <span>${paymentBadge}</span>
  </div>
</div>

<div class="info-card">
  <div class="info-row" style="padding-bottom: 16px;">
    <span style="font-size:14px; font-weight:600; color:#fff;">Your Order</span>
    <span style="font-size:12px; color:rgba(255,255,255,0.3);">${(order.items || []).length} item(s)</span>
  </div>
  ${itemsHtml}
  <div class="total-row">
    <span>Total Amount</span>
    <span class="highlight">LKR ${Number(order.total).toLocaleString()}</span>
  </div>
</div>

<p class="text" style="text-align:center; color:rgba(255,255,255,0.4); font-size:13px;">
  🍽️ Our chefs are preparing your meal with the finest ingredients. Thank you for choosing Vyon London!
</p>`;

    await transporter.sendMail({
        from: '"Vyon London Orders" <onsolve.com.au@gmail.com>',
        to: toEmail,
        subject: `Order #ORD-${String(order.id).padStart(4, '0')} Confirmed — Vyon London`,
        html: wrapEmail('Order Confirmed - Vyon London', content)
    });
}

// ─── 3. Order Delivered Email ────────────────────────────────────────────────
async function sendOrderDeliveredEmail(toEmail, customerName, order) {
    const content = `
<h1 class="title">Your Order Has Arrived! 🏠</h1>
<p class="subtitle">Enjoy your delicious Vyon London meal</p>
<div class="gold-divider"></div>
<p class="text">Hello <strong>${customerName}</strong>,</p>
<p class="text">Great news! Your order <strong class="highlight">#ORD-${String(order.id).padStart(4, '0')}</strong> has been successfully delivered. We hope you enjoy every bite!</p>

<div class="info-card" style="text-align:center; padding: 30px;">
  <div style="font-size: 52px; margin-bottom: 16px;">🎊</div>
  <div class="status-badge status-green" style="font-size:15px; padding: 10px 28px;">Order Delivered Successfully</div>
  <p style="color:rgba(255,255,255,0.4); font-size:13px; margin-top:16px;">Delivered on ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
</div>

<div class="info-card">
  <div class="info-row">
    <span class="info-label">Order ID</span>
    <span class="info-value highlight">#ORD-${String(order.id).padStart(4, '0')}</span>
  </div>
  <div class="info-row">
    <span class="info-label">Total Paid</span>
    <span class="info-value highlight">LKR ${Number(order.total).toLocaleString()}</span>
  </div>
</div>

<p class="text">We'd love to hear your feedback! Your review helps us serve you better and rewards our hardworking team.</p>
<div style="text-align:center; margin: 24px 0;">
  <a href="http://localhost:3000/myorder" class="btn">⭐ Leave a Review</a>
</div>
<p class="text" style="color:rgba(255,255,255,0.35); font-size:13px; text-align:center;">
  Thank you for being a valued Vyon London customer. We look forward to serving you again soon! 🙏
</p>`;

    await transporter.sendMail({
        from: '"Vyon London Orders" <onsolve.com.au@gmail.com>',
        to: toEmail,
        subject: `Your Order Has Been Delivered! 🎉 — Vyon London`,
        html: wrapEmail('Order Delivered - Vyon London', content)
    });
}

// ─── 4. Rider Approval Email (with temp password) ────────────────────────────
async function sendRiderApprovalEmail(toEmail, riderName, tempPassword) {
    const content = `
<h1 class="title">Welcome to the Team! 🏍️</h1>
<p class="subtitle">Your rider application has been approved</p>
<div class="gold-divider"></div>
<p class="text">Hello <strong>${riderName}</strong>,</p>
<p class="text">Congratulations! We're thrilled to welcome you to the Vyon London delivery team. Your application has been reviewed and <strong class="highlight">approved</strong>. You are now an official Vyon London rider!</p>

<div class="info-card" style="text-align:center; padding:30px;">
  <div style="font-size:48px; margin-bottom:16px;">🎊</div>
  <div class="status-badge status-green" style="font-size:15px; padding:10px 28px;">Application Approved!</div>
</div>

<div class="info-card">
  <div style="font-size:14px; font-weight:600; color:#c9a96e; margin-bottom:16px; text-transform:uppercase; letter-spacing:0.1em;">Your Login Credentials</div>
  <div class="info-row">
    <span class="info-label">Email</span>
    <span class="info-value">${toEmail}</span>
  </div>
  <div class="info-row">
    <span class="info-label">Temporary Password</span>
    <span class="info-value highlight" style="font-family:monospace; font-size:18px; letter-spacing:0.1em;">${tempPassword}</span>
  </div>
  <div style="margin-top:16px; padding:12px; background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.2); border-radius:8px; font-size:13px; color:rgba(255,255,255,0.5);">
    ⚠️ Please change your password after your first login for security.
  </div>
</div>

<div style="text-align:center; margin: 28px 0;">
  <a href="http://localhost:3000/auth" class="btn">🚀 Login to Rider Dashboard</a>
</div>

<p class="text">As a Vyon London rider, you will:</p>
<p class="text" style="padding-left:20px;">
  ✅ Receive delivery requests through your dashboard<br>
  ✅ Track your earnings and salary monthly<br>
  ✅ See customer reviews and feedback<br>
  ✅ Manage your delivery schedule
</p>

<p class="text" style="color:rgba(255,255,255,0.35); font-size:13px;">
  If you have any questions, please contact our admin team. Welcome aboard! 🙌
</p>`;

    await transporter.sendMail({
        from: '"Vyon London HR" <onsolve.com.au@gmail.com>',
        to: toEmail,
        subject: `🎉 Congratulations! Your Vyon London Rider Application is Approved`,
        html: wrapEmail('Rider Approved - Vyon London', content)
    });
}

// ─── 5. Rider Rejection Email ────────────────────────────────────────────────
async function sendRiderRejectionEmail(toEmail, riderName) {
    const content = `
<h1 class="title">Application Update</h1>
<p class="subtitle">Regarding your rider application</p>
<div class="gold-divider"></div>
<p class="text">Hello <strong>${riderName}</strong>,</p>
<p class="text">Thank you for your interest in joining the Vyon London delivery team. After careful review, we regret to inform you that we are unable to proceed with your application at this time.</p>
<div class="info-card" style="text-align:center; padding:24px;">
  <p style="color:rgba(255,255,255,0.5); font-size:14px; line-height:1.8;">
    This decision may be due to document verification issues, availability requirements, or our current operational capacity. We encourage you to reapply in the future.
  </p>
</div>
<p class="text">We appreciate the time you invested in applying and wish you the best in your career journey.</p>
<p class="text" style="color:rgba(255,255,255,0.35); font-size:13px;">
  The Vyon London Team
</p>`;

    await transporter.sendMail({
        from: '"Vyon London HR" <onsolve.com.au@gmail.com>',
        to: toEmail,
        subject: `Vyon London — Rider Application Status Update`,
        html: wrapEmail('Application Update - Vyon London', content)
    });
}

// ─── 6. Promo Code Win Email ─────────────────────────────────────────────────
async function sendPromoWinEmail(toEmail, customerName, promoCode) {
    const content = `
<h1 class="title">You Won a Promo Code! 🎮🏆</h1>
<p class="subtitle">Congratulations on your Vyon London Games win!</p>
<div class="gold-divider"></div>
<p class="text">Hello <strong>${customerName}</strong>,</p>
<p class="text">Amazing! You've won a <strong class="highlight">5% discount</strong> promo code from Vyon London Games. Apply it at checkout for your next order!</p>
<div class="promo-box">
  <p style="color:rgba(255,255,255,0.5); font-size:13px; margin:0 0 12px; text-transform:uppercase; letter-spacing:0.15em;">Your Promo Code</p>
  <div class="promo-code">${promoCode}</div>
  <p style="color:rgba(255,255,255,0.35); font-size:13px; margin-top:12px;">5% OFF your next order • Valid for 7 days</p>
</div>
<p class="text">Use this code at checkout to claim your discount. This code can be used once and expires in 7 days.</p>
<div style="text-align:center; margin: 24px 0;">
  <a href="http://localhost:3000/checkout" class="btn">🛒 Order Now & Save!</a>
</div>`;

    await transporter.sendMail({
        from: '"Vyon London Games" <onsolve.com.au@gmail.com>',
        to: toEmail,
        subject: `🏆 You Won! Your 5% Promo Code — ${promoCode}`,
        html: wrapEmail('Promo Win - Vyon London', content)
    });
}

module.exports = {
    sendOTPEmail,
    sendOrderConfirmedEmail,
    sendOrderDeliveredEmail,
    sendRiderApprovalEmail,
    sendRiderRejectionEmail,
    sendPromoWinEmail
};
// update 1767497417
// update 1768362325
// update 1768379459
// update 1768555821
// update 1768622458
// update 1769154335
// update 1770196553
// update 1770202823
