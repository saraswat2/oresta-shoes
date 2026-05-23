import React, { useState } from 'react';
import { Cloud, CloudOff, Wifi, WifiOff, CheckCircle, AlertCircle, Loader, Trash2, ExternalLink } from 'lucide-react';

const PLACEHOLDER_CONFIG = `{
  "apiKey": "AIzaSy...",
  "authDomain": "your-app.firebaseapp.com",
  "projectId": "your-app-id",
  "storageBucket": "your-app.appspot.com",
  "messagingSenderId": "123456789",
  "appId": "1:123456789:web:abc123"
}`;

export default function CloudSyncSettings({ syncStatus, syncError, firebaseConfig, onActivate, onDeactivate }) {
  const [configText, setConfigText] = useState('');
  const [parseError, setParseError] = useState('');

  const isLive = syncStatus === 'live';
  const isConnecting = syncStatus === 'connecting';
  const isError = syncStatus === 'error';

  const handleActivate = () => {
    setParseError('');
    let parsed;
    try {
      parsed = JSON.parse(configText.trim());
    } catch {
      setParseError('Invalid JSON — please paste the exact config snippet from Firebase Console.');
      return;
    }

    const required = ['apiKey', 'authDomain', 'projectId'];
    const missing = required.filter(k => !parsed[k]);
    if (missing.length > 0) {
      setParseError(`Missing required fields: ${missing.join(', ')}`);
      return;
    }

    onActivate(parsed);
    setConfigText('');
  };

  const statusBadge = () => {
    if (isLive) return { icon: <Wifi size={14} />, label: 'Live Sync Active', color: '#00c896' };
    if (isConnecting) return { icon: <Loader size={14} className="spin" />, label: 'Connecting...', color: 'var(--accent-gold)' };
    if (isError) return { icon: <WifiOff size={14} />, label: 'Connection Error', color: '#d90429' };
    return { icon: <CloudOff size={14} />, label: 'Offline Mode', color: 'var(--text-muted)' };
  };

  const badge = statusBadge();

  return (
    <div className="animate-slide-up" style={{ maxWidth: '720px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Cloud size={24} style={{ color: 'var(--accent-orange)' }} />
          🌐 Cloud Sync Settings
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.9rem' }}>
          By default the app runs fully offline. Paste your free Firebase config below to enable real-time sync across all devices in India — no hosting fees, ever.
        </p>
      </div>

      {/* Status Card */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '10px', height: '10px', borderRadius: '50%',
            background: badge.color,
            boxShadow: isLive ? `0 0 8px ${badge.color}` : 'none',
            animation: isLive ? 'pulse 2s infinite' : 'none'
          }} />
          <span style={{ fontWeight: 700, color: badge.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
            {badge.icon} {badge.label}
          </span>
        </div>

        {isLive && firebaseConfig && (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Project: <strong style={{ color: 'var(--text-secondary)' }}>{firebaseConfig.projectId}</strong>
          </div>
        )}
      </div>

      {/* Error Message */}
      {isError && syncError && (
        <div style={{
          background: 'rgba(217, 4, 41, 0.08)', border: '1px solid rgba(217, 4, 41, 0.25)',
          borderRadius: '8px', padding: '14px 18px', marginBottom: '20px',
          display: 'flex', alignItems: 'flex-start', gap: '10px'
        }}>
          <AlertCircle size={18} style={{ color: '#d90429', flexShrink: 0, marginTop: '1px' }} />
          <div>
            <strong style={{ color: '#d90429', fontSize: '0.9rem' }}>Connection Failed</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>{syncError}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '6px' }}>
              Make sure Firestore is enabled in your Firebase project and the config is correct.
            </p>
          </div>
        </div>
      )}

      {/* Active Config — show deactivate option */}
      {isLive ? (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <CheckCircle size={20} style={{ color: '#00c896' }} />
            <h4 style={{ fontWeight: 700, color: '#00c896' }}>Cloud Sync is Active</h4>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
            Your catalog, orders, and settings are now syncing in real-time across all devices using Firebase Firestore. Data is also saved locally so the app works even when offline.
          </p>

          <div style={{ background: 'rgba(0,200,150,0.05)', border: '1px solid rgba(0,200,150,0.15)', borderRadius: '8px', padding: '14px', marginBottom: '20px', fontSize: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', color: 'var(--text-secondary)' }}>
              <span>Project ID: <strong style={{ color: '#fff' }}>{firebaseConfig?.projectId}</strong></span>
              <span>Auth Domain: <strong style={{ color: '#fff' }}>{firebaseConfig?.authDomain}</strong></span>
            </div>
          </div>

          <button
            onClick={onDeactivate}
            style={{
              background: 'rgba(217, 4, 41, 0.08)', color: '#d90429',
              border: '1px solid rgba(217, 4, 41, 0.2)', padding: '10px 20px',
              borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
              display: 'flex', alignItems: 'center', gap: '8px', transition: 'var(--transition-smooth)'
            }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(217,4,41,0.15)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(217,4,41,0.08)'}
          >
            <Trash2 size={16} /> Disconnect & Go Offline
          </button>
        </div>
      ) : (
        /* Setup Form */
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h4 style={{ fontWeight: 700, marginBottom: '6px' }}>Activate Live Sync</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            1. Go to{' '}
            <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer"
              style={{ color: 'var(--accent-orange)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              Firebase Console <ExternalLink size={12} />
            </a>
            {' '}→ Create free project → Add Web App → Enable Firestore Database (test mode).
            <br />
            2. Copy the <code style={{ background: 'rgba(255,255,255,0.06)', padding: '1px 6px', borderRadius: '4px' }}>firebaseConfig</code> object and paste it below.
          </p>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label">Firebase Config JSON</label>
            <textarea
              className="form-textarea"
              rows={9}
              placeholder={PLACEHOLDER_CONFIG}
              value={configText}
              onChange={e => { setConfigText(e.target.value); setParseError(''); }}
              style={{ fontFamily: 'monospace', fontSize: '0.82rem', resize: 'vertical' }}
            />
          </div>

          {parseError && (
            <p style={{ color: '#d90429', fontSize: '0.85rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle size={14} /> {parseError}
            </p>
          )}

          <button
            onClick={handleActivate}
            disabled={!configText.trim() || isConnecting}
            className="btn-primary"
            style={{ opacity: (!configText.trim() || isConnecting) ? 0.5 : 1, cursor: (!configText.trim() || isConnecting) ? 'not-allowed' : 'pointer' }}
          >
            {isConnecting ? <><Loader size={16} className="spin" /> Connecting...</> : <><Cloud size={16} /> Activate Live Sync</>}
          </button>

          {/* Info boxes */}
          <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {[
              { icon: '🔒', title: 'Secure', desc: 'Your config stays in your browser only. Never sent to any third-party server.' },
              { icon: '💸', title: 'Always Free', desc: 'Firebase Spark plan is free forever for small stores. No credit card needed.' },
              { icon: '📶', title: 'Offline First', desc: 'App works perfectly without internet. Cloud sync is optional enhancement.' },
              { icon: '🇮🇳', title: 'India Ready', desc: 'Firestore has Mumbai region (asia-south1) for low-latency across India.' },
            ].map((item, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '14px' }}>
                <div style={{ fontSize: '1.2rem', marginBottom: '6px' }}>{item.icon}</div>
                <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{item.title}</strong>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.4 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
