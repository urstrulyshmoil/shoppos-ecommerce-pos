require("dotenv").config();

const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function testEmail() {
  console.log("Testing Resend...");
  console.log(
    "API key loaded:",
    process.env.RESEND_API_KEY ? "YES" : "NO"
  );
  console.log("Sending to: shmoil.attica@gmail.com");

  try {
    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: "shmoil.attica@gmail.com",
      subject: "E-Commerce POS Test Email",
      html: `
        <h2>Email Test Successful 🎉</h2>

        <p>This is a test email from the E-Commerce POS Management System.</p>

        <p>If you received this email, the Resend integration is working correctly.</p>
      `,
    });

    console.log("RESEND RESULT:");
    console.log(result);
  } catch (error) {
    console.error("RESEND TEST ERROR:");
    console.error(error);
  }
}

testEmail();