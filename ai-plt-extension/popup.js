document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('settings-container');

  // Use config.js detectors as base
  const defaultDetectors = CONFIG.detectors;

  function renderDetectors(detectors) {
    container.innerHTML = '';

    detectors.forEach((d, index) => {
      const div = document.createElement('div');
      div.className = 'ai-plt-setting';

      div.innerHTML = `
        <label>${d.type}</label>
        <label class="switch">
          <input type="checkbox" id="toggle-${index}" ${d.enabled ? 'checked' : ''}>
          <span class="slider"></span>
        </label>
      `;

      container.appendChild(div);

      document.getElementById(`toggle-${index}`).addEventListener('change', (e) => {
        d.enabled = e.target.checked;
        chrome.storage.local.set({ detectors: detectors });
        
        // Visual feedback
        const label = div.querySelector('label:first-child');
        if (e.target.checked) {
          label.style.color = '#bac2de';
        } else {
          label.style.color = '#6c7086';
        }
      });
      
      // Set initial color state
      const label = div.querySelector('label:first-child');
      if (!d.enabled) {
        label.style.color = '#6c7086';
      }
    });
  }

  // Load state from storage if exists
  chrome.storage.local.get(['detectors'], (result) => {
    if (result.detectors) {
      // Merge in case config.js updated keys
      const mergedDetectors = defaultDetectors.map(def => {
          const stored = result.detectors.find(s => s.type === def.type);
          return stored ? { ...def, enabled: stored.enabled } : def;
      });
      renderDetectors(mergedDetectors);
    } else {
      renderDetectors(defaultDetectors);
    }
  });
});
