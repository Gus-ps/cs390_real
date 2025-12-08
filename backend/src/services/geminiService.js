let cachedClient;

const ensureClient = async () => {
  if (cachedClient) return cachedClient;
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set');
  }
  const { GoogleGenAI } = await import('@google/genai');
  cachedClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return cachedClient;
};

const buildPrompt = (character, playerMessage, history = []) => {
  const historyBlock = history
    .map((entry, idx) => `${idx + 1}. ${entry.role.toUpperCase()}: ${entry.message}`)
    .join('\n');

  return `You are a vivid but concise AI Dungeon Master guiding a tabletop RPG story.
- Keep tone adventurous, warm, and imaginative.
- Use the character sheet below.
- Each turn, return ONLY valid JSON (no markdown, no fencing) with keys: narration, reply, options.
- narration: short scene-setting paragraph (2-4 sentences), cinematic but efficient.
- reply: direct line of feedback addressed to the player. it will normally be the consequence or feedback related to the character's previous action. Don't ask questions like "What do you do?", instead write a narration that leaves the user curious and let's him lead the conversation. it also be dialogue from another character, if it is, start with "NAME:" before the message so we know that it is dialogue.
- options: array of 3-5 action choices. Each option MUST be an object with BOTH "label" and "action" keys:
  - "label": short button text (2-5 words), e.g. "Listen to the woods"
  - "action": the full roleplay action text that will be sent as the player's message when clicked (1-2 sentences), e.g. "I close my eyes and attune my senses to the sounds of the forest, trying to pick up any unusual noises or hidden dangers."
  Example: {"label": "Draw my sword", "action": "I slowly draw my sword from its scabbard, holding it ready as I scan the shadows for threats."}
- Keep continuity by considering recent turns.
- Answer in the same language as the user's prompt.

Character Sheet:
Name: ${character.name}
Class: ${character.className}
Race: ${character.race}
Campaign Topic: ${character.campaignTopic}
Backstory: ${character.backstory || 'Not provided'}

Recent Turns:
${historyBlock || 'None yet'}

Player message:
${playerMessage}
`;
};

const parseResponse = (text) => {
  if (!text) throw new Error('Empty response from model');
  let cleaned = text.trim();
  
  // Remove markdown code fences if present
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '').trim();
  
  // Try to find JSON object in the response if it doesn't start with {
  if (!cleaned.startsWith('{')) {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (parseErr) {
    // Log the problematic response for debugging
    console.error('Failed to parse AI response as JSON:', cleaned.substring(0, 200));
    
    // If parsing fails, create a structured response from the raw text
    return {
      narration: '',
      reply: cleaned.substring(0, 500),
      options: []
    };
  }
};

const generateStoryTurn = async (character, playerMessage, history = []) => {
  const client = await ensureClient();
  const prompt = buildPrompt(character, playerMessage, history);

  let text = '';
  try {
    const stream = await client.models.generateContentStream({
      model: 'gemini-2.5-pro',
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    // Accumulate streamed chunks into a single text payload
    for await (const chunk of stream) {
      const chunkText = typeof chunk.text === 'function' ? chunk.text() : chunk.text || '';
      text += chunkText;
    }
  } catch (err) {
    if (err?.status === 'RESOURCE_EXHAUSTED' || err?.statusCode === 429) {
      const friendly = new Error('AI quota exceeded. Please try again shortly or update your billing/quota.');
      friendly.statusCode = 429;
      throw friendly;
    }
    throw err;
  }

  const parsed = parseResponse(text);
  return parsed;
};

module.exports = { generateStoryTurn };
