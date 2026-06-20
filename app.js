// State Management
let qrState = {
  activeTab: 'text',
  colorDark: '#0f172a',
  colorLight: '#ffffff',
  margin: 4,
  errorLevel: 'H',
  logoImage: null,
  logoSizeScale: 0.20,
  history: []
};

// DOM Elements Reference (populated on DOMContentLoaded)
let elements;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  populateElements();
  setupEventListeners();
  loadHistory();
  
  // Set initial tab indicator position
  const activeTabBtn = document.querySelector('.tab-btn.active');
  if (activeTabBtn) {
    setTimeout(() => updateTabIndicator(activeTabBtn), 150);
  }
  
  // Update indicator on window resize
  window.addEventListener('resize', () => {
    const activeBtn = document.querySelector('.tab-btn.active');
    if (activeBtn) updateTabIndicator(activeBtn);
  });

  generateQRCode(false); // Initial render with default value
});

function populateElements() {
  elements = {
    tabBtns: document.querySelectorAll('.tab-btn'),
    forms: {
      text: document.getElementById('form-text'),
      wifi: document.getElementById('form-wifi'),
      email: document.getElementById('form-email'),
      sms: document.getElementById('form-sms'),
      phone: document.getElementById('form-phone')
    },
    inputs: {
      text: document.getElementById('input-text'),
      wifiSSID: document.getElementById('wifi-ssid'),
      wifiPassword: document.getElementById('wifi-password'),
      wifiEncryption: document.getElementById('wifi-encryption'),
      wifiHidden: document.getElementById('wifi-hidden'),
      emailTo: document.getElementById('email-to'),
      emailSubject: document.getElementById('email-subject'),
      emailBody: document.getElementById('email-body'),
      smsPhone: document.getElementById('sms-phone'),
      smsMessage: document.getElementById('sms-message'),
      phoneNumber: document.getElementById('phone-number'),
      colorDark: document.getElementById('color-dark'),
      colorDarkHex: document.getElementById('color-dark-hex'),
      colorLight: document.getElementById('color-light'),
      colorLightHex: document.getElementById('color-light-hex'),
      qrMargin: document.getElementById('qr-margin'),
      qrError: document.getElementById('qr-error'),
      logoFile: document.getElementById('logo-file'),
      logoSize: document.getElementById('logo-size')
    },
    valLabels: {
      margin: document.getElementById('val-margin'),
      error: document.getElementById('val-error'),
      logoSize: document.getElementById('val-logo-size'),
      charCount: document.querySelector('.char-count'),
      metaDensity: document.getElementById('meta-density')
    },
    accordionTriggers: {
      style: document.getElementById('btn-accordion-style'),
      logo: document.getElementById('btn-accordion-logo')
    },
    accordionContents: {
      style: document.getElementById('content-accordion-style'),
      logo: document.getElementById('content-accordion-logo')
    },
    logoDropzone: document.getElementById('logo-dropzone'),
    logoPreviewRow: document.getElementById('logo-preview-row'),
    logoImgPreview: document.getElementById('logo-img-preview'),
    btnRemoveLogo: document.getElementById('btn-remove-logo'),
    btnGenerate: document.getElementById('btn-generate'),
    canvas: document.getElementById('qr-canvas'),
    statusBadge: document.getElementById('qr-status-badge'),
    btnDownload: document.getElementById('btn-download-png'),
    btnCopy: document.getElementById('btn-copy-clipboard'),
    btnShare: document.getElementById('btn-share-qr'),
    historyContainer: document.getElementById('history-container'),
    btnClearHistory: document.getElementById('btn-clear-history'),
    togglePassword: document.querySelector('.toggle-password')
  };
}

// Tab Indicator updates (Framer Motion capsule style)
function updateTabIndicator(activeBtn) {
  const indicator = document.querySelector('.tab-indicator-pill');
  if (!indicator || !activeBtn) return;
  
  indicator.style.left = `${activeBtn.offsetLeft}px`;
  indicator.style.width = `${activeBtn.offsetWidth}px`;
  indicator.style.height = `${activeBtn.offsetHeight}px`;
}

