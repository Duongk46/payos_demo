// payOS Configuration
export const payOSConfig = {
    clientId: import.meta.env.VITE_PAYOS_CLIENT_ID || '',
    apiKey: import.meta.env.VITE_PAYOS_API_KEY || '',
    checksumKey: import.meta.env.VITE_PAYOS_CHECKSUM_KEY || '',
    apiUrl: import.meta.env.VITE_PAYOS_API_URL || 'https://api-merchant.payos.vn',
};

// Validate configuration
export const validateConfig = () => {
    const missing = [];
    if (!payOSConfig.clientId) missing.push('VITE_PAYOS_CLIENT_ID');
    if (!payOSConfig.apiKey) missing.push('VITE_PAYOS_API_KEY');
    if (!payOSConfig.checksumKey) missing.push('VITE_PAYOS_CHECKSUM_KEY');

    if (missing.length > 0) {
        console.warn('Missing payOS configuration:', missing.join(', '));
        return false;
    }
    return true;
};

