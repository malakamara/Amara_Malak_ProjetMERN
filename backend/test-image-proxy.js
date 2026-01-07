// Test script for image proxy
import axios from 'axios';

const testImageProxy = async () => {
  const testUrls = [
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    'https://images.pexels.com/photos/415071/pexels-photo-415071.jpeg',
  ];

  console.log('Testing image proxy...\n');

  for (const url of testUrls) {
    try {
      console.log(`Testing: ${url}`);
      const proxyUrl = `http://localhost:5000/api/images/proxy?url=${encodeURIComponent(url)}`;
      
      const response = await axios.get(proxyUrl, {
        responseType: 'arraybuffer',
        timeout: 10000
      });

      console.log(`✅ Success! Content-Type: ${response.headers['content-type']}`);
      console.log(`   Size: ${response.data.length} bytes\n`);
    } catch (error) {
      console.error(`❌ Failed: ${error.message}\n`);
    }
  }
};

testImageProxy();