// Event Listeners Configuration
function setupEventListeners() {
  // Tab Switching
  elements.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateTabIndicator(btn);
      
      const targetType = btn.getAttribute('data-type');
      qrState.activeTab = targetType;
      
      Object.keys(elements.forms).forEach(key => {
        if (key === targetType) {
          elements.forms[key].classList.add('active');
        } else {
          elements.forms[key].classList.remove('active');
        }
      });
      
      triggerLiveUpdate();
    });
  });

  // Toggle WiFi Password Visibility
  if (elements.togglePassword) {
    elements.togglePassword.addEventListener('click', () => {
      const type = elements.inputs.wifiPassword.type === 'password' ? 'text' : 'password';
      elements.inputs.wifiPassword.type = type;
      const icon = elements.togglePassword.querySelector('i');
      if (type === 'text') {
        icon.setAttribute('data-lucide', 'eye-off');
      } else {
        icon.setAttribute('data-lucide', 'eye');
      }
      lucide.createIcons();
    });
  }

  // Real-time Inputs Event Listeners for QR code update
  elements.inputs.text.addEventListener('input', (e) => {
    elements.valLabels.charCount.textContent = `${e.target.value.length} characters`;
    triggerLiveUpdate();
  });
  elements.inputs.wifiSSID.addEventListener('input', triggerLiveUpdate);
  elements.inputs.wifiPassword.addEventListener('input', triggerLiveUpdate);
  elements.inputs.wifiEncryption.addEventListener('change', triggerLiveUpdate);
  elements.inputs.wifiHidden.addEventListener('change', triggerLiveUpdate);
  elements.inputs.emailTo.addEventListener('input', triggerLiveUpdate);
  elements.inputs.emailSubject.addEventListener('input', triggerLiveUpdate);
  elements.inputs.emailBody.addEventListener('input', triggerLiveUpdate);
  elements.inputs.smsPhone.addEventListener('input', triggerLiveUpdate);
  elements.inputs.smsMessage.addEventListener('input', triggerLiveUpdate);
  elements.inputs.phoneNumber.addEventListener('input', triggerLiveUpdate);

  // Styling Customizations Input
  // Color Picker & Hex Code Sync
  elements.inputs.colorDark.addEventListener('input', (e) => {
    const color = e.target.value;
    elements.inputs.colorDarkHex.value = color.toUpperCase();
    qrState.colorDark = color;
    triggerLiveUpdate();
  });
  elements.inputs.colorDarkHex.addEventListener('input', (e) => {
    let color = e.target.value;
    if (color.startsWith('#') && color.length === 7) {
      elements.inputs.colorDark.value = color;
      qrState.colorDark = color;
      triggerLiveUpdate();
    }
  });

  elements.inputs.colorLight.addEventListener('input', (e) => {
    const color = e.target.value;
    elements.inputs.colorLightHex.value = color.toUpperCase();
    qrState.colorLight = color;
    triggerLiveUpdate();
  });
  elements.inputs.colorLightHex.addEventListener('input', (e) => {
    let color = e.target.value;
    if (color.startsWith('#') && color.length === 7) {
      elements.inputs.colorLight.value = color;
      qrState.colorLight = color;
      triggerLiveUpdate();
    }
  });

  // Presets Triggering
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const dark = btn.getAttribute('data-dark');
      const light = btn.getAttribute('data-light');
      
      elements.inputs.colorDark.value = dark;
      elements.inputs.colorDarkHex.value = dark.toUpperCase();
      qrState.colorDark = dark;
      
      elements.inputs.colorLight.value = light;
      elements.inputs.colorLightHex.value = light.toUpperCase();
      qrState.colorLight = light;
      
      triggerLiveUpdate();
    });
  });

  // Slider inputs
  elements.inputs.qrMargin.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    elements.valLabels.margin.textContent = val;
    qrState.margin = val;
    triggerLiveUpdate();
  });

  elements.inputs.qrError.addEventListener('change', (e) => {
    const val = e.target.value;
    const labelMap = {
      'L': 'Low (7%)',
      'M': 'Medium (15%)',
      'Q': 'Quartile (25%)',
      'H': 'High (30%) - Recommended for Logos'
    };
    elements.valLabels.error.textContent = labelMap[val];
    qrState.errorLevel = val;
    triggerLiveUpdate();
  });

  // Accordion Expand/Collapse Logic
  setupAccordion(elements.accordionTriggers.style, elements.accordionContents.style);
  setupAccordion(elements.accordionTriggers.logo, elements.accordionContents.logo);

  // Logo upload processing
  elements.inputs.logoFile.addEventListener('change', handleLogoUpload);
  elements.inputs.logoSize.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    elements.valLabels.logoSize.textContent = `${val}%`;
    qrState.logoSizeScale = val / 100;
    triggerLiveUpdate();
  });

  // Remove Logo Action
  elements.btnRemoveLogo.addEventListener('click', () => {
    qrState.logoImage = null;
    elements.inputs.logoFile.value = '';
    elements.logoPreviewRow.classList.add('hidden');
    triggerLiveUpdate();
  });

  // Drag & Drop for Logo
  const dropzone = elements.logoDropzone;
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    }, false);
  });
  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    }, false);
  });
  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
      elements.inputs.logoFile.files = files;
      handleLogoUpload({ target: { files: files } });
    }
  });

  // Action Buttons
  elements.btnGenerate.addEventListener('click', () => generateQRCode(true));
  elements.btnDownload.addEventListener('click', downloadPNG);
  elements.btnCopy.addEventListener('click', copyToClipboard);
  elements.btnShare.addEventListener('click', shareQRCode);
  elements.btnClearHistory.addEventListener('click', clearHistory);

  // 3D Card Hover Tilt Interaction (Framer-style spring)
  const card = elements.canvas.closest('.qr-card');
  if (card) {
    card.addEventListener('mousemove', (e) => {
      card.classList.add('is-hovered');
      
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = -(y - centerY) / 8; // Max ~15 degrees tilt
      const rotateY = (x - centerX) / 8;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04, 1.04, 1.04)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-hovered');
      card.style.transform = ''; // reset to original float
    });
  }
}

