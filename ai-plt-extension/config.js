const CONFIG = {
  detectors: [
    {
      type: "Credit Card",
      pattern: "\\b(?:\\d[ -]*?){13,16}\\b",
      enabled: true,
      action: "mask"
    },
    {
      type: "Phone Number (India)",
      pattern: "\\b(\\+91[- ]?)?[6-9]\\d{9}\\b",
      enabled: true,
      action: "mask"
    },
    {
      type: "Email",
      pattern: "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b",
      enabled: true,
      action: "redact"
    },
    {
      type: "IP Address",
      pattern: "\\b\\d{1,3}(\\.\\d{1,3}){3}\\b",
      enabled: true,
      action: "redact"
    },
    {
      type: "Aadhaar",
      pattern: "\\b\\d{4}\\s\\d{4}\\s\\d{4}\\b",
      enabled: true,
      action: "mask"
    },
    {
      type: "PAN",
      pattern: "\\b[A-Z]{5}[0-9]{4}[A-Z]\\b",
      enabled: true,
      action: "redact"
    },
    {
      type: "AWS API Key",
      pattern: "AKIA[0-9A-Z]{16}",
      enabled: true,
      action: "redact"
    },
    {
      type: "JWT Token",
      pattern: "eyJ[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+",
      enabled: true,
      action: "redact"
    },
    {
      type: "Private Key",
      pattern: "-----BEGIN PRIVATE KEY-----",
      enabled: true,
      action: "redact"
    }
  ],
  keywords: ["password", "secret", "key", "api", "token", "credential"],
  ignoreLabels: ["order id", "ticket id", "reference id", "transaction id"]
};

// If in content script
if (typeof window !== 'undefined') {
  window.CONFIG = CONFIG;
}
