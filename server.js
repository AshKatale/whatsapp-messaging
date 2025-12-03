const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const twilio = require("twilio");
const axios = require("axios");

dotenv.config();

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize Twilio Client lazily
let twilioClient = null;

function getTwilioClient() {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    throw new Error(
      "Twilio credentials not configured. Please set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env file"
    );
  }
  if (!twilioClient) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
  return twilioClient;
}

// Health Check Endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "WhatsApp API Server is running",
    providers: {
      twilio: process.env.TWILIO_ACCOUNT_SID ? "configured" : "not configured",
      ultramsg: process.env.ULTRAMSG_INSTANCE_ID !== "your_instance_id" ? "configured" : "not configured",
    },
  });
});

// Test/Demo Endpoint
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "API is working correctly!",
    endpoints: {
      "GET /health": "Check API status",
      "POST /api/send-whatsapp": "Send a single WhatsApp message",
      "POST /api/send-bulk-whatsapp": "Send multiple WhatsApp messages",
      "POST /api/demo": "Send a demo/test message",
    },
    example: {
      url: "POST /api/send-whatsapp",
      body: {
        to: "+919876543210",
        message: "Hello from WhatsApp API!",
        provider: "twilio",
      },
    },
  });
});

// Send WhatsApp Message via Twilio
app.post("/api/send-whatsapp", async (req, res) => {
  try {
    const { to, message, provider = "twilio" } = req.body;

    // Validate input
    if (!to || !message) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: 'to' and 'message'",
      });
    }

    // Send based on provider
    if (provider === "twilio") {
      return sendViatwilio(to, message, res);
    } else if (provider === "ultramsg") {
      return sendViaUltraMsg(to, message, res);
    } else if (provider === "whatsapp-api") {
      return sendViaWhatsAppAPI(to, message, res);
    } else {
      return res.status(400).json({
        success: false,
        error: `Unknown provider: ${provider}`,
      });
    }
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Demo Endpoint - Simulate WhatsApp message sending
app.post("/api/demo", async (req, res) => {
  try {
    const { to, message } = req.body;

    if (!to || !message) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: 'to' and 'message'",
      });
    }

    // Simulate a sent message
    const messageId = `DEMO_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    res.json({
      success: true,
      provider: "demo",
      messageId: messageId,
      status: "queued",
      message: "Demo message (not actually sent)",
      details: {
        to: to,
        text: message,
        timestamp: new Date().toISOString(),
        mode: "DEMO - This is a test message. No actual WhatsApp message was sent.",
      },
      setup_instructions:
        "To send real messages, configure Twilio or another provider in your .env file",
    });
  } catch (error) {
    console.error("Demo error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Send Bulk WhatsApp Messages
app.post("/api/send-bulk-whatsapp", async (req, res) => {
  try {
    const { messages, provider = "twilio" } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid messages array provided",
      });
    }

    const results = [];

    for (const msg of messages) {
      try {
        const { to, text } = msg;
        if (!to || !text) {
          results.push({
            to,
            success: false,
            error: "Missing 'to' or 'text' field",
          });
          continue;
        }

        if (provider === "twilio") {
          const result = await sendTwilioMessage(to, text);
          results.push({
            to,
            success: true,
            messageId: result.sid,
            status: result.status,
          });
        } else if (provider === "ultramsg") {
          const result = await sendUltraMsgMessage(to, text);
          results.push({
            to,
            success: result.success,
            messageId: result.id,
            status: result.status || "sent",
          });
        }
      } catch (error) {
        results.push({
          to: msg.to,
          success: false,
          error: error.message,
        });
      }
    }

    res.json({
      success: true,
      totalMessages: messages.length,
      successCount: results.filter((r) => r.success).length,
      failureCount: results.filter((r) => !r.success).length,
      results,
    });
  } catch (error) {
    console.error("Bulk send error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Helper Functions
async function sendViatwilio(to, message, res) {
  try {
    const result = await sendTwilioMessage(to, message);
    res.json({
      success: true,
      provider: "twilio",
      messageId: result.sid,
      status: result.status,
      message: "Message sent successfully via Twilio",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

async function sendTwilioMessage(to, message) {
  const client = getTwilioClient();
  return await client.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
    to: `whatsapp:${to}`,
    body: message,
  });
}

async function sendViaUltraMsg(to, message, res) {
  try {
    const result = await sendUltraMsgMessage(to, message);
    res.json({
      success: result.success,
      provider: "ultramsg",
      messageId: result.id,
      message: "Message sent via UltraMsg",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

async function sendUltraMsgMessage(to, message) {
  const response = await axios.post(
    `https://api.ultramsg.com/${process.env.ULTRAMSG_INSTANCE_ID}/messages/chat`,
    {
      token: process.env.ULTRAMSG_TOKEN,
      to: to,
      body: message,
    }
  );
  return response.data;
}

async function sendViaWhatsAppAPI(to, message, res) {
  try {
    const response = await axios.post(
      `${process.env.WHATSAPP_API_URL}/send`,
      {
        phone_number: to,
        message: message,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
        },
      }
    );

    res.json({
      success: true,
      provider: "whatsapp-api",
      messageId: response.data.messageId,
      message: "Message sent via WhatsApp API",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

app.listen(8080, () => {
  console.log("Server Running at 8080");
});