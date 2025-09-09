import React, { useState } from 'react';
import { validateUrl, validateValidityPeriod, validateShortcode } from './utils/validate';
import { saveMapping, generateUniqueShortcode } from './utils/storage';
import logger from './longger';

const UrlForm = ({ onUrlsShortened }) => {
  const [urls, setUrls] = useState([
    { longUrl: '', validity: '', shortcode: '', error: '', isProcessing: false }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add new URL input (max 5 as per requirements)
  const addUrlInput = () => {
    if (urls.length < 5) {
      setUrls([...urls, { longUrl: '', validity: '', shortcode: '', error: '', isProcessing: false }]);
      logger.info('Added new URL input', { totalInputs: urls.length + 1 });
    }
  };

  // Remove URL input
  const removeUrlInput = (index) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
      logger.info('Removed URL input', { index, remainingInputs: newUrls.length });
    }
  };

  // Update URL input
  const updateUrl = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index] = { ...newUrls[index], [field]: value, error: '' };
    setUrls(newUrls);
  };

  // Validate and process single URL
  const processSingleUrl = async (urlData, index) => {
    logger.info('Processing single URL', { index, urlData });
    
    // Update processing state
    const newUrls = [...urls];
    newUrls[index] = { ...newUrls[index], isProcessing: true, error: '' };
    setUrls(newUrls);

    try {
      // Validate URL
      const urlValidation = validateUrl(urlData.longUrl);
      if (!urlValidation.isValid) {
        throw new Error(urlValidation.error);
      }

      // Validate validity period
      const validityValidation = validateValidityPeriod(urlData.validity);
      if (!validityValidation.isValid) {
        throw new Error(validityValidation.error);
      }

      // Validate or generate shortcode
      const shortcodeValidation = validateShortcode(urlData.shortcode);
      if (!shortcodeValidation.isValid) {
        throw new Error(shortcodeValidation.error);
      }

      const finalShortcode = shortcodeValidation.validatedShortcode || generateUniqueShortcode();

      // Save mapping
      const mapping = saveMapping(
        urlValidation.validatedUrl,
        finalShortcode,
        validityValidation.validatedValidity
      );

      // Update state with success
      newUrls[index] = {
        ...newUrls[index],
        isProcessing: false,
        shortcode: finalShortcode,
        error: ''
      };
      setUrls(newUrls);

      logger.info('Successfully processed URL', { index, shortcode: finalShortcode });
      return mapping;

    } catch (error) {
      // Update state with error
      newUrls[index] = {
        ...newUrls[index],
        isProcessing: false,
        error: error.message
      };
      setUrls(newUrls);

      logger.error('Error processing URL', { index, error: error.message });
      return null;
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    logger.info('Starting URL shortening process', { urlCount: urls.length });

    const results = [];
    
    // Process each URL
    for (let i = 0; i < urls.length; i++) {
      const urlData = urls[i];
      if (urlData.longUrl.trim()) {
        const result = await processSingleUrl(urlData, i);
        if (result) {
          results.push(result);
        }
      }
    }

    setIsSubmitting(false);
    
    if (results.length > 0) {
      logger.info('URL shortening completed', { successCount: results.length });
      if (onUrlsShortened) {
        onUrlsShortened(results);
      }
    }
  };

  // Reset form
  const resetForm = () => {
    setUrls([{ longUrl: '', validity: '', shortcode: '', error: '', isProcessing: false }]);
    logger.info('Form reset');
  };

  return (
    <div className="url-form">
      <h2>URL Shortener</h2>
      <p>Shorten up to 5 URLs concurrently. Each URL can have an optional validity period (in minutes) and custom shortcode.</p>
      
      <form onSubmit={handleSubmit}>
        {urls.map((url, index) => (
          <div key={index} className="url-input-group">
            <h4>URL #{index + 1}</h4>
            
            <div className="input-row">
              <input
                type="text"
                placeholder="Enter long URL (e.g., https://example.com)"
                value={url.longUrl}
                onChange={(e) => updateUrl(index, 'longUrl', e.target.value)}
                className={url.error ? 'error' : ''}
                disabled={url.isProcessing || isSubmitting}
              />
            </div>

            <div className="input-row">
              <input
                type="number"
                placeholder="Validity period (minutes, default: 30)"
                value={url.validity}
                onChange={(e) => updateUrl(index, 'validity', e.target.value)}
                min="1"
                max="525600"
                disabled={url.isProcessing || isSubmitting}
              />
              
              <input
                type="text"
                placeholder="Custom shortcode (optional, 3-20 chars)"
                value={url.shortcode}
                onChange={(e) => updateUrl(index, 'shortcode', e.target.value)}
                maxLength="20"
                disabled={url.isProcessing || isSubmitting}
              />
            </div>

            {url.error && (
              <div className="error-message">{url.error}</div>
            )}

            {url.isProcessing && (
              <div className="processing-message">Processing...</div>
            )}

            <div className="url-actions">
              {urls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeUrlInput(index)}
                  className="remove-btn"
                  disabled={isSubmitting}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}

        <div className="form-actions">
          {urls.length < 5 && (
            <button
              type="button"
              onClick={addUrlInput}
              className="add-btn"
              disabled={isSubmitting}
            >
              Add Another URL
            </button>
          )}

          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting || urls.every(u => !u.longUrl.trim())}
          >
            {isSubmitting ? 'Processing...' : 'Shorten URLs'}
          </button>

          <button
            type="button"
            onClick={resetForm}
            className="reset-btn"
            disabled={isSubmitting}
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default UrlForm;