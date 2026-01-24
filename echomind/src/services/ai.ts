const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const SITE_URL = import.meta.env.VITE_SITE_URL;
const SITE_NAME = import.meta.env.VITE_SITE_NAME;

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function chatWithDocument(documentContent: string, userQuestion: string, history: Message[]) {
  if (!API_KEY) {
    throw new Error("Missing API Key");
  }

  const systemMessage: Message = {
    role: 'system',
    content: `You are a helpful research assistant. 
    User has provided a document with the following content:
    ---
    ${documentContent.substring(0, 20000)} 
    ---
    Answer the user's question primarily using this content. 
    If the answer isn't in the document, say "I couldn't find that in the document."`
  };

  const messages = [
    systemMessage,
    ...history,
    { role: 'user', content: userQuestion }
  ];

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "HTTP-Referer": SITE_URL,
      "X-Title": SITE_NAME,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.1-8b-instruct",
      messages: messages,
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error ${response.status}: ${errorText}`);

  }

  const data = await response.json();
  return data.choices[0].message.content;
}