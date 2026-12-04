// LINKWORD word list: everyday English words, 3 to 8 letters, every starting
// letter covered. Written out by hand for this game; the list is the game's
// vocabulary, and the rack logic only ever plays words from it.
// The array sits last in this file so a plain slice between its brackets
// reads exactly the words and nothing else.

// Is this string a word, case-insensitively?
export function isWord(word) {
  return WORD_SET.has(String(word).toLowerCase());
}

// Every word that starts with the given letter, in list order.
export function wordsStartingWith(letter) {
  const first = String(letter).toLowerCase();
  return WORDS.filter((w) => w.charAt(0) === first);
}

// The shortest and longest words the list holds, for sanity checks.
export function wordLengthRange() {
  let min = Infinity;
  let max = 0;
  for (const w of WORDS) {
    if (w.length < min) min = w.length;
    if (w.length > max) max = w.length;
  }
  return { min, max };
}

export const WORDS = [
  "able", "about", "above", "act", "add", "age", "ago", "air",
  "all", "also", "and", "ant", "any", "ape", "apple", "arc",
  "arm", "art", "ash", "ask", "ate", "away", "awful", "axe",
  "anchor", "angle", "animal", "answer", "april", "arrive", "arrow", "artist",
  "asleep",
  "baby", "back", "bad", "bag", "ball", "band", "bank", "bar",
  "bare", "bark", "barn", "base", "bath", "bay", "bead", "beam",
  "bean", "bear", "beat", "bed", "bee", "beef", "beer", "bell",
  "belt", "bend", "best", "bet", "big", "bike", "bill", "bird",
  "birth", "bit", "bite", "black", "blade", "blame", "blank", "blast",
  "blaze",
  "cab", "cage", "cake", "call", "calm", "came", "camp", "can",
  "cap", "car", "card", "care", "cart", "case", "cash", "cast",
  "cat", "catch", "cause", "cell", "cent", "chair", "chalk", "chance",
  "change", "chaos", "chap", "charge", "charm", "chart", "chase", "cheap",
  "check", "cheek", "cheer", "cheese", "chef", "chest", "chick", "chief",
  "child", "chill", "chip", "choice", "choose", "chop",
  "dad", "daily", "dairy", "dam", "damage", "dance", "dare", "dark",
  "date", "dawn", "day", "dead", "deal", "dear", "death", "debt",
  "deep", "deer", "defeat", "defend", "degree", "delay", "deliver", "demand",
  "den", "deny", "depart", "depend", "depth", "deputy", "desk", "detail",
  "detect", "develop", "device", "devil", "dial", "diamond", "diary", "did",
  "each", "eager", "eagle", "ear", "early", "earn", "earth", "east",
  "easy", "eat", "echo", "edge", "edit", "effect", "egg", "eight",
  "either", "elbow", "elder", "elect", "element", "elephant", "else", "email",
  "emerge", "employ", "empty", "end", "enemy", "energy",
  "face", "fact", "fail", "fair", "faith", "fall", "false", "family",
  "famous", "fan", "fancy", "far", "farm", "fashion", "fast", "fat",
  "fate", "father", "fault", "favor", "fear", "feather", "feature", "fee",
  "feed", "feel", "feet", "fell", "fellow", "fence", "fever", "few",
  "field", "fierce", "fight", "figure", "file", "fill", "film", "final",
  "find", "fine", "finger", "finish", "fire",
  "gain", "game", "gap", "garden", "gas", "gate", "gather", "gave",
  "gear", "gem", "gender", "gene", "general", "gentle", "get", "ghost",
  "giant", "gift", "girl", "give", "glad", "glass", "gleam", "glide",
  "global", "glory", "glove", "glow", "glue", "goal", "goat",
  "god", "gold", "golf",
  "habit", "hair", "half", "hall", "hand", "handle", "hang", "happen",
  "happy", "hard", "harm", "hat", "hate", "have", "hawk", "hay",
  "head", "heal", "health", "hear", "heart", "heat", "heavy", "height",
  "held", "hell", "hello", "help", "hen", "her", "here", "hero",
  "hers", "hey", "hidden", "high", "hill", "him", "hint", "hip",
  "hire", "his", "history", "hit", "hobby",
  "ice", "icon", "idea", "ideal", "idle", "ill", "image", "imagine",
  "impact", "import", "inch", "income", "indeed", "index", "indoor", "infant",
  "info", "ink", "inner", "input", "insect", "inside", "insist", "inspire",
  "install", "instance", "instead", "into", "iron",
  "jacket", "jail", "jam", "jar", "jaw", "jeans", "jet", "job",
  "join", "joke", "journal", "journey", "joy", "judge", "juice", "jump",
  "jungle", "junior", "junk", "just", "jaguar", "jelly", "jewel",
  "keen", "keep", "key", "kick", "kid", "kill", "kind", "king",
  "kiss", "kit", "kite", "knee", "knew", "knife", "knock", "know",
  "known",
  "lab", "label", "labor", "lack", "ladder", "lady", "lake", "lamp",
  "land", "lane", "lap", "large", "last", "late", "laugh", "law",
  "lawn", "lay", "layer", "lazy", "lead", "leaf", "leak", "lean",
  "learn", "least", "leather", "leave", "left", "leg", "legal", "lemon",
  "lend", "length", "lens", "less", "lesson", "let", "level", "liar",
  "machine", "mad", "made", "magic", "mail", "main", "major", "make",
  "male", "mall", "man", "many", "map", "march", "mark", "market",
  "marriage", "married", "marry", "mask", "mass", "master", "match", "mate",
  "math", "matter", "may", "mayor", "meal", "mean", "meant", "measure",
  "meat", "media", "meet", "member", "memory", "mental", "mention", "menu",
  "mere", "mess", "metal", "method", "middle",
  "nail", "name", "narrow", "nation", "native", "nature", "near", "neat",
  "neck", "need", "needle", "neighbor", "neither", "nerve", "nest", "net",
  "network", "never", "new", "news", "next", "nice", "night", "nine",
  "noble", "nod", "noise", "none", "north", "nose",
  "oak", "oar", "oat", "object", "observe", "obtain", "obvious", "occasion",
  "occupy", "occur", "ocean", "odd", "off", "offer", "office", "officer",
  "often", "oil", "old", "once", "one", "only", "onto", "open",
  "opera", "opinion", "oppose", "orange", "orbit", "order",
  "pace", "pack", "page", "pain", "paint", "pair", "pale", "pan",
  "panel", "panic", "paper", "parent", "park", "part", "party", "pass",
  "past", "path", "patient", "pattern", "pause", "pay", "peace", "peach",
  "peak", "peanut", "pear", "pen", "pencil", "people", "per", "perfect",
  "perform", "perhaps", "period", "permit", "person", "pet", "phase", "phone",
  "photo", "phrase", "pick", "picture", "pie",
  "quality", "quarter", "queen", "question", "quick", "quiet", "quite", "quiz",
  "quote",
  "race", "rack", "radio", "rail", "rain", "raise", "ran", "range",
  "rank", "rapid", "rare", "rate", "rather", "raw", "ray", "reach",
  "react", "read", "ready", "real", "reason", "recall", "receive", "recent",
  "recipe", "record", "red", "reduce", "refer", "reflect", "reform", "refuse",
  "regard", "region", "regret", "regular", "relate", "release", "relief", "rely",
  "remain", "remember", "remind", "remote", "remove",
  "sad", "safe", "sail", "salad", "sale", "salt", "same", "sand",
  "sat", "save", "say", "scale", "scan", "scare", "scene", "school",
  "science", "scope", "score", "sea", "seal", "search", "season", "seat",
  "second", "secure", "section", "see", "seed", "seek", "seem", "seen",
  "self", "sell", "send", "sense", "sent", "series", "serious", "serve",
  "set", "settle", "seven", "several", "shade",
  "table", "tail", "take", "tale", "talk", "tall", "tank", "tap",
  "tape", "target", "task", "taste", "tax", "tea", "teach", "team",
  "tear", "tech", "tell", "ten", "tend", "tennis", "tent", "term",
  "test", "text", "than", "thank", "that", "the", "their", "them",
  "then", "there", "these", "they", "thick", "thin", "thing", "think",
  "third", "this", "those", "though", "thought",
  "ugly", "ultimate", "unable", "uncle", "under", "unit", "unite", "unity",
  "unknown", "unless", "until", "upon", "upper", "upset", "urban", "urge",
  "use", "used", "useful", "user",
  "vacation", "valley", "value", "van", "various", "vary", "vast", "velvet",
  "vehicle", "vendor", "venture", "verb", "very", "vessel", "vet", "via",
  "victim", "video", "view", "village", "vine", "violent",
  "wage", "wait", "wake", "walk", "wall", "want", "war", "warm",
  "warn", "wash", "waste", "watch", "water", "wave", "way", "weak",
  "wealth", "weapon", "wear", "weather", "web", "wedding", "week", "weigh",
  "weird", "welcome", "well", "west", "wet", "what", "wheel", "when",
  "where", "which", "while", "white", "who", "whole", "whose", "why",
  "xray", "xenon", "xylem",
  "yard", "year", "yell", "yellow", "yes", "yet", "yield", "yoga",
  "you", "young", "your", "youth",
  "zebra", "zero", "zone", "zoo", "zoom", "zip",
  "banana", "basket", "battle", "beauty", "become", "before", "behind",
  "believe", "belong", "beside", "better", "between", "beyond", "bicycle",
  "biggest", "birthday", "blanket", "border", "bottle", "bottom", "bought",
  "branch", "breath", "breeze", "bridge", "bright", "broken", "brother",
  "brought", "bubble", "bucket", "budget", "building", "bullet", "button",
  "kitchen", "kettle", "kindly", "kingdom", "kitten", "knight",
  "teacher", "temple", "terrible", "theater", "theory", "thirst", "thorough",
  "thousand", "through", "thunder", "ticket", "tissue", "tobacco",
  "together", "toilet", "tomato", "tomorrow", "tongue", "tonight", "toward",
  "travel", "treasure", "trouble", "tunnel", "turkey",
  "yourself", "zipper", "zombie"
];

// Fast lookup: is a string a word in the list?
export const WORD_SET = new Set(WORDS);
