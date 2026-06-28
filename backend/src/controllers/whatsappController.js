const fetch = require("node-fetch");
// Added detailed logging for debugging

// POST /api/whatsapp/send
const sendWhatsAppMessage = async (req, res, next) => {
  const { to, message } = req.body || {};
  console.log('WhatsAppController received request:', { to, message });

  // 1. Validate request body
  if (!to || !message) {
    return res.status(400).json({
      success: false,
      message: "Both 'to' and 'message' fields are required in the request body."
    });
  }

  // 2. Read environment variables
  const token = (process.env.WHATSAPP_ACCESS_TOKEN || "").trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();
  const businessAccountId = (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "").trim();

  // 3. Verify that environment configuration exists
  if (!token || !phoneNumberId || !businessAccountId) {
    console.error("WhatsApp integration error: Missing required environment variables.", {
      hasToken: !!token,
      hasPhoneNumberId: !!phoneNumberId,
      hasBusinessAccountId: !!businessAccountId
    });
    return res.status(500).json({
      success: false,
      message: "WhatsApp API is not properly configured. Missing environment variables."
    });
  }

  try {
    // 4. Construct Meta Graph API URL and payload
    // Using v20.0 Graph API version
    const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;

    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: to.trim(),
      type: "text",
      text: {
        preview_url: false,
        body: message
      }
    };

    // 5. Send POST request to Meta Graph API
    console.log('Sending request to Meta API with payload:', JSON.stringify(payload));
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    console.log('Meta API response status:', response.status);

    const data = await response.json();
    console.log('Meta API response data:', data);

    // 6. Handle error responses from Meta API
    if (!response.ok) {
      console.error("Meta Graph API error response:", data);
      return res.status(response.status).json({
        success: false,
        message: data.error?.message || "Failed to send WhatsApp message via Meta Graph API.",
        error: data.error || data
      });
    }

    // 7. Return success response with data from Meta
    console.log('WhatsApp message sent successfully, response data:', data);
    return res.status(200).json({
      success: true,
      message: "WhatsApp message sent successfully.",
      data: data
    });
  } catch (err) {
    console.error("Exception in sendWhatsAppMessage controller:", err);
    next(err);
  }
};

module.exports = {
  sendWhatsAppMessage
};
