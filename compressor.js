class ImageCompressor {
  constructor(options = {}) {
    this.quality = options.quality || 0.8;
    this.format = options.format || 'jpeg';
    this.maxWidth = options.maxWidth || 4096;
    this.maxHeight = options.maxHeight || 4096;
  }

  async compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const img = new Image();
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          
          // Calculate new dimensions maintaining aspect ratio
          if (width > this.maxWidth) {
            height = (height * this.maxWidth) / width;
            width = this.maxWidth;
          }
          
          if (height > this.maxHeight) {
            width = (width * this.maxHeight) / height;
            height = this.maxHeight;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // Determine MIME type
          let mimeType = 'image/jpeg';
          if (this.format === 'png') {
            mimeType = 'image/png';
          } else if (this.format === 'webp') {
            mimeType = 'image/webp';
          }
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve({
                  blob,
                  width,
                  height,
                  originalSize: file.size,
                  compressedSize: blob.size,
                  originalWidth: img.width,
                  originalHeight: img.height
                });
              } else {
                reject(new Error('Failed to compress image'));
              }
            },
            mimeType,
            this.quality
          );
        };
        
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target.result;
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  async compressMultiple(files, onProgress) {
    const results = [];
    const total = files.length;
    
    for (let i = 0; i < files.length; i++) {
      try {
        const result = await this.compressImage(files[i]);
        results.push(result);
        
        if (onProgress) {
          onProgress((i + 1) / total, files[i].name);
        }
      } catch (error) {
        console.error(`Error compressing ${files[i].name}:`, error);
        results.push({
          error: true,
          fileName: files[i].name,
          message: error.message
        });
      }
    }
    
    return results;
  }

  setQuality(quality) {
    this.quality = quality;
  }

  setFormat(format) {
    this.format = format;
  }
}

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return bytes + ' B';
  } else if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(1) + ' KB';
  } else {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
}

function createDownloadLink(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
