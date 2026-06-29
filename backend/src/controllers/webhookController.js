const contactModel = require("../models/contactModel");
const conversationModel = require("../models/conversationModel");
const messageModel = require("../models/messageModel");

// GET /api/webhook - Webhook Verification
const verifyWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN;

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  }
  return res.sendStatus(400);
};

// POST /api/webhook - Webhook Event Processing
const processWebhook = async (req, res) => {
  // Always return 200 immediately to acknowledge receipt
  res.status(200).send('EVENT_RECEIVED');

  try {
    const body = req.body;
    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.value) {
            
            // 1. Handle incoming message statuses (sent, delivered, read, failed)
            if (change.value.statuses) {
              for (const statusObj of change.value.statuses) {
                const messageId = statusObj.id;
                const statusStr = statusObj.status; // 'sent', 'delivered', 'read', 'failed'
                console.log(`[Webhook] Status update: ${messageId} -> ${statusStr}`);
                
                await messageModel.updateMessageStatus(messageId, statusStr);
              }
            }

            // 2. Handle incoming messages
            if (change.value.messages) {
              for (const msg of change.value.messages) {
                const senderPhone = msg.from; // Phone number without +
                const messageId = msg.id;
                let text = '';
                
                if (msg.type === 'text') {
                  text = msg.text.body;
                } else if (msg.type === 'button') {
                  text = msg.button.text;
                } else {
                  text = `[${msg.type} message]`;
                }

                console.log(`[Webhook] Incoming message from ${senderPhone}: ${text}`);

                // Look up contact by phone
                const contact = await contactModel.getContactByPhone(senderPhone);
                if (!contact) {
                  // User instruction: Ignore unknown phone numbers. Do not auto-create contact.
                  console.log(`[Webhook] Ignored message from unknown number: ${senderPhone}`);
                  continue;
                }

                // Get or create conversation for the contact
                let conversation = await conversationModel.getConversationByContactId(contact.id);
                if (!conversation) {
                  conversation = await conversationModel.createConversation(contact.id);
                }

                // Save incoming message
                await messageModel.createMessage(
                  conversation.id,
                  'incoming',
                  text,
                  messageId,
                  'delivered' // incoming messages are delivered to us
                );

                // Update conversation last message timestamp
                await conversationModel.updateLastMessageAt(conversation.id, new Date());
              }
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('[Webhook] Error processing event:', error);
  }
};

module.exports = {
  verifyWebhook,
  processWebhook
};
