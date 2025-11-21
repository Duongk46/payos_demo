import { QRCodeSVG } from 'qrcode.react';
import PropTypes from 'prop-types';

const QRCodeDisplay = ({ paymentData }) => {
    const checkoutUrl = paymentData?.data?.checkoutUrl || paymentData?.checkoutUrl || '';
    const qrCode = paymentData?.data?.qrCode || paymentData?.qrCode || '';

    if (!checkoutUrl && !qrCode) {
        return null;
    }

    // Use QR code data if available, otherwise use checkout URL
    const qrValue = qrCode || checkoutUrl;

    return (
        <div style={{
            padding: '20px',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px',
            textAlign: 'center'
        }}>
            <h3 style={{ marginTop: 0 }}>Payment QR Code</h3>

            <div style={{
                display: 'inline-block',
                padding: '20px',
                backgroundColor: 'white',
                borderRadius: '8px',
                marginBottom: '20px'
            }}>
                <QRCodeSVG
                    value={qrValue}
                    size={256}
                    level="H"
                    includeMargin={true}
                />
            </div>

            {checkoutUrl && (
                <div style={{ marginTop: '20px' }}>
                    <p><strong>Payment Link:</strong></p>
                    <a
                        href={checkoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            color: '#646cff',
                            wordBreak: 'break-all',
                            display: 'inline-block',
                            marginTop: '10px'
                        }}
                    >
                        {checkoutUrl}
                    </a>
                </div>
            )}

            {paymentData?.data && (
                <div style={{
                    marginTop: '20px',
                    textAlign: 'left',
                    backgroundColor: 'white',
                    padding: '15px',
                    borderRadius: '4px'
                }}>
                    <h4>Payment Details:</h4>
                    <pre style={{
                        fontSize: '12px',
                        overflow: 'auto',
                        margin: 0
                    }}>
                        {JSON.stringify(paymentData.data, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    );
};

QRCodeDisplay.propTypes = {
    paymentData: PropTypes.object,
};

export default QRCodeDisplay;

