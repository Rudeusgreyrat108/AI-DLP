class Redactor {
  /**
   * Mask sensitive data - shows first 2 and last 2 characters
   * Example: 9876543210 → 98******10
   */
  static mask(value) {
    if (value.length <= 4) return "*".repeat(value.length);
    const visible = Math.min(2, Math.floor(value.length / 3));
    const start = value.substring(0, visible);
    const end = value.substring(value.length - visible);
    const middle = "*".repeat(value.length - (visible * 2));
    return `${start}${middle}${end}`;
  }

  /**
   * Full redaction - replaces with type placeholder
   * Example: ABCDE1234F → [REDACTED_PAN]
   */
  static redact(value, type) {
    const formattedType = this.formatType(type);
    return `[REDACTED_${formattedType}]`;
  }

  /**
   * Tokenization - replaces with unique placeholder
   * Useful for preserving structure while hiding content
   */
  static tokenize(value, type) {
    const formattedType = this.formatType(type);
    const token = Math.random().toString(36).substring(2, 10).toUpperCase();
    return `<${formattedType}_${token}>`;
  }

  /**
   * Format type name for redaction placeholders
   * Converts "Phone Number (India)" → "PHONE"
   */
  static formatType(type) {
    return type
      .replace(/[^A-Za-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .toUpperCase()
      .substring(0, 20); // Limit length
  }

  /**
   * Apply redaction to text based on findings
   * Processes findings in reverse order to preserve indices
   */
  static apply(text, findings) {
    if (!findings || findings.length === 0) return text;

    // Sort findings by index descending to avoid changing subsequent finding indices
    const sorted = [...findings].sort((a, b) => b.index - a.index);
    let redactedText = text;

    for (const finding of sorted) {
      let replacement = "";
      switch (finding.action) {
        case "mask":
          replacement = this.mask(finding.value);
          break;
        case "redact":
          replacement = this.redact(finding.value, finding.type);
          break;
        case "tokenize":
          replacement = this.tokenize(finding.value, finding.type);
          break;
        default:
          replacement = this.mask(finding.value);
      }

      redactedText = redactedText.substring(0, finding.index) +
                     replacement +
                     redactedText.substring(finding.index + finding.value.length);
    }

    return redactedText;
  }

  /**
   * Get redaction preview with highlights
   * Returns object with redacted text and highlighted HTML
   */
  static getPreview(text, findings) {
    if (!findings || findings.length === 0) {
      return {
        redacted: text,
        highlighted: this.escapeHtml(text)
      };
    }

    // Sort findings by index descending
    const sorted = [...findings].sort((a, b) => b.index - a.index);
    let redactedText = text;
    let highlightedHtml = this.escapeHtml(text);

    for (const finding of sorted) {
      // Apply redaction
      let replacement = "";
      switch (finding.action) {
        case "mask":
          replacement = this.mask(finding.value);
          break;
        case "redact":
          replacement = this.redact(finding.value, finding.type);
          break;
        case "tokenize":
          replacement = this.tokenize(finding.value, finding.type);
          break;
        default:
          replacement = this.mask(finding.value);
      }

      redactedText = redactedText.substring(0, finding.index) +
                     replacement +
                     redactedText.substring(finding.index + finding.value.length);

      // Apply highlight (need to recalculate position in HTML)
      const escapedValue = this.escapeHtml(finding.value);
      const highlightReplacement = `<span class="ai-plt-highlight" data-type="${finding.type}">${escapedValue}</span>`;
      
      // Find and replace in highlighted HTML
      const escapedText = this.escapeHtml(text);
      const valueIndex = escapedText.indexOf(escapedValue, 0);
      if (valueIndex !== -1) {
        highlightedHtml = highlightedHtml.substring(0, valueIndex) +
                         highlightReplacement +
                         highlightedHtml.substring(valueIndex + escapedValue.length);
      }
    }

    return {
      redacted: redactedText,
      highlighted: highlightedHtml
    };
  }

  static escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

if (typeof window !== 'undefined') {
  window.AI_PLT_Redactor = Redactor;
}
