// Helper function to validate and fix image URLs
export const fixImageUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return null;
  }

  // Remove whitespace
  url = url.trim();
  
  if (!url) {
    return null;
  }

  // Fix common URL issues
  if (url.startsWith('//')) {
    url = 'https:' + url;
  } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  // If it's a Google Images URL, try to extract the actual image URL
  if (url.includes('google.com/imgres') || url.includes('googleusercontent.com')) {
    // Extract image URL from Google Images link
    const match = url.match(/imgurl=([^&]+)/);
    if (match) {
      try {
        return decodeURIComponent(match[1]);
      } catch (e) {
        // If decoding fails, return null
        return null;
      }
    }
  }

  // If it's a Google search result URL, try to get the direct image
  if (url.includes('images.google.com') || url.includes('imgurl=')) {
    try {
      const urlParams = new URLSearchParams(url.split('?')[1] || '');
      const imgUrl = urlParams.get('imgurl') || urlParams.get('url');
      if (imgUrl) {
        return decodeURIComponent(imgUrl);
      }
    } catch (e) {
      // If parsing fails, continue
    }
  }

  // Handle Google Images preview URLs (these usually don't work due to CORS)
  if (url.includes('encrypted-tbn')) {
    // This is a Google cached image, might not work due to CORS
    return null;
  }

  // Validate URL format
  try {
    const urlObj = new URL(url);
    // Check if it's a valid HTTP/HTTPS URL
    if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
      return url;
    }
    return null;
  } catch (e) {
    // If not a valid URL, return null
    return null;
  }
};

// Function to get image with CORS proxy (fallback)
export const getImageWithProxy = (url) => {
  if (!url) return null;
  
  // If URL is from Google or has CORS issues, use a proxy
  if (url.includes('googleusercontent.com') || url.includes('google.com') || url.includes('encrypted-tbn')) {
    // Use a CORS proxy
    return `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
  }
  return url;
};

// Function to check if image URL is accessible
export const checkImageAccessibility = async (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
    // Timeout after 5 seconds
    setTimeout(() => resolve(false), 5000);
  });
};
