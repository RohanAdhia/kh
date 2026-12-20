(() => {
  const stage = document.getElementById('colourStage');
  const nameEl = document.getElementById('colour-name');
  const hexEl = document.getElementById('hex-value');
  const indexEl = document.getElementById('colour-index');
  const keyEl = document.getElementById('key-indicator');
  const discoverButton = document.getElementById('discoverButton');
  const copyButton = document.getElementById('copyButton');
  const copyText = document.getElementById('copyText');
  const copyIcon = document.getElementById('copyIcon');
  const toast = document.getElementById('toast');
  const hint = document.getElementById('hint');

  let count = 0;
  let currentHex = '#E9E4DC';
  let toastTimer;

  let requestId = 0;
  const recentColours = [];

  // Primary colour source: DumbAPIs random colour endpoint (no API key).
  // If the service is unavailable, use cryptographically secure local randomness.
  function fallbackRandomHex() {
    const bytes = new Uint8Array(3);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 3; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return '#' + Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  async function fetchRandomColour() {
    try {
      const response = await fetch('https://dumbapis.com/color', {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      });
      if (!response.ok) throw new Error('Colour service unavailable');
      const data = await response.json();
      if (!data.hex || !/^#[0-9a-f]{6}$/i.test(data.hex)) throw new Error('Invalid colour response');
      return data.hex.toUpperCase();
    } catch (error) {
      console.warn('Using local secure random fallback:', error);
      return fallbackRandomHex();
    }
  }

  async function fetchColourName(hex) {
    try {
      const response = await fetch(`https://www.thecolorapi.com/id?hex=${encodeURIComponent(hex.slice(1))}`, {
        cache: 'no-store'
      });
      if (!response.ok) throw new Error('Name service unavailable');
      const data = await response.json();
      return data.name && data.name.value ? data.name.value : 'A new discovery';
    } catch (error) {
      return 'A new discovery';
    }
  }

  function readableText(hex) {
    const values = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255).map(v =>
      v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    const luminance = 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
    return luminance > 0.42 ? '#171714' : '#FFFFFF';
  }

  async function discover(keyLabel = 'TAP') {
    const thisRequest = ++requestId;
    discoverButton.disabled = true;
    discoverButton.classList.add('loading');
    const hex = await fetchRandomColour();
    const name = await fetchColourName(hex);
    // Ignore stale responses if the user generated another colour meanwhile.
    if (thisRequest !== requestId) return;

    currentHex = hex;
    count += 1;
    recentColours.unshift(hex);
    if (recentColours.length > 20) recentColours.pop();

    stage.style.backgroundColor = currentHex;
    stage.style.color = readableText(currentHex);
    nameEl.textContent = name;
    hexEl.textContent = currentHex;
    indexEl.textContent = `COLOUR No. ${String(count).padStart(3, '0')}`;
    keyEl.textContent = keyLabel.length > 5 ? keyLabel.slice(0, 5).toUpperCase() : keyLabel.toUpperCase();
    copyText.textContent = 'Copy HEX';
    copyIcon.textContent = '▢';
    copyButton.classList.remove('copied');
    hint.textContent = 'keep going — there are endless shades';
    stage.classList.remove('pop');
    void stage.offsetWidth;
    stage.classList.add('pop');
    discoverButton.disabled = false;
    discoverButton.classList.remove('loading');
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 1800);
  }

  async function copyHex() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(currentHex);
      } else {
        const input = document.createElement('textarea');
        input.value = currentHex;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
      }
      copyText.textContent = 'Copied!';
      copyIcon.textContent = '✓';
      copyButton.classList.add('copied');
      showToast(`${currentHex} copied to clipboard`);
    } catch (error) {
      showToast('Could not copy — please select the HEX code.');
    }
  }

  discoverButton.addEventListener('click', () => discover('TAP'));
  copyButton.addEventListener('click', copyHex);

  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    if (event.target.closest('button, a, input, textarea, select')) {
      if (event.key === ' ' || event.key === 'Enter') return;
    }
    if (event.key.length === 1 || event.key === 'Enter') {
      event.preventDefault();
      discover(event.key === ' ' ? 'SPACE' : event.key);
    }
  });

  discover('START');
})();
