import asyncHandler from 'express-async-handler';
import axios from 'axios';
import https from 'https';
import http from 'http';

// @desc    Proxy image to avoid CORS issues
// @route   GET /api/images/proxy
// @access  Public
export const proxyImage = asyncHandler(async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({
      success: false,
      error: 'URL parameter is required'
    });
  }

  try {
    // Validate and fix URL
    let imageUrl = decodeURIComponent(url);
    
    // Fix common URL issues
    if (imageUrl.startsWith('//')) {
      imageUrl = 'https:' + imageUrl;
    } else if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
      imageUrl = 'https://' + imageUrl;
    }

    // Validate URL format
    try {
      new URL(imageUrl);
    } catch (e) {
      return res.status(400).json({
        success: false,
        error: 'Invalid URL format'
      });
    }

    console.log('Proxying image:', imageUrl);

    // Fetch the image
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 30000,
      maxRedirects: 10,
      validateStatus: (status) => status < 500,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,fr;q=0.8'
      },
      httpAgent: new http.Agent({ 
        keepAlive: true,
        timeout: 30000
      }),
      httpsAgent: new https.Agent({ 
        keepAlive: true, 
        rejectUnauthorized: false,
        timeout: 30000
      })
    });

    // Check if we got a valid response
    if (response.status >= 400) {
      return res.status(response.status).json({
        success: false,
        error: `Image server returned ${response.status}`
      });
    }

    // Determine content type
    let contentType = response.headers['content-type'] || 'image/jpeg';
    
    // If no content type, try to guess from URL
    if (!contentType.startsWith('image/')) {
      const urlLower = imageUrl.toLowerCase();
      if (urlLower.includes('.png')) {
        contentType = 'image/png';
      } else if (urlLower.includes('.gif')) {
        contentType = 'image/gif';
      } else if (urlLower.includes('.webp')) {
        contentType = 'image/webp';
      } else if (urlLower.includes('.svg')) {
        contentType = 'image/svg+xml';
      } else {
        contentType = 'image/jpeg';
      }
    }
    
    // Set headers to display image in browser
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Type');
    
    console.log(`✅ Sending image: ${contentType}, size: ${response.data.length} bytes`);
    
    // Send the image buffer
    res.send(Buffer.from(response.data));
  } catch (error) {
    console.error('Image proxy error:', error.message);
    
    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        error: `Failed to load image: ${error.response.status}`
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to load image'
    });
  }
});
