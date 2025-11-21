import { useState, useEffect } from 'react';
import { createPaymentLink, checkPaymentStatus } from '../services/payosApi';
import QRCodeDisplay from './QRCodeDisplay';

const PaymentForm = () => {
    const [formData, setFormData] = useState({
        orderCode: '',
        amount: '',
        description: '',
        cancelUrl: '',
        returnUrl: '',
    });
    const [loading, setLoading] = useState(false);
    const [paymentResult, setPaymentResult] = useState(null);
    const [error, setError] = useState('');
    const [paymentStatus, setPaymentStatus] = useState(null);
    const [checkingStatus, setCheckingStatus] = useState(false);
    const [currentOrderCode, setCurrentOrderCode] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setPaymentResult(null);

        try {
            // Generate unique order code if not provided
            const orderCode = formData.orderCode || Date.now();

            const result = await createPaymentLink({
                ...formData,
                orderCode: Number(orderCode),
                amount: Number(formData.amount),
            });

            if (result.success) {
                setPaymentResult(result);
                setCurrentOrderCode(Number(orderCode));
                setPaymentStatus(null); // Reset status when creating new payment
            } else {
                setError(result.error || 'Failed to create payment link');
            }
        } catch (err) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckStatus = async () => {
        if (!currentOrderCode) {
            setError('No payment to check. Please create a payment first.');
            return;
        }

        setCheckingStatus(true);
        setError('');

        try {
            const result = await checkPaymentStatus(currentOrderCode);
            setPaymentStatus(result);

            if (result.error) {
                setError(result.error);
            }
        } catch (err) {
            setError(err.message || 'Failed to check payment status');
        } finally {
            setCheckingStatus(false);
        }
    };

    // Auto-check payment status every 5 seconds if payment is pending
    useEffect(() => {
        if (!currentOrderCode || !paymentResult) return;

        // Only auto-check if payment is not yet paid
        if (paymentStatus?.isPaid) return;

        const interval = setInterval(async () => {
            setCheckingStatus(true);
            try {
                const result = await checkPaymentStatus(currentOrderCode);
                setPaymentStatus(result);
            } catch (err) {
                console.error('Auto-check failed:', err);
            } finally {
                setCheckingStatus(false);
            }
        }, 5000); // Check every 5 seconds

        return () => clearInterval(interval);
    }, [currentOrderCode, paymentResult, paymentStatus?.isPaid]);

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
            <h2>Create Payment Link & QR Code</h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label htmlFor="orderCode" style={{ display: 'block', marginBottom: '5px' }}>
                        Order Code (leave empty for auto-generate):
                    </label>
                    <input
                        type="number"
                        id="orderCode"
                        name="orderCode"
                        value={formData.orderCode}
                        onChange={handleChange}
                        placeholder="Auto-generate if empty"
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                </div>

                <div>
                    <label htmlFor="amount" style={{ display: 'block', marginBottom: '5px' }}>
                        Amount (VND) *:
                    </label>
                    <input
                        type="number"
                        id="amount"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        required
                        placeholder="e.g., 100000"
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                </div>

                <div>
                    <label htmlFor="description" style={{ display: 'block', marginBottom: '5px' }}>
                        Description *:
                    </label>
                    <input
                        type="text"
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        placeholder="Payment description"
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                </div>

                <div>
                    <label htmlFor="cancelUrl" style={{ display: 'block', marginBottom: '5px' }}>
                        Cancel URL (optional):
                    </label>
                    <input
                        type="url"
                        id="cancelUrl"
                        name="cancelUrl"
                        value={formData.cancelUrl}
                        onChange={handleChange}
                        placeholder={window.location.origin}
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                </div>

                <div>
                    <label htmlFor="returnUrl" style={{ display: 'block', marginBottom: '5px' }}>
                        Return URL (optional):
                    </label>
                    <input
                        type="url"
                        id="returnUrl"
                        name="returnUrl"
                        value={formData.returnUrl}
                        onChange={handleChange}
                        placeholder={window.location.origin}
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: '12px',
                        backgroundColor: '#646cff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? 'Creating...' : 'Generate Payment Link & QR Code'}
                </button>
            </form>

            {error && (
                <div style={{
                    marginTop: '20px',
                    padding: '10px',
                    backgroundColor: '#ffebee',
                    color: '#c62828',
                    borderRadius: '4px'
                }}>
                    Error: {error}
                </div>
            )}

            {paymentResult && paymentResult.success && (
                <div style={{ marginTop: '30px' }}>
                    <QRCodeDisplay paymentData={paymentResult.data} />

                    <div style={{ marginTop: '20px', textAlign: 'center' }}>
                        <button
                            onClick={handleCheckStatus}
                            disabled={checkingStatus}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#4caf50',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: checkingStatus ? 'not-allowed' : 'pointer',
                                opacity: checkingStatus ? 0.6 : 1,
                                marginRight: '10px'
                            }}
                        >
                            {checkingStatus ? 'Checking...' : 'Check Payment Status'}
                        </button>
                    </div>

                    {paymentStatus && (
                        <div style={{
                            marginTop: '20px',
                            padding: '15px',
                            backgroundColor: paymentStatus.isPaid ? '#e8f5e9' : '#fff3e0',
                            border: `2px solid ${paymentStatus.isPaid ? '#4caf50' : '#ff9800'}`,
                            borderRadius: '4px',
                            textAlign: 'center'
                        }}>
                            <h3 style={{
                                margin: '0 0 10px 0',
                                color: paymentStatus.isPaid ? '#2e7d32' : '#e65100'
                            }}>
                                {paymentStatus.isPaid ? '✅ Payment Successful!' : '⏳ Payment Pending'}
                            </h3>
                            <p style={{ margin: '5px 0', fontWeight: 'bold' }}>
                                Status: {paymentStatus.status}
                            </p>
                            {paymentStatus.isPaid && paymentStatus.data && (
                                <div style={{ marginTop: '10px', textAlign: 'left' }}>
                                    <p><strong>Amount:</strong> {paymentStatus.data.amount?.toLocaleString('vi-VN')} VND</p>
                                    <p><strong>Reference:</strong> {paymentStatus.data.reference || 'N/A'}</p>
                                    {paymentStatus.data.transactionDateTime && (
                                        <p><strong>Transaction Time:</strong> {paymentStatus.data.transactionDateTime}</p>
                                    )}
                                </div>
                            )}
                            {paymentStatus.error && (
                                <p style={{ color: '#c62828', marginTop: '10px' }}>
                                    {paymentStatus.error}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PaymentForm;

