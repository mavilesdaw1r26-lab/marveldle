/* Marveldle - bilingual character database (MCU Phases 1-3). No modules: runs over file:// */
(function (global) {
  'use strict';

  /* ---- shared value dictionaries (es / en). Keys are language independent. ---- */
  var GENDER = {
    M: { es: 'Hombre', en: 'Male' },
    F: { es: 'Mujer', en: 'Female' }
  };

  var SPECIES = {
    human:     { es: 'Humano', en: 'Human' },
    enhanced:  { es: 'Humano mejorado', en: 'Enhanced human' },
    asgardian: { es: 'Asgardiano', en: 'Asgardian' },
    frost:     { es: 'Gigante de hielo', en: 'Frost giant' },
    titan:     { es: 'Titán', en: 'Titan' },
    kree:      { es: 'Kree', en: 'Kree' },
    alien:     { es: 'Alienígena', en: 'Alien' },
    celestial: { es: 'Celestial', en: 'Celestial' },
    cyborg:    { es: 'Cíborg', en: 'Cyborg' },
    android:   { es: 'Androide', en: 'Android' },
    animal:    { es: 'Animal', en: 'Animal' },
    flora:     { es: 'Flora colossus', en: 'Flora colossus' }
  };

  var ALIGNMENT = {
    hero:    { es: 'Héroe', en: 'Hero' },
    anti:    { es: 'Antihéroe', en: 'Anti-hero' },
    villain: { es: 'Villano', en: 'Villain' }
  };

  var WEAPON = {
    strength:   { es: 'Superfuerza', en: 'Super strength' },
    magic:      { es: 'Magia', en: 'Magic' },
    tech:       { es: 'Tecnología', en: 'Technology' },
    flight:     { es: 'Vuelo', en: 'Flight' },
    combat:     { es: 'Combate', en: 'Combat skills' },
    guns:       { es: 'Armas de fuego', en: 'Firearms' },
    cosmic:     { es: 'Poder cósmico', en: 'Cosmic power' },
    energy:     { es: 'Rayos de energía', en: 'Energy blasts' },
    speed:      { es: 'Supervelocidad', en: 'Super speed' },
    shapeshift: { es: 'Cambio de forma', en: 'Shapeshifting' },
    regen:      { es: 'Regeneración', en: 'Regeneration' },
    size:       { es: 'Cambio de tamaño', en: 'Size shifting' },
    mind:       { es: 'Poderes mentales', en: 'Mind powers' },
    shield:     { es: 'Escudo', en: 'Shield' },
    bow:        { es: 'Arco y flechas', en: 'Bow & arrows' },
    blade:      { es: 'Armas blancas', en: 'Blades' }
  };

  var AFFILIATION = {
    avengers:  { es: 'Vengadores', en: 'Avengers' },
    guardians: { es: 'Guardianes de la Galaxia', en: 'Guardians of the Galaxy' },
    shield:    { es: 'S.H.I.E.L.D.', en: 'S.H.I.E.L.D.' },
    asgard:    { es: 'Asgard', en: 'Asgard' },
    wakanda:   { es: 'Wakanda', en: 'Wakanda' },
    thanos:    { es: 'Ejército de Thanos', en: "Thanos' army" },
    hydra:     { es: 'HYDRA', en: 'HYDRA' },
    kamar:     { es: 'Kamar-Taj', en: 'Kamar-Taj' },
    stark:     { es: 'Industrias Stark', en: 'Stark Industries' },
    ravagers:  { es: 'Devastadores', en: 'Ravagers' },
    kree:      { es: 'Imperio Kree', en: 'Kree Empire' },
    ultron:    { es: 'Ejército de Ultrón', en: "Ultron's army" },
    indep:     { es: 'Independiente', en: 'Independent' }
  };

  /* MCU release order (1..23). */
  var MOVIES = {
    1:  { year: 2008, es: 'Iron Man', en: 'Iron Man' },
    2:  { year: 2008, es: 'El Increíble Hulk', en: 'The Incredible Hulk' },
    3:  { year: 2010, es: 'Iron Man 2', en: 'Iron Man 2' },
    4:  { year: 2011, es: 'Thor', en: 'Thor' },
    5:  { year: 2011, es: 'Capitán América: El primer vengador', en: 'Captain America: The First Avenger' },
    6:  { year: 2012, es: 'Los Vengadores', en: 'The Avengers' },
    7:  { year: 2013, es: 'Iron Man 3', en: 'Iron Man 3' },
    8:  { year: 2013, es: 'Thor: El mundo oscuro', en: 'Thor: The Dark World' },
    9:  { year: 2014, es: 'Capitán América: El soldado de invierno', en: 'Captain America: The Winter Soldier' },
    10: { year: 2014, es: 'Guardianes de la Galaxia', en: 'Guardians of the Galaxy' },
    11: { year: 2015, es: 'Vengadores: La era de Ultrón', en: 'Avengers: Age of Ultron' },
    12: { year: 2015, es: 'Ant-Man', en: 'Ant-Man' },
    13: { year: 2016, es: 'Capitán América: Civil War', en: 'Captain America: Civil War' },
    14: { year: 2016, es: 'Doctor Strange', en: 'Doctor Strange' },
    15: { year: 2017, es: 'Guardianes de la Galaxia Vol. 2', en: 'Guardians of the Galaxy Vol. 2' },
    16: { year: 2017, es: 'Spider-Man: Homecoming', en: 'Spider-Man: Homecoming' },
    17: { year: 2017, es: 'Thor: Ragnarok', en: 'Thor: Ragnarok' },
    18: { year: 2018, es: 'Black Panther', en: 'Black Panther' },
    19: { year: 2018, es: 'Vengadores: Infinity War', en: 'Avengers: Infinity War' },
    20: { year: 2018, es: 'Ant-Man y la Avispa', en: 'Ant-Man and the Wasp' },
    21: { year: 2019, es: 'Capitana Marvel', en: 'Captain Marvel' },
    22: { year: 2019, es: 'Vengadores: Endgame', en: 'Avengers: Endgame' },
    23: { year: 2019, es: 'Spider-Man: Lejos de casa', en: 'Spider-Man: Far From Home' }
  };

  /*
   * Compact source rows:
   * [id, nameEs, nameEn, gender, species[], alignment, weapon[], affiliation[], movie#,
   *  signatureEs, signatureEn, quoteEs, quoteEn, emojis]
   */
  var RAW = [
    ['ancient-one', 'El Anciano', 'The Ancient One', 'F', ['human'], 'hero', ['magic'], ['kamar'], 14,
      'Manipulación del tiempo y dimensiones espejo', 'Time manipulation and mirror dimensions',
      'No se trata de ti.', "It's not about you.", '🧙‍♀️⏳🪞🌀🏔️'],
    ['ant-man', 'Ant-Man', 'Ant-Man', 'M', ['human'], 'hero', ['tech', 'size', 'combat'], ['avengers'], 12,
      'Traje que encoge y control de hormigas', 'Shrinking suit and ant control',
      'Cuando te encoges, el mundo cambia por completo.', 'When you shrink down, the whole world changes.', '🐜🔬🦹‍♂️🚐🔻'],
    ['black-panther', 'Pantera Negra', 'Black Panther', 'M', ['enhanced'], 'hero', ['tech', 'combat'], ['avengers', 'wakanda'], 13,
      'Traje de vibranium y garras retráctiles', 'Vibranium suit and retractable claws',
      'En tiempos de crisis, los sabios construyen puentes y los necios, muros.', 'In times of crisis, the wise build bridges while the foolish build barriers.', '🐆🖤👑🌍💎'],
    ['black-widow', 'Viuda Negra', 'Black Widow', 'F', ['human'], 'hero', ['combat', 'guns'], ['avengers', 'shield'], 3,
      'Pistolas, bastones eléctricos y mordedura de viuda', "Pistols, batons and widow's bite blasters",
      'Tengo muchas manchas rojas en mi historial. Quiero borrarlas.', "I've got red in my ledger. I'd like to wipe it out.", '🕷️🔫🥋🇷🇺🔴'],
    ['captain-america', 'Capitán América', 'Captain America', 'M', ['enhanced'], 'hero', ['shield', 'strength', 'combat'], ['avengers', 'shield'], 5,
      'Escudo de vibranium', 'Vibranium shield',
      'Puedo hacer esto todo el día.', 'I can do this all day.', '🛡️⭐🇺🇸🏍️💪'],
    ['captain-marvel', 'Capitana Marvel', 'Captain Marvel', 'F', ['human', 'kree'], 'hero', ['cosmic', 'energy', 'flight', 'strength'], ['avengers', 'kree'], 21,
      'Energía fotónica y vuelo supersónico', 'Photon energy blasts and supersonic flight',
      'No tengo nada que demostrarte.', 'I have nothing to prove to you.', '🌟✈️🐱👩‍🚀💥'],
    ['doctor-strange', 'Doctor Strange', 'Doctor Strange', 'M', ['human'], 'hero', ['magic', 'flight'], ['avengers', 'kamar'], 14,
      'Capa de levitación y Ojo de Agamotto', 'Cloak of Levitation and Eye of Agamotto',
      'Dormammu, he venido a negociar.', "Dormammu, I've come to bargain.", '🧙‍♂️🔮⏳🌀🧣'],
    ['drax', 'Drax', 'Drax', 'M', ['alien'], 'hero', ['blade', 'strength', 'combat'], ['guardians'], 10,
      'Dos cuchillos gigantes', 'Twin giant knives',
      '¡Nada pasa por encima de mi cabeza! Mis reflejos son demasiado rápidos.', 'Nothing goes over my head! My reflexes are too fast.', '🗡️🟢😤🔪💀'],
    ['falcon', 'Falcon', 'Falcon', 'M', ['human'], 'hero', ['tech', 'flight', 'guns'], ['avengers'], 9,
      'Alas mecánicas y el dron Redwing', 'Mechanical wings and Redwing drone',
      'A tu izquierda.', 'On your left.', '🦅🪽🏃‍♂️🛩️🎖️'],
    ['gamora', 'Gamora', 'Gamora', 'F', ['alien'], 'anti', ['blade', 'combat'], ['guardians', 'thanos'], 10,
      'Espada Godslayer', 'Godslayer sword',
      'Voy a morir rodeada de los mayores idiotas de la galaxia.', "I'm going to die surrounded by the biggest idiots in the galaxy.", '🗡️💚🌌👩‍🦰⚔️'],
    ['groot', 'Groot', 'Groot', 'M', ['flora'], 'hero', ['strength', 'regen', 'shapeshift'], ['guardians'], 10,
      'Ramas y raíces extensibles', 'Extending branches and roots',
      'Yo soy Groot.', 'I am Groot.', '🌳🌱🪵💃🦝'],
    ['happy-hogan', 'Happy Hogan', 'Happy Hogan', 'M', ['human'], 'hero', ['combat'], ['stark'], 1,
      'Experto en seguridad y conducción', 'Security expert and driver',
      'Trabajo en seguridad, no soy niñera.', "I'm in security, not a babysitter.", '🚗🥊🕶️🏢😒'],
    ['hawkeye', 'Ojo de Halcón', 'Hawkeye', 'M', ['human'], 'hero', ['bow'], ['avengers', 'shield'], 4,
      'Arco y flechas especiales', 'Bow and trick arrows',
      'Veo mejor desde la distancia.', 'I see better from a distance.', '🏹🎯🦅👁️🟣'],
    ['heimdall', 'Heimdall', 'Heimdall', 'M', ['asgardian'], 'hero', ['blade', 'cosmic'], ['asgard'], 4,
      'Espada Hofund y visión universal', 'Hofund sword and all-seeing sight',
      'Lo veo todo. Lo oigo todo.', 'I see all. I hear all.', '🌈👁️🗡️🚪🏰'],
    ['hela', 'Hela', 'Hela', 'F', ['asgardian'], 'villain', ['magic', 'blade', 'strength'], ['asgard'], 17,
      'Cuchillas de energía necrótica', 'Necrosword blades',
      'Soy la Diosa de la Muerte.', 'I am the Goddess of Death.', '💀🖤🦌⚔️👑'],
    ['hulk', 'Hulk', 'Hulk', 'M', ['human'], 'hero', ['strength', 'regen'], ['avengers'], 2,
      'Fuerza descomunal', 'Immense strength',
      'Ese es mi secreto, Capi: siempre estoy enfadado.', "That's my secret, Cap: I'm always angry.", '💚💪😡🧪👖'],
    ['iron-man', 'Iron Man', 'Iron Man', 'M', ['human'], 'hero', ['tech', 'flight', 'energy', 'guns'], ['avengers', 'stark'], 1,
      'Armadura con reactor Arc', 'Arc-reactor powered armor',
      'A veces hay que correr antes de saber caminar.', 'Sometimes you gotta run before you can walk.', '🤖🔴🟡💰💥'],
    ['killmonger', 'Killmonger', 'Killmonger', 'M', ['enhanced'], 'villain', ['combat', 'blade', 'tech'], ['wakanda'], 18,
      'Garras de vibranium y traje dorado', 'Vibranium claws and golden suit',
      'Entiérrame en el océano con mis ancestros que saltaron de los barcos.', 'Bury me in the ocean with my ancestors that jumped from the ships.', '🐆💛⚔️🔥🌊'],
    ['korg', 'Korg', 'Korg', 'M', ['alien'], 'hero', ['strength', 'combat'], ['asgard'], 17,
      'Puños de roca', 'Rock fists',
      'Soy de roca, pero soy pacifista. A menos que me obliguen.', "I'm made of rocks, but I'm a pacifist. Unless you make me.", '🪨🗿🥊🏟️😌'],
    ['loki', 'Loki', 'Loki', 'M', ['asgardian', 'frost'], 'anti', ['magic', 'shapeshift', 'blade'], ['asgard', 'thanos'], 4,
      'Cetro y magia ilusoria', 'Scepter and illusion magic',
      'Estoy cargado de un propósito glorioso.', 'I am burdened with glorious purpose.', '🐍🟢🎭🪄👑'],
    ['mantis', 'Mantis', 'Mantis', 'F', ['alien', 'celestial'], 'hero', ['mind', 'combat'], ['guardians'], 15,
      'Empatía y control mental con las antenas', 'Empathy and mind control through her antennae',
      'Siento lo que sientes. Y sientes... muchísimo.', 'I feel what you feel. And you feel... a lot.', '🦗🧠💤✨😳'],
    ['maria-hill', 'Maria Hill', 'Maria Hill', 'F', ['human'], 'hero', ['guns', 'combat'], ['shield'], 6,
      'Armas de fuego y mando táctico', 'Firearms and tactical command',
      'Señor, tenemos una situación.', 'Sir, we have a situation.', '🔫👩‍✈️🛰️🚁📋'],
    ['mysterio', 'Mysterio', 'Mysterio', 'M', ['human'], 'villain', ['tech', 'mind'], ['indep'], 23,
      'Drones e ilusiones holográficas', 'Drones and holographic illusions',
      'La gente necesita creer, y hoy en día se cree cualquier cosa.', 'People need to believe, and nowadays they\'ll believe anything.', '🔮🟢🤖🌫️🎬'],
    ['nebula', 'Nebula', 'Nebula', 'F', ['alien', 'cyborg'], 'anti', ['blade', 'tech', 'combat'], ['guardians', 'thanos'], 10,
      'Brazo cibernético y bastones eléctricos', 'Cybernetic arm and electric batons',
      'Nunca fui la favorita.', 'I was never the favorite.', '🔵🦾🗡️😠💔'],
    ['nick-fury', 'Nick Fury', 'Nick Fury', 'M', ['human'], 'hero', ['guns', 'combat'], ['shield'], 1,
      'Pistolas, estrategia y un solo ojo', 'Pistols, strategy and a single eye',
      'Sé que el consejo ha tomado una decisión, pero como es una decisión estúpida, he decidido ignorarla.', "I recognize that the council has made a decision, but given that it's a stupid-ass decision, I've elected to ignore it.", '🕶️🧥🏴‍☠️🛸👁️'],
    ['odin', 'Odín', 'Odin', 'M', ['asgardian'], 'hero', ['magic', 'cosmic'], ['asgard'], 4,
      'Gungnir, la lanza real', 'Gungnir, the royal spear',
      'Un rey sabio nunca busca la guerra, pero siempre debe estar preparado.', 'A wise king never seeks war, but he must always be ready for it.', '👁️👑🐦‍⬛🔱🏰'],
    ['okoye', 'Okoye', 'Okoye', 'F', ['human'], 'hero', ['blade', 'combat'], ['wakanda', 'avengers'], 18,
      'Lanza de vibranium', 'Vibranium spear',
      'Soy leal al trono. Al que lo ocupe.', "I am loyal to the throne. Whoever sits on it.", '🔴🗡️👩🏿‍🦲🛡️🌍'],
    ['peggy-carter', 'Peggy Carter', 'Peggy Carter', 'F', ['human'], 'hero', ['guns', 'combat'], ['shield'], 5,
      'Pistola y astucia de espía', 'Pistol and spy cunning',
      'Sé lo que valgo. Cualquier otra opinión no importa.', "I know my value. Anyone else's opinion doesn't matter.", '🇬🇧🔫💃🕰️💼'],
    ['pepper-potts', 'Pepper Potts', 'Pepper Potts', 'F', ['human'], 'hero', ['tech', 'flight', 'energy'], ['stark'], 1,
      'Armadura Rescue', 'Rescue armor',
      'Soy la directora ejecutiva. Claro que sé lo que hago.', "I'm the CEO. Of course I know what I'm doing.", '💼🍓🔴💍🏢'],
    ['phil-coulson', 'Phil Coulson', 'Phil Coulson', 'M', ['human'], 'hero', ['guns'], ['shield'], 1,
      'Pistola de energía y su coche volador Lola', 'Energy handgun and his flying car Lola',
      'Eso es una orden, señor. Retírese.', "That's an order, sir. Stand down.", '🕴️🃏🚗🔫🏢'],
    ['quicksilver', 'Quicksilver', 'Quicksilver', 'M', ['enhanced'], 'hero', ['speed'], ['hydra', 'avengers'], 11,
      'Supervelocidad', 'Super speed',
      'No viste venir eso, ¿verdad?', "You didn't see that coming, did you?", '⚡🏃‍♂️💨🔵🎧'],
    ['red-skull', 'Cráneo Rojo', 'Red Skull', 'M', ['enhanced'], 'villain', ['cosmic', 'strength'], ['hydra'], 5,
      'Cubo Cósmico (Teseracto)', 'Tesseract (Cosmic Cube)',
      'Capitán, no somos tan distintos: ambos queríamos algo más.', "Captain, we're not so different: we both wanted something more.", '💀🔴🟦🐙⚙️'],
    ['rocket', 'Rocket', 'Rocket', 'M', ['animal'], 'anti', ['guns', 'tech'], ['guardians'], 10,
      'Rifles gigantes y bombas caseras', 'Huge guns and homemade bombs',
      'No soy una rata. Soy un mapache, vale.', "I'm not a rodent. I'm a raccoon, okay?", '🦝🔫💣🚀🌌'],
    ['ronan', 'Ronan', 'Ronan', 'M', ['kree'], 'villain', ['cosmic', 'strength'], ['kree', 'thanos'], 10,
      'Martillo cósmico Arma Universal', 'Universal Weapon cosmic hammer',
      'Voy a aplastar a todo el que se interponga.', "I'll crush anyone who stands in my way.", '🔨🔵👽⚖️🌌'],
    ['scarlet-witch', 'Bruja Escarlata', 'Scarlet Witch', 'F', ['enhanced'], 'hero', ['magic', 'mind', 'energy', 'flight'], ['avengers', 'hydra'], 11,
      'Magia del caos y telequinesis', 'Chaos magic and telekinesis',
      'Tú no me hiciste esto. Fue el dolor.', "You didn't do this to me. It was the grief.", '🔴🪄🧠🌪️💔'],
    ['shuri', 'Shuri', 'Shuri', 'F', ['human'], 'hero', ['tech', 'energy'], ['wakanda'], 18,
      'Guantes sónicos y tecnología de Wakanda', 'Sonic gauntlets and Wakandan tech',
      'No me hagas reír: ¡no sabes con quién hablas!', "Don't make me laugh. You have no idea who you're talking to!", '🔬💻🧤👩🏿‍🔬🌍'],
    ['spider-man', 'Spider-Man', 'Spider-Man', 'M', ['enhanced'], 'hero', ['tech', 'strength', 'combat'], ['avengers', 'stark'], 13,
      'Lanzarredes y sentido arácnido', 'Web-shooters and spider-sense',
      'Si no eres nada sin el traje, no deberías tenerlo.', "If you're nothing without the suit, then you shouldn't have it.", '🕷️🕸️🏙️🧒🔴'],
    ['star-lord', 'Star-Lord', 'Star-Lord', 'M', ['human', 'celestial'], 'hero', ['guns', 'flight', 'tech'], ['guardians', 'ravagers'], 10,
      'Pistolas Element y botas propulsoras', 'Element guns and jet boots',
      '¡Qué pasa, soy el legendario forajido!', "Ever heard of the legendary outlaw?", '🎧📼🔫🚀🪩'],
    ['thanos', 'Thanos', 'Thanos', 'M', ['titan'], 'villain', ['cosmic', 'strength'], ['thanos'], 6,
      'Guantelete del Infinito', 'Infinity Gauntlet',
      'Inevitable.', "I am inevitable.", '🟣🧤💎🌌🫰'],
    ['thor', 'Thor', 'Thor', 'M', ['asgardian'], 'hero', ['strength', 'energy', 'flight'], ['avengers', 'asgard'], 4,
      'Mjolnir y Stormbreaker', 'Mjolnir and Stormbreaker',
      '¿Hay más como tú? ¡Otro, por favor!', 'Another! (Bring me another!)', '⚡🔨🪓🌩️👑'],
    ['ultron', 'Ultrón', 'Ultron', 'M', ['android'], 'villain', ['tech', 'energy', 'flight'], ['ultron'], 11,
      'Ejército de drones y rayos repulsores', 'Drone army and repulsor beams',
      'No hay cuerdas en mí.', 'I have no strings on me.', '🤖🔴🧵🌍💥'],
    ['valkyrie', 'Valquiria', 'Valkyrie', 'F', ['asgardian'], 'hero', ['blade', 'strength', 'flight'], ['asgard'], 17,
      'Espada Dragonfang y caballo alado', 'Dragonfang sword and winged horse',
      'Soy la última de las valquirias... y me gusta beber.', "I'm the last of the Valkyries... and I like to drink.", '🐴🗡️🍺🪽🛡️'],
    ['vision', 'Visión', 'Vision', 'M', ['android'], 'hero', ['cosmic', 'energy', 'flight', 'mind'], ['avengers'], 11,
      'Gema de la Mente', 'Mind Stone',
      'Soy... yo mismo.', 'I am... I am.', '🟡🤖💎🧠🕊️'],
    ['vulture', 'Buitre', 'Vulture', 'M', ['human'], 'villain', ['tech', 'flight'], ['indep'], 16,
      'Traje con alas robóticas', 'Winged tech suit',
      'Hay que cuidar de los nuestros, aunque el mundo no lo entienda.', "You gotta look out for your own, even when the world doesn't understand.", '🦅🪽🔧💰🏗️'],
    ['war-machine', 'War Machine', 'War Machine', 'M', ['human'], 'hero', ['tech', 'guns', 'flight'], ['avengers', 'stark'], 1,
      'Armadura con ametralladoras y misiles', 'Armored suit with heavy guns and missiles',
      'Siempre estoy aquí cuando me necesitas, amigo.', "I'm always here when you need me, buddy.", '🪖🔫🛩️⚙️🇺🇸'],
    ['wasp', 'La Avispa', 'Wasp', 'F', ['human'], 'hero', ['tech', 'size', 'flight', 'energy'], ['avengers'], 12,
      'Alas y aguijones de energía', 'Wings and energy stingers',
      'Ya era hora de que alguien me tomara en serio.', "It's about time someone took me seriously.", '🐝🪽🔬🔻⚡'],
    ['winter-soldier', 'Soldado de Invierno', 'Winter Soldier', 'M', ['human', 'cyborg'], 'anti', ['guns', 'combat', 'strength'], ['hydra', 'avengers'], 9,
      'Brazo metálico', 'Metal arm',
      'Hasta el final de la línea.', "Till the end of the line.", '🦾🥶🔫🎭❄️'],
    ['wong', 'Wong', 'Wong', 'M', ['human'], 'hero', ['magic'], ['kamar', 'avengers'], 14,
      'Magia con el Anillo de Sanctum', 'Sling Ring magic',
      '¿Hechicero Supremo? Yo protejo la biblioteca.', 'Sorcerer Supreme? I protect the library.', '📚🔮🧙🏿‍♂️🪄🏯'],
    ['yondu', 'Yondu', 'Yondu', 'M', ['alien'], 'anti', ['tech', 'combat'], ['ravagers'], 10,
      'Flecha Yaka controlada con silbidos', 'Yaka arrow controlled by whistle',
      'Era un buen chico... lo mejor que me pasó.', "He was a good boy... the best thing I ever had.", '🔵🏹🎵🚀🪶'],
    ['zemo', 'Zemo', 'Zemo', 'M', ['human'], 'villain', ['combat', 'mind'], ['indep'], 13,
      'Manipulación psicológica', 'Psychological manipulation',
      'Un imperio no se derrumba por un enemigo, sino desde dentro.', 'An empire does not fall to its enemy; it falls from within.', '🎭📖🏙️💀🟣']
  ];

  /* Real name / alias shown next to the name in the autocomplete (es, en) */
  var ALIAS = {
    'ancient-one': ['Maestra de Kamar-Taj', 'Master of Kamar-Taj'], 'ant-man': ['Scott Lang'], 'black-panther': ["T'Challa"],
    'black-widow': ['Natasha Romanoff'], 'captain-america': ['Steve Rogers'], 'captain-marvel': ['Carol Danvers'],
    'doctor-strange': ['Stephen Strange'], 'drax': ['Drax el Destructor', 'Drax the Destroyer'], 'falcon': ['Sam Wilson'],
    'gamora': ['Hija de Thanos', "Thanos' daughter"], 'groot': ['Flora colossus'], 'happy-hogan': ['Harold Hogan'],
    'hawkeye': ['Clint Barton'], 'heimdall': ['Guardián del Bifrost', 'Guardian of the Bifrost'],
    'hela': ['Diosa de la Muerte', 'Goddess of Death'], 'hulk': ['Bruce Banner'], 'iron-man': ['Tony Stark'],
    'killmonger': ['Erik Stevens'], 'korg': ['Gladiador de Sakaar', 'Sakaar gladiator'], 'loki': ['Dios del engaño', 'God of Mischief'],
    'mantis': ['Empática de Ego', "Ego's empath"], 'maria-hill': ['Agente de S.H.I.E.L.D.', 'S.H.I.E.L.D. agent'],
    'mysterio': ['Quentin Beck'], 'nebula': ['Hija adoptiva de Thanos', "Thanos' adopted daughter"], 'nick-fury': ['Nicholas Fury'],
    'odin': ['Padre de Todos', 'Allfather'], 'okoye': ['General de la Dora Milaje', 'Dora Milaje general'],
    'peggy-carter': ['Margaret Carter'], 'pepper-potts': ['Virginia Potts'], 'phil-coulson': ['Agente de S.H.I.E.L.D.', 'S.H.I.E.L.D. agent'],
    'quicksilver': ['Pietro Maximoff'], 'red-skull': ['Johann Schmidt'], 'rocket': ['Mapache Rocket', 'Rocket Raccoon'],
    'ronan': ['El Acusador', 'The Accuser'], 'scarlet-witch': ['Wanda Maximoff'], 'shuri': ['Princesa de Wakanda', 'Princess of Wakanda'],
    'spider-man': ['Peter Parker'], 'star-lord': ['Peter Quill'], 'thanos': ['El Titán Loco', 'The Mad Titan'],
    'thor': ['Dios del Trueno', 'God of Thunder'], 'ultron': ['Inteligencia artificial', 'Artificial intelligence'],
    'valkyrie': ['Brunnhilde'], 'vision': ['Androide sintozoide', 'Synthezoid android'], 'vulture': ['Adrian Toomes'],
    'war-machine': ['James Rhodes'], 'wasp': ['Hope van Dyne'], 'winter-soldier': ['Bucky Barnes'],
    'wong': ['Maestro de las Artes Místicas', 'Master of the Mystic Arts'], 'yondu': ['Yondu Udonta'], 'zemo': ['Helmut Zemo']
  };

  function pick(dict, key, label) {
    var v = dict[key];
    if (!v) throw new Error('characters.js: unknown ' + label + ' key "' + key + '"');
    return v;
  }

  function pickAll(dict, keys, label) {
    return {
      keys: keys.slice(),
      es: keys.map(function (k) { return pick(dict, k, label).es; }),
      en: keys.map(function (k) { return pick(dict, k, label).en; })
    };
  }

  var CHARACTERS = RAW.map(function (r) {
    var movie = pick(MOVIES, r[8], 'movie');
    var g = pick(GENDER, r[3], 'gender');
    var a = pick(ALIGNMENT, r[5], 'alignment');
    return {
      id: r[0],
      image: 'assets/characters/' + r[0] + '.jpg',
      name: { es: r[1], en: r[2] },
      gender: { key: r[3], es: g.es, en: g.en },
      species: pickAll(SPECIES, r[4], 'species'),
      alignment: { key: r[5], es: a.es, en: a.en },
      weapon: pickAll(WEAPON, r[6], 'weapon'),
      affiliation: pickAll(AFFILIATION, r[7], 'affiliation'),
      firstMovie: { order: r[8], year: movie.year, es: movie.es, en: movie.en },
      signature: { es: r[9], en: r[10] },
      quote: { es: r[11], en: r[12] },
      alias: { es: ALIAS[r[0]][0], en: ALIAS[r[0]][1] || ALIAS[r[0]][0] },
      emojis: r[13]
    };
  });

  global.CHARACTERS = CHARACTERS;
  global.MCU_MOVIES = MOVIES;
})(typeof window !== 'undefined' ? window : globalThis);
