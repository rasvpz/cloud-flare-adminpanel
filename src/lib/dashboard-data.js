export const navigationGroups = [
  {
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: "bi-grid-1x2-fill" },
      { id: "products", label: "Products", icon: "bi-box-seam" },
      { id: "categories", label: "Categories", icon: "bi-collection" },
      { id: "qr-batches", label: "QR batches", icon: "bi-qr-code" },
      { id: "rewards", label: "Rewards", icon: "bi-gift" },
    ],
  },
  {
    label: "People",
    items: [
      { id: "members", label: "Members", icon: "bi-people" },
      { id: "redemptions", label: "Redemptions", icon: "bi-ticket-perforated" },
    ],
  },
  {
    label: "Manage",
    items: [
      { id: "reports", label: "Reports", icon: "bi-bar-chart-line" },
      { id: "settings", label: "Settings", icon: "bi-gear" },
      { id: "content", label: "Content pages", icon: "bi-file-earmark-text" },
    ],
  },
];

export const pageDescriptions = {
  products: "Manage product details, scan points, featured placements, and product images.",
  categories: "Organize your catalog into categories and control which ones are visible.",
  "qr-batches": "Generate traceable QR code batches and review their scan and remaining counts.",
  rewards: "Create rewards, set point requirements and stock, and arrange the rewards list.",
  members: "Search member accounts, review loyalty totals, and inspect member activity.",
  redemptions: "Review requests and move redemptions through their fulfillment statuses.",
  reports: "Explore loyalty program performance, scans, points, and member growth.",
  settings: "Configure welcome points, tier thresholds, and loyalty program defaults.",
  content: "Edit the terms, privacy, and support content shown in the member app.",
};

export const summaryStats = [
  {
    id: "members",
    label: "Total members",
    value: "24,892",
    change: "+12.8%",
    context: "vs. last month",
    icon: "bi-people",
    color: "gold",
  },
  {
    id: "generated",
    label: "QR codes generated",
    value: "85,400",
    change: "+8,000",
    context: "this month",
    icon: "bi-qr-code",
    color: "blue",
  },
  {
    id: "scanned",
    label: "QR codes scanned",
    value: "62,184",
    change: "+18.4%",
    context: "vs. last month",
    icon: "bi-upc-scan",
    color: "green",
  },
  {
    id: "issued",
    label: "Points issued",
    value: "4.82M",
    change: "+15.2%",
    context: "vs. last month",
    icon: "bi-stars",
    color: "gold",
  },
  {
    id: "redeemed",
    label: "Points redeemed",
    value: "1.26M",
    change: "+6.7%",
    context: "vs. last month",
    icon: "bi-gift",
    color: "red",
  },
];

export const scanChart = [
  { day: "Mon", count: 318, label: "318 scans" },
  { day: "Tue", count: 425, label: "425 scans" },
  { day: "Wed", count: 372, label: "372 scans" },
  { day: "Thu", count: 560, label: "560 scans" },
  { day: "Fri", count: 488, label: "488 scans" },
  { day: "Sat", count: 710, label: "710 scans" },
  { day: "Sun", count: 602, label: "602 scans" },
];

export const recentBatches = [
  { id: "BTH-2026-0048", product: "Cloud Flare Sparkling Water", range: "4,001 – 5,000", scanned: 624, total: 1000, date: "19 Dec 2026" },
  { id: "BTH-2026-0047", product: "Cloud Flare Energy", range: "3,001 – 4,000", scanned: 891, total: 1000, date: "17 Dec 2026" },
  { id: "BTH-2026-0046", product: "Cloud Flare Classic", range: "2,001 – 3,000", scanned: 1000, total: 1000, date: "14 Dec 2026" },
];

export const recentActivity = [
  { id: "TXN-EARN-MR-4C8K2P", name: "Meera Raghavan", detail: "Scanned Cloud Flare Sparkling Water", points: "+25 pts", time: "2 min ago", kind: "earn" },
  { id: "TXN-REDEEM-AK-9L3M1Q", name: "Arjun Kumar", detail: "Redeemed Insulated Bottle", points: "−250 pts", time: "8 min ago", kind: "redeem" },
  { id: "TXN-EARN-PS-2N7D5B", name: "Priya Sharma", detail: "Scanned Cloud Flare Energy", points: "+40 pts", time: "14 min ago", kind: "earn" },
];
