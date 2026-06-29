const fetch = require("node-fetch");
const contactModel = require("../models/contactModel");
const conversationModel = require("../models/conversationModel");
const messageModel = require("../models/messageModel");

// ─── Phone Number Normalizer ──────────────────────────────────────────────────
// Meta Cloud API requires E.164 digits only (no +, no spaces, no dashes).
// This helper handles the formats commonly stored in the DB:
//   0785580519      → 962785580519   (Jordanian local, leading 0)
//   +962785580519   → 962785580519   (international with +)
//   00962785580519  → 962785580519   (international with 00)
//   962785580519    → 962785580519   (already correct)
//
// Default country code is Jordan (962). Extend the map as needed.
const DEFAULT_COUNTRY_CODE = "962";

function normalizePhoneNumber(raw) {
  // Strip everything that is not a digit
  const digits = String(raw).replace(/\D/g, "");

  if (digits.startsWith("00")) {
    // 00962... → 962...
    return digits.slice(2);
  }

  if (digits.startsWith("0") && digits.length <= 10) {
    // 0785580519 → 962785580519
    return DEFAULT_COUNTRY_CODE + digits.slice(1);
  }

  // Already has country code or is already in E.164 form
  return digits;
}



  // --- REUSABLE HELPER ---
const sendWhatsAppMessageCore = async (to, templateName, textMessage = null) => {
  const rawTo = String(to).trim();
  const normalizedTo = normalizePhoneNumber(rawTo);
  const token = (process.env.WHATSAPP_ACCESS_TOKEN || "").trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();

  if (!token || !phoneNumberId) {
    throw new Error("Missing Meta API configuration");
  }

  const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
  
  let payload;
  if (templateName) {
    // Template payload
    payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: normalizedTo,
      type: "template",
      template: {
        name: templateName,
        language: { code: "en_US" }
      }
    };
    // Add components if textMessage is provided for the Jasper template
    if (templateName === "jaspers_market_order_confirmation_v1" && textMessage) {
      payload.template.components = [
        {
          type: "body",
          parameters: [
            { type: "text", text: "Customer" },
            { type: "text", text: "#12345" },
            { type: "text", text: textMessage }
          ]
        }
      ];
    }
  } else {
    // Free-form text payload
    payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: normalizedTo,
      type: "text",
      text: {
        preview_url: false,
        body: textMessage
      }
    };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const rawBody = await response.text();
  let data;
  try { data = JSON.parse(rawBody); } catch (_) { data = { raw: rawBody }; }

  return { ok: response.ok, status: response.status, data, rawTo, normalizedTo };
};

// POST /api/whatsapp/send (Called by Contacts page)
const sendWhatsAppMessage = async (req, res, next) => {
  const { to, message } = req.body || {};
  console.log('WhatsAppController received request:', { to, message });

  if (!to || !message) {
    return res.status(400).json({ success: false, message: "Both 'to' and 'message' fields are required." });
  }

  try {
    // We use the jaspers template by default for outbound UI messages
    const result = await sendWhatsAppMessageCore(to, "jaspers_market_order_confirmation_v1", message);

    if (!result.ok) {
      console.error("Meta Graph API error response:", JSON.stringify(result.data, null, 2));
      return res.status(result.status).json({
        success: false,
        message: result.data.error?.message || "Failed to send WhatsApp message via Meta Graph API.",
        error: result.data.error || result.data
      });
    }

    // Success: Save outgoing message to database
    const metaMessageId = result.data.messages?.[0]?.id;

    let contact = await contactModel.getContactByPhone(result.rawTo);
    if (!contact && result.rawTo !== result.normalizedTo) {
      contact = await contactModel.getContactByPhone(result.normalizedTo);
    }

    if (contact && metaMessageId) {
      let conversation = await conversationModel.getConversationByContactId(contact.id);
      if (!conversation) {
        conversation = await conversationModel.createConversation(contact.id);
      }
      await messageModel.createMessage(
        conversation.id,
        'outgoing',
        message, 
        metaMessageId,
        'sent'
      );
      await conversationModel.updateLastMessageAt(conversation.id, new Date());
    }

    return res.status(200).json({
      success: true,
      message: "WhatsApp message sent successfully.",
      data: result.data
    });

  } catch (err) {
    console.error("Exception in sendWhatsAppMessage controller:", err);
    next(err);
  }
};

module.exports = {
  sendWhatsAppMessage,
  sendWhatsAppMessageCore,
  normalizePhoneNumber
};
