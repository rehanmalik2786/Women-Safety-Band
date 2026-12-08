/* ============================================
   WOMEN SAFETY BAND — Constants & Initial Data
   ============================================ */

const { useState, useEffect, useRef } = React;
const h = React.createElement;

const INITIAL_CONTACTS = [
  { id: 1, name: 'Mom',               phone: '+91 98765 43210', sms: true,  call: true,  notif: true  },
  { id: 2, name: 'Sister Zara',       phone: '+91 87654 32109', sms: true,  call: false, notif: true  },
  { id: 3, name: 'Best Friend Priya', phone: '+91 76543 21098', sms: false, call: true,  notif: true  },
];

const INITIAL_HISTORY = [
  { id: 1, ts: '2025-04-09 22:14', lat: 26.9124, lng: 75.7873, status: 'resolved', duration: '4m 32s', loc: 'Vaishali Nagar, Jaipur' },
  { id: 2, ts: '2025-04-07 19:45', lat: 26.8505, lng: 75.8026, status: 'resolved', duration: '2m 10s', loc: 'Malviya Nagar, Jaipur'  },
  { id: 3, ts: '2025-04-02 23:01', lat: 26.9195, lng: 75.8201, status: 'resolved', duration: '6m 55s', loc: 'Raja Park, Jaipur'      },
];

/* ─────────────────────────────────────────────
   WARNING SPEECH
   Played from phone speaker when SOS activates.
   Loops until emergency is ended.
───────────────────────────────────────────── */
const SPEECH = {
  en: "Let the girl go. Your location, audio, and video have been sent to her parents, who can see you live, and also to the police. It would be better for you to let her go, or the police will arrest you.",
  hi: "लड़की को छोड़ दो। तुम्हारी लोकेशन, ऑडियो और वीडियो उसके माता-पिता को भेज दिए गए हैं, जो तुम्हें लाइव देख सकते हैं, और पुलिस को भी। बेहतर होगा कि तुम उसे जाने दो, वरना पुलिस तुम्हें गिरफ्तार कर लेगी।",
};

// Preload voices as soon as browser initializes
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

function getBestVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  if (!voices || !voices.length) return null;

  if (lang === 'hi') {
    return (
      voices.find(v => v.lang.toLowerCase() === 'hi-in' && v.name.includes('Swara')) ||
      voices.find(v => v.lang.toLowerCase() === 'hi-in' && v.name.includes('Madhur')) ||
      voices.find(v => v.lang.toLowerCase().includes('hi')) ||
      voices.find(v => v.name.toLowerCase().includes('hindi') || v.name.includes('Hemant') || v.name.includes('Kalpana')) ||
      null
    );
  }

  return (
    voices.find(v => v.lang.toLowerCase() === 'en-in') ||
    voices.find(v => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

function playSpeech(lang, opts = {}) {
  if (!window.speechSynthesis) return;
  const loop = opts.loop !== false;
  const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;

  window._speechActive = true;
  window.speechSynthesis.cancel();

  const speakNow = () => {
    if (!window._speechActive) return;

    const text  = SPEECH[lang] || SPEECH.en;
    const utter = new SpeechSynthesisUtterance(text);
    const voice = getBestVoice(lang);

    if (voice) {
      utter.voice = voice;
      utter.lang  = voice.lang;
    } else {
      utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    }

    utter.rate   = 0.92;
    utter.pitch  = 1.05;
    utter.volume = 1;

    window._currentUtterance = utter;

    utter.onend = () => {
      window._currentUtterance = null;
      if (loop && window._speechActive) {
        setTimeout(() => playSpeech(lang, { ...opts, loop: true }), 1000);
        return;
      }
      window._speechActive = false;
      if (onComplete) onComplete();
    };

    utter.onerror = (e) => {
      window._currentUtterance = null;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      window._speechActive = false;
      if (onComplete) onComplete();
    };

    setTimeout(() => {
      if (window._speechActive) {
        window.speechSynthesis.speak(utter);
      }
    }, 60);
  };

  if (window.speechSynthesis.getVoices().length === 0) {
    const handler = () => {
      window.speechSynthesis.onvoiceschanged = null;
      speakNow();
    };
    window.speechSynthesis.onvoiceschanged = handler;
    setTimeout(() => {
      if (window.speechSynthesis.onvoiceschanged === handler) {
        window.speechSynthesis.onvoiceschanged = null;
        speakNow();
      }
    }, 400);
  } else {
    speakNow();
  }
}

function stopSpeech() {
  window._speechActive = false;
  window._currentUtterance = null;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

/* Helper */
function fmtTimer(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}





