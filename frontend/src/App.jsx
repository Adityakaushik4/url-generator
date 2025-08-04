import React, { useState } from 'react';
import './UrlShortener.css';
import { Link, Copy, BarChart3, ArrowUpRight } from 'lucide-react';

const UrlShortener = () => {
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState(null);
  const [showStats, setShowStats] = useState(false);

  const API_BASE = 'http://localhost:3000';

  const shortenUrl = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setShortUrl('');
    setStats(null);
    setShowStats(false);

    try {
      const response = await fetch(`${API_BASE}/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();
      if (response.ok) {
        setShortUrl(data.shortUrl);
        setShortCode(data.shortCode);
      } else {
        setError(data.error || 'Failed to shorten URL');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStats = async () => {
    if (!shortCode) return;
    try {
      const response = await fetch(`${API_BASE}/stats/${shortCode}`);
      const data = await response.json();

      if (response.ok) {
        setStats(data);
        setShowStats(true);
      } else {
        setError(data.error || 'Failed to get stats');
      }
    } catch {
      setError('Failed to connect to server');
    }
  };

  const resetForm = () => {
    setUrl('');
    setShortUrl('');
    setShortCode('');
    setStats(null);
    setShowStats(false);
    setError('');
  };

  return (
    <div className="page">
      <div className="container">
        <div className="header">
          <div className="icon-box">
            <Link className="icon" />
          </div>
          <h1>URL Shortener</h1>
          <p>Transform long URLs into short, shareable links</p>
        </div>

        <div className="card">
          <label htmlFor="url">Enter your URL</label>
          <input
            type="url"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/very-long-url"
            onKeyPress={(e) => e.key === 'Enter' && shortenUrl()}
          />
          <button onClick={shortenUrl} disabled={loading || !url.trim()}>
            {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
          {error && <p className="error">{error}</p>}
        </div>

        {shortUrl && (
          <div className="card">
            <h3>Your shortened URL</h3>
            <div className="result-box">
              <a href={shortUrl} target="_blank" rel="noopener noreferrer">
                {shortUrl} <ArrowUpRight className="icon-small" />
              </a>
              <button onClick={copyToClipboard}>
                <Copy className="icon-small" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="btn-group">
              <button onClick={getStats}>View Stats</button>
              <button onClick={resetForm}>Shorten Another</button>
            </div>
          </div>
        )}

        {showStats && stats && (
          <div className="card">
            <h3>URL Statistics</h3>
            <div className="stats">
              <div>
                <strong>{stats.clicks}</strong>
                <p>Total Clicks</p>
              </div>
              <div>
                <strong>{stats.shortCode}</strong>
                <p>Short Code</p>
              </div>
              <div>
                <strong>Active</strong>
                <p>Status</p>
              </div>
            </div>
            <p>Original URL:</p>
            <a href={stats.originalUrl} target="_blank" rel="noopener noreferrer">
              {stats.originalUrl} <ArrowUpRight className="icon-small" />
            </a>
          </div>
        )}

        <footer>
          <p>Simple URL Shortener • Built with React & Express</p>
        </footer>
      </div>
    </div>
  );
};

export default UrlShortener;
