// Minimal, modern SPA logic for encryption/decryption/hashing
const els = {
  algorithm: document.getElementById('algorithm'),
  mode: document.getElementById('mode'),
  passphraseGroup: document.getElementById('aesGroup'),
  caesarGroup: document.getElementById('caesarGroup'),
  shift: document.getElementById('shift'),
  passphrase: document.getElementById('passphrase'),
  input: document.getElementById('input'),
  output: document.getElementById('output'),
  runBtn: document.getElementById('runBtn'),
  copyBtn: document.getElementById('copyBtn'),
  clearBtn: document.getElementById('clearBtn'),
  message: document.getElementById('message'),
};

function setMessage(msg, isError=false) {
  els.message.textContent = msg || '';
  els.message.style.color = isError ? '#ff8c8c' : 'var(--muted)';
}

function showConditionals() {
  const algo = els.algorithm.value;
  // Toggle optional inputs by algorithm
  if (algo === 'aes') {
    els.passphraseGroup.classList.add('show');
  } else {
    els.passphraseGroup.classList.remove('show');
  }

  if (algo === 'caesar') {
    els.caesarGroup.classList.add('show');
  } else {
    els.caesarGroup.classList.remove('show');
  }

  // Disable decrypt mode for hash
  if (algo === 'sha256') {
    els.mode.value = 'encrypt';
    els.mode.disabled = true;
  } else {
    els.mode.disabled = false;
  }
}

els.algorithm.addEventListener('change', showConditionals);

// --- Helpers ---
function caesarShift(str, shift) {
  const a = 'a'.charCodeAt(0), z = 'z'.charCodeAt(0);
  const A = 'A'.charCodeAt(0), Z = 'Z'.charCodeAt(0);
  const n = 26;
  const s = ((shift % n) + n) % n; // normalize
  return Array.from(str).map(ch => {
    const code = ch.charCodeAt(0);
    if (code >= a && code <= z) {
      return String.fromCharCode(((code - a + s) % n) + a);
    } else if (code >= A && code <= Z) {
      return String.fromCharCode(((code - A + s) % n) + A);
    }
    return ch;
  }).join('');
}

function base64EncodeUtf8(str) {
  const wordArray = CryptoJS.enc.Utf8.parse(str);
  return CryptoJS.enc.Base64.stringify(wordArray);
}
function base64DecodeUtf8(b64) {
  try {
    const wordArray = CryptoJS.enc.Base64.parse(b64);
    const utf8 = CryptoJS.enc.Utf8.stringify(wordArray);
    return utf8;
  } catch (e) {
    throw new Error('Invalid Base64 input.');
  }
}

// --- Core runner ---
function run() {
  const algo = els.algorithm.value;
  const mode = els.mode.value;
  const text = els.input.value;

  // Basic validation
  if (!algo) {
    setMessage('Please select an algorithm.', true);
    return;
  }
  if (!text) {
    setMessage('Input text cannot be empty.', true);
    return;
  }

  try {
    let result = '';

    if (algo === 'sha256') {
      // One-way hash
      const hash = CryptoJS.SHA256(text).toString(CryptoJS.enc.Hex);
      result = hash;
      setMessage('SHA‑256 hash generated.');
    }

    if (algo === 'caesar') {
      const shiftVal = parseInt(els.shift.value, 10);
      if (Number.isNaN(shiftVal) || shiftVal < -25 || shiftVal > 25) {
        setMessage('Shift must be between -25 and 25.', true);
        return;
      }
      if (mode === 'encrypt') {
        result = caesarShift(text, shiftVal);
      } else {
        result = caesarShift(text, -shiftVal);
      }
      setMessage('Caesar cipher complete.');
    }

    if (algo === 'base64') {
      if (mode === 'encrypt') {
        result = base64EncodeUtf8(text);
        setMessage('Base64 encoded.');
      } else {
        result = base64DecodeUtf8(text);
        setMessage('Base64 decoded.');
      }
    }

    if (algo === 'aes') {
      const pass = els.passphrase.value;
      if (!pass) {
        setMessage('Passphrase is required for AES.', true);
        return;
      }
      if (mode === 'encrypt') {
        // CryptoJS will generate salt/IV internally when using passphrase form
        result = CryptoJS.AES.encrypt(text, pass).toString();
        setMessage('AES encryption complete.');
      } else {
        const bytes = CryptoJS.AES.decrypt(text, pass);
        const plaintext = CryptoJS.enc.Utf8.stringify(bytes);
        if (!plaintext) throw new Error('Wrong passphrase or corrupted ciphertext.');
        result = plaintext;
        setMessage('AES decryption complete.');
      }
    }

    els.output.value = result;
  } catch (err) {
    console.error(err);
    setMessage(err.message || 'An error occurred.', true);
  }
}

els.runBtn.addEventListener('click', run);

els.copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(els.output.value || '');
    setMessage('Output copied to clipboard.');
  } catch {
    setMessage('Copy failed. Select output and press Ctrl/Cmd+C.', true);
  }
});

els.clearBtn.addEventListener('click', () => {
  els.input.value = '';
  els.output.value = '';
  setMessage('Cleared.');
});

// Initial setup
showConditionals();
