const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => mainNav.classList.toggle("open"));
  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => mainNav.classList.remove("open")));
}
document.getElementById("year").textContent = new Date().getFullYear();

// غيّر هذا البريد إلى بريدك الحقيقي قبل النشر.
const mailLink = document.querySelector('.contact-inner .btn');
if (mailLink) mailLink.href = 'mailto:YOUR-EMAIL@example.com';
 <div class="container about-grid">
    <div class="about-art"><div class="art-frame"><span class="laurel">§</span><strong>SOLIDROIT</strong><small>SCIENCE · LAW · BUSINESS</small></div></div>
    <div class="about-copy">