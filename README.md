# WhatsApp Bulk Message API

A Node.js REST API to send WhatsApp messages in bulk using multiple opensource/free services.

## Features

- ✅ Send single WhatsApp messages
- ✅ Send bulk WhatsApp messages
- ✅ Multiple provider support (Twilio, UltraMsg, WhatsApp API)
- ✅ Error handling and validation
- ✅ Health check endpoint

## Supported Providers

### 1. **Twilio** (Recommended)
- **Free Tier**: 100 USD free credits
- **Website**: https://www.twilio.com
- **Setup**: Create account → Generate API credentials
- **Pros**: Reliable, well-documented, good free tier

### 2. **UltraMsg**
- **Free Tier**: Yes, limited messages
- **Website**: https://www.ultramsg.com
- **Setup**: Create account → Get instance ID and token
- **Pros**: WhatsApp-specific, affordable

### 3. **WhatsApp API**
- **Website**: https://www.whatsapp.com/business/api
- **Setup**: Official WhatsApp Business Account
- **Pros**: Official support

## Installation

1. **Clone and navigate to the project**
   ```bash
   cd whatsapp-bulk-message
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   cp .env.example .env
   ```

4. **Configure your provider credentials in .env**

5. **Start the server**
   ```bash
   npm run dev
   ```

The server will run at `http://localhost:8080`

## API Endpoints

### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "message": "WhatsApp API Server is running"
}
```

### 2. Send Single Message
```http
POST /api/send-whatsapp
Content-Type: application/json

{
  "to": "+919876543210",
  "message": "Hello! This is a test message",
  "provider": "twilio"
}
```

**Parameters:**
- `to` (required): WhatsApp phone number with country code (e.g., +919876543210)
- `message` (required): Message text to send
- `provider` (optional): Service provider - `twilio`, `ultramsg`, or `whatsapp-api` (default: "twilio")

**Success Response (200):**
```json
{
  "success": true,
  "provider": "twilio",
  "messageId": "SM1234567890abcdef",
  "status": "queued",
  "message": "Message sent successfully via Twilio"
}
```

**Error Response (400/500):**
```json
{
  "success": false,
  "error": "Error message details"
}
```

### 3. Send Bulk Messages
```http
POST /api/send-bulk-whatsapp
Content-Type: application/json

{
  "provider": "twilio",
  "messages": [
    {
      "to": "+919876543210",
      "text": "Message 1"
    },
    {
      "to": "+919876543211",
      "text": "Message 2"
    },
    {
      "to": "+919876543212",
      "text": "Message 3"
    }
  ]
}
```

**Parameters:**
- `messages` (required): Array of message objects
  - `to` (required): Recipient phone number
  - `text` (required): Message content
- `provider` (optional): Service provider (default: "twilio")

**Success Response (200):**
```json
{
  "success": true,
  "totalMessages": 3,
  "successCount": 3,
  "failureCount": 0,
  "results": [
    {
      "to": "+919876543210",
      "success": true,
      "messageId": "SM1234567890abcdef",
      "status": "queued"
    },
    {
      "to": "+919876543211",
      "success": true,
      "messageId": "SM1234567890abcdeg",
      "status": "queued"
    },
    {
      "to": "+919876543212",
      "success": true,
      "messageId": "SM1234567890abcdeh",
      "status": "queued"
    }
  ]
}
```

## Setup Guide for Twilio (Recommended)

1. **Create Twilio Account**
   - Go to https://www.twilio.com/console
   - Sign up for free
   - You get $5 free credits

2. **Get WhatsApp Ready**
   - Navigate to Console → Messaging → Try it out → Send an SMS
   - Opt into WhatsApp Beta
   - Verify your phone number

3. **Get API Credentials**
   - From Dashboard, copy your Account SID and Auth Token
   - Get your WhatsApp number from the Twilio console

4. **Update .env**
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxx
   TWILIO_WHATSAPP_NUMBER=+1234567890
   ```

5. **Send Test Message**
   ```bash
   curl -X POST http://localhost:8080/api/send-whatsapp \
     -H "Content-Type: application/json" \
     -d '{"to":"+919876543210","message":"Hello"}'
   ```

## Setup Guide for UltraMsg

1. **Create UltraMsg Account**
   - Go to https://www.ultramsg.com
   - Sign up and create instance

2. **Get Credentials**
   - Instance ID: From dashboard
   - API Token: From settings

3. **Update .env**
   ```env
   ULTRAMSG_INSTANCE_ID=instance_id_here
   ULTRAMSG_TOKEN=token_here
   ```

4. **Send Message**
   ```bash
   curl -X POST http://localhost:8080/api/send-whatsapp \
     -H "Content-Type: application/json" \
     -d '{"to":"919876543210","message":"Hello","provider":"ultramsg"}'
   ```

## Testing with cURL

### Single Message
```bash
curl -X POST http://localhost:8080/api/send-whatsapp \
  -H "Content-Type: application/json" \
  -d '{
    "to": "+919876543210",
    "message": "Hello from WhatsApp API!",
    "provider": "twilio"
  }'
```

### Bulk Messages
```bash
curl -X POST http://localhost:8080/api/send-bulk-whatsapp \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "twilio",
    "messages": [
      {"to": "+919876543210", "text": "Message 1"},
      {"to": "+919876543211", "text": "Message 2"},
      {"to": "+919876543212", "text": "Message 3"}
    ]
  }'
```

## Testing with Postman

1. Import the API endpoints
2. Set request type to POST
3. Add JSON body
4. Send request

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Message sent successfully |
| 400 | Bad request - missing or invalid parameters |
| 500 | Server error - check your credentials |

## Common Issues

### "Invalid phone number"
- Ensure phone number includes country code (+)
- Format: +{country_code}{number}

### "Authentication failed"
- Check your API credentials in .env
- Ensure .env file is in project root

### "Message queued but not sent"
- Check WhatsApp account verification
- For Twilio: Verify phone numbers in sandbox first

## Environment Variables

All sensitive information should be stored in `.env` file:

```env
# Twilio
TWILIO_ACCOUNT_SID=xxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_WHATSAPP_NUMBER=xxxxx

# UltraMsg
ULTRAMSG_INSTANCE_ID=xxxxx
ULTRAMSG_TOKEN=xxxxx

# Generic WhatsApp API
WHATSAPP_API_URL=https://api.whatsapp.com
WHATSAPP_API_TOKEN=xxxxx
```

## Dependencies

- **express**: Web framework
- **dotenv**: Environment variable management
- **axios**: HTTP client
- **twilio**: Twilio SDK
- **body-parser**: Request parsing middleware
- **nodemon**: Development auto-reload

## License

ISC

## Support

For issues or questions:
1. Check the setup guide
2. Verify credentials in .env
3. Check provider-specific documentation
4. Review error messages in console

## Next Steps

- Add database to store message history
- Add authentication/API keys
- Implement message templates
- Add scheduling for delayed sends
- Add webhook support for delivery status
- Add rate limiting
- Add logging system
