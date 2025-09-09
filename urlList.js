import React, { useState, useEffect } from "react";
import { getAllMappings } from "./utils/storage";
import logger from './longger';

const UrlList = ({ refreshTrigger }) => {
  const [urls, setUrls] = useState([]);

  useEffect(() => {
    const loadUrls = () => {
      const mappings = getAllMappings();
      setUrls(mappings);
      logger.info('Loaded URL mappings for display', { count: mappings.length });
    };

    loadUrls();
  }, [refreshTrigger]);

  const copyToClipboard = (shortcode) => {
    const shortUrl = `${window.location.origin}/${shortcode}`;
    navigator.clipboard.writeText(shortUrl).then(() => {
      logger.info('Copied short URL to clipboard', { shortcode, shortUrl });
      alert('Short URL copied to clipboard!');
    }).catch(err => {
      logger.error('Failed to copy to clipboard', { error: err.message });
    });
  };

  const formatExpiry = (expiry) => {
    const expiryDate = new Date(expiry);
    const now = new Date();
    const diffMs = expiry - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins <= 0) {
      return 'Expired';
    } else if (diffMins < 60) {
      return `${diffMins} minutes remaining`;
    } else if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
    } else {
      return `Expires: ${expiryDate.toLocaleDateString()} ${expiryDate.toLocaleTimeString()}`;
    }
  };

  return (
    <div className="url-list">
      <h3>Recently Shortened URLs</h3>
      {urls.length === 0 ? (
        <p className="no-urls">No URLs shortened yet. Create your first shortened URL above!</p>
      ) : (
        <div className="url-cards">
          {urls.map((mapping, index) => (
            <div key={index} className="url-card">
              <div className="url-card-header">
                <span className="shortcode">{mapping.shortcode}</span>
                <button 
                  className="copy-btn"
                  onClick={() => copyToClipboard(mapping.shortcode)}
                  title="Copy short URL to clipboard"
                >
                  📋 Copy
                </button>
              </div>
              
              <div className="url-card-body">
                <div className="long-url">
                  <strong>Original URL:</strong>
                  <a 
                    href={mapping.longUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="long-url-link"
                  >
                    {mapping.longUrl.length > 60 
                      ? `${mapping.longUrl.substring(0, 60)}...` 
                      : mapping.longUrl
                    }
                  </a>
                </div>
                
                <div className="url-meta">
                  <div className="expiry-info">
                    <strong>Status:</strong> {formatExpiry(mapping.expiry)}
                  </div>
                  <div className="created-info">
                    <strong>Created:</strong> {new Date(mapping.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="url-card-footer">
                <div className="short-url-display">
                  <strong>Short URL:</strong>
                  <code className="short-url">
                    {window.location.origin}/{mapping.shortcode}
                  </code>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UrlList;
