export const CATEGORIES = [
  "News",
  "Movies & TV",
  "Songs",
  "Business",
  "Travel",
  "Daily Life",
];

export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

// green=beginner, yellow=intermediate, orange/red=advanced
export function levelTone(level) {
  if (level === "A1" || level === "A2") return "beginner";
  if (level === "B1" || level === "B2") return "intermediate";
  return "advanced";
}

export const VIDEOS = [
  {
    id: "v1",
    title: "World leaders meet for the annual climate summit",
    source: "BBC News",
    thumbnail: "/thumbnails/news-anchor.png",
    durationSeconds: 165,
    level: "B1",
    category: "News",
    popular: true,
  },
  {
    id: "v2",
    title: "A quiet conversation that changes everything",
    source: "Indie Film Club",
    thumbnail: "/thumbnails/movie-scene.png",
    durationSeconds: 224,
    level: "B2",
    category: "Movies & TV",
    isNew: true,
  },
  {
    id: "v3",
    title: "Acoustic session: slow ballad with clear lyrics",
    source: "Live Lounge",
    thumbnail: "/thumbnails/music-stage.png",
    durationSeconds: 198,
    level: "A2",
    category: "Songs",
    popular: true,
  },
  {
    id: "v4",
    title: "How to pitch your startup in five minutes",
    source: "TED Business",
    thumbnail: "/thumbnails/business-meeting.png",
    durationSeconds: 312,
    level: "C1",
    category: "Business",
  },
  {
    id: "v5",
    title: "A walking tour through the old town streets",
    source: "Wander Daily",
    thumbnail: "/thumbnails/travel-city.png",
    durationSeconds: 142,
    level: "A2",
    category: "Travel",
    isNew: true,
  },
  {
    id: "v6",
    title: "Making breakfast and chatting about the weekend",
    source: "Everyday English",
    thumbnail: "/thumbnails/daily-kitchen.png",
    durationSeconds: 96,
    level: "A1",
    category: "Daily Life",
    popular: true,
  },
  {
    id: "v7",
    title: "Breaking: markets react to new economic report",
    source: "CNN10",
    thumbnail: "/thumbnails/news-world.png",
    durationSeconds: 254,
    level: "B2",
    category: "News",
  },
  {
    id: "v8",
    title: "Talk show: an actor talks about their new role",
    source: "Late Night Live",
    thumbnail: "/thumbnails/talk-show.png",
    durationSeconds: 287,
    level: "B1",
    category: "Movies & TV",
    popular: true,
  },
  {
    id: "v9",
    title: "Negotiating a deal: phrases for the boardroom",
    source: "Business Fluent",
    thumbnail: "/thumbnails/business-meeting.png",
    durationSeconds: 178,
    level: "C2",
    category: "Business",
    isNew: true,
  },
  {
    id: "v10",
    title: "Ordering food and asking for directions abroad",
    source: "Wander Daily",
    thumbnail: "/thumbnails/travel-city.png",
    durationSeconds: 88,
    level: "A1",
    category: "Travel",
  },
  {
    id: "v11",
    title: "Chart-topping pop hit with sing-along subtitles",
    source: "Top Hits",
    thumbnail: "/thumbnails/music-stage.png",
    durationSeconds: 205,
    level: "B1",
    category: "Songs",
  },
  {
    id: "v12",
    title: "Roommates plan a dinner party together",
    source: "Everyday English",
    thumbnail: "/thumbnails/daily-kitchen.png",
    durationSeconds: 134,
    level: "A2",
    category: "Daily Life",
  },
];

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function durationBucket(seconds) {
  if (seconds < 120) return "short";
  if (seconds <= 300) return "medium";
  return "long";
}

// ---- Vocabulary (spaced repetition) ----

export const VOCAB = [
  {
    id: "w1",
    word: "summit",
    ipa: "/ˈsʌm.ɪt/",
    definition: "an important formal meeting between leaders",
    example: "World leaders met at the climate _____ in Paris.",
    sourceVideo: "World leaders meet for the annual climate summit",
    distractors: ["valley", "session", "ceremony"],
    due: true,
    mastered: false,
  },
  {
    id: "w2",
    word: "pitch",
    ipa: "/pɪtʃ/",
    definition: "a short persuasive presentation of an idea",
    example: "She gave a confident _____ to the investors.",
    sourceVideo: "How to pitch your startup in five minutes",
    distractors: ["speech", "report", "lecture"],
    due: true,
    mastered: false,
  },
  {
    id: "w3",
    word: "negotiate",
    ipa: "/nɪˈɡoʊ.ʃi.eɪt/",
    definition: "to discuss something to reach an agreement",
    example: "They had to _____ a better price for the contract.",
    sourceVideo: "Negotiating a deal: phrases for the boardroom",
    distractors: ["announce", "celebrate", "cancel"],
    due: true,
    mastered: false,
  },
  {
    id: "w4",
    word: "directions",
    ipa: "/dəˈrek.ʃənz/",
    definition: "instructions on how to get somewhere",
    example: "I asked a local for _____ to the station.",
    sourceVideo: "Ordering food and asking for directions abroad",
    distractors: ["decisions", "donations", "descriptions"],
    due: true,
    mastered: false,
  },
  {
    id: "w5",
    word: "ballad",
    ipa: "/ˈbæl.əd/",
    definition: "a slow, emotional song",
    example: "The singer closed the show with a gentle _____.",
    sourceVideo: "Acoustic session: slow ballad with clear lyrics",
    distractors: ["anthem", "chorus", "rhythm"],
    due: false,
    mastered: true,
  },
  {
    id: "w6",
    word: "react",
    ipa: "/riˈækt/",
    definition: "to respond to something that has happened",
    example: "Investors began to _____ to the surprising news.",
    sourceVideo: "Breaking: markets react to new economic report",
    distractors: ["retire", "reduce", "replace"],
    due: false,
    mastered: true,
  },
];

// ---- Speaking practice prompts ----

export const SPEAKING_PROMPTS = [
  {
    id: "s1",
    text: "The weather is lovely today.",
    ipa: "/ðə ˈwɛð.ər ɪz ˈlʌv.li təˈdeɪ/",
  },
  {
    id: "s2",
    text: "I would like a cup of coffee.",
    ipa: "/aɪ wʊd laɪk ə kʌp əv ˈkɔː.fi/",
  },
  {
    id: "s3",
    text: "Could you repeat that, please?",
    ipa: "/kʊd ju rɪˈpiːt ðæt pliːz/",
  },
];

// ---- Leaderboard ----

export const LEADERBOARD = [
  { rank: 1, name: "Mia Chen", xp: 2480 },
  { rank: 2, name: "Lukas Bauer", xp: 2310 },
  { rank: 3, name: "Sofia Rossi", xp: 2090 },
  { rank: 4, name: "You", xp: 1840, isYou: true },
  { rank: 5, name: "Arjun Patel", xp: 1720 },
  { rank: 6, name: "Elena Petrova", xp: 1605 },
  { rank: 7, name: "Tom Becker", xp: 1450 },
  { rank: 8, name: "Yuki Tanaka", xp: 1290 },
  { rank: 9, name: "Noah Smith", xp: 1110 },
  { rank: 10, name: "Aisha Khan", xp: 980 },
];