// Accordion helper
function setupAccordion(trigger, content) {
  trigger.addEventListener('click', () => {
    const isActive = trigger.classList.contains('active');
    
    // Collapse all first (optional, but clean)
    // For single open:
    /*
    Object.values(elements.accordionTriggers).forEach(t => t.classList.remove('active'));
    Object.values(elements.accordionContents).forEach(c => c.classList.remove('active'));
    */

    if (isActive) {
      trigger.classList.remove('active');
      content.classList.remove('active');
    } else {
      trigger.classList.add('active');
      content.classList.add('active');
    }
  });
}

// Logo upload handler
function handleLogoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      qrState.logoImage = img;
      elements.logoImgPreview.src = event.target.result;
      elements.logoPreviewRow.classList.remove('hidden');
      
      // Auto-set QR error correction to High for safety
      elements.inputs.qrError.value = 'H';
      elements.valLabels.error.textContent = 'High (30%) - Recommended for Logos';
      qrState.errorLevel = 'H';
      
      triggerLiveUpdate();
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

// Generate the properly formatted data payload based on selected type
function getPayload() {
  switch (qrState.activeTab) {
    case 'wifi':
      const ssid = elements.inputs.wifiSSID.value.trim() || 'Default WiFi';
      const pass = elements.inputs.wifiPassword.value;
      const encryption = elements.inputs.wifiEncryption.value;
      const hidden = elements.inputs.wifiHidden.checked ? 'true' : 'false';
      // Format: WIFI:S:SSID;T:WPA;P:PASSWORD;H:false;;
      return `WIFI:S:${escapeWifiString(ssid)};T:${encryption};P:${escapeWifiString(pass)};H:${hidden};;`;
      
    case 'email':
      const to = elements.inputs.emailTo.value.trim() || 'example@example.com';
      const subject = encodeURIComponent(elements.inputs.emailSubject.value.trim());
      const body = encodeURIComponent(elements.inputs.emailBody.value.trim());
      return `mailto:${to}?subject=${subject}&body=${body}`;
      
    case 'sms':
      const phone = elements.inputs.smsPhone.value.trim() || '+1234567890';
      const msg = encodeURIComponent(elements.inputs.smsMessage.value.trim());
      return `SMSTO:${phone}:${msg}`;
      
    case 'phone':
      const num = elements.inputs.phoneNumber.value.trim() || '+1234567890';
      return `tel:${num}`;
      
    case 'text':
    default:
      return elements.inputs.text.value.trim() || 'https://digitalheroesco.com';
  }
}

// Get user-friendly name for the payload
function getPayloadLabel() {
  switch (qrState.activeTab) {
    case 'wifi':
      return `WiFi: ${elements.inputs.wifiSSID.value.trim() || 'Default WiFi'}`;
    case 'email':
      return `Email: ${elements.inputs.emailTo.value.trim() || 'example@example.com'}`;
    case 'sms':
      return `SMS: ${elements.inputs.smsPhone.value.trim() || '+1234567890'}`;
    case 'phone':
      return `Phone: ${elements.inputs.phoneNumber.value.trim() || '+1234567890'}`;
    case 'text':
    default:
      const val = elements.inputs.text.value.trim() || 'https://digitalheroesco.com';
      return val.length > 30 ? val.substring(0, 27) + '...' : val;
  }
}

