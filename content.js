let currentPopup = null;
let markdownBuffer = "";
let isPluginEnabled = true;
chrome.storage.local.get(['pluginEnabled'], (result) => {
  isPluginEnabled = result.pluginEnabled !== false;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.pluginEnabled) {
    isPluginEnabled = changes.pluginEnabled.newValue;
    if (!isPluginEnabled) removePopup(); 
  }
});

document.addEventListener('mouseup', (event) => {
  if (!isPluginEnabled) return; 
  setTimeout(() => {
    const selection = window.getSelection().toString().trim();
    if (currentPopup && currentPopup.contains(event.target)) return;
    removePopup();
    if (selection.length > 0) {
      showPopup(event.clientX, event.clientY + 20, selection);
    }
  }, 10);
});

function showPopup(x, y, text) {
  removePopup();
  
  markdownBuffer = ""; 

  const popup = document.createElement('div');
  popup.id = 'mock-translator-popup';
  
  const header = document.createElement('div');
  header.className = 'translator-header';
  header.innerHTML = `
    <span class="translator-title">Translator</span>
    <span style="cursor:pointer; font-weight:bold;">×</span>
  `;
  
  header.querySelector('span:last-child').onclick = (e) => {
    e.stopPropagation();
    removePopup();
  };

  const content = document.createElement('div');
  content.className = 'translator-content';
  content.innerHTML = `<div class="translator-loading">Translating...</div>`;

  popup.appendChild(header);
  popup.appendChild(content);
  document.body.appendChild(popup);

  const rect = popup.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  
  if (x + rect.width > viewportWidth) {
    x = viewportWidth - rect.width - 20;
  }
  
  popup.style.left = `${x}px`;
  popup.style.top = `${y + window.scrollY}px`;

  currentPopup = popup;
  makeDraggable(popup, header);

  chrome.runtime.sendMessage({ type: "TRANSLATE_TEXT", text: text });
}

function removePopup() {
  if (currentPopup) {
    currentPopup.remove();
    currentPopup = null;
    markdownBuffer = ""; // Clear buffer
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!currentPopup) return;
  const contentDiv = currentPopup.querySelector('.translator-content');
  if (request.type === "STREAM_CHUNK") {
    const loading = contentDiv.querySelector('.translator-loading');
    if (loading) {
        loading.remove();
    }
    markdownBuffer += request.chunk;
    if (typeof marked !== 'undefined' && marked.parse) {
        contentDiv.innerHTML = marked.parse(markdownBuffer);
    } else {
        contentDiv.textContent = markdownBuffer; 
    }
  } 
  else if (request.type === "ERROR") {
    contentDiv.innerHTML = `<div style="color:red; font-weight:bold;">Error: ${request.message}</div>`;
  }
});

function makeDraggable(element, handle) {
  let isDragging = false;
  let startX, startY, initialLeft, initialTop;

  handle.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    const rect = element.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;
    e.preventDefault(); 
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    element.style.left = `${initialLeft + dx}px`;
    element.style.top = `${initialTop + dy + window.scrollY}px`;
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
  });
}