export const demoCategories = [
  { id: "cat-water", name: "Water", slug: "water", image: "", active: true },
  { id: "cat-energy", name: "Energy Drinks", slug: "energy-drinks", image: "", active: true },
  { id: "cat-classic", name: "Classic Drinks", slug: "classic-drinks", image: "", active: true },
];

export const demoProducts = [
  {
    id: "prd-sparkling",
    name: "Cloud Flare Sparkling Water",
    categoryId: "cat-water",
    price: 35,
    image: "",
    description: "Lightly sparkling water for a refreshing everyday pick.",
    pointsPerScan: 25,
    active: true,
    featured: true,
  },
  {
    id: "prd-energy",
    name: "Cloud Flare Energy",
    categoryId: "cat-energy",
    price: 65,
    image: "",
    description: "A crisp energy drink with a bright citrus finish.",
    pointsPerScan: 40,
    active: true,
    featured: true,
  },
  {
    id: "prd-classic",
    name: "Cloud Flare Classic",
    categoryId: "cat-classic",
    price: 45,
    image: "",
    description: "The original Cloud Flare taste, made for any occasion.",
    pointsPerScan: 30,
    active: true,
    featured: false,
  },
];

export const demoRewards = [
  { id: "rwd-sticker", name: "Cloud Flare Sticker Pack", description: "A set of four brand stickers.", image: "", pointsRequired: 50, stock: 120, active: true, sortOrder: 1 },
  { id: "rwd-cup", name: "Reusable Cup", description: "A reusable cup for your next drink.", image: "", pointsRequired: 150, stock: 60, active: true, sortOrder: 2 },
  { id: "rwd-bottle", name: "Insulated Bottle", description: "Keep your drink cool throughout the day.", image: "", pointsRequired: 250, stock: 25, active: true, sortOrder: 3 },
  { id: "rwd-gift", name: "Cloud Flare Gift Box", description: "A curated collection of Cloud Flare favorites.", image: "", pointsRequired: 500, stock: null, active: true, sortOrder: 4 },
];

export const demoBatches = [
  { id: "BTH-2026-0048", productId: "prd-sparkling", product: "Cloud Flare Sparkling Water", start: 4001, end: 5000, total: 1000, remaining: 376, date: "19 Dec 2026" },
  { id: "BTH-2026-0047", productId: "prd-energy", product: "Cloud Flare Energy", start: 3001, end: 4000, total: 1000, remaining: 109, date: "17 Dec 2026" },
  { id: "BTH-2026-0046", productId: "prd-classic", product: "Cloud Flare Classic", start: 2001, end: 3000, total: 1000, remaining: 0, date: "14 Dec 2026" },
];

export const demoMembers = [
  { id: "mem-1", name: "Meera Raghavan", memberId: "CF-2852484", phone: "+91 98765 43210", email: "meera@example.com", tier: "Silver", availablePoints: 425, lifetimeEarned: 1125, redeemedPoints: 700, successfulScans: 38, joined: "12 Mar 2025" },
  { id: "mem-2", name: "Arjun Kumar", memberId: "CF-3841592", phone: "+91 98765 10024", email: "arjun@example.com", tier: "Bronze", availablePoints: 175, lifetimeEarned: 425, redeemedPoints: 250, successfulScans: 16, joined: "08 Aug 2025" },
  { id: "mem-3", name: "Priya Sharma", memberId: "CF-7051846", phone: "+91 98100 12345", email: "priya@example.com", tier: "Gold", availablePoints: 920, lifetimeEarned: 2670, redeemedPoints: 1750, successfulScans: 72, joined: "24 Jan 2025" },
];

export const demoRedemptions = [
  { id: "RDM-2026-0184", member: "Meera Raghavan", memberId: "CF-2852484", reward: "Insulated Bottle", points: 250, status: "Pending", date: "19 Dec 2026" },
  { id: "RDM-2026-0183", member: "Arjun Kumar", memberId: "CF-3841592", reward: "Reusable Cup", points: 150, status: "Approved", date: "18 Dec 2026" },
  { id: "RDM-2026-0182", member: "Priya Sharma", memberId: "CF-7051846", reward: "Cloud Flare Sticker Pack", points: 50, status: "Delivered", date: "16 Dec 2026" },
  { id: "RDM-2026-0181", member: "Meera Raghavan", memberId: "CF-2852484", reward: "Cloud Flare Gift Box", points: 500, status: "Rejected", date: "12 Dec 2026" },
];

export const demoMemberTransactions = [
  { id: "TXN-BONUS-CF2852484-A8K3PZ", memberId: "CF-2852484", type: "BONUS", description: "Welcome bonus", points: 175, date: "12 Mar 2025" },
  { id: "TXN-EARN-CF2852484-F2M7QD", memberId: "CF-2852484", type: "EARN", description: "Cloud Flare Sparkling Water", points: 25, date: "19 Dec 2026" },
  { id: "TXN-REDEEM-CF2852484-P4W1RJ", memberId: "CF-2852484", type: "REDEEM", description: "Insulated Bottle", points: -250, date: "03 Dec 2026" },
];

export const defaultProgramSettings = {
  companyName: "Cloud Flare",
  welcomeBonus: 175,
  unlockedRewards: 3,
  tiers: [
    { name: "Bronze", threshold: 0 },
    { name: "Silver", threshold: 1000 },
    { name: "Gold", threshold: 2500 },
    { name: "Platinum", threshold: 5000 },
  ],
};

export const defaultContentPages = {
  terms: "Welcome to Cloud Flare Rewards. By joining, you agree to use the program in accordance with these terms. Points have no cash value and may only be redeemed for available rewards.",
  privacy: "Cloud Flare uses the information you provide to manage your loyalty membership, points, and reward requests. We do not sell your personal information.",
  help: "Need help with your Cloud Flare Rewards account? Contact our support team at support@cloudflare.example or call 1800-000-000.",
};
