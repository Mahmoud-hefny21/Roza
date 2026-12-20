// Edit the words inside quotes. Keep the commas between entries.
export const site = {
  coverNote:
    "From our very first photo in Cairo to every laugh since — my favorite place in the world will always be right beside you.",
  treeNote:
    "I made a quiet prayer under this star: may Allah keep us together in peace, love, and barakah, and write us a lifetime of happy Decembers.",
  giftNote:
    "You unwrapped every box, Rozan. Here is the one thing I could never wrap: my heart, my prayers for you, and a promise to always stand beside you.",
  password: {
    // One more hint opens after each wrong try.
    hints: [
      "Not a date, not a place. It's a name: four little letters you've said a thousand times.",
      "Read only the first letters: Dreams Of Days, Yours.",
      "Start with \"Do\", end with \"dy\". The name you call me when you smile.",
    ],
    enabled: !!process.env.STORY_PASSWORD,
    hours: 12,
  },
  coupleNames: { first: "Elias", second: "Clara" },
  relationshipStartDate: "2024-12-14",
  hero: {
    title: "Our Little Story",
    subtitle: "Every little moment became a beautiful memory.",
    portrait: "/images/portrait.webp",
    cover: "/images/cover.webp",
    image: "/images/roza/hero-cafe.webp",
    line: "Among billions of people, my heart chose only you. ❤️",
  },
  music: {
    title: "December Waltz",
    path: "/music/story.mp3",
    breeze: false,
    effects: false,
  },
  letter: {
    title: "My favorite person,",
    body: `I don't think words will ever be enough to describe how much you mean to me. You came into my life and made it brighter in ways I never imagined. Your smile brings me peace, and just knowing you're there makes every day better.

Every day, I pray that Allah protects you, blesses you with happiness, success, and endless peace. I ask Him to make all your dreams come true and keep that beautiful smile on your face.

My biggest prayer is that Allah brings us together in the most beautiful halal way and, if it's best for us, makes you my wife. I want to spend my life beside you, make you happy, support you through everything, and remind you every day how deeply you're loved.

May Allah write us for each other, bless our relationship with love, mercy, and barakah, and keep us together always. I pray that we continue to be a source of strength, comfort, and happiness for one another.

I love you more than words can ever express. Thank you for being such a precious part of my life. May Allah keep you safe, bless you always,`,
    closing: "All my love,",
  },
  stationery: "/images/stationery.webp",
  wrapping: "/images/gifts.webp",
  tree: "/images/fir.webp",
  ornaments: [
    {
      image: "/images/roza/ornament-winter-v2.webp",
      alt: "Cozy winter mirror selfie together",
      position: "42% 28%",
      caption: "Cozy winter mirror",
      story:
        "Patterned knit hoodie, your plaid scarf, bright sun on the pavement, and you laughing so hard behind the phone — my favorite winter snapshot of us.",
    },
    {
      image: "/images/roza/ornament-flowers.webp",
      alt: "Holding a bouquet of blue flowers",
      position: "50% 26%",
      caption: "Blue flowers, red velvet",
      story:
        "Wrapped up cozy in red, holding blue blooms in black and gold, and giving the cutest little pout — you somehow outshine the flowers every time, Rozan.",
    },
  ],
  memories: [
    {
      image: "/images/roza/photo-00-first-meeting.webp",
      alt: "The very first moment we met in Cairo",
      position: "42% 32%",
      caption: "Our Cairo beginning",
      story:
        "White polos, lanyards, tall palms behind us, and bright Cairo sunshine — a quick mirror selfie that turned into the very first page of our story.",
    },
    {
      image: "/images/roza/photo-01-campus.webp",
      alt: "Smiling together in matching black outfits",
      position: "46% 24%",
      caption: "Matching under the sun",
      story:
        "Black tops with white trim, denim, and sunlight catching your hair under the campus tent — you made an ordinary university day look effortlessly cinematic.",
    },
    {
      image: "/images/roza/photo-02-laugh-hq.webp",
      alt: "Candid laughing selfie together",
      position: "50% 34%",
      caption: "Pure joy, up close",
      story:
        "You smiling soft in maroon while I lean in laughing like an idiot — nothing beats how happy and easy everything feels when you’re right beside me, Rozan.",
    },
    {
      image: "/images/roza/photo-03-concert.webp",
      alt: "Together under concert stage lights at night",
      position: "45% 38%",
      caption: "Under the stage lights",
      story:
        "Glowing stage lights, night air, and your soft pink shirt standing out in the crowd — a concert full of music, yet my favorite part of the night was just standing next to you.",
    },
    {
      image: "/images/roza/photo-04-walk.webp",
      alt: "Standing together on campus",
      position: "46% 36%",
      caption: "Side by side, always",
      story:
        "Burgundy sweater, black cardigan, and that quiet confidence standing shoulder to shoulder on campus — the day we chose to dream bigger and grow together.",
    },
    {
      image: "/images/roza/photo-05-bunny.webp",
      alt: "Playful selfie together with bunny ears",
      position: "50% 32%",
      caption: "Our goofy side",
      story:
        "Cream pullover, varsity jacket, bunny ears, and zero seriousness — I love how we can go from serious dreams to laughing over silly filters in two seconds.",
    },
    {
      image: "/images/roza/photo-06-mirror-v2.webp",
      alt: "Sunny outdoor mirror selfie by the palm trees",
      position: "46% 30%",
      caption: "Palm trees & sunshine",
      story:
        "Crisp white shirts, palm trees behind us, pink drink in one hand and phone in the other — just another sunny day made infinitely better with you in it.",
    },
  ],
  timeline: [
    {
      date: "2026-08-12",
      title: "First photo in Cairo",
      description:
        "Our very first official photo together in Cairo — the moment our real story quietly began.",
      memory: 0,
      detail:
        "Looking back at this day, I didn’t know yet how deeply you’d brighten my whole life — I just knew I loved being right beside you.",
    },
    {
      date: "2026-09-27",
      title: "Matching on campus",
      description:
        "Our first days at university together, matching outfits, looking so good side by side with your hair catching the breeze.",
      memory: 1,
      detail:
        "Everyone around us was rushing by, and all I could see was how effortlessly beautiful you looked next to me.",
    },
    {
      date: "2026-09-28",
      title: "Right by my side",
      description:
        "You leaning in with that sweet smile, taking a selfie with me and glowing just being right next to me.",
      memory: 2,
      detail:
        "That smile brings me more peace than words could ever explain — it’s still my favorite view in the world.",
    },
    {
      date: "2026-10-02",
      title: "Our first concert",
      description:
        "Our very first concert together — music in the air, bright lights behind us, and a special night I’ll never forget.",
      memory: 3,
      detail:
        "Even with the whole crowd singing, the best part of the night was simply standing beside you.",
    },
    {
      date: "2026-12-14",
      title: "Growing together",
      description:
        "The day we decided to build something bigger, work hard, and grow and succeed together — hand in hand.",
      memory: 4,
      detail:
        "Choosing to chase our dreams side by side made me even more grateful to have you as my partner in everything.",
    },
  ],
  gifts: [
    {
      title: "A promise to Rozan",
      message:
        "I promise to always protect your peace, cheer loudest for your dreams, and remind you every single day how deeply you’re loved.",
    },
    {
      title: "My favorite feeling",
      message:
        "It’s the calm in my chest the moment you smile — how even the busiest campus day turns into my favorite memory just because you’re there.",
    },
    {
      title: "My daily prayer",
      message:
        "Every day I ask Allah to keep you safe, bless you with endless happiness and success, and never let that beautiful smile leave your face, Rozan.",
    },
    {
      title: "Our future together",
      message:
        "To keep growing, learning, and succeeding side by side — and may Allah unite us in the most beautiful halal way with love, mercy, and barakah.",
    },
    {
      title: "Always you",
      message:
        "Among billions of people, my heart chose you, Rozan — today, tomorrow, and for every chapter still to come.",
    },
  ],
  final: {
    image: "/images/roza/photo-04-walk.webp",
    alt: "Smiling together on campus",
    position: "46% 32%",
    background: "/images/background.webp",
    message: `This is not the end of our story.
It's only the beginning.`,
    wish: "You're my best friend, my home, my peace, my happiness, and my everything. I can't imagine my life without you. ❤️",
    signature: "Forever yours",
  },
};
export type Story = typeof site;
export type Photo = Story["memories"][number];
