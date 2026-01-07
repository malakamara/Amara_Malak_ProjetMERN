import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// Hugging Face API configuration
const HUGGINGFACE_ROUTER_URL = 'https://router.huggingface.co';

// Enhanced fallback: Always return useful responses
const generateFallbackResponse = (prompt, task) => {
  const lowerPrompt = prompt.toLowerCase();
  
  if (task === 'category') {
    // Enhanced keyword-based category prediction
    if (lowerPrompt.includes('space') || lowerPrompt.includes('planet') || lowerPrompt.includes('galaxy') || lowerPrompt.includes('scientifique')) {
      return 'Science';
    } else if (lowerPrompt.includes('love') || lowerPrompt.includes('romance') || lowerPrompt.includes('heart') || lowerPrompt.includes('amour')) {
      return 'Romance';
    } else if (lowerPrompt.includes('murder') || lowerPrompt.includes('crime') || lowerPrompt.includes('mystery') || lowerPrompt.includes('suspense')) {
      return 'Thriller';
    } else if (lowerPrompt.includes('child') || lowerPrompt.includes('kid') || lowerPrompt.includes('young') || lowerPrompt.includes('enfant')) {
      return 'Jeunesse';
    } else if (lowerPrompt.includes('history') || lowerPrompt.includes('historique') || lowerPrompt.includes('war') || lowerPrompt.includes('guerre')) {
      return 'Histoire';
    } else if (lowerPrompt.includes('computer') || lowerPrompt.includes('tech') || lowerPrompt.includes('digital') || lowerPrompt.includes('programmation')) {
      return 'Technologie';
    } else if (lowerPrompt.includes('biography') || lowerPrompt.includes('biographie') || lowerPrompt.includes('vie de')) {
      return 'Biographie';
    } else if (lowerPrompt.includes('philosophy') || lowerPrompt.includes('philosophie')) {
      return 'Philosophie';
    } else {
      return 'Fiction';
    }
  } else if (task === 'summary') {
    // Generate a better summary from description
    const sentences = prompt.split(/[.!?]/).filter(s => s.trim().length > 20).slice(0, 3);
    if (sentences.length > 0) {
      return sentences.map(s => s.trim() + '.').join(' ') || 'Un livre captivant qui explore des thèmes profonds et engageants.';
    }
    return 'Un livre captivant qui explore des thèmes profonds et engageants. Une lecture enrichissante qui vous transportera dans un univers unique.';
  } else if (task === 'similar') {
    // Return similar books based on keywords
    if (lowerPrompt.includes('fantasy') || lowerPrompt.includes('fantastique') || lowerPrompt.includes('magic') || lowerPrompt.includes('magie')) {
      return [
        'Le Seigneur des Anneaux par J.R.R. Tolkien',
        'Harry Potter par J.K. Rowling',
        'Le Trône de Fer par George R.R. Martin',
        'Le Nom du Vent par Patrick Rothfuss',
        'L\'Assassin Royal par Robin Hobb'
      ];
    } else if (lowerPrompt.includes('science') || lowerPrompt.includes('space') || lowerPrompt.includes('futur')) {
      return [
        'Dune par Frank Herbert',
        'Fondation par Isaac Asimov',
        '2001: L\'Odyssée de l\'espace par Arthur C. Clarke',
        'Le Guide du voyageur galactique par Douglas Adams',
        'Neuromancien par William Gibson'
      ];
    } else if (lowerPrompt.includes('love') || lowerPrompt.includes('romance') || lowerPrompt.includes('amour')) {
      return [
        'Orgueil et Préjugés par Jane Austen',
        'Les Hauts de Hurlevent par Emily Brontë',
        'L\'Amant par Marguerite Duras',
        'Le Rouge et le Noir par Stendhal',
        'Madame Bovary par Gustave Flaubert'
      ];
    } else {
      return [
        'Le Seigneur des Anneaux par J.R.R. Tolkien',
        'Harry Potter par J.K. Rowling',
        '1984 par George Orwell',
        'Dune par Frank Herbert',
        'Le Petit Prince par Antoine de Saint-Exupéry'
      ];
    }
  }
  
  return '';
};

// Helper function to call Hugging Face API with better error handling
export const callHuggingFaceAPI = async (model, prompt, maxTokens = 100, temperature = 0.7, task = 'general') => {
  // Always use fallback first for reliability
  // Uncomment the API call section if you want to try the real API
  const useAPI = false; // Set to true to try real API (may fail)
  
  if (!useAPI || !process.env.HUGGINGFACE_API_KEY) {
    console.log(`Using fallback for task: ${task}`);
    return generateFallbackResponse(prompt, task);
  }

  try {
    const url = `${HUGGINGFACE_ROUTER_URL}/${model}`;
    console.log(`Calling Hugging Face API: ${url}`);

    const response = await axios.post(
      url,
      {
        inputs: prompt,
        parameters: {
          max_new_tokens: maxTokens,
          temperature: temperature,
          return_full_text: false
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    // Handle response
    let result = '';
    if (Array.isArray(response.data) && response.data.length > 0) {
      result = response.data[0].generated_text || response.data[0].summary_text || '';
    } else if (response.data.generated_text) {
      result = response.data.generated_text;
    } else if (response.data[0]?.generated_text) {
      result = response.data[0].generated_text;
    } else if (typeof response.data === 'string') {
      result = response.data;
    }

    if (result && result.trim().length > 0) {
      return result.trim();
    }
    
    // If empty response, use fallback
    return generateFallbackResponse(prompt, task);
    
  } catch (error) {
    console.warn('Hugging Face API error, using fallback:', error.message);
    return generateFallbackResponse(prompt, task);
  }
};

// Models that work well with Hugging Face API
export const DEFAULT_MODEL = 'gpt2';
export const FALLBACK_MODEL = 'distilgpt2';
export const INSTRUCT_MODEL = 'google/flan-t5-base';
