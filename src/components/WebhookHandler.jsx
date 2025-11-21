import { useState } from 'react';
import { verifyWebhookSignature, confirmWebhook } from '../services/payosApi';

const WebhookHandler = () => {
    const [webhookData, setWebhookData] = useState('');
    const [verificationResult, setVerificationResult] = useState(null);
    const [parsedData, setParsedData] = useState(null);
    const [webhookUrl, setWebhookUrl] = useState('');
    const [confirmingWebhook, setConfirmingWebhook] = useState(false);
    const [webhookConfirmResult, setWebhookConfirmResult] = useState(null);

    const handleWebhookInput = (e) => {
        const input = e.target.value;
        setWebhookData(input);
        setVerificationResult(null);
        setParsedData(null);

        // Try to parse JSON
        try {
            const parsed = JSON.parse(input);
            setParsedData(parsed);
        } catch (err) {
            // Not valid JSON yet
        }
    };

    const handleVerify = () => {
        try {
            const data = JSON.parse(webhookData);

            // Extract signature from webhook data
            const receivedSignature = data.signature;

            // Verify signature
            const isValid = verifyWebhookSignature(data, receivedSignature);

            setVerificationResult({
                isValid,
                message: isValid
                    ? '✅ Signature is valid. Webhook data is authentic.'
                    : '❌ Signature is invalid. Webhook data may be tampered.',
            });

            // Display webhook information
            if (isValid && data.data) {
                console.log('Webhook Data:', data.data);
            }
        } catch (error) {
            setVerificationResult({
                isValid: false,
                message: `Error: ${error.message}`,
            });
        }
    };

    const handleConfirmWebhook = async () => {
        if (!webhookUrl) {
            setWebhookConfirmResult({
                success: false,
                message: 'Please enter a webhook URL',
            });
            return;
        }

        setConfirmingWebhook(true);
        setWebhookConfirmResult(null);

        try {
            const result = await confirmWebhook(webhookUrl);
            setWebhookConfirmResult({
                success: result.success,
                message: result.success
                    ? '✅ Webhook URL confirmed successfully!'
                    : `❌ Failed to confirm webhook: ${result.error}`,
            });
        } catch (error) {
            setWebhookConfirmResult({
                success: false,
                message: `Error: ${error.message}`,
            });
        } finally {
            setConfirmingWebhook(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
            <h2>Webhook Handler & Verification</h2>

            {/* Webhook URL Confirmation Section */}
            <div style={{
                marginBottom: '40px',
                padding: '20px',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px'
            }}>
                <h3>Configure Webhook URL</h3>
                <p style={{ color: '#666', marginBottom: '15px' }}>
                    Confirm your webhook URL with payOS to receive payment notifications.
                </p>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <input
                        type="url"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        placeholder="https://your-domain.com/webhook"
                        style={{
                            flex: 1,
                            padding: '10px',
                            borderRadius: '4px',
                            border: '1px solid #ccc',
                        }}
                    />
                    <button
                        onClick={handleConfirmWebhook}
                        disabled={confirmingWebhook || !webhookUrl}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#646cff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: confirmingWebhook || !webhookUrl ? 'not-allowed' : 'pointer',
                            opacity: confirmingWebhook || !webhookUrl ? 0.6 : 1,
                        }}
                    >
                        {confirmingWebhook ? 'Confirming...' : 'Confirm Webhook'}
                    </button>
                </div>
                {webhookConfirmResult && (
                    <div
                        style={{
                            marginTop: '10px',
                            padding: '10px',
                            backgroundColor: webhookConfirmResult.success ? '#e8f5e9' : '#ffebee',
                            color: webhookConfirmResult.success ? '#2e7d32' : '#c62828',
                            borderRadius: '4px',
                        }}
                    >
                        {webhookConfirmResult.message}
                    </div>
                )}
            </div>

            {/* Webhook Data Verification Section */}
            <div style={{ marginTop: '30px' }}>
                <h3>Verify Webhook Data</h3>
                <p style={{ color: '#666' }}>
                    Paste webhook data from payOS to verify signature and view payment information.
                </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <label htmlFor="webhook-input" style={{ display: 'block', marginBottom: '10px' }}>
                    Webhook JSON Data:
                </label>
                <textarea
                    id="webhook-input"
                    value={webhookData}
                    onChange={handleWebhookInput}
                    placeholder='Paste webhook JSON here, e.g., {"code": "00", "desc": "success", "success": true, "data": {...}, "signature": "..."}'
                    style={{
                        width: '100%',
                        minHeight: '200px',
                        padding: '10px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        fontFamily: 'monospace',
                        fontSize: '12px',
                    }}
                />
            </div>

            <button
                onClick={handleVerify}
                disabled={!webhookData || !parsedData}
                style={{
                    padding: '12px 24px',
                    backgroundColor: '#646cff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: parsedData ? 'pointer' : 'not-allowed',
                    opacity: parsedData ? 1 : 0.6,
                }}
            >
                Verify Signature
            </button>

            {verificationResult && (
                <div
                    style={{
                        marginTop: '20px',
                        padding: '15px',
                        backgroundColor: verificationResult.isValid ? '#e8f5e9' : '#ffebee',
                        color: verificationResult.isValid ? '#2e7d32' : '#c62828',
                        borderRadius: '4px',
                    }}
                >
                    <strong>{verificationResult.message}</strong>
                </div>
            )}

            {parsedData && parsedData.data && (
                <div style={{ marginTop: '30px' }}>
                    <h3>Webhook Payment Information</h3>
                    <div
                        style={{
                            backgroundColor: '#f5f5f5',
                            padding: '15px',
                            borderRadius: '4px',
                            marginTop: '10px',
                        }}
                    >
                        <div style={{ marginBottom: '10px' }}>
                            <strong>Status:</strong>{' '}
                            <span style={{ color: parsedData.success ? 'green' : 'red' }}>
                                {parsedData.code} - {parsedData.desc}
                            </span>
                        </div>

                        {parsedData.data && (
                            <div>
                                <h4>Payment Data:</h4>
                                <div style={{ marginTop: '10px' }}>
                                    <p><strong>Order Code:</strong> {parsedData.data.orderCode}</p>
                                    <p><strong>Amount:</strong> {parsedData.data.amount?.toLocaleString('vi-VN')} VND</p>
                                    <p><strong>Description:</strong> {parsedData.data.description}</p>
                                    <p><strong>Transaction DateTime:</strong> {parsedData.data.transactionDateTime}</p>
                                    <p><strong>Reference:</strong> {parsedData.data.reference}</p>
                                    <p><strong>Account Number:</strong> {parsedData.data.accountNumber}</p>
                                    {parsedData.data.virtualAccountNumber && (
                                        <p><strong>Virtual Account Number:</strong> {parsedData.data.virtualAccountNumber}</p>
                                    )}
                                    {parsedData.data.virtualAccountName && (
                                        <p><strong>Virtual Account Name:</strong> {parsedData.data.virtualAccountName}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        <details style={{ marginTop: '15px' }}>
                            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                                View Full JSON
                            </summary>
                            <pre
                                style={{
                                    marginTop: '10px',
                                    padding: '10px',
                                    backgroundColor: 'white',
                                    borderRadius: '4px',
                                    overflow: 'auto',
                                    fontSize: '12px',
                                }}
                            >
                                {JSON.stringify(parsedData, null, 2)}
                            </pre>
                        </details>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WebhookHandler;

