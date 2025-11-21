# payOS Payment Integration - React + Vite

A React application built with Vite that integrates with payOS payment gateway to generate payment links and QR codes, and handle webhook notifications.

## Features

- ✅ Create payment links with QR code generation
- ✅ **Payment status checking** - Check if payment is successful
- ✅ **Auto-refresh payment status** - Automatically checks payment status every 5 seconds
- ✅ **Webhook URL confirmation** - Configure and confirm webhook URLs with payOS
- ✅ Webhook signature verification
- ✅ Payment information display
- ✅ Modern React UI with Vite
- ✅ Environment-based configuration
- ✅ Proper signature generation matching payOS API format

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- payOS account with Client ID, API Key, and Checksum Key

## Installation

1. Clone or download this project

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```env
VITE_PAYOS_CLIENT_ID=your_client_id_here
VITE_PAYOS_API_KEY=your_api_key_here
VITE_PAYOS_CHECKSUM_KEY=your_checksum_key_here
VITE_PAYOS_API_URL=https://api-merchant.payos.vn
```

4. Get your payOS credentials:
   - Log in to [my.payos.vn](https://my.payos.vn)
   - Create a payment channel
   - Copy your Client ID, API Key, and Checksum Key

## Development

Run the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Build

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Usage

### Create Payment Link & QR Code

1. Navigate to the "Create Payment & QR" tab
2. Fill in the payment form:
   - **Order Code**: Leave empty to auto-generate, or enter a unique number
   - **Amount**: Payment amount in VND (e.g., 100000)
   - **Description**: Payment description
   - **Cancel URL** (optional): URL to redirect on cancel
   - **Return URL** (optional): URL to redirect after payment
3. Click "Generate Payment Link & QR Code"
4. The QR code and payment link will be displayed
5. Click "Check Payment Status" to verify if payment is successful
6. Payment status will automatically refresh every 5 seconds until payment is confirmed

### Webhook Handler

1. Navigate to the "Webhook Handler" tab
2. **Configure Webhook URL** (optional):
   - Enter your webhook URL in the input field
   - Click "Confirm Webhook" to register it with payOS
3. **Verify Webhook Data**:
   - Paste the webhook JSON data received from payOS
   - Click "Verify Signature" to verify the webhook authenticity
   - View the payment information if signature is valid

## Webhook Data Format

The webhook from payOS follows this format:

```json
{
  "code": "00",
  "desc": "success",
  "success": true,
  "data": {
    "orderCode": 123,
    "amount": 3000,
    "description": "VQRIO123",
    "accountNumber": "12345678",
    "reference": "TF230204212323",
    "transactionDateTime": "2023-02-04 18:25:00",
    "currency": "VND",
    "paymentLinkId": "124c33293c43417ab7879e14c8d9eb18",
    "code": "00",
    "desc": "Thành công"
  },
  "signature": "8d8640d802576397a1ce45ebda7f835055768ac7ad2e0bfb77f9b8f12cca4c7f"
}
```

## API Endpoints

The application uses the following payOS API endpoints:

- `POST /v2/payment-requests` - Create payment link
- `GET /v2/payment-requests/{orderCode}` - Get payment information
- `POST /v2/payment-requests/{orderCode}/cancel` - Cancel payment link
- `POST /v1/webhook/confirm` - Confirm/Update webhook URL

## Signature Generation

The application generates signatures according to payOS API specification:

- Format: `amount=$amount&cancelUrl=$cancelUrl&description=$description&orderCode=$orderCode&returnUrl=$returnUrl`
- Algorithm: HMAC SHA256
- Keys are sorted alphabetically before signing

## Security Notes

- Never commit your `.env` file to version control
- The `.env` file is already in `.gitignore`
- Webhook signatures are automatically verified to ensure data integrity
- All API requests include proper authentication headers

## Documentation

- [payOS Webhook Documentation](https://payos.vn/docs/du-lieu-tra-ve/webhook/)
- [payOS API Documentation](https://payos.vn/docs/)

## Technologies Used

- React 18
- Vite 5
- Axios (HTTP client)
- qrcode.react (QR code generation)
- crypto-js (Signature generation/verification)

## License

MIT
