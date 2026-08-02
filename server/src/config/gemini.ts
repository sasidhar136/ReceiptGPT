import dotenv from 'dotenv';
dotenv.config();

export const aiConfig = {
  geminiKey: process.env.GEMINI_API_KEY || '',
  openaiKey: process.env.OPENAI_API_KEY || '',
  preferGemini:
    !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_key_here',
};

console.log('AI configuration loaded. Gemini Active:', aiConfig.preferGemini);
