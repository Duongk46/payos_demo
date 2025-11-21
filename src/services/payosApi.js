import axios from 'axios';
import CryptoJS from 'crypto-js';
import { payOSConfig } from '../config/payos';

// Create axios instance with payOS configuration
const apiClient = axios.create({
    baseURL: payOSConfig.apiUrl,
    headers: {
        'Content-Type': 'application/json',
        'x-client-id': payOSConfig.clientId,
        'x-api-key': payOSConfig.apiKey,
    },
});

/**
 * Generate signature for payOS API requests
 * According to payOS docs: amount=$amount&cancelUrl=$cancelUrl&description=$description&orderCode=$orderCode&returnUrl=$returnUrl
 * @param {Object} data - Data to sign (should contain: amount, cancelUrl, description, orderCode, returnUrl)
 * @returns {string} - Signature hash
 */
export const generateSignature = (data) => {
    // Filter and sort keys alphabetically, then create query string format
    const keys = Object.keys(data)
        .filter(key => data[key] !== undefined && data[key] !== null && key !== 'signature')
        .sort();

    // Create query string: key1=value1&key2=value2
    const queryString = keys
        .map(key => `${key}=${data[key]}`)
        .join('&');

    // Generate HMAC SHA256 signature
    const signature = CryptoJS.HmacSHA256(queryString, payOSConfig.checksumKey).toString();

    return signature;
};

/**
 * Verify webhook signature
 * @param {Object} webhookData - Webhook data received
 * @param {string} receivedSignature - Signature from webhook
 * @returns {boolean} - True if signature is valid
 */
export const verifyWebhookSignature = (webhookData, receivedSignature) => {
    try {
        // Extract data object (excluding signature)
        // eslint-disable-next-line no-unused-vars
        const { signature: _signature, ...data } = webhookData;

        // Generate expected signature from the data object (code, desc, success, data)
        const expectedSignature = generateSignature(data);

        // Compare signatures
        return expectedSignature === receivedSignature;
    } catch (error) {
        console.error('Error verifying signature:', error);
        return false;
    }
};

/**
 * Create payment link and generate QR code
 * @param {Object} paymentData - Payment information
 * @param {number} paymentData.orderCode - Order code (must be unique)
 * @param {number} paymentData.amount - Amount in VND
 * @param {string} paymentData.description - Payment description
 * @param {string} paymentData.cancelUrl - URL to redirect on cancel
 * @param {string} paymentData.returnUrl - URL to redirect after payment
 * @returns {Promise<Object>} - Payment link data with QR code
 */
export const createPaymentLink = async (paymentData) => {
    try {
        const { orderCode, amount, description, cancelUrl, returnUrl } = paymentData;

        // Validate required fields
        if (!orderCode || !amount || !description) {
            throw new Error('Missing required fields: orderCode, amount, description');
        }

        // Prepare request data
        const requestData = {
            orderCode: Number(orderCode),
            amount: Number(amount),
            description: description,
            cancelUrl: cancelUrl || window.location.origin,
            returnUrl: returnUrl || window.location.origin,
        };

        // Generate signature
        const signature = generateSignature(requestData);
        requestData.signature = signature;

        // Make API request to create payment link
        const response = await apiClient.post('/v2/payment-requests', requestData);

        return {
            success: true,
            data: response.data,
            paymentLink: response.data.data?.checkoutUrl || '',
            qrCode: response.data.data?.qrCode || '',
        };
    } catch (error) {
        console.error('Error creating payment link:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message || 'Failed to create payment link',
        };
    }
};

/**
 * Get payment information by order code
 * @param {number} orderCode - Order code
 * @returns {Promise<Object>} - Payment information
 */
export const getPaymentInfo = async (orderCode) => {
    try {
        const response = await apiClient.get(`/v2/payment-requests/${orderCode}`);
        return {
            success: true,
            data: response.data,
        };
    } catch (error) {
        console.error('Error getting payment info:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message || 'Failed to get payment info',
        };
    }
};

/**
 * Cancel payment link
 * @param {number} orderCode - Order code
 * @param {string} cancellationReason - Reason for cancellation
 * @returns {Promise<Object>} - Cancellation result
 */
export const cancelPaymentLink = async (orderCode, cancellationReason = '') => {
    try {
        const requestData = {
            cancellationReason: cancellationReason,
        };

        const signature = generateSignature(requestData);
        requestData.signature = signature;

        const response = await apiClient.post(`/v2/payment-requests/${orderCode}/cancel`, requestData);

        return {
            success: true,
            data: response.data,
        };
    } catch (error) {
        console.error('Error canceling payment link:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message || 'Failed to cancel payment link',
        };
    }
};

/**
 * Confirm/Update webhook URL
 * @param {string} webhookUrl - Webhook URL to confirm
 * @returns {Promise<Object>} - Confirmation result
 */
export const confirmWebhook = async (webhookUrl) => {
    try {
        if (!webhookUrl) {
            throw new Error('Webhook URL is required');
        }

        const requestData = {
            webhookUrl: webhookUrl,
        };

        // Generate signature for webhook confirmation
        const signature = generateSignature(requestData);
        requestData.signature = signature;

        const response = await apiClient.post('/v1/webhook/confirm', requestData);

        return {
            success: true,
            data: response.data,
        };
    } catch (error) {
        console.error('Error confirming webhook:', error);
        return {
            success: false,
            error: error.response?.data?.message || error.message || 'Failed to confirm webhook',
        };
    }
};

/**
 * Check payment status by order code
 * @param {number} orderCode - Order code
 * @returns {Promise<Object>} - Payment status information
 */
export const checkPaymentStatus = async (orderCode) => {
    try {
        const result = await getPaymentInfo(orderCode);

        if (result.success && result.data?.data) {
            const paymentData = result.data.data;
            const status = paymentData.status || 'PENDING';
            const isPaid = status === 'PAID' || paymentData.code === '00';

            return {
                success: true,
                isPaid,
                status,
                data: paymentData,
            };
        }

        return {
            success: false,
            isPaid: false,
            status: 'UNKNOWN',
            error: result.error || 'Payment not found',
        };
    } catch (error) {
        console.error('Error checking payment status:', error);
        return {
            success: false,
            isPaid: false,
            status: 'ERROR',
            error: error.message || 'Failed to check payment status',
        };
    }
};