// WiFi escaping helper
function escapeWifiString(val) {
  if (!val) return '';
  return val.replace(/\\/g, '\\\\')
            .replace(/;/g, '\\;')
            .replace(/:/g, '\\:')
            .replace(/,/g, '\\,');
}

// Live update debounce timer
let liveUpdateTimeout;
function triggerLiveUpdate() {
  clearTimeout(liveUpdateTimeout);
  liveUpdateTimeout = setTimeout(() => {
    generateQRCode(false);
  }, 100);
}

// Core QR Code Generation
function generateQRCode(saveToHistoryFlag = false) {
  const payload = getPayload();
  const label = getPayloadLabel();
  
  // Calculate density details for UI
  const length = payload.length;
  elements.valLabels.metaDensity.textContent = length < 50 ? 'Low' : length < 150 ? 'Medium' : 'High';
  
  const options = {
    errorCorrectionLevel: qrState.errorLevel,
    margin: qrState.margin,
    scale: 10, // Rendering scale
    color: {
      dark: qrState.colorDark,
      light: qrState.colorLight
    },
    width: 1000 // High-res target size for clean downloads
  };

  // Check if QRCode library is loaded
  if (typeof QRCode === 'undefined') {
    console.error('QRCode library is not loaded yet');
    return;
  }

  // Draw QR code to canvas
  QRCode.toCanvas(elements.canvas, payload, options, (err) => {
    if (err) {
      console.error(err);
      elements.statusBadge.textContent = 'Error';
      elements.statusBadge.className = 'badge error';
      return;
    }

    elements.statusBadge.textContent = 'Scannable';
    elements.statusBadge.className = 'badge';

    // Draw logo if uploaded
    if (qrState.logoImage) {
      drawLogoOnCanvas();
    }

    // Save to history list if requested (e.g. click generate button explicitly)
    if (saveToHistoryFlag) {
      addHistoryItem(payload, label);
    }
  });
}

// Draw custom logo on the high-res canvas
function drawLogoOnCanvas() {
  const canvas = elements.canvas;
  const ctx = canvas.getContext('2d');
  const logo = qrState.logoImage;
  
  // Calculate dimensions
  const qrWidth = canvas.width;
  const qrHeight = canvas.height;
  
  // Scale logo size based on user selection
  const logoWidth = qrWidth * qrState.logoStateSize(qrState.logoSizeScale);
  const logoHeight = logoWidth * (logo.height / logo.width); // Maintain aspect ratio
  
  const x = (qrWidth - logoWidth) / 2;
  const y = (qrHeight - logoHeight) / 2;
  
  // Draw a background box behind the logo to block out QR dots
  // Round rect logic
  const padding = logoWidth * 0.15;
  const boxX = x - padding;
  const boxY = y - padding;
  const boxWidth = logoWidth + (padding * 2);
  const boxHeight = logoHeight + (padding * 2);
  const radius = boxWidth * 0.15; // Smooth rounded corners
  
  ctx.fillStyle = qrState.colorLight;
  
  ctx.beginPath();
  ctx.moveTo(boxX + radius, boxY);
  ctx.lineTo(boxX + boxWidth - radius, boxY);
  ctx.quadraticCurveTo(boxX + boxWidth, boxY, boxX + boxWidth, boxY + radius);
  ctx.lineTo(boxX + boxWidth, boxY + boxHeight - radius);
  ctx.quadraticCurveTo(boxX + boxWidth, boxY + boxHeight, boxX + boxWidth - radius, boxY + boxHeight);
  ctx.lineTo(boxX + radius, boxY + boxHeight);
  ctx.quadraticCurveTo(boxX, boxY + boxHeight, boxX, boxY + boxHeight - radius);
  ctx.lineTo(boxX, boxY + radius);
  ctx.quadraticCurveTo(boxX, boxY, boxX + radius, boxY);
  ctx.closePath();
  ctx.fill();
  
  // Draw logo image inside
  ctx.drawImage(logo, x, y, logoWidth, logoHeight);
}

// Logo size limiter/helper
qrState.logoStateSize = (scale) => {
  // Clamp between 0.1 and 0.3
  return Math.min(Math.max(scale, 0.1), 0.3);
};

