class UI {
  constructor() {
    this.modal = null;
    this.onSendRedacted = null;
    this.onSendAnyway = null;
    this.onCancel = null;
  }

  createModal() {
    if (document.getElementById('ai-plt-modal')) return;

    this.modal = document.createElement('div');
    this.modal.id = 'ai-plt-modal';
    this.modal.className = 'ai-plt-modal-overlay';

    this.modal.innerHTML = `
      <div class="ai-plt-modal-content">
        <div class="ai-plt-modal-header">
          <div class="ai-plt-modal-title">
            <span class="ai-plt-icon">⚠️</span>
            <h3>Sensitive Data Detected</h3>
          </div>
          <button class="ai-plt-close-btn" id="ai-plt-close-btn">&times;</button>
        </div>
        <div class="ai-plt-modal-body">
          <p class="ai-plt-warning-text">The following sensitive information was found in your prompt:</p>
          <div id="ai-plt-findings-container">
            <ul id="ai-plt-findings-list"></ul>
          </div>
          <div class="ai-plt-preview-section">
            <div class="ai-plt-preview-header">
              <strong>Redacted Preview:</strong>
              <span class="ai-plt-preview-toggle">
                <label>
                  <input type="checkbox" id="ai-plt-show-original"> Show Original
                </label>
              </span>
            </div>
            <div id="ai-plt-preview-content">
              <p id="ai-plt-redacted-preview"></p>
            </div>
          </div>
        </div>
        <div class="ai-plt-modal-footer">
          <button id="ai-plt-btn-cancel" class="ai-plt-btn ai-plt-btn-secondary">Cancel</button>
          <button id="ai-plt-btn-anyway" class="ai-plt-btn ai-plt-btn-warning">
            <span class="ai-plt-btn-icon">⚠️</span> Send Anyway
          </button>
          <button id="ai-plt-btn-redacted" class="ai-plt-btn ai-plt-btn-primary">
            <span class="ai-plt-btn-icon">✓</span> Send Redacted
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modal);

    // Close button handler
    document.getElementById('ai-plt-close-btn').addEventListener('click', () => {
      this.closeModal();
      if (this.onCancel) this.onCancel();
    });

    // Cancel button handler
    document.getElementById('ai-plt-btn-cancel').addEventListener('click', () => {
      this.closeModal();
      if (this.onCancel) this.onCancel();
    });

    // Send Anyway button handler
    document.getElementById('ai-plt-btn-anyway').addEventListener('click', () => {
      this.closeModal();
      if (this.onSendAnyway) this.onSendAnyway();
    });

    // Send Redacted button handler
    document.getElementById('ai-plt-btn-redacted').addEventListener('click', () => {
      this.closeModal();
      if (this.onSendRedacted) this.onSendRedacted();
    });

    // Show original toggle
    document.getElementById('ai-plt-show-original').addEventListener('change', (e) => {
      const previewContent = document.getElementById('ai-plt-preview-content');
      const previewText = document.getElementById('ai-plt-redacted-preview');
      
      if (e.target.checked && this.originalText) {
        previewText.innerHTML = this.originalText;
        previewContent.classList.add('show-original');
      } else {
        previewText.innerHTML = this.redactedText || '';
        previewContent.classList.remove('show-original');
      }
    });

    // Escape key to close
    document.addEventListener('keydown', this.escapeHandler = (e) => {
      if (e.key === 'Escape' && this.modal) {
        this.closeModal();
        if (this.onCancel) this.onCancel();
      }
    });
  }

  showModal(findings, redactedText, originalText, callbacks) {
    this.createModal();

    this.onSendRedacted = callbacks.onSendRedacted;
    this.onSendAnyway = callbacks.onSendAnyway;
    this.onCancel = callbacks.onCancel;
    this.redactedText = this.escapeHtml(redactedText);
    this.originalText = this.escapeHtml(originalText);

    const list = document.getElementById('ai-plt-findings-list');
    list.innerHTML = '';

    // Group findings by type and count occurrences
    const typeCount = {};
    findings.forEach(f => {
      typeCount[f.type] = (typeCount[f.type] || 0) + 1;
    });

    Object.entries(typeCount).forEach(([type, count]) => {
      const li = document.createElement('li');
      li.className = 'ai-plt-finding-item';
      
      const typeBadge = document.createElement('span');
      typeBadge.className = 'ai-plt-type-badge';
      typeBadge.textContent = type;
      
      const countBadge = document.createElement('span');
      countBadge.className = 'ai-plt-count-badge';
      countBadge.textContent = count === 1 ? '1 match' : `${count} matches`;
      
      li.appendChild(typeBadge);
      li.appendChild(countBadge);
      list.appendChild(li);
    });

    // Set initial preview text
    document.getElementById('ai-plt-redacted-preview').innerHTML = this.redactedText;

    this.modal.style.display = 'flex';
    
    // Focus the cancel button for accessibility
    document.getElementById('ai-plt-btn-cancel').focus();
  }

  closeModal() {
    if (this.modal) {
      this.modal.style.display = 'none';
      
      // Remove escape key handler
      if (this.escapeHandler) {
        document.removeEventListener('keydown', this.escapeHandler);
      }
      
      setTimeout(() => {
        this.modal.remove();
        this.modal = null;
      }, 100);
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Show a brief toast notification
   */
  static showToast(message, type = 'info') {
    const existingToast = document.getElementById('ai-plt-toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.id = 'ai-plt-toast';
    toast.className = `ai-plt-toast ai-plt-toast-${type}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('ai-plt-toast-show'), 10);

    // Auto hide
    setTimeout(() => {
      toast.classList.remove('ai-plt-toast-show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}

if (typeof window !== 'undefined') {
  window.AI_PLT_UI = UI;
}
