function saveOptions() {
  const apiKey = document.getElementById('apiKey').value.trim();
  const modelName = document.getElementById('modelName').value.trim();
  const isEnabled = document.getElementById('pluginEnabled').checked;

  chrome.storage.local.set(
    {
      cerebrasApiKey: apiKey,
      cerebrasModel: modelName || 'gpt-oss-120b',
      pluginEnabled: isEnabled
    },
    () => {
      const status = document.getElementById('status');
      if (chrome.runtime.lastError) {
        status.textContent = 'Error saving settings.';
        status.style.color = 'red';
      } else {
        status.textContent = 'Options saved!';
        status.style.color = 'green';
        setTimeout(() => {
          status.textContent = '';
        }, 2000);
      }
    }
  );
}

function restoreOptions() {
  chrome.storage.local.get(
    {
      cerebrasApiKey: '',
      cerebrasModel: 'gpt-oss-120b',
      pluginEnabled: true
    },
    (items) => {
      document.getElementById('apiKey').value = items.cerebrasApiKey;
      document.getElementById('modelName').value = items.cerebrasModel;
      document.getElementById('pluginEnabled').checked = items.pluginEnabled;
    }
  );
}

document.addEventListener('DOMContentLoaded', () => {
  restoreOptions();
  const saveButton = document.getElementById('save');
  if (saveButton) {
    saveButton.addEventListener('click', saveOptions);
  }
});