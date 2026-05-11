document.addEventListener('DOMContentLoaded', () => {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');
  const controls = document.getElementById('controls');
  const previewSection = document.getElementById('previewSection');
  const previewGrid = document.getElementById('previewGrid');
  const loadingOverlay = document.getElementById('loadingOverlay');
  const progressFill = document.getElementById('progressFill');
  const compressBtn = document.getElementById('compressBtn');
  const qualitySlider = document.getElementById('qualitySlider');
  const qualityValue = document.getElementById('qualityValue');
  const formatBtns = document.querySelectorAll('.format-btn');
  const downloadAllBtn = document.getElementById('downloadAllBtn');
  const langToggle = document.getElementById('langToggle');
  const toolCards = document.querySelectorAll('.tool-card');
  
  const jsonInput = document.getElementById('jsonInput');
  const jsonOutput = document.getElementById('jsonOutput');
  const jsonStatus = document.getElementById('jsonStatus');
  const formatJsonBtn = document.getElementById('formatJsonBtn');
  const minifyJsonBtn = document.getElementById('minifyJsonBtn');
  const validateJsonBtn = document.getElementById('validateJsonBtn');
  const copyJsonBtn = document.getElementById('copyJsonBtn');
  const fixJsonBtn = document.getElementById('fixJsonBtn');
  
  let currentFiles = [];
  let compressor = new ImageCompressor();
  let selectedFormat = 'jpeg';
  let compressedImages = [];
  let currentTool = 'compressor';
  
  function switchTool(toolName) {
    currentTool = toolName;
    toolCards.forEach(card => {
      card.classList.remove('active');
      if (card.dataset.tool === toolName) card.classList.add('active');
    });
    document.querySelectorAll('.tool-interface').forEach(section => section.style.display = 'none');
    document.getElementById(toolName + '-tool').style.display = 'block';
  }
  
  toolCards.forEach(card => {
    if (!card.classList.contains('disabled')) {
      card.addEventListener('click', () => switchTool(card.dataset.tool));
    }
  });
  
  langToggle.addEventListener('click', () => setLanguage(currentLang === 'ar' ? 'en' : 'ar'));
  
  // Fix JavaScript Object Notation (unquoted keys) to proper JSON
  function fixJSON(input) {
    // Match unquoted keys (letters, numbers, underscores, Arabic chars)
    return input.replace(/([{,]\s*)([a-zA-Z_\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF][a-zA-Z0-9_\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]*)\s*:/g, '$1"$2":');
  }
  
  function formatJSON() {
    try {
      const input = jsonInput.value.trim();
      if (!input) { jsonOutput.textContent = ''; jsonStatus.textContent = ''; jsonStatus.className = 'json-status'; return; }
      let fixed = fixJSON(input);
      const parsed = JSON.parse(fixed);
      jsonOutput.textContent = JSON.stringify(parsed, null, 2);
      jsonStatus.textContent = t('json-valid');
      jsonStatus.className = 'json-status valid';
    } catch (e) { jsonStatus.textContent = t('json-invalid'); jsonStatus.className = 'json-status invalid'; }
  }
  
  function minifyJSON() {
    try {
      const input = jsonInput.value.trim();
      if (!input) { jsonOutput.textContent = ''; jsonStatus.textContent = ''; jsonStatus.className = 'json-status'; return; }
      let fixed = fixJSON(input);
      const parsed = JSON.parse(fixed);
      jsonOutput.textContent = JSON.stringify(parsed);
      jsonStatus.textContent = t('json-valid');
      jsonStatus.className = 'json-status valid';
    } catch (e) { jsonStatus.textContent = t('json-invalid'); jsonStatus.className = 'json-status invalid'; }
  }
  
  function validateJSON() {
    try {
      const input = jsonInput.value.trim();
      if (!input) { jsonStatus.textContent = ''; jsonStatus.className = 'json-status'; return; }
      let fixed = fixJSON(input);
      JSON.parse(fixed);
      jsonStatus.textContent = t('json-valid');
      jsonStatus.className = 'json-status valid';
    } catch (e) { jsonStatus.textContent = t('json-invalid'); jsonStatus.className = 'json-status invalid'; }
  }
  
  function copyJSON() {
    const output = jsonOutput.textContent;
    if (!output) return;
    navigator.clipboard.writeText(output).then(() => {
      copyJsonBtn.classList.add('copied');
      copyJsonBtn.querySelector('span').textContent = t('json-copied');
      setTimeout(() => {
        copyJsonBtn.classList.remove('copied');
        copyJsonBtn.querySelector('span').textContent = t('copy-btn');
      }, 2000);
    });
  }
  
  if (formatJsonBtn) formatJsonBtn.addEventListener('click', formatJSON);
  if (minifyJsonBtn) minifyJsonBtn.addEventListener('click', minifyJSON);
  if (validateJsonBtn) validateJsonBtn.addEventListener('click', validateJSON);
  if (copyJsonBtn) copyJsonBtn.addEventListener('click', copyJSON);
  if (jsonInput) {
    jsonInput.addEventListener('input', () => {
      if (!jsonInput.value.trim()) { jsonOutput.textContent = ''; jsonStatus.textContent = ''; jsonStatus.className = 'json-status'; }
    });
  }
  
  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
  dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); handleFiles(e.dataTransfer.files); });
  fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
  
  function handleFiles(files) {
    currentFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (currentFiles.length > 0) { controls.style.display = 'grid'; previewSection.style.display = 'none'; compressedImages = []; }
  }
  
  qualitySlider.addEventListener('input', (e) => { qualityValue.textContent = e.target.value + '%'; compressor.setQuality(e.target.value / 100); });
  
  formatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      formatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedFormat = btn.dataset.format;
      compressor.setFormat(selectedFormat);
    });
  });
  
  compressBtn.addEventListener('click', async () => {
    if (currentFiles.length === 0) return;
    loadingOverlay.style.display = 'flex';
    progressFill.style.width = '0%';
    const results = await compressor.compressMultiple(currentFiles, (progress) => { progressFill.style.width = (progress * 100) + '%'; });
    loadingOverlay.style.display = 'none';
    displayResults(results);
  });
  
  function displayResults(results) {
    previewSection.style.display = 'block';
    previewGrid.innerHTML = '';
    compressedImages = [];
    results.forEach((result, index) => {
      if (result.error) {
        const card = document.createElement('div');
        card.className = 'preview-card';
        card.innerHTML = '<div class="preview-info"><h4>' + result.fileName + '</h4><p style="color: var(--error);">' + t('error-processing') + '</p></div>';
        previewGrid.appendChild(card);
        return;
      }
      const compressedUrl = URL.createObjectURL(result.blob);
      const savedPercent = Math.round((1 - result.compressedSize / result.originalSize) * 100);
      const originalName = currentFiles[index].name;
      const ext = selectedFormat === 'jpeg' ? 'jpg' : selectedFormat;
      const baseName = originalName.replace(/\.[^/.]+$/, '');
      const newFileName = baseName + '_compressed.' + ext;
      compressedImages.push({ blob: result.blob, filename: newFileName });
      const card = document.createElement('div');
      card.className = 'preview-card';
      card.innerHTML = '<div class="preview-image"><img src="' + compressedUrl + '" alt="' + currentFiles[index].name + '"></div><div class="preview-info"><h4>' + currentFiles[index].name + '</h4><div class="stats"><span class="stat"><span class="stat-icon">📁</span>' + t('original') + ': ' + formatFileSize(result.originalSize) + '</span><span class="stat"><span class="stat-icon">📦</span>' + t('compressed') + ': ' + formatFileSize(result.compressedSize) + '</span><span class="stat saved"><span class="stat-icon">✨</span>' + t('saved') + ': ' + (savedPercent > 0 ? savedPercent + '%' : '-') + '</span></div><button class="download-btn" data-index="' + (compressedImages.length - 1) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' + t('download') + '</button></div>';
      previewGrid.appendChild(card);
    });
    document.querySelectorAll('.download-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        createDownloadLink(compressedImages[index].blob, compressedImages[index].filename);
      });
    });
  }
  
  downloadAllBtn.addEventListener('click', () => {
    compressedImages.forEach((image, index) => setTimeout(() => createDownloadLink(image.blob, image.filename), index * 200));
  });
});
