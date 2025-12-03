# WhatsApp API - Example Requests

## 1. Health Check
```
GET http://localhost:8080/health
```

## 2. Send Single WhatsApp Message via Twilio
```
POST http://localhost:8080/api/send-whatsapp
Content-Type: application/json

{
  "to": "+919876543210",
  "message": "Hello! This is a test message from WhatsApp API",
  "provider": "twilio"
}
```

## 3. Send Single WhatsApp Message via UltraMsg
```
POST http://localhost:8080/api/send-whatsapp
Content-Type: application/json

{
  "to": "919876543210",
  "message": "Hello from UltraMsg!",
  "provider": "ultramsg"
}
```

## 4. Send Bulk Messages via Twilio
```
POST http://localhost:8080/api/send-bulk-whatsapp
Content-Type: application/json

{
  "provider": "twilio",
  "messages": [
    {
      "to": "+919876543210",
      "text": "Welcome! This is message 1"
    },
    {
      "to": "+919876543211",
      "text": "Welcome! This is message 2"
    },
    {
      "to": "+919876543212",
      "text": "Welcome! This is message 3"
    },
    {
      "to": "+919876543213",
      "text": "Welcome! This is message 4"
    },
    {
      "to": "+919876543214",
      "text": "Welcome! This is message 5"
    }
  ]
}
```

## 5. Send Bulk Messages via UltraMsg
```
POST http://localhost:8080/api/send-bulk-whatsapp
Content-Type: application/json

{
  "provider": "ultramsg",
  "messages": [
    {
      "to": "919876543210",
      "text": "Message 1"
    },
    {
      "to": "919876543211",
      "text": "Message 2"
    }
  ]
}
```

## Example cURL Commands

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

### Health Check
```bash
curl http://localhost:8080/health
```

## Response Examples

### Successful Single Message
```json
{
  "success": true,
  "provider": "twilio",
  "messageId": "SM1234567890abcdef",
  "status": "queued",
  "message": "Message sent successfully via Twilio"
}
```

### Successful Bulk Messages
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

### Error Response
```json
{
  "success": false,
  "error": "Missing required fields: 'to' and 'message'"
}
```

## Import to Postman

You can import these requests directly into Postman by copying the request format above.
