const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const filmJs = fs.readFileSync(path.join(root, "js/film.js"), "utf8");
const filmCss = fs.readFileSync(path.join(root, "css/film.css"), "utf8");

function has(needle) {
  assert.ok(html.includes(needle), "missing: " + needle);
}

[
  "Cinematic AI Ads for US Brands | New Chapter AI Studio",
  'rel="canonical" href="https://newchapteraistudio.com/"',
  'property="og:title"',
  'property="og:image" content="https://newchapteraistudio.com/assets/images/og-share.jpg"',
  "static.cloudflareinsights.com/beacon.min.js",
  "4767ca6e1e7e48c88de292ce6e66c8ca",
  "Skip to work",
  ">Work<",
  ">Tour<",
  ">Stills<",
  ">Hire<",
  ">Services<",
  ">FAQ<",
  ">About<",
  ">Contact<",
  "Portfolio and studio",
  "New",
  "Chapter <em>AI</em>",
  "Studio",
  "Cinematic stories, generated.",
  "AI video ads with a published price. A 15-second ad is $75. Three ads are $200. Four a month is $500.",
  "See the packages",
  "Buy a $75 ad",
  "$75 · one 15-second ad",
  "$200 · 3-ad pack",
  "$500/mo · 4 ads",
  "New Chapter AI Studio <span class=\"sep\" aria-hidden=\"true\">/</span> Remote, across the United States",
  ">Scroll<",
  "01 — Packages",
  "Buy an ad. Or a month of them.",
  "Read the services page",
  "7 Hooks That Make a 15-Second Ad Stop the Scroll",
  "Single Ad",
  "One 15-second ad.",
  "$75",
  "3-Ad Pack",
  "Three ads, planned together.",
  "$200",
  "Monthly",
  "Four ads a month.",
  "$500/mo",
  "02 — Films",
  "Selected work",
  "AI Real Estate Tour",
  "assets/videos/real-estate-tour.mp4",
  "assets/images/real-estate-tour-poster.jpg",
  "AI Lifestyle Reel",
  "assets/videos/lifestyle-reel.mp4",
  "assets/images/lifestyle-reel-poster.jpg",
  "Nothing Goes Unsaid",
  "assets/videos/theoria-nothing-goes-unsaid.mp4",
  "assets/images/theoria-nothing-goes-unsaid-poster.jpg",
  "A vertical UGC-style spokesperson ad for the book Nothing Goes Unsaid and the Theoria app, from a direct-to-camera read to the cover and the quiz.",
  "Cinematic Character Reel",
  "assets/videos/character-vlog-reel.mp4",
  "assets/images/character-vlog-reel-poster.jpg",
  "A day-to-night lifestyle vlog of one character held in frame, from a morning walk and a commute to training notes and night streets.",
  "Cinematic AI Music Video",
  "assets/videos/cinematic-music-video.mp4",
  "assets/images/cinematic-music-video-poster.jpg",
  "A short narrative from rainy night streets to a golden sunrise, with a lip-sync performance and a graded color arc.",
  "03 — Stills",
  "Image gallery",
  "04 — Services",
  "AI video ads for US brands.",
  "Product and e-commerce ads",
  "AI spokesperson videos",
  "Social ad clips",
  "Brand films and cinematic spots",
  "AI product photography",
  "How it works",
  "From brief to delivery.",
  ">Brief<",
  ">Storyboard<",
  ">Production<",
  ">Delivery<",
  "Have a brand that needs a film?",
  "05 — FAQ",
  "Questions, answered.",
  "What is an AI ad?",
  "How long does a project take?",
  "How do revisions work?",
  "What do you need from me?",
  "What usage rights do I get?",
  "How does pricing work?",
  "Which formats and aspect ratios can you deliver?",
  "Who owns the finished content?",
  "Do you work with US businesses?",
  "06 — About",
  "New Chapter AI Studio.",
  "If a frame says Placeholder",
  "07 — Contact",
  "Start a project.",
  "hello@newchapteraistudio.com",
  'id="newsletter"',
  'action="https://app.kit.com/forms/10251164/subscriptions"',
  'name="first_name"',
  'name="email_address"',
  "Send the guide",
  "Get a USD quote for an AI video ad.",
  "https://buy.stripe.com/dRmfZa8avgnC7lFbGyc3m00",
  "https://buy.stripe.com/5kQ3coduP8Va49tdOGc3m01",
  "https://buy.stripe.com/9B6fZafCXgnC5dxfWOc3m02",
  "mailto:hello@newchapteraistudio.com?subject=Quote%20request%20%E2%80%94%20New%20Chapter%20AI%20Studio",
  "© 2026 New Chapter AI Studio LLC",
  'href="gild/"',
  'href="theoria/"',
  'href="privacy.html"',
  'href="terms.html"',
  "Back to top",
  'id="lightbox"',
  'id="video-grid"',
  'id="image-grid"',
  'id="hero-media"',
  "data/media.js",
  "js/main.js"
].forEach(has);

assert.strictEqual((html.match(/dRmfZa8avgnC7lFbGyc3m00/g) || []).length, 3);
assert.strictEqual((html.match(/5kQ3coduP8Va49tdOGc3m01/g) || []).length, 2);
assert.strictEqual((html.match(/9B6fZafCXgnC5dxfWOc3m02/g) || []).length, 2);
assert.strictEqual((html.match(/Get a quote/g) || []).length, 2);
assert.strictEqual((html.match(/7 Hooks That Make a 15-Second Ad Stop the Scroll/g) || []).length, 2);

const ids = [];
const idRe = /<section[^>]*\sid="([^"]+)"/g;
let match;
while ((match = idRe.exec(html))) ids.push(match[1]);
assert.deepStrictEqual(ids, [
  "top",
  "work",
  "stills",
  "services",
  "process",
  "packages",
  "faq",
  "about",
  "contact"
]);
assert.ok(html.indexOf('id="tour"') > html.indexOf('id="work"'));
assert.ok(html.indexOf('id="tour"') < html.indexOf('id="stills"'));
assert.ok(html.indexOf('id="newsletter"') > html.indexOf('id="contact"'));

["privacy.html", "terms.html", "404.html", "services/index.html", "guides/7-hooks.html"].forEach(function (file) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  assert.ok(!text.includes("film.css"), file + " should not load the homepage film layer");
  assert.ok(!text.includes("film.js"), file + " should not load the homepage film script");
});

assert.ok(html.includes('href="css/film.css"'));
assert.ok(html.includes('src="js/film.js"'));
assert.ok(filmJs.includes("prefers-reduced-motion"));
assert.ok(filmJs.includes("IntersectionObserver"));
assert.ok(filmJs.includes("requestAnimationFrame"));
assert.ok(!/three|webgl|pixi/i.test(filmJs));
assert.ok(!/three|webgl/i.test(filmCss));
assert.ok(filmCss.includes("prefers-reduced-motion"));

console.log("homepage content ok");
