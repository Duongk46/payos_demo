# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment Variables

1. Copy the example environment file:

```bash
cp env.example .env
```

2. Edit `.env` and add your payOS credentials:

```env
VITE_PAYOS_CLIENT_ID=your_actual_client_id
VITE_PAYOS_API_KEY=your_actual_api_key
VITE_PAYOS_CHECKSUM_KEY=your_actual_checksum_key
VITE_PAYOS_API_URL=https://api-merchant.payos.vn
```

## Step 3: Get Your payOS Credentials

1. Go to [my.payos.vn](https://my.payos.vn) and log in
2. Create or access your payment channel
3. Copy your:
   - **Client ID**
   - **API Key**
   - **Checksum Key**

## Step 4: Run the Application

```bash
npm run dev
```

The app will start at `http://localhost:5173`

## Features Available

1. **Create Payment & QR Tab**: Generate payment links with QR codes
2. **Webhook Handler Tab**: Verify and view webhook data from payOS

## Testing

1. Use the "Create Payment & QR" form to generate a test payment
2. Copy the webhook JSON from payOS and paste it into the "Webhook Handler" tab to verify signatures
