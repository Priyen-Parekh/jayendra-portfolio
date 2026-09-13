(() => {
  // Content stays readable without JavaScript or with reduced motion enabled.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06 });
  document.querySelectorAll('.role-grid article, .job, .about-right, .community').forEach((el) => {
    el.classList.add('reveal-ready');
    observer.observe(el);
  });
})();
