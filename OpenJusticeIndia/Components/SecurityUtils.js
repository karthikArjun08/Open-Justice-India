// Security utilities for threat detection and input validation

export const SecurityUtils = {
  // Detect phishing and malicious links
  detectMaliciousContent(text) {
    const threats = [];
    
    // Check for suspicious URLs
    const urlPattern = /(https?:\/\/[^\s]+)/gi;
    const urls = text.match(urlPattern) || [];
    
    const suspiciousPatterns = [
      /bit\.ly/i,
      /tinyurl/i,
      /goo\.gl/i,
      /shortened/i,
      /download.*exe/i,
      /click.*here.*prize/i,
      /urgent.*verify/i,
      /suspended.*account/i,
      /confirm.*identity/i,
      /security.*alert/i,
    ];
    
    urls.forEach(url => {
      if (suspiciousPatterns.some(pattern => pattern.test(url))) {
        threats.push({
          type: 'suspicious_link',
          content: url,
          severity: 'medium'
        });
      }
    });
    
    // Check for scam keywords
    const scamPatterns = [
      /lottery.*won/i,
      /congratulations.*selected/i,
      /claim.*prize/i,
      /urgent.*transfer/i,
      /verify.*immediately/i,
      /suspended.*account/i,
      /click.*here.*now/i,
      /prince.*nigeria/i,
      /inherit.*million/i,
    ];
    
    scamPatterns.forEach(pattern => {
      if (pattern.test(text)) {
        threats.push({
          type: 'scam_attempt',
          pattern: pattern.source,
          severity: 'high'
        });
      }
    });
    
    // Check for potential XSS attempts
    const xssPatterns = [
      /<script/i,
      /javascript:/i,
      /onerror=/i,
      /onclick=/i,
      /<iframe/i,
    ];
    
    xssPatterns.forEach(pattern => {
      if (pattern.test(text)) {
        threats.push({
          type: 'xss_attempt',
          pattern: pattern.source,
          severity: 'critical'
        });
      }
    });
    
    return threats;
  },

  // Sanitize user input
  sanitizeInput(text) {
    if (!text) return '';
    
    // Remove potential XSS
    let sanitized = text
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '');
    
    // Limit length to prevent overflow attacks
    if (sanitized.length > 10000) {
      sanitized = sanitized.substring(0, 10000);
    }
    
    return sanitized;
  },

  // Validate if content is safe for legal counseling
  validateLegalContent(text) {
    const threats = this.detectMaliciousContent(text);
    
    return {
      isSafe: threats.length === 0,
      threats: threats,
      sanitized: this.sanitizeInput(text)
    };
  },

  // Check for sensitive data exposure
  checkSensitiveDataExposure(text) {
    const sensitivePatterns = [
      { pattern: /\b\d{12}\b/g, type: 'aadhaar_number' },
      { pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/g, type: 'pan_number' },
      { pattern: /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, type: 'card_number' },
      { pattern: /\b\d{3}[-\s]?\d{3}[-\s]?\d{4}\b/g, type: 'phone_ssn' },
    ];
    
    const found = [];
    
    sensitivePatterns.forEach(({ pattern, type }) => {
      if (pattern.test(text)) {
        found.push(type);
      }
    });
    
    return {
      hasSensitiveData: found.length > 0,
      types: found
    };
  },

  // Log suspicious activity (client-side)
  logSuspiciousActivity(activity) {
    const log = {
      timestamp: new Date().toISOString(),
      activity: activity,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    // Store in localStorage for admin review
    try {
      const logs = JSON.parse(localStorage.getItem('security_logs') || '[]');
      logs.push(log);
      
      // Keep only last 100 logs
      if (logs.length > 100) {
        logs.shift();
      }
      
      localStorage.setItem('security_logs', JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to log activity:', e);
    }
    
    return log;
  }
};