// Download Canvas as PNG
function downloadPNG() {
  const dataUrl = elements.canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `qr-hero-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Copy Image to Clipboard
function copyToClipboard() {
  elements.canvas.toBlob(blob => {
    if (!blob) {
      alert('Unable to copy QR code image.');
      return;
    }
    
    try {
      const item = new ClipboardItem({ 'image/png': blob });
      navigator.clipboard.write([item]).then(() => {
        showTemporaryButtonText(elements.btnCopy, '<i class="inline-icon" data-lucide="check"></i> Copied!');
      }).catch(err => {
        console.error('Clipboard write error: ', err);
        fallbackCopyToClipboard();
      });
    } catch (e) {
      console.error('ClipboardItem exception: ', e);
      fallbackCopyToClipboard();
    }
  }, 'image/png');
}

// Fallback for copy action
function fallbackCopyToClipboard() {
  alert('Your browser does not support copying canvas images directly. Please use the Download PNG button or right click / hold the QR image to copy.');
}

// Share QR code using Web Share API
function shareQRCode() {
  elements.canvas.toBlob(blob => {
    if (!blob) return;
    
    const file = new File([blob], 'qr-hero.png', { type: 'image/png' });
    
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({
        files: [file],
        title: 'QR Code from QR Hero',
        text: 'Scannable QR Code generated using QR Hero'
      }).then(() => {
        console.log('Share successful');
      }).catch(err => {
        if (err.name !== 'AbortError') {
          console.error('Share error: ', err);
        }
      });
    } else {
      // Fallback share url
      const textUrl = getPayload();
      if (navigator.share) {
        navigator.share({
          title: 'QR Code Data',
          text: textUrl
        });
      } else {
        alert('Web Share API is not supported on this browser. Copy the URL or download the QR code PNG directly.');
      }
    }
  }, 'image/png');
}

// Show feedback on buttons
function showTemporaryButtonText(btnElement, textMarkup) {
  const originalHTML = btnElement.innerHTML;
  btnElement.innerHTML = textMarkup;
  lucide.createIcons();
  
  setTimeout(() => {
    btnElement.innerHTML = originalHTML;
    lucide.createIcons();
  }, 2000);
}

// Local Storage History Operations
function loadHistory() {
  const stored = localStorage.getItem('qr_hero_history');
  if (stored) {
    try {
      qrState.history = JSON.parse(stored);
      renderHistory();
    } catch (e) {
      qrState.history = [];
    }
  }
}

function saveHistory() {
  localStorage.setItem('qr_hero_history', JSON.stringify(qrState.history));
}

function addHistoryItem(payload, label) {
  // Prevent duplicate consecutive entries
  if (qrState.history.length > 0 && qrState.history[0].payload === payload) {
    return;
  }

  // Create thumbnail data URL
  // We make a smaller thumbnail scale for performance
  const thumbCanvas = document.createElement('canvas');
  const thumbSize = 96;
  thumbCanvas.width = thumbSize;
  thumbCanvas.height = thumbSize;
  
  QRCode.toCanvas(thumbCanvas, payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    color: {
      dark: qrState.colorDark,
      light: qrState.colorLight
    }
  }, (err) => {
    if (err) return;
    
    const newItem = {
      id: Date.now().toString(),
      payload: payload,
      label: label,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      thumbnail: thumbCanvas.toDataURL('image/png'),
      tab: qrState.activeTab,
      colors: {
        dark: qrState.colorDark,
        light: qrState.colorLight
      }
    };
    
    // Add to top of stack, limit to 10 entries
    qrState.history.unshift(newItem);
    if (qrState.history.length > 10) {
      qrState.history.pop();
    }
    
    saveHistory();
    renderHistory();
  });
}

function renderHistory() {
  const container = elements.historyContainer;
  container.innerHTML = '';
  
  if (qrState.history.length === 0) {
    container.innerHTML = `
      <div class="empty-history">
        <i data-lucide="history" class="empty-icon"></i>
        <p>Your generated QR codes will appear here for quick access</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }
  
  qrState.history.forEach(item => {
    const card = document.createElement('div');
    card.className = 'history-item-card';
    card.setAttribute('data-id', item.id);
    
    card.innerHTML = `
      <div class="history-item-thumbnail">
        <img src="${item.thumbnail}" alt="QR Thumbnail">
      </div>
      <div class="history-item-details">
        <h3 class="history-item-title">${item.label}</h3>
        <p class="history-item-subtitle">${item.timestamp} • ${item.tab.toUpperCase()}</p>
      </div>
      <button class="history-item-delete" title="Delete from history">
        <i data-lucide="trash-2"></i>
      </button>
    `;
    
    // Click on card to reload details
    card.addEventListener('click', (e) => {
      if (e.target.closest('.history-item-delete')) return; // Ignore if delete clicked
      loadHistoryItem(item);
    });
    
    // Delete item click
    card.querySelector('.history-item-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(item.id);
    });
    
    container.appendChild(card);
  });
  
  lucide.createIcons();
}

