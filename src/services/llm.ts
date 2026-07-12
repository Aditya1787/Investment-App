export class LLMService {
  /**
   * Generates a text completion using the available LLM providers in fallback order.
   */
  static async complete(
    systemPrompt: string,
    userPrompt: string,
    temperature = 0.2
  ): Promise<string> {
    const providers = [
      {
        name: 'OpenRouter (DeepSeek)',
        key: process.env.OPENROUTER_API_KEY,
        url: 'https://openrouter.ai/api/v1/chat/completions',
        model: 'deepseek/deepseek-chat',
        headers: (key: string) => ({
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Investment Research Agent',
        }),
        body: (model: string, sys: string, usr: string) => ({
          model,
          temperature,
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: usr },
          ],
        }),
      },
      {
        name: 'Groq (Llama)',
        key: process.env.GROQ_API_KEY,
        url: 'https://api.groq.com/openai/v1/chat/completions',
        model: 'llama-3.3-70b-versatile',
        headers: (key: string) => ({
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json',
        }),
        body: (model: string, sys: string, usr: string) => ({
          model,
          temperature,
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: usr },
          ],
        }),
      },
      {
        name: 'Gemini (Direct)',
        key: process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY, // Check dev keys
        url: '', // Handled dynamically below
        model: 'gemini-1.5-flash',
        headers: () => ({
          'Content-Type': 'application/json',
        }),
        body: (model: string, sys: string, usr: string) => ({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${sys}\n\nUser Request: ${usr}` }],
            },
          ],
        }),
      },
    ];

    let lastError: any = null;

    for (const provider of providers) {
      if (!provider.key) {
        console.warn(`LLM Provider ${provider.name} is missing API key. Skipping.`);
        continue;
      }

      try {
        console.log(`Attempting LLM call using ${provider.name}...`);
        
        let url = provider.url;
        let bodyPayload = provider.body(provider.model, systemPrompt, userPrompt);
        let headers = provider.headers(provider.key);

        if (provider.name === 'Gemini (Direct)') {
          url = `https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:generateContent?key=${provider.key}`;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout per attempt

        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(bodyPayload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!res.ok) {
          const errMsg = await res.text();
          throw new Error(`HTTP Error ${res.status}: ${errMsg}`);
        }

        const data = await res.json();
        
        // Extract text depending on response schema
        if (provider.name === 'Gemini (Direct)') {
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text;
        } else {
          const text = data.choices?.[0]?.message?.content;
          if (text) return text;
        }

        throw new Error('Response did not contain expected text fields.');
      } catch (error: any) {
        console.error(`Error with ${provider.name}:`, error.message || error);
        lastError = error;
      }
    }

    throw new Error(`All LLM providers failed. Last error: ${lastError?.message || lastError}`);
  }

  /**
   * Generates a structured JSON output by prompting the LLM and parsing the response.
   */
  static async generateJSON<T>(
    systemPrompt: string,
    userPrompt: string,
    temperature = 0.1
  ): Promise<T> {
    const jsonInstruction = `
IMPORTANT: You MUST respond ONLY with a valid JSON object. 
Do not include any pre-text, post-text, explanation, or markdown formatting (do NOT wrap the JSON in \`\`\`json or \`\`\`).
The output must start with '{' and end with '}'. Ensure all quotes are escaped properly and syntax is correct.`;

    const fullSysPrompt = `${systemPrompt}\n${jsonInstruction}`;
    const textResult = await this.complete(fullSysPrompt, userPrompt, temperature);

    try {
      // Strip markdown code block wrappers if any were returned despite instructions
      let cleaned = textResult.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(json)?/, '').replace(/```$/, '').trim();
      }

      // Sometimes models append or prepend stray text, search for first '{' and last '}'
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
      }

      return JSON.parse(cleaned) as T;
    } catch (error) {
      console.error('Failed to parse JSON from LLM output. Raw content:', textResult);
      throw new Error(`LLM output was not valid JSON: ${error}`);
    }
  }
}
