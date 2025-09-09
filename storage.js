import logger from '../longger';

// Storage utility for URL mappings with uniqueness management
const STORAGE_KEY = 'url_shortener_mappings';

// Generate unique shortcode
export const generateShortcode = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Check if shortcode is unique
export const isShortcodeUnique = (shortcode) => {
  const mappings = getAllMappings();
  const exists = mappings.some(mapping => mapping.shortcode === shortcode);
  logger.info('Checking shortcode uniqueness', { shortcode, exists });
  return !exists;
};

// Generate unique shortcode ensuring uniqueness
export const generateUniqueShortcode = () => {
  let shortcode;
  let attempts = 0;
  const maxAttempts = 100;
  
  do {
    shortcode = generateShortcode();
    attempts++;
    if (attempts > maxAttempts) {
      logger.error('Failed to generate unique shortcode after max attempts', { maxAttempts });
      throw new Error('Unable to generate unique shortcode');
    }
  } while (!isShortcodeUnique(shortcode));
  
  logger.info('Generated unique shortcode', { shortcode, attempts });
  return shortcode;
};

// Get all URL mappings from localStorage
export const getAllMappings = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const mappings = stored ? JSON.parse(stored) : [];
    
    // Filter out expired URLs
    const now = Date.now();
    const validMappings = mappings.filter(mapping => {
      const isValid = mapping.expiry > now;
      if (!isValid) {
        logger.info('Removing expired mapping', { shortcode: mapping.shortcode, expiry: new Date(mapping.expiry) });
      }
      return isValid;
    });
    
    // Update storage if any mappings were removed
    if (validMappings.length !== mappings.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validMappings));
      logger.info('Updated storage after removing expired mappings', { 
        originalCount: mappings.length, 
        validCount: validMappings.length 
      });
    }
    
    return validMappings;
  } catch (error) {
    logger.error('Error getting mappings from storage', { error: error.message });
    return [];
  }
};

// Save URL mapping
export const saveMapping = (longUrl, shortcode, validityMinutes) => {
  try {
    const mappings = getAllMappings();
    
    // Ensure shortcode uniqueness
    if (!isShortcodeUnique(shortcode)) {
      logger.error('Attempted to save non-unique shortcode', { shortcode });
      throw new Error('Shortcode already exists');
    }
    
    const expiry = Date.now() + (validityMinutes * 60 * 1000);
    const mapping = {
      longUrl,
      shortcode,
      expiry,
      createdAt: Date.now(),
      validityMinutes
    };
    
    mappings.push(mapping);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mappings));
    
    logger.info('Saved URL mapping', { 
      shortcode, 
      longUrl, 
      validityMinutes, 
      expiry: new Date(expiry) 
    });
    
    return mapping;
  } catch (error) {
    logger.error('Error saving mapping', { error: error.message, longUrl, shortcode });
    throw error;
  }
};

// Get mapping by shortcode
export const getMappingByShortcode = (shortcode) => {
  try {
    const mappings = getAllMappings();
    const mapping = mappings.find(m => m.shortcode === shortcode);
    
    if (mapping) {
      logger.info('Found mapping for shortcode', { shortcode, longUrl: mapping.longUrl });
    } else {
      logger.warn('No mapping found for shortcode', { shortcode });
    }
    
    return mapping || null;
  } catch (error) {
    logger.error('Error getting mapping by shortcode', { error: error.message, shortcode });
    return null;
  }
};

// Clear all mappings (for testing/reset)
export const clearAllMappings = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    logger.info('Cleared all URL mappings');
  } catch (error) {
    logger.error('Error clearing mappings', { error: error.message });
  }
};