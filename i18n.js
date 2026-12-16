/* Marveldle - i18n (Spanish by default, English toggle). No modules: runs over file:// */
(function (global) {
  'use strict';

  var DICT = {
    es: {
      pageTitle: 'Marveldle - Adivina el personaje del MCU',
      logoAlt: 'Marveldle',
      settings: 'Ajustes',
      switchLang: 'Cambiar idioma',
      langName: 'Español',
      modesNav: 'Modos de juego',

      modeClassic: 'Clásico',
      modeQuote: 'Frase',
      modeWeapon: 'Arma',
      modeEmoji: 'Emoji',
      modeInfinite: 'Modo infinito',
      modeClassicDesc: 'Compara pistas con cada intento',
      modeQuoteDesc: 'Adivina con frases del MCU',
      modeWeaponDesc: 'Adivina por su arma o poder',
      modeEmojiDesc: 'Adivina con un conjunto de emojis',
      infiniteOn: 'Modo infinito activado',
      infiniteOff: 'Modo diario',
      newGame: 'Nueva partida',

      statistics: 'Estadísticas',
      streak: 'Racha',
      history: 'Historial',
      help: 'Ayuda',
      close: 'Cerrar',

      promptTitle: '¡Adivina el personaje de Marvel de hoy!',
      promptSub: 'Escribe cualquier personaje para empezar.',
      promptTitleInfinite: '¡Adivina el personaje de Marvel!',
      promptSubInfinite: 'Partidas ilimitadas: pulsa «Nueva partida» cuando quieras.',
      promptQuoteTitle: '¿Quién dijo esta frase?',
      promptWeaponTitle: '¿Quién usa esta arma o poder?',
      promptEmojiTitle: '¿Qué personaje representan estos emojis?',
      promptQuoteSub: 'Escribe un personaje para intentarlo.',
      promptWeaponSub: 'Escribe un personaje para intentarlo.',
      promptEmojiSub: 'Escribe un personaje para intentarlo.',
      placeholder: 'Escribe el nombre del personaje...',
      submit: 'Adivinar',
      noResults: 'Ningún personaje encontrado',
      guessedCount: '{n} personas ya lo adivinaron',
      yesterdayWas: 'El personaje de ayer fue',
      attemptN: 'Intento #{n}',

      attrCharacter: 'Personaje',
      attrGender: 'Género',
      attrSpecies: 'Especie',
      attrAlignment: 'Alineamiento',
      attrWeapon: 'Arma / Poder',
      attrAffiliation: 'Afiliación',
      attrFirstMovie: 'Primera película',
      guessLabel: 'Intento',
      resultLabel: 'Resultado',
      laterArrow: 'El personaje aparece en una película posterior',
      earlierArrow: 'El personaje aparece en una película anterior',

      victory: '¡VICTORIA!',
      youGuessed: 'Adivinaste',
      youAreNth: 'Eres el {n} que descubrió al personaje de hoy',
      youAreNthInfinite: '¡Lo has descubierto en modo infinito!',
      attemptsCount: 'Número de intentos:',
      nextChar: 'Próximo personaje en',
      timezoneNote: 'Zona horaria: tu hora local',
      nextMode: 'Siguiente modo:',
      allDone: '¡Has completado todos los modos de hoy!',
      goClassic: 'Volver al modo Clásico',
      copy: 'COPIA',
      share: 'COMPARTIR',
      copied: '¡COPIADO!',
      shareFailed: 'No se pudo copiar',

      shareFound: 'He encontrado el personaje de #Marveldle #{n} en modo {mode} en {tries} intentos',
      shareFoundInfinite: 'He encontrado un personaje en el modo infinito de #Marveldle en modo {mode} en {tries} intentos',
      shareMore: 'más',

      helpTitle: 'Cómo jugar',
      helpIntro: 'Adivina el personaje del Universo Cinematográfico de Marvel (Fases 1–3). Cada intento revela pistas:',
      helpGreen: 'Verde: coincide exactamente.',
      helpOrange: 'Naranja: coincidencia parcial (comparten algún valor).',
      helpRed: 'Rojo: no coincide.',
      helpArrow: 'Las flechas ▲ / ▼ indican si la primera película del personaje es posterior o anterior en el orden de estreno del MCU.',
      helpModes: 'Hay cuatro modos: Clásico, Frase, Arma y Emoji. Cada día hay un personaje nuevo en cada modo. El modo infinito permite jugar sin límites.',

      statsTitle: 'Estadísticas',
      statPlayed: 'Partidas ganadas',
      statAvg: 'Media de intentos',
      statStreak: 'Racha actual',
      statMax: 'Mejor racha',
      statByMode: 'Victorias por modo',

      historyTitle: 'Historial',
      historyEmpty: 'Todavía no has ganado ninguna partida diaria.',
      historyTries: 'intentos',

      settingsTitle: 'Ajustes',
      settingsLanguage: 'Idioma',
      settingsAnimations: 'Animaciones de revelado',
      settingsReset: 'Borrar progreso',
      settingsResetConfirm: '¿Seguro que quieres borrar todo tu progreso, racha e historial?',
      settingsResetDone: 'Progreso borrado',
      on: 'Sí',
      off: 'No',

      moreGames: 'Marvel Cinematic Universe · Fases 1–3',
      footer: 'Creador S3Marc',
      imgFallback: 'Imagen no disponible'
    },

    en: {
      pageTitle: 'Marveldle - Guess the MCU character',
      logoAlt: 'Marveldle',
      settings: 'Settings',
      switchLang: 'Switch language',
      langName: 'English',
      modesNav: 'Game modes',

      modeClassic: 'Classic',
      modeQuote: 'Quote',
      modeWeapon: 'Weapon',
      modeEmoji: 'Emoji',
      modeInfinite: 'Infinite mode',
      modeClassicDesc: 'Compare clues with every guess',
      modeQuoteDesc: 'Guess from MCU quotes',
      modeWeaponDesc: 'Guess by weapon or power',
      modeEmojiDesc: 'Guess from a set of emojis',
      infiniteOn: 'Infinite mode on',
      infiniteOff: 'Daily mode',
      newGame: 'New game',

      statistics: 'Statistics',
      streak: 'Streak',
      history: 'History',
      help: 'Help',
      close: 'Close',

      promptTitle: "Guess today's Marvel character!",
      promptSub: 'Type any character to start.',
      promptTitleInfinite: 'Guess the Marvel character!',
      promptSubInfinite: 'Unlimited games: press "New game" whenever you want.',
      promptQuoteTitle: 'Who said this quote?',
      promptWeaponTitle: 'Who uses this weapon or power?',
      promptEmojiTitle: 'Which character do these emojis represent?',
      promptQuoteSub: 'Type a character to try.',
      promptWeaponSub: 'Type a character to try.',
      promptEmojiSub: 'Type a character to try.',
      placeholder: 'Type the character name...',
      submit: 'Guess',
      noResults: 'No character found',
      guessedCount: '{n} people have already guessed it',
      yesterdayWas: "Yesterday's character was",
      attemptN: 'Attempt #{n}',

      attrCharacter: 'Character',
      attrGender: 'Gender',
      attrSpecies: 'Species',
      attrAlignment: 'Alignment',
      attrWeapon: 'Weapon / Power',
      attrAffiliation: 'Affiliation',
      attrFirstMovie: 'First movie',
      guessLabel: 'Guess',
      resultLabel: 'Result',
      laterArrow: 'The character appears in a later movie',
      earlierArrow: 'The character appears in an earlier movie',

      victory: 'VICTORY!',
      youGuessed: 'You guessed',
      youAreNth: "You are number {n} to discover today's character",
      youAreNthInfinite: 'You found it in infinite mode!',
      attemptsCount: 'Number of attempts:',
      nextChar: 'Next character in',
      timezoneNote: 'Time zone: your local time',
      nextMode: 'Next mode:',
      allDone: "You've completed all of today's modes!",
      goClassic: 'Back to Classic mode',
      copy: 'COPY',
      share: 'SHARE',
      copied: 'COPIED!',
      shareFailed: 'Could not copy',

      shareFound: 'I found the #Marveldle #{n} character in {mode} mode in {tries} tries',
      shareFoundInfinite: 'I found a character in #Marveldle infinite mode ({mode}) in {tries} tries',
      shareMore: 'more',

      helpTitle: 'How to play',
      helpIntro: 'Guess the Marvel Cinematic Universe character (Phases 1–3). Each guess reveals clues:',
      helpGreen: 'Green: exact match.',
      helpOrange: 'Orange: partial match (they share some value).',
      helpRed: 'Red: no match.',
      helpArrow: 'The ▲ / ▼ arrows show whether the character\'s first movie comes later or earlier in MCU release order.',
      helpModes: 'There are four modes: Classic, Quote, Weapon and Emoji. Every day brings a new character in each mode. Infinite mode lets you play without limits.',

      statsTitle: 'Statistics',
      statPlayed: 'Games won',
      statAvg: 'Average guesses',
      statStreak: 'Current streak',
      statMax: 'Best streak',
      statByMode: 'Wins by mode',

      historyTitle: 'History',
      historyEmpty: "You haven't won any daily game yet.",
      historyTries: 'tries',

      settingsTitle: 'Settings',
      settingsLanguage: 'Language',
      settingsAnimations: 'Reveal animations',
      settingsReset: 'Reset progress',
      settingsResetConfirm: 'Are you sure you want to erase all your progress, streak and history?',
      settingsResetDone: 'Progress erased',
      on: 'On',
      off: 'Off',

      moreGames: 'Marvel Cinematic Universe · Phases 1–3',
      footer: 'Creador S3Marc',
      imgFallback: 'Image unavailable'
    }
  };

  var state = { lang: 'es' };

  function t(key, vars) {
    var d = DICT[state.lang] || DICT.es;
    var s = (d[key] !== undefined) ? d[key] : (DICT.es[key] !== undefined ? DICT.es[key] : key);
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] !== undefined ? vars[k] : m;
      });
    }
    return s;
  }

  function setLang(lang) {
    state.lang = (lang === 'en') ? 'en' : 'es';
    if (global.document) {
      global.document.documentElement.lang = state.lang;
      global.document.title = t('pageTitle');
    }
    return state.lang;
  }

  function apply(root) {
    var doc = global.document;
    if (!doc) return;
    root = root || doc;
    var nodes = root.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    var attrs = ['placeholder', 'title', 'aria-label', 'alt'];
    for (var a = 0; a < attrs.length; a++) {
      var name = attrs[a];
      var sel = root.querySelectorAll('[data-i18n-' + name + ']');
      for (var j = 0; j < sel.length; j++) {
        sel[j].setAttribute(name, t(sel[j].getAttribute('data-i18n-' + name)));
      }
    }
  }

  global.I18N_DICT = DICT;
  global.i18n = {
    DEFAULT_LANG: 'es',
    get lang() { return state.lang; },
    t: t,
    setLang: setLang,
    apply: apply
  };
})(typeof window !== 'undefined' ? window : globalThis);
