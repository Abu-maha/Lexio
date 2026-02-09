import config from '../config';
import logger from '../utils/logger';

export interface GrammarSuggestion {
  id: string;
  type: 'grammar' | 'spelling' | 'style' | 'clarity' | 'tone' | 'passive' | 'readability';
  original: string;
  replacement: string;
  explanation: string;
  severity: 'error' | 'warning' | 'info';
  startIndex: number;
  endIndex: number;
}

export interface AnalysisResult {
  suggestions: GrammarSuggestion[];
  analytics: {
    wordCount: number;
    sentenceCount: number;
    paragraphCount: number;
    fleschKincaidScore: number;
    readabilityLevel: string;
    sentimentScore: number;
    sentimentLabel: 'positive' | 'negative' | 'neutral';
    toneAnalysis: {
      formal: number;
      casual: number;
      academic: number;
      professional: number;
    };
    passiveVoiceCount: number;
  };
}

export interface ParaphraseResult {
  original: string;
  paraphrased: string;
  tone: string;
  confidence: number;
}

class OpenRouterService {
  private baseUrl = 'https://openrouter.ai/api/v1';
  private maxRetries = 3;
  private retryDelay = 1000;

  private async callOpenRouter(
    messages: Array<{ role: string; content: string }>,
    maxTokens: number = 4096
  ): Promise<string> {
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.openrouter.apiKey}`,
            'HTTP-Referer': 'http://localhost:5173',
            'X-Title': 'Lexio AI Writing Assistant',
          },
          body: JSON.stringify({
            model: config.openrouter.model,
            messages,
            max_tokens: maxTokens,
            temperature: 0.3,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json() as { error?: { message?: string } };
          throw new Error(errorData.error?.message || 'OpenRouter API error');
        }

        const responseData = await response.json();
        const data = responseData as { choices?: Array<{ message?: { content?: string } }> };
        
        if (data.choices?.[0]?.message?.content) {
          return data.choices[0].message.content;
        }

        throw new Error('Unexpected response format from OpenRouter');
        
      } catch (error) {
        lastError = error as Error;
        logger.error(`OpenRouter API attempt ${attempt} failed:`, error);
        
        if (attempt < this.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));
        }
      }
    }

    throw lastError || new Error('Failed to call OpenRouter API after retries');
  }

  async analyzeText(text: string): Promise<AnalysisResult> {
    const prompt = `You are a professional writing assistant. Analyze the following text and provide comprehensive writing feedback in JSON format.

Text to analyze:
"""
${text}
"""

Provide a detailed analysis in this exact JSON format:
{
  "suggestions": [
    {
      "id": "unique-id",
      "type": "grammar|spelling|style|clarity|tone|passive|readability",
      "original": "the problematic text",
      "replacement": "the corrected text",
      "explanation": "brief explanation of the issue",
      "severity": "error|warning|info",
      "startIndex": 0,
      "endIndex": 10
    }
  ],
  "analytics": {
    "wordCount": 100,
    "sentenceCount": 5,
    "paragraphCount": 2,
    "fleschKincaidScore": 8.5,
    "readabilityLevel": "8th grade",
    "sentimentScore": 0.7,
    "sentimentLabel": "positive|negative|neutral",
    "toneAnalysis": {
      "formal": 0.6,
      "casual": 0.2,
      "academic": 0.5,
      "professional": 0.7
    },
    "passiveVoiceCount": 2
  }
}

Focus on:
1. Grammar and spelling errors
2. Style improvements (word choice, sentence structure)
3. Clarity suggestions (simplify complex sentences)
4. Tone consistency
5. Passive voice detection
6. Readability improvements

Only include suggestions that are genuinely helpful. Return ONLY valid JSON, no additional text.`;

    try {
      const response = await this.callOpenRouter([
        { role: 'user', content: prompt }
      ], 4096);
      
      const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanedResponse) as AnalysisResult;
      return result;
    } catch (error) {
      logger.error('Failed to analyze text:', error);
      throw new Error('Text analysis failed');
    }
  }

  async checkGrammar(text: string): Promise<GrammarSuggestion[]> {
    const prompt = `You are a grammar checking assistant. Check the following text for grammar and spelling errors and return suggestions in JSON format.

Text:
"""
${text}
"""

Provide grammar and spelling corrections in this exact JSON format:
{
  "suggestions": [
    {
      "id": "unique-id",
      "type": "grammar|spelling",
      "original": "the error",
      "replacement": "the correction",
      "explanation": "explanation of the error",
      "severity": "error|warning",
      "startIndex": 0,
      "endIndex": 10
    }
  ]
}

Return ONLY valid JSON, no additional text.`;

    try {
      const response = await this.callOpenRouter([
        { role: 'user', content: prompt }
      ], 2048);
      
      const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanedResponse);
      return result.suggestions || [];
    } catch (error) {
      logger.error('Grammar check failed:', error);
      throw new Error('Grammar check failed');
    }
  }

  async paraphraseText(
    text: string, 
    tone: 'professional' | 'casual' | 'academic' | 'creative' = 'professional'
  ): Promise<ParaphraseResult> {
    const prompt = `You are a professional writing assistant. Paraphrase the following text in a ${tone} tone.

Original text:
"""
${text}
"""

Provide the paraphrased version in this exact JSON format:
{
  "original": "${text.replace(/"/g, '\\"')}",
  "paraphrased": "the paraphrased text",
  "tone": "${tone}",
  "confidence": 0.9
}

