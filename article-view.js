import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.4.2/+esm";
import DOMPurify from "https://cdn.jsdelivr.net/npm/dompurify@3.5.1/+esm";

const OWNER = "solaymanaznag35-collab";
const REPO = "solidrout";
const BRANCH = "main"; // يجب أن تطابق قيمة BRANCH في articles.js.
const FOLDER = "articles";

function parseArticle(raw) {
  const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
  if (!match) throw new Error("صيغة ملف المقال غير صحيحة.");
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([\w-]+):\s*(.*)$/);
    if (!pair) continue;
    let value = pair[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    meta[pair[1]] = value;
  }
  return { meta, body: raw.slice(match[0].length).trim() };
}

const status = document.getElementById("articleStatus");
const article = document.getElementById("articleContent");
const params = new URLSearchParams(window.location.search);
const slug = params.get("slug") || "";

try {
  if (!slug || !/^[\p{L}\p{N}_-]+$/u.test(slug)) throw new Error("رابط المقال غير صالح.");
  const filePath = `${FOLDER}/${encodeURIComponent(slug)}.md`;
  const url = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${filePath}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("لم يتم العثور على المقال. ربما حُذف أو لم يُنشر بعد.");
  const { meta, body } = parseArticle(await response.text());
  if (String(meta.published).toLowerCase() !== "true") throw new Error("هذا المقال غير منشور حالياً.");

  document.title = `${meta.title || "مقال قانوني"} | SOLIDROIT`;
  document.getElementById("articleTitle").textContent = meta.title || "مقال قانوني";
  document.getElementById("articleCategory").textContent = meta.category || "مقالات قانونية";
  document.getElementById("articleDescription").textContent = meta.description || "";
  document.getElementById("articleAuthor").textContent = meta.author ? `إعداد: ${meta.author}` : "إعداد: SOLIDROIT";

  const date = document.getElementById("articleDate");
  if (meta.date && !Number.isNaN(new Date(meta.date).getTime())) {
    date.dateTime = meta.date;
    date.textContent = new Intl.DateTimeFormat("ar-MA", { year: "numeric", month: "long", day: "numeric" }).format(new Date(meta.date));
  }

  if (meta.featured_image) {
    const img = document.getElementById("articleImage");
    img.src = meta.featured_image;
    img.alt = meta.title || "صورة المقال";
    img.hidden = false;
    img.onerror = () => { img.hidden = true; };
  }

  marked.setOptions({ gfm: true, breaks: false });
  const rendered = marked.parse(body);
  document.getElementById("articleBody").innerHTML = DOMPurify.sanitize(rendered);
  status.hidden = true;
  article.hidden = false;
} catch (error) {
  status.textContent = error.message || "حدث خطأ أثناء تحميل المقال.";
}
