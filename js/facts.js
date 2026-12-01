// « Bit d'histoire » : un fait daté sur l'électronique et le jeu vidéo, de 1970 à 2007.
// Une page s'affiche tous les FACT_EVERY niveaux réussis, dans l'ordre chronologique ;
// après le dernier fait, la liste recommence.
// Chaque fait est vérifié ; la source est notée en commentaire.

export const FACT_EVERY = 4;

export const FACTS = [
  { y: 1970, // Unix time : epoch du 1er janvier 1970 (POSIX)
    fr: "Beaucoup d'ordinateurs comptent encore le temps en secondes écoulées depuis le 1er janvier 1970 à minuit : c'est « l'heure Unix ».",
    en: "Many computers still count time in seconds since midnight on 1 January 1970: it's called \"Unix time\"." },
  { y: 1971, // Computer History Museum, Computer Space (Nutting Associates)
    fr: "Computer Space, première borne d'arcade vendue dans le commerce. Trop compliquée pour les bars : elle s'écoule à environ 1 500 exemplaires.",
    en: "Computer Space, the first arcade cabinet sold commercially. Too complicated for bar crowds, it sold around 1,500 units." },
  { y: 1971, // Ray Tomlinson, ARPANET, choix du @
    fr: "Ray Tomlinson envoie le premier e-mail entre deux ordinateurs d'ARPANET. Il choisit le @ pour séparer le nom de la machine.",
    en: "Ray Tomlinson sends the first email between two ARPANET computers. He picks @ to separate the user from the machine." },
  { y: 1971, // Intel 4004, novembre 1971, 2 300 transistors
    fr: "Intel 4004, premier microprocesseur commercial : 2 300 transistors. Une puce de smartphone actuelle en compte des dizaines de milliards.",
    en: "Intel 4004, the first commercial microprocessor: 2,300 transistors. A current phone chip has tens of billions." },
  { y: 1972, // Magnavox Odyssey, Ralph Baer : calques plastiques, pas de son
    fr: "Magnavox Odyssey, première console de salon. Pas de son, pas de couleur : on collait des calques en plastique sur l'écran de la télé.",
    en: "Magnavox Odyssey, the first home console. No sound, no color: you stuck plastic overlays onto the TV screen." },
  { y: 1972, // Pong, Andy Capp's Tavern, Sunnyvale
    fr: "Le prototype de Pong, installé dans un bar de Sunnyvale, tombe en panne au bout de quelques jours : le bac à pièces débordait.",
    en: "The Pong prototype, set up in a Sunnyvale bar, broke down within days: its coin box was overflowing." },
  { y: 1972, // HP-35, 395 $
    fr: "HP-35, première calculatrice scientifique de poche. Prix : 395 $, environ 3 000 $ d'aujourd'hui.",
    en: "HP-35, the first pocket scientific calculator. Price: $395, about $3,000 today." },
  { y: 1973, // Martin Cooper, 3 avril 1973, appel à Joel Engel (Bell Labs)
    fr: "Martin Cooper (Motorola) passe le premier appel depuis un téléphone portable, dans une rue de New York. Il appelle son concurrent chez Bell Labs.",
    en: "Martin Cooper (Motorola) makes the first handheld mobile phone call on a New York street. He calls his rival at Bell Labs." },
  { y: 1973, // Xerox Alto (PARC)
    fr: "Le Xerox Alto a déjà une souris, des fenêtres et des icônes. Il ne sera jamais vendu au grand public.",
    en: "The Xerox Alto already has a mouse, windows and icons. It was never sold to the public." },
  { y: 1975, // Altair 8800, Altair BASIC, fondation de Microsoft (avril 1975)
    fr: "L'Altair 8800 se vend en kit, sans clavier ni écran. Bill Gates et Paul Allen lui écrivent un BASIC et fondent Microsoft.",
    en: "The Altair 8800 is sold as a kit, with no keyboard or screen. Bill Gates and Paul Allen write a BASIC for it and found Microsoft." },
  { y: 1976, // Apple, 1er avril 1976 ; Ronald Wayne revend ses 10 % pour 800 $
    fr: "Apple naît le 1er avril. Douze jours plus tard, le troisième fondateur, Ronald Wayne, revend ses 10 % pour 800 $.",
    en: "Apple is founded on 1 April. Twelve days later, third co-founder Ronald Wayne sells his 10% stake for $800." },
  { y: 1977, // Apple II, Commodore PET, TRS-80 (« 1977 Trinity »)
    fr: "Apple II, Commodore PET et TRS-80 sortent la même année : l'ordinateur arrive dans les foyers.",
    en: "Apple II, Commodore PET and TRS-80 all launch the same year: computers move into homes." },
  { y: 1978, // Space Invaders : accélération due au nombre de sprites à dessiner
    fr: "Dans Space Invaders, les envahisseurs accélèrent quand il en reste peu. Pas voulu au départ : le processeur avait moins de sprites à dessiner.",
    en: "In Space Invaders, the invaders speed up as their numbers drop. Not planned: the processor simply had fewer sprites to draw." },
  { y: 1979, // Sony Walkman TPS-L2, 1er juillet 1979, deux prises casque
    fr: "Sony Walkman. Le premier modèle a deux prises casque et un bouton pour parler à son voisin sans retirer le casque.",
    en: "Sony Walkman. The first model has two headphone jacks and a button to talk to your friend without taking the headphones off." },
  { y: 1979, // Milton Bradley Microvision
    fr: "Microvision, première console portable à cartouches interchangeables. Écran : 16 × 16 pixels.",
    en: "Microvision, the first handheld console with swappable cartridges. Screen: 16 × 16 pixels." },
  { y: 1980, // Puck-Man renommé Pac-Man
    fr: "Pac-Man s'appelait Puck-Man au Japon. Nom changé pour l'Amérique : une lettre grattée sur la borne l'aurait rendu grossier.",
    en: "Pac-Man was called Puck-Man in Japan. Renamed for America: scratching one letter off the cabinet would have made it rude." },
  { y: 1980, // Game & Watch, Gunpei Yokoi
    fr: "Game & Watch (Nintendo). Gunpei Yokoi en a l'idée en voyant un homme s'ennuyer dans le train en jouant avec sa calculatrice.",
    en: "Game & Watch (Nintendo). Gunpei Yokoi got the idea watching a bored man on a train fiddling with his calculator." },
  { y: 1981, // IBM PC 5150, 86-DOS racheté à Seattle Computer Products
    fr: "IBM PC. Son système, MS-DOS, vient d'un programme que Microsoft a racheté à une petite société de Seattle quelques semaines avant.",
    en: "IBM PC. Its system, MS-DOS, came from software Microsoft had bought from a small Seattle company weeks earlier." },
  { y: 1981, // Donkey Kong, « Jumpman »
    fr: "Dans Donkey Kong, le héros s'appelle Jumpman et il est charpentier. Il deviendra Mario.",
    en: "In Donkey Kong, the hero is called Jumpman and he's a carpenter. He would become Mario." },
  { y: 1982, // Minitel, terminaux prêtés gratuitement par les PTT
    fr: "Minitel. Les PTT prêtent le terminal gratuitement : la France est connectée des années avant le web.",
    en: "Minitel. The French post office lends the terminal for free: France is online years before the web." },
  { y: 1982, // Commodore 64, record Guinness du modèle d'ordinateur le plus vendu
    fr: "Commodore 64. Plus de 12 millions d'exemplaires : le modèle d'ordinateur le plus vendu de l'histoire.",
    en: "Commodore 64. Over 12 million sold: the best-selling single computer model ever." },
  { y: 1982, // Sony CDP-101 ; 74 min, la 9e de Beethoven (anecdote rapportée par Sony)
    fr: "Premier lecteur CD. Selon Sony, les 74 minutes du disque ont été choisies pour contenir la 9e symphonie de Beethoven.",
    en: "First CD player. According to Sony, the disc's 74 minutes were chosen to fit Beethoven's Ninth Symphony." },
  { y: 1983, // Motorola DynaTAC 8000X : 3 995 $, ~790 g, 30 min, 10 h de charge
    fr: "Motorola DynaTAC 8000X, premier portable vendu : environ 800 g, 3 995 $, 30 minutes de conversation, 10 heures de charge.",
    en: "Motorola DynaTAC 8000X, the first phone sold: about 800 g, $3,995, 30 minutes of talk time, 10 hours to charge." },
  { y: 1983, // Krach du jeu vidéo, cartouches enterrées à Alamogordo, fouilles d'avril 2014
    fr: "Krach du jeu vidéo. Des camions de cartouches invendues sont enterrés dans le désert du Nouveau-Mexique. On les a déterrées en 2014.",
    en: "Video game crash. Truckloads of unsold cartridges are buried in the New Mexico desert. They were dug up in 2014." },
  { y: 1985, // NES aux États-Unis, R.O.B.
    fr: "Après le krach, Nintendo lance la NES en Amérique avec un petit robot, R.O.B., pour la vendre comme un jouet et pas comme une console.",
    en: "After the crash, Nintendo launches the NES in America with a small robot, R.O.B., to sell it as a toy rather than a console." },
  { y: 1984, // Macintosh, pub « 1984 », Super Bowl
    fr: "Macintosh. Sa pub « 1984 » n'est diffusée qu'une fois à l'échelle nationale, pendant le Super Bowl.",
    en: "Macintosh. Its \"1984\" ad aired nationally only once, during the Super Bowl." },
  { y: 1984, // Tetris, Alexeï Pajitnov, Elektronika 60
    fr: "Alexeï Pajitnov crée Tetris à Moscou sur un Elektronika 60. Pas de graphismes : les pièces sont faites de crochets [ ].",
    en: "Alexey Pajitnov creates Tetris in Moscow on an Elektronika 60. No graphics: the pieces are made of brackets [ ]." },
  { y: 1985, // symbolics.com, 15 mars 1985
    fr: "symbolics.com devient le premier nom de domaine en .com enregistré.",
    en: "symbolics.com becomes the first .com domain name ever registered." },
  { y: 1985, // Windows 1.0 : fenêtres en mosaïque, sans chevauchement
    fr: "Windows 1.0. Les fenêtres ne peuvent pas se superposer : elles se rangent côte à côte, en mosaïque.",
    en: "Windows 1.0. Windows can't overlap: they sit side by side, tiled." },
  { y: 1989, // Sega Genesis, slogan « Genesis does what Nintendon't »
    fr: "Guerre des consoles. Sega lance la Genesis en Amérique avec un slogan contre son rival : « Genesis does what Nintendon't ».",
    en: "Console war. Sega launches the Genesis in America with a jab at its rival: \"Genesis does what Nintendon't\"." },
  { y: 1989, // Game Boy bombardé pendant la guerre du Golfe, exposé au Nintendo store de New York
    fr: "Game Boy. Un exemplaire brûlé lors d'un bombardement pendant la guerre du Golfe fonctionnait encore. Il est exposé à New York.",
    en: "Game Boy. One unit, scorched in a bombing during the Gulf War, still worked. It's on display in New York." },
  { y: 1989, // Tim Berners-Lee, mars 1989, note « Vague but exciting »
    fr: "Tim Berners-Lee propose le web au CERN. Note de son chef sur le document : « Vague, mais passionnant ».",
    en: "Tim Berners-Lee proposes the web at CERN. His boss's note on the document: \"Vague but exciting\"." },
  { y: 1991, // Linus Torvalds, 25 août 1991, comp.os.minix
    fr: "Linus Torvalds annonce Linux : « juste un hobby, ça ne sera pas gros et professionnel ».",
    en: "Linus Torvalds announces Linux: \"just a hobby, won't be big and professional\"." },
  { y: 1992, // Neil Papworth, 3 décembre 1992, réseau Vodafone
    fr: "Premier SMS, envoyé depuis un ordinateur vers un téléphone : « Merry Christmas ».",
    en: "First text message, sent from a computer to a phone: \"Merry Christmas\"." },
  { y: 1993, // CERN, 30 avril 1993, web dans le domaine public
    fr: "Le CERN place le web dans le domaine public : tout le monde peut l'utiliser sans payer de licence.",
    en: "CERN puts the web in the public domain: anyone can use it with no license fee." },
  { y: 1994, // IBM Simon Personal Communicator
    fr: "IBM Simon, premier smartphone : écran tactile, agenda, e-mail et fax. Autonomie : environ une heure.",
    en: "IBM Simon, the first smartphone: touchscreen, calendar, email and fax. Battery life: about an hour." },
  { y: 1994, // PlayStation, projet de lecteur CD avec Nintendo abandonné
    fr: "PlayStation. Elle vient d'un lecteur CD que Sony devait faire pour la Super Nintendo, avant que Nintendo ne rompe l'accord.",
    en: "PlayStation. It grew out of a CD drive Sony was building for the Super Nintendo, before Nintendo pulled out of the deal." },
  { y: 1996, // Tamagotchi (Bandai), interdits dans des écoles
    fr: "Tamagotchi. Des écoles l'interdisent : les élèves refusent de laisser mourir leur animal pendant les cours.",
    en: "Tamagotchi. Schools ban it: pupils won't let their pet die during class." },
  { y: 1997, // Deep Blue – Kasparov, 11 mai 1997
    fr: "L'ordinateur Deep Blue (IBM) bat le champion du monde d'échecs Garry Kasparov sur un match en six parties.",
    en: "IBM's Deep Blue beats world chess champion Garry Kasparov in a six-game match." },
  { y: 1997, // Microsoft investit 150 M$ dans Apple, Macworld Boston
    fr: "Apple est au bord de la faillite. Microsoft, son rival, y investit 150 millions de dollars.",
    en: "Apple is close to bankruptcy. Its rival Microsoft invests $150 million in it." },
  { y: 1998, // Google, garage de Susan Wojcicki à Menlo Park
    fr: "Google s'installe dans un garage loué à Menlo Park, en Californie.",
    en: "Google sets up in a rented garage in Menlo Park, California." },
  { y: 1999, // Wi-Fi : nom créé par Interbrand
    fr: "Le nom « Wi-Fi » est inventé par une agence de marketing. Il ne veut rien dire : « Wireless Fidelity » a été ajouté après coup.",
    en: "The name \"Wi-Fi\" is coined by a branding agency. It means nothing: \"Wireless Fidelity\" was added afterwards." },
  { y: 2000, // PlayStation 2, plus de 155 millions (Sony)
    fr: "PlayStation 2 : plus de 155 millions d'exemplaires, la console de salon la plus vendue de l'histoire.",
    en: "PlayStation 2: over 155 million sold, the best-selling home console ever." },
  { y: 2001, // iPod, 23 octobre 2001, 5 Go
    fr: "iPod : « 1 000 chansons dans votre poche », sur un disque dur de 5 Go.",
    en: "iPod: \"1,000 songs in your pocket\", on a 5 GB hard drive." },
  { y: 2003, // Nokia 1100, ~250 millions
    fr: "Nokia 1100 : environ 250 millions d'exemplaires, le téléphone le plus vendu de l'histoire.",
    en: "Nokia 1100: about 250 million sold, the best-selling phone ever." },
  { y: 2004, // Nintendo DS
    fr: "Nintendo DS : deux écrans, dont un tactile, et un micro dans lequel on souffle pour jouer.",
    en: "Nintendo DS: two screens, one of them touch, and a microphone you blow into to play." },
  { y: 2005, // « Me at the zoo », 23 avril 2005, Jawed Karim
    fr: "Première vidéo sur YouTube : « Me at the zoo », 19 secondes devant des éléphants.",
    en: "First YouTube video: \"Me at the zoo\", 19 seconds in front of some elephants." },
  { y: 2006, // Wii, remplacement des dragonnes
    fr: "Wii. Des joueurs lâchent la manette en plein swing et cassent leur télé : Nintendo renforce la dragonne.",
    en: "Wii. Players let go of the remote mid-swing and smash their TVs: Nintendo makes the wrist strap thicker." },
  { y: 2007, // iPhone, keynote du 9 janvier 2007 ; App Store en 2008
    fr: "Steve Jobs présente l'iPhone : « un iPod, un téléphone et un communicateur internet ». L'App Store n'arrivera qu'un an plus tard.",
    en: "Steve Jobs unveils the iPhone: \"an iPod, a phone and an internet communicator\". The App Store only came a year later." },
].sort((a, b) => a.y - b.y); // tri stable : l'ordre de saisie est gardé dans une même année

// Fait à montrer après le niveau `level` réussi, ou null.
export function factFor(level) {
  if (!Number.isInteger(level) || level < FACT_EVERY || level % FACT_EVERY) return null;
  return FACTS[(level / FACT_EVERY - 1) % FACTS.length];
}
