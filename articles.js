/* SOLIDROIT: تحميل المقالات المنشورة من مجلد articles في مستودع GitHub العام. */
(() => {
  "use strict";
  const OWNER = "solaymanaznag35-collab";
  const REPO = "solidrout";
  const BRANCH = "main"; // إذا كان الفرع الافتراضي master، غيّر هذه القيمة إلى master.
  const ARTICLES_FOLDER = "articles";
  const grid = document.getElementById("articlesGrid");
  if (!grid) return;

  const status = (message) => {
    grid.replaceChildren();
    const p = document.createElement("p");
    p.className = "articles-status";
    p.textContent = message;
    grid.appendChild(p);
  };

  function parseArticle(raw, filename) {
    const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
    if (!match) return null;
    const meta = {};
    for (const line of match[1].split(/\r?\n/)) {
      const pair = line.match(/^([\w-]+):\s*(.*)$/);
      if (!pair) continue;
      let value = pair[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      meta[pair[1]] = value;
    }
    const published = meta.published === true || String(meta.published).toLowerCase() === "true";
    return {
      slug: filename.replace(/\.md$/i, ""),
      title: meta.title || "مقال قانوني",
      category: meta.category || "مقالات قانونية",
      description: meta.description || "اقرأ هذا المقال على منصة SOLIDROIT.",
      image: meta.featured_image || "",
      date: meta.date || "",
      published
    };
  }

  function makeCard(post) {
    const card = document.createElement("article");
    card.className = "content-card article-card-live";

    if (post.image) {
      const img = document.createElement("img");
      img.className = "article-card-image";
      img.src = post.image;
      img.alt = post.title;
      img.loading = "lazy";
      img.onerror = () => img.remove();
      card.appendChild(img);
    }

    const category = document.createElement("span");
    category.className = "card-index";
    category.textContent = post.category;

    const symbol = document.createElement("div");
    symbol.className = "card-symbol";
    symbol.textContent = "§";

    const heading = document.createElement("h3");
    heading.textContent = post.title;

    const desc = document.createElement("p");
    desc.textContent = post.description;

    const link = document.createElement("a");
    link.href = `article.html?slug=${encodeURIComponent(post.slug)}`;
    link.textContent = "اقرأ المقال ←";

    card.append(category, symbol, heading, desc, link);
    return card;
  }

  async function loadArticles() {
    status("جاري تحميل المقالات العلمية...");
    const api = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${ARTICLES_FOLDER}?ref=${encodeURIComponent(BRANCH)}`;
    const response = await fetch(api, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) {
      throw new Error(response.status === 404
        ? "تعذر العثور على مجلد المقالات. تأكد من وجود مجلد articles وأن المستودع عام والفرع مضبوط في articles.js."
        : "تعذر الوصول إلى ملفات المقالات في GitHub. تحقق من اتصال الإنترنت وإعدادات المستودع.");
    }
    const files = await response.json();
    const markdownFiles = files.filter(file => file.type === "file" && file.name.toLowerCase().endsWith(".md"));
    if (!markdownFiles.length) {
      status("لا توجد مقالات منشورة بعد. يمكنك إضافة أول مقال من لوحة إدارة SOLIDROIT.");
      return;
    }

    const results = await Promise.all(markdownFiles.map(async file => {
      try {
        const res = await fetch(file.download_url);
        if (!res.ok) return null;
        return parseArticle(await res.text(), file.name);
      } catch (_) { return null; }
    }));

    const posts = results.filter(post => post && post.published)
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    grid.replaceChildren();
    if (!posts.length) {
      status("لا توجد مقالات منشورة حالياً. المقالات المحفوظة كمسودات لا تظهر للزوار.");
      return;
    }
    posts.slice(0, 9).forEach(post => grid.appendChild(makeCard(post)));
  }

  loadArticles().catch(error => status(error.message || "حدث خطأ أثناء تحميل المقالات."));
})();
