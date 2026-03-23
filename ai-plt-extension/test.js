/**
 * AI-PLT Test Suite
 * Run this file in a browser console or Node.js environment to test the detector and redactor
 */

// Mock CONFIG for testing
const TEST_CONFIG = {
  detectors: [
    { type: "Credit Card", pattern: "\\b(?:\\d[ -]*?){13,16}\\b", enabled: true, action: "mask" },
    { type: "Phone Number (India)", pattern: "\\b(\\+91[- ]?)?[6-9]\\d{9}\\b", enabled: true, action: "mask" },
    { type: "Email", pattern: "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b", enabled: true, action: "redact" },
    { type: "IP Address", pattern: "\\b\\d{1,3}(\\.\\d{1,3}){3}\\b", enabled: true, action: "redact" },
    { type: "Aadhaar", pattern: "\\b\\d{4}\\s\\d{4}\\s\\d{4}\\b", enabled: true, action: "mask" },
    { type: "PAN", pattern: "\\b[A-Z]{5}[0-9]{4}[A-Z]\\b", enabled: true, action: "redact" },
    { type: "AWS API Key", pattern: "AKIA[0-9A-Z]{16}", enabled: true, action: "redact" },
    { type: "JWT Token", pattern: "eyJ[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+", enabled: true, action: "redact" },
    { type: "Private Key", pattern: "-----BEGIN PRIVATE KEY-----", enabled: true, action: "redact" }
  ],
  keywords: ["password", "secret", "key", "api", "token", "credential"],
  ignoreLabels: ["order id", "ticket id", "reference id", "transaction id"]
};

// Test cases
const testCases = [
  {
    name: "Phone Number Detection",
    input: "My phone is 9876543210",
    expectedTypes: ["Phone Number (India)"],
    expectedRedacted: "My phone is 98******10"
  },
  {
    name: "PAN Detection",
    input: "My PAN is ABCDE1234F",
    expectedTypes: ["PAN"],
    expectedRedacted: "My PAN is [REDACTED_PAN]"
  },
  {
    name: "Multiple Detections",
    input: "My phone is 9876543210 and PAN is ABCDE1234F",
    expectedTypes: ["Phone Number (India)", "PAN"],
    expectedRedacted: "My phone is 98******10 and PAN is [REDACTED_PAN]"
  },
  {
    name: "Email Detection",
    input: "Contact me at test.user@example.com",
    expectedTypes: ["Email"],
    expectedRedacted: "Contact me at [REDACTED_EMAIL]"
  },
  {
    name: "Credit Card Detection",
    input: "Card number: 4532015112830366",
    expectedTypes: ["Credit Card"],
    expectedRedacted: "Card number: 45********66"
  },
  {
    name: "IP Address Detection",
    input: "Server IP: 192.168.1.100",
    expectedTypes: ["IP Address"],
    expectedRedacted: "Server IP: [REDACTED_IP_ADDRESS]"
  },
  {
    name: "Aadhaar Detection",
    input: "Aadhaar: 1234 5678 9012",
    expectedTypes: ["Aadhaar"],
    expectedRedacted: "Aadhaar: 12********12"
  },
  {
    name: "AWS API Key Detection",
    input: "AWS Key: AKIAIOSFODNN7EXAMPLE",
    expectedTypes: ["AWS API Key"],
    expectedRedacted: "AWS Key: [REDACTED_AWS_API_KEY]"
  },
  {
    name: "JWT Token Detection",
    input: "Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
    expectedTypes: ["JWT Token"],
    expectedRedacted: "Token: [REDACTED_JWT_TOKEN]"
  },
  {
    name: "Private Key Detection",
    input: "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBg...",
    expectedTypes: ["Private Key"],
    expectedRedacted: "[REDACTED_PRIVATE_KEY]\nMIIEvgIBADANBg..."
  },
  {
    name: "False Positive - Order ID",
    input: "My order id is 1234567890123",
    expectedTypes: [],
    expectedRedacted: "My order id is 1234567890123"
  },
  {
    name: "Mixed Sensitive Data",
    input: "Email: john.doe@company.com, Phone: +91 9876543210, PAN: ABCDE1234F",
    expectedTypes: ["Email", "Phone Number (India)", "PAN"],
    expectedRedacted: "Email: [REDACTED_EMAIL], Phone: 98******10, PAN: [REDACTED_PAN]"
  }
];

// Test Results
let passed = 0;
let failed = 0;

function runTests() {
  console.log("\n" + "=".repeat(60));
  console.log("🧪 AI-PLT Test Suite");
  console.log("=".repeat(60) + "\n");

  const detector = new window.AI_PLT_Detector(TEST_CONFIG);

  testCases.forEach((test, index) => {
    console.log(`\n📋 Test ${index + 1}: ${test.name}`);
    console.log("-".repeat(50));
    console.log(`Input: "${test.input}"`);

    // Run detection
    const findings = detector.analyze(test.input);
    const detectedTypes = findings.map(f => f.type);

    // Run redaction
    const redacted = window.AI_PLT_Redactor.apply(test.input, findings);

    // Check results
    const typesMatch = JSON.stringify(detectedTypes.sort()) === JSON.stringify(test.expectedTypes.sort());
    const redactedMatches = redacted === test.expectedRedacted;

    if (typesMatch && redactedMatches) {
      console.log("✅ PASSED");
      passed++;
    } else {
      console.log("❌ FAILED");
      failed++;
      
      if (!typesMatch) {
        console.log(`   Expected types: [${test.expectedTypes.join(", ")}]`);
        console.log(`   Got types:      [${detectedTypes.join(", ")}]`);
      }
      
      if (!redactedMatches) {
        console.log(`   Expected redacted: "${test.expectedRedacted}"`);
        console.log(`   Got redacted:      "${redacted}"`);
      }
    }
  });

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 Test Summary");
  console.log("=".repeat(60));
  console.log(`Total: ${testCases.length} | ✅ Passed: ${passed} | ❌ Failed: ${failed}`);
  console.log(`Success Rate: ${((passed / testCases.length) * 100).toFixed(1)}%`);
  console.log("=".repeat(60) + "\n");

  return { passed, failed, total: testCases.length };
}

// Run tests if in browser environment
if (typeof window !== 'undefined' && window.AI_PLT_Detector && window.AI_PLT_Redactor) {
  window.AI_PLT_Tests = { runTests, testCases };
  console.log("🚀 AI-PLT Tests loaded. Call window.AI_PLT_Tests.runTests() to run.");
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testCases, runTests };
}
