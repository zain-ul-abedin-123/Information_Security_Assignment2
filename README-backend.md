# Optional Backend (Express)
This backend exposes a single endpoint for encryption/decryption/hashing so you can do the work on the server instead of the browser.

## Setup
```bash
cd backend
npm install
npm start
```
Server starts on `http://localhost:3000`.

## API
`POST /api/transform`
```json
{
  "algorithm": "aes | caesar | base64 | sha256",
  "mode": "encrypt | decrypt",   // ignored for sha256
  "text": "string",
  "shift": 3,                    // for caesar only
  "passphrase": "secret"         // for aes only
}
```
**Response**
```json
{ "result": "..." }
```
