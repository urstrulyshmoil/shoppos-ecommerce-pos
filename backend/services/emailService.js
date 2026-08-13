const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY
});

const FROM_EMAIL = process.env.BREVO_FROM_EMAIL;
const FROM_NAME = process.env.BREVO_FROM_NAME || "ShopPOS";

// =====================================================
// ORDER CONFIRMATION EMAIL
// =====================================================

const sendOrderConfirmationEmail = async ({
  customerEmail,
  customerName,
  orderId,
  total
}) => {
  try {
    const result =
      await brevo.transactionalEmails.sendTransacEmail({
        sender: {
          email: FROM_EMAIL,
          name: FROM_NAME
        },

        to: [
          {
            email: customerEmail,
            name: customerName || "Customer"
          }
        ],

        subject: `Order Confirmation #${orderId}`,

        htmlContent: `
          <div style="font-family:Arial,sans-serif;background:#f5f7fb;padding:40px 20px;">
            <div style="max-width:600px;margin:auto;background:#fff;border-radius:16px;padding:32px;">

              <h1 style="margin:0 0 10px;color:#111827;">
                Order Confirmed 🎉
              </h1>

              <p style="color:#6b7280;">
                Hi ${customerName || "Customer"},
              </p>

              <p style="color:#374151;line-height:1.6;">
                Thank you for your purchase. Your order has been successfully placed.
              </p>

              <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:24px 0;">

                <p style="margin:0 0 8px;color:#6b7280;">
                  Order ID
                </p>

                <p style="margin:0 0 16px;font-size:22px;font-weight:bold;color:#111827;">
                  #${orderId}
                </p>

                <p style="margin:0 0 8px;color:#6b7280;">
                  Total
                </p>

                <p style="margin:0;font-size:22px;font-weight:bold;color:#111827;">
                  ₹${Number(total).toLocaleString("en-IN")}
                </p>

              </div>

              <p style="color:#6b7280;font-size:14px;line-height:1.6;">
                We will notify you whenever your order status changes.
              </p>

              <p style="margin-top:28px;color:#111827;font-weight:bold;">
                ShopPOS
              </p>

            </div>
          </div>
        `
      });

    console.log(
      "BREVO ORDER CONFIRMATION EMAIL SENT:",
      result.messageId || result
    );

    return result;

  } catch (error) {
    console.error(
      "BREVO ORDER CONFIRMATION EMAIL ERROR:",
      error
    );

    throw error;
  }
};

// =====================================================
// ORDER STATUS EMAIL
// =====================================================

const sendOrderStatusEmail = async ({
  customerEmail,
  customerName,
  orderId,
  status
}) => {
  try {
    const result =
      await brevo.transactionalEmails.sendTransacEmail({
        sender: {
          email: FROM_EMAIL,
          name: FROM_NAME
        },

        to: [
          {
            email: customerEmail,
            name: customerName || "Customer"
          }
        ],

        subject: `Order #${orderId} Status Updated`,

        htmlContent: `
          <div style="font-family:Arial,sans-serif;background:#f5f7fb;padding:40px 20px;">
            <div style="max-width:600px;margin:auto;background:#fff;border-radius:16px;padding:32px;">

              <h1 style="margin:0 0 10px;color:#111827;">
                Order Status Updated
              </h1>

              <p style="color:#6b7280;">
                Hi ${customerName || "Customer"},
              </p>

              <p style="color:#374151;line-height:1.6;">
                Your order status has been updated.
              </p>

              <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:24px 0;">

                <p style="margin:0 0 8px;color:#6b7280;">
                  Order ID
                </p>

                <p style="margin:0 0 16px;font-size:22px;font-weight:bold;color:#111827;">
                  #${orderId}
                </p>

                <p style="margin:0 0 8px;color:#6b7280;">
                  New Status
                </p>

                <p style="margin:0;font-size:22px;font-weight:bold;color:#111827;">
                  ${status}
                </p>

              </div>

              <p style="color:#6b7280;font-size:14px;">
                Thank you for shopping with ShopPOS.
              </p>

            </div>
          </div>
        `
      });

    console.log(
      "BREVO ORDER STATUS EMAIL SENT:",
      result.messageId || result
    );

    return result;

  } catch (error) {
    console.error(
      "BREVO ORDER STATUS EMAIL ERROR:",
      error
    );

    throw error;
  }
};

module.exports = {
  sendOrderConfirmationEmail,
  sendOrderStatusEmail
};