export function collectionNameFromKey(key = "", type = "collection") {
  const k = (key || "").trim().toLowerCase();
  if (!k) return "";
  if (type === "single") return k;
  // naive pluralization
  if (/[^\Waeiou]y$/.test(k)) return k.replace(/y$/, "ies"); // category -> categories
  if (/(s|x|z|ch|sh)$/.test(k)) return k + "es"; // class -> classes
  return k + "s"; // blog -> blogs
}

// ---- Human-readable labels for schema keys ----
// "heroImg" -> "Hero Image", "seo.metaTitle" -> "Meta Title", "tagMonths" -> "Best Months to Visit"
const ABBR = {
  seo: "SEO", url: "URL", img: "Image", imgs: "Images", id: "ID", cta: "CTA",
  faq: "FAQ", faqs: "FAQs", gst: "GST", gstin: "GSTIN", pan: "PAN", sac: "SAC",
  otp: "OTP", smtp: "SMTP", gtm: "GTM", api: "API", pdf: "PDF", inr: "INR",
};
const OVERRIDES = {
  tagMonths: "Best Months to Visit",
  heroImg: "Hero Image",
  displayImg: "Display Image",
  pricePerPerson: "Price per Person",
};

export function humanize(key = "") {
  const last = String(key).split(".").pop() || "";
  if (OVERRIDES[last]) return OVERRIDES[last];
  return last
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(" ")
    .filter(Boolean)
    .map((w) => ABBR[w.toLowerCase()] ?? w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

// Use a hand-written label when it already reads like words, otherwise humanise.
export function labelFor(field = {}) {
  const raw = String(field.label || "").replace(/\*+$/, "").trim();
  if (raw && /\s/.test(raw)) return raw;
  return humanize(raw || field.key || "");
}

// "Tour" -> "Tours", "Category" -> "Categories", "Enquiries" stays. For menu and page titles.
export function pluralLabel(label = "") {
  const s = String(label).trim();
  if (!s || /s$/i.test(s)) return s;
  if (/[^aeiou]y$/i.test(s)) return s.slice(0, -1) + "ies";
  if (/(x|z|ch|sh)$/i.test(s)) return s + "es";
  return s + "s";
}
