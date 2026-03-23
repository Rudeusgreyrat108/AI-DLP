class Detector {
  constructor(config) {
    this.config = config;
  }

  analyze(text) {
    const findings = [];
    const lowerText = text.toLowerCase();

    for (const detector of this.config.detectors) {
      if (!detector.enabled) continue;

      try {
        const regex = new RegExp(detector.pattern, 'gi');
        let match;

        while ((match = regex.exec(text)) !== null) {
          const item = match[0];
          const startIndex = match.index;

          // Skip empty matches
          if (!item || item.trim() === '') continue;

          // Context / Heuristic checks for false positive reduction
          let ignore = false;
          const contextStart = Math.max(0, startIndex - 50);
          const contextEnd = Math.min(text.length, startIndex + item.length + 50);
          const previousText = lowerText.substring(contextStart, startIndex);
          const nearbyText = lowerText.substring(contextStart, contextEnd);

          // Check for ignore labels (e.g., "order id: 12345")
          for (const label of this.config.ignoreLabels) {
            if (previousText.includes(label)) {
              ignore = true;
              break;
            }
          }

          // Boost confidence if near keywords (e.g., "password: abc123")
          let confidence = 'normal';
          if (!ignore) {
            for (const keyword of this.config.keywords) {
              if (nearbyText.includes(keyword)) {
                confidence = 'high';
                break;
              }
            }
          }

          if (!ignore) {
            findings.push({
              type: detector.type,
              value: item,
              action: detector.action,
              index: startIndex,
              confidence: confidence
            });
          }
        }
      } catch (e) {
        console.error(`[AI-PLT] Invalid regex pattern for ${detector.type}:`, e);
      }
    }

    // Sort findings by index for proper redaction order
    findings.sort((a, b) => a.index - b.index);

    // Remove overlapping findings (keep the first one)
    const uniqueFindings = [];
    let lastEndIndex = -1;
    
    for (const finding of findings) {
      if (finding.index >= lastEndIndex) {
        uniqueFindings.push(finding);
        lastEndIndex = finding.index + finding.value.length;
      }
    }

    return uniqueFindings;
  }

  getEnabledDetectors() {
    return this.config.detectors.filter(d => d.enabled);
  }

  isEnabled(type) {
    const detector = this.config.detectors.find(d => d.type === type);
    return detector ? detector.enabled : false;
  }
}

if (typeof window !== 'undefined') {
  window.AI_PLT_Detector = Detector;
}
