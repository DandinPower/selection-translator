const API_URL = "https://api.cerebras.ai/v1/chat/completions";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "TRANSLATE_TEXT") {
    sendResponse({ status: "received" });
    handleTranslation(request.text, sender.tab.id);
  }
  return false; 
});

async function handleTranslation(sourceText, tabId) {
  const data = await chrome.storage.local.get(['cerebrasApiKey', 'cerebrasModel']);
  const apiKey = data.cerebrasApiKey;
  const model = data.cerebrasModel || 'gpt-oss-120b';

  if (!apiKey) {
    chrome.tabs.sendMessage(tabId, { 
      type: "ERROR", 
      message: "API Key missing. Please right-click extension icon > Options to set it." 
    });
    return;
  }

  const prompt = `As an expert with specialized knowledge in various fields, please provide a proficient and precise translation from English to Traditional Chinese of the academic text enclosed in 🔤. It might be crucial to rearrange the sentence order to better fit the Traditional Chinese native style, but it also crucial to maintaining the original phrase or sentence and ensure accuracy while utilizing the appropriate language, so please first understand the original text and completely rewrite it for target language and make sure it didn't change the original intension. Please refer to the content to select fluent vocabulary that fits the field, and also keep the common specialized term in English, rather than directly translating the text. The text is as follows: 🔤 ${sourceText} 🔤 Please provide the translated result without any additional explanation and remove 🔤.`;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        stream: true,
        max_tokens: 32768,
        temperature: 1,
        top_p: 1,
        messages: [
          { role: "system", content: "You are a helpful translator." },
          { role: "user", content: prompt }
        ]
      })
    });

    if (!response.ok) {
      const err = await response.text();
      chrome.tabs.sendMessage(tabId, { type: "ERROR", message: `API Error: ${err}` });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          try {
            const json = JSON.parse(line.substring(6));
            const content = json.choices[0]?.delta?.content;
            if (content) {
              try {
                await chrome.tabs.sendMessage(tabId, { type: "STREAM_CHUNK", chunk: content });
              } catch (err) {
                console.log("Tab disconnected, stopping stream.");
                return; 
              }
            }
          } catch (e) {
            console.error("Error parsing stream:", e);
          }
        }
      }
    }
    
    try {
        await chrome.tabs.sendMessage(tabId, { type: "STREAM_DONE" });
    } catch (e) {}

  } catch (error) {
    try {
        chrome.tabs.sendMessage(tabId, { type: "ERROR", message: error.message });
    } catch (e) {}
  }
}