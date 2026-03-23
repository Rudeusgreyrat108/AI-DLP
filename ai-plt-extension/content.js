const PLATFORMS = {
  chatgpt: {
    name: "ChatGPT",
    inputSelector: "textarea[id='prompt-textarea'], #prompt-textarea, textarea[placeholder*='message']",
    buttonSelector: "button[data-testid='send-button'], button[aria-label*='Send']"
  },
  gemini: {
    name: "Gemini",
    inputSelector: "rich-textarea, .ql-editor, textarea[aria-label*='input'], div[contenteditable='true'][role='textbox']",
    buttonSelector: "button[aria-label='Send message'], button.send-button, button[jsname='B3V9B']"
  },
  claude: {
    name: "Claude",
    inputSelector: "div[contenteditable='true'][data-placeholder*='message'], .ProseMirror[contenteditable='true']",
    buttonSelector: "button[aria-label='Send Message'], button:contains('Send')"
  }
};

let detector = null;
let ui = null;
let currentPlatform = null;

function initializeFeatures() {
  if (!detector) detector = new window.AI_PLT_Detector(window.CONFIG);
  if (!ui) ui = new window.AI_PLT_UI();

  // Load config overrides from storage if any
  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.get(['detectors'], (result) => {
      if (result.detectors) {
        detector.config.detectors = result.detectors;
      }
    });
  }

  currentPlatform = getPlatform();
  
  if (currentPlatform) {
    console.log('[AI-PLT] Initialized for platform:', currentPlatform.name);
  }
}

function getPlatform() {
  const url = window.location.hostname;
  if (url.includes("chatgpt.com") || url.includes("chat.openai.com")) return PLATFORMS.chatgpt;
  if (url.includes("gemini.google.com")) return PLATFORMS.gemini;
  if (url.includes("claude.ai")) return PLATFORMS.claude;
  return null;
}

function getInputValue(element) {
  if (!element) return "";
  if (element.tagName === "TEXTAREA" || element.tagName === "INPUT") {
    return element.value;
  }
  // For contenteditable divs
  return element.innerText || element.textContent || "";
}

function setInputValue(element, value) {
  if (!element) return;
  
  if (element.tagName === "TEXTAREA" || element.tagName === "INPUT") {
    element.value = value;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  } else {
    // For contenteditable elements (Claude, Gemini rich text)
    element.focus();

    try {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(element);
      selection.removeAllRanges();
      selection.addRange(range);

      document.execCommand('insertText', false, value);
    } catch (err) {
      console.warn("[AI-PLT] execCommand failed, falling back to innerText", err);
      element.innerText = value;
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

let isProcessing = false;
let pendingCallbacks = null;

function processSubmission(event, continueSubmission) {
  if (isProcessing) return;

  const platform = currentPlatform || getPlatform();
  if (!platform) return;

  const inputEl = document.querySelector(platform.inputSelector);
  if (!inputEl) return;

  const text = getInputValue(inputEl);
  if (!text || text.trim() === "") return;

  const findings = detector.analyze(text);

  if (findings.length > 0) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const redactedText = window.AI_PLT_Redactor.apply(text, findings);

    pendingCallbacks = {
      continueSubmission: continueSubmission,
      inputEl: inputEl,
      redactedText: redactedText
    };

    ui.showModal(findings, redactedText, text, {
      onSendRedacted: () => {
        setInputValue(inputEl, redactedText);
        setTimeout(() => {
          isProcessing = true;
          continueSubmission();
          setTimeout(() => { 
            isProcessing = false; 
            pendingCallbacks = null;
          }, 500);
        }, 100);
      },
      onSendAnyway: () => {
        isProcessing = true;
        continueSubmission();
        setTimeout(() => { 
          isProcessing = false;
          pendingCallbacks = null;
        }, 500);
      },
      onCancel: () => {
        inputEl.focus();
        pendingCallbacks = null;
      }
    });
  }
}

// Intercept Keydown (Enter key submission)
document.addEventListener("keydown", (e) => {
  if (isProcessing) return;

  const platform = currentPlatform || getPlatform();
  if (!platform) return;

  const target = e.target;
  const inputEl = document.querySelector(platform.inputSelector);

  // Enter without shift (send message)
  if (e.key === "Enter" && !e.shiftKey && (target === inputEl || inputEl?.contains(target))) {
    processSubmission(e, () => {
      const newEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      });
      target.dispatchEvent(newEvent);
    });
  }
}, { capture: true });

// Intercept Clicks (Send button)
document.addEventListener("click", (e) => {
  if (isProcessing) return;

  const platform = currentPlatform || getPlatform();
  if (!platform) return;

  const btnEls = document.querySelectorAll(platform.buttonSelector);
  if (btnEls.length === 0) return;

  let target = e.target;
  let clickedBtn = null;

  while (target && target !== document.body) {
    for (const btnEl of btnEls) {
      if (target === btnEl || btnEl.contains(target)) {
        clickedBtn = btnEl;
        break;
      }
    }
    if (clickedBtn) break;
    target = target.parentElement;
  }

  if (clickedBtn) {
    processSubmission(e, () => {
      clickedBtn.click();
    });
  }
}, { capture: true });

// Initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeFeatures);
} else {
  initializeFeatures();
}
