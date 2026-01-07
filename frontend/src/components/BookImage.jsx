import { useState, useEffect } from 'react'
import { FaBook } from 'react-icons/fa'

const BookImage = ({ src, alt, className = "w-full h-64 object-cover" }) => {
  const [hasError, setHasError] = useState(false)
  const [imgSrc, setImgSrc] = useState(null)

  useEffect(() => {
    if (src && src.trim()) {
      let url = src.trim()
      
      // Fix URL
      if (url.startsWith('//')) {
        url = 'https:' + url
      } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url
      }
      
      setImgSrc(url)
      setHasError(false)
    } else {
      setImgSrc(null)
      setHasError(true)
    }
  }, [src])

  if (hasError || !imgSrc) {
    return (
      <div className={`${className} bg-gray-200 flex items-center justify-center`}>
        <FaBook className="text-6xl text-gray-400" />
      </div>
    )
  }

  return (
    <img
      src={imgSrc}
      alt={alt || 'Book cover'}
      className={className}
      onError={() => {
        console.error('Image failed to load:', imgSrc)
        setHasError(true)
      }}
      onLoad={() => {
        console.log('Image loaded successfully:', imgSrc)
      }}
    />
  )
}

export default BookImage
