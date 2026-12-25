const nodemailer = require('nodemailer');

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

exports.handler = async (event, context) => {
  // Set CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  // Handle preflight request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    let data;
    try {
      data = JSON.parse(event.body || '{}');
    } catch {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Expected JSON.' }) };
    }
    const invalid = { statusCode: 400, headers, body: JSON.stringify({ error: 'Check your name, email and message.' }) };
    if (!data || data.website || ['name', 'email', 'message'].some(key =>
      typeof data[key] !== 'string' || !data[key].trim())) return invalid;

    const name = data.name.trim();
    const email = data.email.trim();
    const service = typeof data.service === 'string' ? data.service.trim() : '';
    const message = data.message.trim();
    if (name.length > 100 || email.length > 254 || message.length > 5000 ||
        service.length > 120 || /[\r\n]/.test(name) ||
        !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return invalid;

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return { statusCode: 503, headers, body: JSON.stringify({ error: 'Email is temporarily unavailable.' }) };
    }

    // Create transporter using Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER, // Your Gmail address
        pass: process.env.GMAIL_APP_PASSWORD, // Gmail App Password (not regular password)
      },
    });

    // Email content for you (receiving the contact form submission)
    const mailOptionsToYou = {
      from: `"Portfolio Contact Form" <${process.env.GMAIL_USER}>`,
      to: process.env.GMAIL_USER, // Your email where you want to receive messages
      replyTo: email,
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">New Contact Form Submission</h1>
          </div>

          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <div style="margin-bottom: 20px; padding: 15px; background-color: #f1f5f9; border-radius: 8px; border-left: 4px solid #3b82f6;">
              <h3 style="margin: 0 0 10px 0; color: #1e293b;">Contact Information</h3>
              <p style="margin: 5px 0; color: #475569;"><strong>Name:</strong> ${escapeHtml(name)}</p>
              <p style="margin: 5px 0; color: #475569;"><strong>Email:</strong> ${escapeHtml(email)}</p>
              ${service ? `<p style="margin: 5px 0; color: #475569;"><strong>Service Interested In:</strong> ${escapeHtml(service)}</p>` : ''}
            </div>

            <div style="margin-bottom: 20px; padding: 15px; background-color: #f8fafc; border-radius: 8px; border-left: 4px solid #8b5cf6;">
              <h3 style="margin: 0 0 10px 0; color: #1e293b;">Message</h3>
              <p style="margin: 0; color: #475569; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</p>
            </div>

            <div style="text-align: center; padding: 20px 0; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; color: #64748b; font-size: 14px;">
                Received on ${new Date().toLocaleString('en-US', {
                  timeZone: 'Asia/Kolkata',
                  dateStyle: 'full',
                  timeStyle: 'short'
                })}
              </p>
            </div>
          </div>
        </div>
      `,
    };

    // Auto-reply email to the sender
    const mailOptionsToSender = {
      from: `"Mayank Tanwar" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Thank you for contacting me!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Thank You for Reaching Out!</h1>
          </div>

          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <p style="color: #1e293b; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
              Hi ${escapeHtml(name)},
            </p>

            <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
              Thank you for contacting me through my portfolio website. I've received your message and I appreciate you taking the time to reach out.
            </p>

            <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
              <p style="color: #059669; font-weight: bold; margin: 0 0 10px 0;">📧 What happens next?</p>
              <p style="color: #475569; margin: 0; line-height: 1.6;">
                I typically respond to all inquiries within 24 hours. I'll review your message carefully and get back to you with a detailed response.
              </p>
            </div>

            <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
              In the meantime, feel free to check out my other projects on my portfolio or connect with me on LinkedIn.
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="https://www.linkedin.com/in/mayank-tanwar-866414262" style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold;">
                Connect on LinkedIn
              </a>
            </div>

            <p style="color: #475569; font-size: 16px; line-height: 1.6;">
              Best regards,<br>
              <strong style="color: #1e293b;">Mayank Tanwar</strong><br>
              <span style="color: #64748b;">Full Stack Developer & AI/ML Engineer</span>
            </p>

            <div style="text-align: center; padding: 20px 0; border-top: 1px solid #e2e8f0; margin-top: 30px;">
              <p style="margin: 0; color: #64748b; font-size: 12px;">
                This is an automated response. Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `,
    };

    // Once the owner receives the message, avoid duplicates if only the receipt fails.
    await transporter.sendMail(mailOptionsToYou);
    await transporter.sendMail(mailOptionsToSender).catch(() => {
      console.warn('Contact receipt could not be delivered.');
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Message sent successfully.' }),
    };
  } catch (error) {
    console.error('Contact delivery failed:', error.code || 'unknown');

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Failed to send email. Please try again later or contact me directly at mayankt9043@gmail.com'
      }),
    };
  }

};