Maintain the meaning while improving clarity and flow. Return ONLY valid JSON, no additional text.`;

    try {
      const response = await this.callOpenRouter([
        { role: 'user', content: prompt }
      ], 2048);
      
      const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanedResponse) as ParaphraseResult;
      return result;
    } catch (error) {
      logger.error('Paraphrasing failed:', error);
      throw new Error('Text paraphrasing failed');
    }
  }

  async improveStyle(text: string): Promise<GrammarSuggestion[]> {
    const prompt = `You are a professional editor. Improve the style and clarity of the following text.

Text:
"""
${text}
"""

Provide style improvements in this exact JSON format:
{
  "suggestions": [
    {
      "id": "unique-id",
      "type": "style|clarity",
      "original": "original phrase",
      "replacement": "improved phrase",
      "explanation": "why this improves the style",
      "severity": "warning|info",
      "startIndex": 0,
      "endIndex": 10
    }
  ]
}

Focus on:
- Word choice improvements
- Sentence structure optimization
- Removing redundancy
- Improving flow and readability
- Strengthening vocabulary

Return ONLY valid JSON, no additional text.`;

    try {
      const response = await this.callOpenRouter([
        { role: 'user', content: prompt }
      ], 2048);
      
      const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanedResponse);
      return result.suggestions || [];
    } catch (error) {
      logger.error('Style improvement failed:', error);
      throw new Error('Style improvement failed');
    }
  }

  async detectTone(text: string): Promise<{
    primaryTone: string;
    confidence: number;
    analysis: {
      formal: number;
      casual: number;
      academic: number;
      professional: number;
      emotional: number;
      objective: number;
    };
  }> {
    const prompt = `Analyze the tone of the following text.

Text:
"""
${text}
"""

Provide a detailed tone analysis in this exact JSON format:
{
  "primaryTone": "professional",
  "confidence": 0.85,
  "analysis": {
    "formal": 0.7,
    "casual": 0.1,
    "academic": 0.6,
    "professional": 0.8,
    "emotional": 0.2,
    "objective": 0.9
  }
}

Return ONLY valid JSON, no additional text.`;

    try {
      const response = await this.callOpenRouter([
        { role: 'user', content: prompt }
      ], 1024);
      
      const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanedResponse);
      return result;
    } catch (error) {
      logger.error('Tone detection failed:', error);
      throw new Error('Tone detection failed');
    }
  }

  async suggestToneChange(
    text: string,
    targetTone: 'professional' | 'casual' | 'academic' | 'friendly'
  ): Promise<string> {
    const prompt = `Rewrite the following text to have a ${targetTone} tone while maintaining the original meaning.

Text:
"""
${text}
"""

Provide ONLY the rewritten text, no explanations or JSON.`;

    try {
      const response = await this.callOpenRouter([
        { role: 'user', content: prompt }
      ], 2048);
      return response.trim();
    } catch (error) {
      logger.error('Tone change suggestion failed:', error);
      throw new Error('Tone change suggestion failed');
    }
  }
}

export default new OpenRouterService();
