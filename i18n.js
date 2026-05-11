const translations = {
  ar: {
    title: 'مساعد خاص',
    subtitle: 'أدوات ذكية لتسهيل حياتك اليومية',
    'tool-compressor': 'ضغط الصور',
    'tool-compressor-desc': 'قلل حجم صورك بدون فقدان الجودة',
    'tool-converter': 'تحويل الصيغ',
    'tool-converter-desc': 'حوّل بين صيغ الصور المختلفة',
    'tool-resizer': 'تغيير الأبعاد',
    'tool-resizer-desc': 'عدّل أبعاد صورك بالضبط',
    'tool-json': 'تنسيق JSON',
    'tool-json-desc': 'نظّم وجمّل بيانات JSON',
    'upload-title': 'اسحب الصور هنا',
    'upload-subtitle': 'أو انقر للاختيار',
    'quality-label': 'جودة الضغط',
    'format-label': 'صيغة الإخراج',
    'compress-btn': 'ضغط الصور',
    'preview-title': 'معاينة النتائج',
    'download-all': 'تحميل الكل',
    loading: 'جارٍ الضغط...',
    footer: 'صُنع بـ ❤️ لمساعدتك',
    file: 'ملف',
    original: 'الأصلي',
    compressed: 'المضغوط',
    saved: 'تم التوفير',
    download: 'تحميل',
    'no-images': 'لم يتم اختيار أي صور',
    'compression-complete': 'اكتمل الضغط بنجاح!',
    'error-processing': 'حدث خطأ أثناء المعالجة',
    'supported-formats': 'الصيغ المدعومة: JPG، PNG، WebP، GIF',
    'json-input-label': 'أدخل JSON',
    'json-output-label': 'النتيجة',
    'format-btn': 'تنسيق',
    'minify-btn': 'ضغط',
    'validate-btn': 'تحقق',
    'copy-btn': 'نسخ',
    'json-valid': 'JSON صالح ✓',
    'json-invalid': 'JSON غير صالح ✗',
    'json-copied': 'تم النسخ!',
    'fix-btn': 'إصلاح'
  },
  en: {
    title: 'Personal Assistant',
    subtitle: 'Smart tools to simplify your daily life',
    'tool-compressor': 'Compress Images',
    'tool-compressor-desc': 'Reduce your image sizes without losing quality',
    'tool-converter': 'Convert Format',
    'tool-converter-desc': 'Convert between different image formats',
    'tool-resizer': 'Resize Dimensions',
    'tool-resizer-desc': 'Adjust your image dimensions precisely',
    'tool-json': 'JSON Formatter',
    'tool-json-desc': 'Organize and beautify JSON data',
    'upload-title': 'Drop images here',
    'upload-subtitle': 'Or click to select',
    'quality-label': 'Compression Quality',
    'format-label': 'Output Format',
    'compress-btn': 'Compress Images',
    'preview-title': 'Preview Results',
    'download-all': 'Download All',
    loading: 'Compressing...',
    footer: 'Made with ❤️ to help you',
    file: 'File',
    original: 'Original',
    compressed: 'Compressed',
    saved: 'Saved',
    download: 'Download',
    'no-images': 'No images selected',
    'compression-complete': 'Compression complete!',
    'error-processing': 'Error processing',
    'supported-formats': 'Supported formats: JPG, PNG, WebP, GIF',
    'json-input-label': 'Enter JSON',
    'json-output-label': 'Result',
    'format-btn': 'Format',
    'minify-btn': 'Minify',
    'validate-btn': 'Validate',
    'copy-btn': 'Copy',
    'json-valid': 'Valid JSON ✓',
    'json-invalid': 'Invalid JSON ✗',
    'json-copied': 'Copied!',
    'fix-btn': 'Fix'
  }
};

let currentLang = 'ar';

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
  
  document.querySelectorAll('.lang-text').forEach(el => {
    el.textContent = lang === 'ar' ? 'EN' : 'عربي';
  });
  
  localStorage.setItem('preferred-lang', lang);
}

function t(key) {
  return translations[currentLang][key] || key;
}

function initLanguage() {
  const savedLang = localStorage.getItem('preferred-lang');
  const browserLang = navigator.language.startsWith('ar') ? 'ar' : 'en';
  const initialLang = savedLang || browserLang;
  setLanguage(initialLang);
}

document.addEventListener('DOMContentLoaded', initLanguage);
