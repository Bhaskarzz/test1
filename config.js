/* ================================================================
   CONFIG.JS — the ONLY file you should need to edit.

   Everything personal — her name, dates, songs, photos, letters,
   reasons, favorites, timeline, bucket list, wishes, quotes — lives
   here. Swap the placeholder asset paths for your real files and
   the rest of the site updates automatically.

   IMAGE PLACEHOLDERS: paths point at assets/images/... — drop your
   real photos in with the exact same filenames, or update the paths.
   SONG PLACEHOLDERS: paths point at assets/music/... — same idea.
================================================================= */

window.CONFIG = {

  /* ---------------- Identity ---------------- */
  name: "Pihu",
  nicknames: ["Mamacito", "MJ"],

  /* ---------------- Relationship ---------------- */
  relationshipStart: "2024-01-01", // YYYY-MM-DD

  /* Two clocks for the Long Distance chapter. Use IANA timezone names. */
  timezones: {
    you:  { label: "You",  tz: "Asia/Kolkata" },
    her:  { label: "Pihu", tz: "Asia/Kolkata" }
  },
  distanceKm: 1200, // set to your real distance
  distanceMessage: "No matter the distance, you're always close to my heart.",

  /* ---------------- A few of her favorites ----------------
     Small personal details, referenced in copy/config only for now —
     free to surface these anywhere in the markup (e.g. a "favorite
     color" accent, a line in a letter, a caption on the flower emoji
     in Favorites). Keeping them here means you only ever edit one file. */
  favoriteColor: "rose",       // used nowhere structurally yet — safe to reference in your own copy
  favoriteFlower: "tulips",
  favoriteFood: "pizza",
  favoriteMovie: "your movie here",

  /* Short lines that can appear under a chapter title — see `quote`
     on individual entries in `chapters` below. Kept as a flat pool
     too, in case you want to pull from it elsewhere. */
  quotes: [
    "Distance means so little when someone means so much.",
    "You are my favorite hello and my hardest goodbye.",
    "Every love story is beautiful, but ours is my favorite."
  ],

  /* ---------------- Music ----------------
     One <audio> element is used throughout (safer for Instagram's
     in-app browser and avoids autoplay/multi-player issues). When the
     visible chapter changes, the current track's volume fades down,
     the source swaps, and it fades back up — a "crossfade" without
     ever creating a second player. The playlist drawer lets her jump
     to any track directly. */
  songs: {
    intro:    { src: "assets/music/intro.mp3",     title: "Intro",              artist: "for Pihu" },
    memories: { src: "assets/music/memories.mp3",  title: "Our Memories",       artist: "for Pihu" },
    letters:  { src: "assets/music/letters.mp3",   title: "Letters",            artist: "for Pihu" },
    ourSong:  { src: "assets/music/our-song.mp3",  title: "Our Song",           artist: "for Pihu" },
    ambient:  { src: "assets/music/ambient.mp3",   title: "Ambient",            artist: "for Pihu" },
    ending:   { src: "assets/music/ending.mp3",    title: "Forever",            artist: "for Pihu" }
  },
  clickSound: "assets/music/button-click.mp3", // optional tiny UI feedback sound — not wired to a control by default, available for you to hook up

  /* Which track plays automatically per chapter (by key in `songs`) */
  chapterSoundtrack: {
    landing: "intro",
    ch1: "intro",
    ch2: "memories",
    ch3: "memories",
    ch4: "ourSong",
    ch5: "letters",
    ch6: "ending"
  },

  /* ---------------- Hero ---------------- */
  heroImage: "assets/images/hero.jpg",
  greetingLines: [
    "Happy Girlfriend's Day, Pihu 💛",
    "Mamacito, this one's for you",
    "MJ, always yours"
  ],
  heroSubtitle: "a small, handcrafted love story — six chapters, all about us.",

  /* ---------------- Chapters ---------------- */
  chapters: [
    { id: "ch1", n: 1, title: "The Beginning" },
    { id: "ch2", n: 2, title: "The First Memories", quote: "Every love story is beautiful, but ours is my favorite." },
    { id: "ch3", n: 3, title: "Falling in Love" },
    { id: "ch4", n: 4, title: "Long Distance", quote: "Distance means so little when someone means so much." },
    { id: "ch5", n: 5, title: "Dreams Together" },
    { id: "ch6", n: 6, title: "Forever" }
  ],

  /* ---------------- Gallery / memories ----------------
     Add as many as you like. `img` is a placeholder path —
     replace with your real photo of the same name. */
  memories: [
    { img: "assets/images/gallery/photo01.jpg", title: "The first hello",      date: "Jan 2024", description: "Where it all started." },
    { img: "assets/images/gallery/photo02.jpg", title: "That road trip",        date: "Mar 2024", description: "Windows down, your playlist on." },
    { img: "assets/images/gallery/photo03.jpg", title: "Rainy day, best day",   date: "Jun 2024", description: "Stuck inside, laughing anyway." },
    { img: "assets/images/gallery/photo04.jpg", title: "Your favorite cafe",    date: "Aug 2024", description: "Extra shot, no sugar, always." },
    { img: "assets/images/gallery/photo05.jpg", title: "Just us, laughing",     date: "Nov 2024", description: "No reason. Just a good day." },
    { img: "assets/images/gallery/photo06.jpg", title: "Somewhere new",         date: "Feb 2025", description: "Exploring, together." }
  ],

  /* ---------------- Reasons I love you ---------------- */
  reasons: [
    { front: "Your smile", back: "It's the first thing I look forward to every single day." },
    { front: "How you listen", back: "You make me feel truly heard, every single time." },
    { front: "Your laugh", back: "Loud, real, and completely contagious." },
    { front: "The way you care", back: "For me, for everyone — it never goes unnoticed." },
    { front: "Your patience", back: "Even on my worst days, you stay." },
    { front: "You, just you", back: "There isn't a version of my life I'd rather live than one with you in it." }
  ],

  /* ---------------- Favorites ---------------- */
  favorites: [
    { icon: "🍕", title: "Pizza nights", description: "Extra cheese, zero regrets." },
    { icon: "🎵", title: "That one playlist", description: "The one we never skip." },
    { icon: "☕", title: "Morning coffee", description: "Yours before mine, always." },
    { icon: "🎬", title: "Movie marathons", description: "You pick, I pretend to mind." },
    { icon: "🌧️", title: "Rainy days", description: "Better with you, indoors." },
    { icon: "📚", title: "Book recommendations", description: "My reading list is basically yours." }
  ],

  /* ---------------- Secret letters ---------------- */
  letters: [
    { label: "If you're reading this...", body: "...know that you are loved more than words can really hold. Thank you for being exactly who you are." },
    { label: "On hard days", body: "Whatever today looks like — I'm proud of you, and I'm not going anywhere." },
    { label: "A small promise", body: "I'll keep choosing you. Today, tomorrow, and every ordinary day after that." }
  ],

  /* ---------------- Bucket list ---------------- */
  bucketList: [
    { icon: "🌅", label: "Watch a sunrise together" },
    { icon: "✈️", label: "Travel somewhere new, just us" },
    { icon: "🧥", label: "Get matching hoodies" },
    { icon: "🚗", label: "A late night drive with no destination" },
    { icon: "🤝", label: "Hold hands forever" },
    { icon: "🏡", label: "Our first home" },
    { icon: "💍", label: "Marriage" }
  ],

  /* ---------------- Wish sky ---------------- */
  wishes: [
    "You are my favorite person.",
    "I'm so lucky to know you.",
    "Every day with you is a good day.",
    "You make hard things feel lighter.",
    "I can't wait for everything still ahead of us.",
    "You are my home."
  ],

  /* ---------------- Finale ---------------- */
  finalSequence: ["My Love", "Pihu", "Mamacito", "MJ"],
  finalMessage: "My love for you knows no distance, no bad days, and no ordinary Tuesday. Happy Girlfriend's Day.",
  finalSign: "— always yours"
};
