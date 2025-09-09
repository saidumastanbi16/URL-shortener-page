import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getMappingByShortcode } from './utils/storage';
import logger from './longger';

const RedirectHandler = () => {
  const { shortcode } = useParams();
  const [status, setStatus] = useState('loading');
  const [mapping, setMapping] = useState(null);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    logger.info('RedirectHandler: Processing shortcode', { shortcode });
    
    if (!shortcode) {
      logger.warn('RedirectHandler: No shortcode provided');
      setStatus('error');
      return;
    }

    // Get mapping from storage
    const foundMapping = getMappingByShortcode(shortcode);
    
    if (!foundMapping) {
      logger.warn('RedirectHandler: No mapping found for shortcode', { shortcode });
      setStatus('not_found');
      return;
    }

    // Check if mapping is expired
    const now = Date.now();
    if (foundMapping.expiry <= now) {
      logger.warn('RedirectHandler: Mapping expired', { 
        shortcode, 
        expiry: new Date(foundMapping.expiry),
        now: new Date(now)
      });
      setStatus('expired');
      setMapping(foundMapping);
      return;
    }

    // Valid mapping found
    logger.info('RedirectHandler: Valid mapping found, redirecting', { 
      shortcode, 
      longUrl: foundMapping.longUrl 
    });
    
    setMapping(foundMapping);
    setStatus('redirecting');

    // Start countdown
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          // Perform redirect
          window.location.href = foundMapping.longUrl;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [shortcode]);

  const handleManualRedirect = () => {
    if (mapping) {
      logger.info('RedirectHandler: Manual redirect triggered', { 
        shortcode, 
        longUrl: mapping.longUrl 
      });
      window.location.href = mapping.longUrl;
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="redirect-content">
            <div className="spinner"></div>
            <h2>Processing...</h2>
            <p>Looking up shortened URL...</p>
          </div>
        );

      case 'redirecting':
        return (
          <div className="redirect-content">
            <div className="redirect-success">
              <h2>Redirecting in {countdown} seconds...</h2>
              <p>Taking you to:</p>
              <div className="destination-url">
                <a href={mapping.longUrl} target="_blank" rel="noopener noreferrer">
                  {mapping.longUrl}
                </a>
              </div>
              <div className="redirect-actions">
                <button 
                  className="redirect-now-btn"
                  onClick={handleManualRedirect}
                >
                  Go Now
                </button>
                <a href="/" className="back-home-btn">
                  Back to Home
                </a>
              </div>
            </div>
          </div>
        );

      case 'expired':
        return (
          <div className="redirect-content">
            <div className="redirect-error">
              <h2>⏰ Link Expired</h2>
              <p>This shortened URL has expired and is no longer valid.</p>
              <div className="expired-info">
                <p><strong>Original URL:</strong> {mapping.longUrl}</p>
                <p><strong>Expired on:</strong> {new Date(mapping.expiry).toLocaleString()}</p>
              </div>
              <div className="redirect-actions">
                <a href="/" className="create-new-btn">
                  Create New Short URL
                </a>
              </div>
            </div>
          </div>
        );

      case 'not_found':
        return (
          <div className="redirect-content">
            <div className="redirect-error">
              <h2>🔍 URL Not Found</h2>
              <p>The shortened URL <code>{shortcode}</code> was not found.</p>
              <p>It may have been deleted or never existed.</p>
              <div className="redirect-actions">
                <a href="/" className="back-home-btn">
                  Back to Home
                </a>
                <a href="/stats" className="view-stats-btn">
                  View All URLs
                </a>
              </div>
            </div>
          </div>
        );

      case 'error':
      default:
        return (
          <div className="redirect-content">
            <div className="redirect-error">
              <h2>❌ Error</h2>
              <p>An error occurred while processing the shortened URL.</p>
              <div className="redirect-actions">
                <a href="/" className="back-home-btn">
                  Back to Home
                </a>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="redirect-handler">
      <div className="redirect-container">
        {renderContent()}
      </div>
    </div>
  );
};

export default RedirectHandler;