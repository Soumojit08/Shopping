export const formatPrice = (price) => {
  const num = Number(price);
  if (!Number.isFinite(num)) return "";
  return `₹${num.toLocaleString("en-IN")}`;
};

export const formatRating = (avgRating) => {
  const num = Number(avgRating);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num.toFixed(1);
};

export const formatCount = (count, compact = false) => {
  const num = Number(count);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (compact && num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return Math.round(num).toLocaleString("en-IN");
};

export const normalizeImageUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  return url.replace(/^http:\/\//i, "https://");
};

const decodeEntities = (text) =>
  text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

export const parseDescription = (raw) => {
  if (!raw || typeof raw !== "string") return { paragraphs: [], bullets: [] };

  const bulletMatches = [...raw.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  const bullets = bulletMatches
    .map((match) =>
      decodeEntities(match[1].replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((item) => item && item.toUpperCase() !== "NA");

  const withoutLists = raw.replace(/<ul[^>]*>[\s\S]*?<\/ul>/gi, "\n");
  const normalized = withoutLists
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<b[^>]*>[\s\S]*?<\/b>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const paragraphs = decodeEntities(normalized)
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(
      (line) =>
        line.length > 1 &&
        line.toUpperCase() !== "NA" &&
        !bullets.includes(line),
    );

  return { paragraphs, bullets };
};

export const parseAttributes = (raw) => {
  if (!raw || typeof raw !== "string") return [];
  const entries = [];
  const regex = /'([^']+)'\s*:\s*'([^']*)'/g;
  let match = regex.exec(raw);
  while (match !== null) {
    const label = match[1].trim();
    const value = match[2].trim();
    if (
      label &&
      value &&
      value.toUpperCase() !== "NA" &&
      value.toLowerCase() !== "none"
    ) {
      entries.push({ label, value });
    }
    match = regex.exec(raw);
  }
  return entries;
};
