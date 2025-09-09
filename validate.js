import logger from '../longger';

// URL validation utility with client-side validation as required
export const validateUrl = (url) => {
  logger.info('Validating URL', { url });
  
  if (!url || typeof url !== 'string') {
    logger.warn('Invalid URL: empty or not string', { url });
    return { isValid: false, error: 'URL is required and must be a string' };
  }

  // Remove whitespace
  url = url.trim();
  
  if (url.length === 0) {
    logger.warn('Invalid URL: empty after trim', { url });
    return { isValid: false, error: 'URL cannot be empty' };
  }

  // Check if URL has protocol, if not add http://
  if (!url.match(/^https?:\/\//)) {
    url = 'http://' + url;
  }

  try {
    const urlObj = new URL(url);
    
    // Basic validation checks
    if (!urlObj.hostname) {
      logger.warn('Invalid URL: no hostname', { url });
      return { isValid: false, error: 'Invalid URL format - no hostname' };
    }

    if (urlObj.hostname.length < 3) {
      logger.warn('Invalid URL: hostname too short', { url });
      return { isValid: false, error: 'Invalid URL format - hostname too short' };
    }

    logger.info('URL validation successful', { originalUrl: url, validatedUrl: urlObj.href });
    return { isValid: true, validatedUrl: urlObj.href };
    
  } catch (error) {
    logger.error('URL validation failed', { url, error: error.message });
    return { isValid: false, error: 'Invalid URL format' };
  }
};

// Validate validity period (must be integer representing minutes)
export const validateValidityPeriod = (validity) => {
  logger.info('Validating validity period', { validity });
  
  if (validity === null || validity === undefined || validity === '') {
    logger.info('No validity period provided, using default 30 minutes');
    return { isValid: true, validatedValidity: 30 }; // Default to 30 minutes as required
  }

  const parsed = parseInt(validity, 10);
  
  if (isNaN(parsed) || parsed <= 0) {
    logger.warn('Invalid validity period: not a positive integer', { validity });
    return { isValid: false, error: 'Validity period must be a positive integer (minutes)' };
  }

  if (parsed > 525600) { // 1 year in minutes
    logger.warn('Invalid validity period: too long', { validity });
    return { isValid: false, error: 'Validity period cannot exceed 1 year (525600 minutes)' };
  }

  logger.info('Validity period validation successful', { validatedValidity: parsed });
  return { isValid: true, validatedValidity: parsed };
};

// Validate custom shortcode (alphanumeric, reasonable length)
export const validateShortcode = (shortcode) => {
  logger.info('Validating shortcode', { shortcode });
  
  if (!shortcode || shortcode.trim() === '') {
    logger.info('No shortcode provided, will auto-generate');
    return { isValid: true, validatedShortcode: null }; // Will auto-generate
  }

  shortcode = shortcode.trim();

  // Check length (3-20 characters)
  if (shortcode.length < 3 || shortcode.length > 20) {
    logger.warn('Invalid shortcode: length not between 3-20 characters', { shortcode });
    return { isValid: false, error: 'Shortcode must be between 3-20 characters' };
  }

  // Check alphanumeric only
  if (!/^[a-zA-Z0-9]+$/.test(shortcode)) {
    logger.warn('Invalid shortcode: not alphanumeric', { shortcode });
    return { isValid: false, error: 'Shortcode must contain only letters and numbers' };
  }

  logger.info('Shortcode validation successful', { validatedShortcode: shortcode });
  return { isValid: true, validatedShortcode: shortcode };
};