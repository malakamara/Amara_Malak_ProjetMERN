// Test script for Hugging Face AI integration
import dotenv from 'dotenv';
import { callHuggingFaceAPI } from './config/huggingface.js';

dotenv.config();

async function testHuggingFace() {
  try {
    console.log('Testing Hugging Face API...');
    console.log('API Key:', process.env.HUGGINGFACE_API_KEY ? 'Set ✓' : 'Not set ✗');
    
    if (!process.env.HUGGINGFACE_API_KEY) {
      console.error('HUGGINGFACE_API_KEY is not set in .env file');
      process.exit(1);
    }

    // Test with a simple prompt
    console.log('\nTesting text generation with gpt2...');
    const response = await callHuggingFaceAPI(
      'gpt2',
      'Hello, how are you?',
      20,
      0.7
    );

    console.log('Success! Response:', response);
    console.log('\n✓ Hugging Face API is working correctly!');
    
  } catch (error) {
    console.error('✗ Error testing Hugging Face API:');
    console.error('Message:', error.message);
    console.error('Details:', error);
    
    if (error.message.includes('401') || error.message.includes('Unauthorized') || error.message.includes('Invalid API key')) {
      console.error('\n⚠️  Your API key might be invalid. Please check HUGGINGFACE_API_KEY in .env');
    } else if (error.message.includes('429') || error.message.includes('rate limit')) {
      console.error('\n⚠️  Rate limit exceeded. Please wait a moment and try again.');
    } else if (error.message.includes('503') || error.message.includes('loading')) {
      console.error('\n⚠️  Model is loading. Please wait a moment and try again.');
    } else {
      console.error('\n⚠️  Please check your internet connection and API key.');
    }
    
    process.exit(1);
  }
}

testHuggingFace();
