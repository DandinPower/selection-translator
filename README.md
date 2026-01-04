# Selection Translator

## Overview  

The **Translator** extension provides on‑page translation of selected English academic text into Traditional Chinese. It streams the translation from a Cerebras LLM, displays the result in a draggable popup, and allows users to enable or disable the feature via an options page.  

## Features  

- Right‑click any selected text to obtain an instant translation.  
- Streamed output that updates the popup as the model generates text.  
- Draggable and resizable popup for convenient placement.  
- Configurable Cerebras API key, model name, and global enable switch in the Options UI.  

## Directory Structure  

```
select-translate-extension/
├─ background.js          // Handles messaging, API calls and streaming response
├─ content.js             // Detects selection, creates popup, processes streamed chunks
├─ manifest.json          // Extension manifest (manifest_version 3)
├─ options.html           // Settings UI for API key, model, and enable flag
├─ options.js             // Saves and restores option values in chrome.storage
└─ styles.css             // Popup styling
```  

Optional supporting file: `marked.min.js` is loaded as a content script for Markdown rendering.  

## Prerequisites  

1. A valid Cerebras API key. Obtain one from the Cerebras developer portal.  
2. Google Chrome (or Chromium‑based browser) version that supports Manifest V3.  

## Installation (Load Unpacked Extension)  

1. Clone or download the repository to a local folder.  
2. Open Chrome and navigate to `chrome://extensions`.  
3. Enable **Developer mode** via the toggle in the upper‑right corner.  
4. Click **Load unpacked** and select the `select-translate-extension` folder.  
5. The extension icon should appear next to the address bar.  

## Configuration  

1. Click the extension icon and choose **Options** (or right‑click the icon and select **Options**).  
2. In the **Translator Settings** page:  
   - Check **Enable Extension** to activate the popup functionality.  
   - Enter your Cerebras API key in the **Cerebras API Key** field.  
   - Optionally change the **Model Name** (default is `gpt-oss-120b`).  
3. Press **Save Settings**. A confirmation message “Options saved!” will appear.  

All settings are persisted in `chrome.storage.local` and are automatically restored when the browser restarts.  

## Usage  

1. Highlight any English text on a web page.  
2. After a brief delay, a popup titled **Translator** appears near the mouse cursor.  
3. The popup shows “Translating…” while the model streams the result.  
4. The translated content is rendered as Markdown (if the `marked` library is available).  
5. Click the **×** button in the header to close the popup, or drag the header to reposition it.  

If the API key is missing or an error occurs, the popup displays an error message in red.  

## Security Considerations  

- The API key is stored only in the browser’s local storage; it is not transmitted to any server other than the Cerebras endpoint.  

## License  

The source code is provided under the MIT License. See the `LICENSE` file in the repository for full terms.  