function loadHistoryItem(item) {
  // Set tab
  qrState.activeTab = item.tab;
  let activeBtn;
  elements.tabBtns.forEach(btn => {
    if (btn.getAttribute('data-type') === item.tab) {
      btn.classList.add('active');
      activeBtn = btn;
    } else {
      btn.classList.remove('active');
    }
  });
  updateTabIndicator(activeBtn);
  
  // Show active form
  Object.keys(elements.forms).forEach(key => {
    if (key === item.tab) {
      elements.forms[key].classList.add('active');
    } else {
      elements.forms[key].classList.remove('active');
    }
  });
  
  // Restore form content based on tab type
  if (item.tab === 'text') {
    elements.inputs.text.value = item.payload;
    elements.valLabels.charCount.textContent = `${item.payload.length} characters`;
  } else if (item.tab === 'wifi') {
    // Attempt parse of WIFI string: WIFI:S:SSID;T:WPA;P:PASSWORD;H:false;;
    const matchSSID = item.payload.match(/S:([^;]+);/);
    const matchPass = item.payload.match(/P:([^;]*);/);
    const matchEncryption = item.payload.match(/T:([^;]+);/);
    const matchHidden = item.payload.match(/H:([^;]+);/);
    
    elements.inputs.wifiSSID.value = matchSSID ? unescapeWifiString(matchSSID[1]) : '';
    elements.inputs.wifiPassword.value = matchPass ? unescapeWifiString(matchPass[1]) : '';
    elements.inputs.wifiEncryption.value = matchEncryption ? matchEncryption[1] : 'WPA';
    elements.inputs.wifiHidden.checked = matchHidden ? matchHidden[1] === 'true' : false;
  } else if (item.tab === 'email') {
    // Format: mailto:to?subject=sub&body=body or mailto:to
    const hasParams = item.payload.includes('?');
    const to = hasParams ? item.payload.substring(7, item.payload.indexOf('?')) : item.payload.substring(7);
    const matchSubject = item.payload.match(/subject=([^&]+)/);
    const matchBody = item.payload.match(/body=([^&]+)/);
    
    elements.inputs.emailTo.value = to;
    elements.inputs.emailSubject.value = matchSubject ? decodeURIComponent(matchSubject[1]) : '';
    elements.inputs.emailBody.value = matchBody ? decodeURIComponent(matchBody[1]) : '';
  } else if (item.tab === 'sms') {
    // Format: SMSTO:phone:msg or SMSTO:phone
    const parts = item.payload.split(':');
    if (parts.length >= 2) {
      elements.inputs.smsPhone.value = parts[1];
      elements.inputs.smsMessage.value = parts.length >= 3 ? decodeURIComponent(parts.slice(2).join(':')) : '';
    } else {
      elements.inputs.smsPhone.value = '';
      elements.inputs.smsMessage.value = '';
    }
  } else if (item.tab === 'phone') {
    // Format: tel:phone
    elements.inputs.phoneNumber.value = item.payload.startsWith('tel:') ? item.payload.substring(4) : '';
  }
  
  // Restore colors
  if (item.colors) {
    elements.inputs.colorDark.value = item.colors.dark;
    elements.inputs.colorDarkHex.value = item.colors.dark.toUpperCase();
    qrState.colorDark = item.colors.dark;
    
    elements.inputs.colorLight.value = item.colors.light;
    elements.inputs.colorLightHex.value = item.colors.light.toUpperCase();
    qrState.colorLight = item.colors.light;
  }
  
  generateQRCode(false);
}

function unescapeWifiString(val) {
  if (!val) return '';
  return val.replace(/\\\\/g, '\\')
            .replace(/\\;/g, ';')
            .replace(/\\:/g, ':')
            .replace(/\\,/g, ',');
}

function deleteHistoryItem(id) {
  qrState.history = qrState.history.filter(item => item.id !== id);
  saveHistory();
  renderHistory();
}

function clearHistory() {
  if (confirm('Are you sure you want to clear your QR code history?')) {
    qrState.history = [];
    saveHistory();
    renderHistory();
  }
}
