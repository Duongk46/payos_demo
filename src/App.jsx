import { useState } from 'react';
import PaymentForm from './components/PaymentForm';
import WebhookHandler from './components/WebhookHandler';
import { validateConfig } from './config/payos';
import './App.css';

function App() {
    const [activeTab, setActiveTab] = useState('payment');
    const configValid = validateConfig();

    return (
        <div className="App">
            <header style={{ padding: '20px', backgroundColor: '#1a1a1a', color: 'white' }}>
                <h1>payOS Payment Integration</h1>
                {!configValid && (
                    <div style={{
                        marginTop: '10px',
                        padding: '10px',
                        backgroundColor: '#ff9800',
                        borderRadius: '4px'
                    }}>
                        ⚠️ Please configure your payOS credentials in .env file
                    </div>
                )}
            </header>

            <nav style={{
                display: 'flex',
                gap: '10px',
                padding: '20px',
                borderBottom: '1px solid #ccc'
            }}>
                <button
                    onClick={() => setActiveTab('payment')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: activeTab === 'payment' ? '#646cff' : '#f0f0f0',
                        color: activeTab === 'payment' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                    }}
                >
                    Create Payment & QR
                </button>
                <button
                    onClick={() => setActiveTab('webhook')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: activeTab === 'webhook' ? '#646cff' : '#f0f0f0',
                        color: activeTab === 'webhook' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                    }}
                >
                    Webhook Handler
                </button>
            </nav>

            <main style={{ padding: '20px' }}>
                {activeTab === 'payment' && <PaymentForm />}
                {activeTab === 'webhook' && <WebhookHandler />}
            </main>

            <footer style={{
                padding: '20px',
                textAlign: 'center',
                color: '#666',
                borderTop: '1px solid #ccc',
                marginTop: '40px'
            }}>
                <p>payOS Integration Demo - Built with React + Vite</p>
                <p>
                    <a
                        href="https://payos.vn/docs/du-lieu-tra-ve/webhook/"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#646cff' }}
                    >
                        payOS Documentation
                    </a>
                </p>
            </footer>
        </div>
    );
}

export default App;

