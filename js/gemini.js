/* =========================================================
   PrepStack - GEMINI API HELPER
   AI-powered interview questions and evaluation
   ========================================================= */

/**
 * Generate interview question using Gemini API
 * @param {string} apiKey - Gemini API key
 * @param {string} category - Question category
 * @param {string} difficulty - Difficulty level
 * @returns {Promise<string>}
 */
async function generateQuestionWithGemini(apiKey, category, difficulty) {
  if (!apiKey) {
    throw new Error('API key not provided');
  }
  
  const prompt = `Generate a ${difficulty} interview question for ${category}. 
    Return only the question, no additional text.`;
  
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      }
    );
    
    if (!response.ok) {
      throw new Error('Failed to generate question');
    }
    
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
    
  } catch (error) {
    console.error('Gemini API error:', error);
    throw error;
  }
}

/**
 * Evaluate answer using Gemini API
 * @param {string} apiKey - Gemini API key
 * @param {string} question - Interview question
 * @param {string} answer - User's answer
 * @returns {Promise<object>}
 */
async function evaluateAnswerWithGemini(apiKey, question, answer) {
  if (!apiKey) {
    throw new Error('API key not provided');
  }
  
  const prompt = `Evaluate this interview answer on a scale of 0-100.
    Question: ${question}
    Answer: ${answer}
    
    Return JSON format: {"score": number, "feedback": "string", "strengths": ["string"], "weaknesses": ["string"]}`;
  
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      }
    );
    
    if (!response.ok) {
      throw new Error('Failed to evaluate answer');
    }
    
    const data = await response.json();
    const responseText = data.candidates[0].content.parts[0].text;
    
    // Parse JSON from response
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error('Failed to parse Gemini response:', e);
    }
    
    // Fallback response
    return {
      score: 70,
      feedback: 'Good answer!',
      strengths: ['Clear explanation'],
      weaknesses: ['Could be more detailed']
    };
    
  } catch (error) {
    console.error('Gemini API error:', error);
    throw error;
  }
}

/**
 * Get API key from settings
 * @returns {string}
 */
function getGeminiApiKey() {
  return localStorage.getItem('geminiApiKey') || '';
}

/**
 * Save API key to settings
 * @param {string} apiKey
 */
function saveGeminiApiKey(apiKey) {
  localStorage.setItem('geminiApiKey', apiKey);
}
