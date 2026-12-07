
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===btn));
  document.querySelectorAll('[data-plan-group]').forEach(el=>el.classList.toggle('hidden',el.dataset.planGroup!==btn.dataset.tab));
}));
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

(() => {
  const targets = document.querySelectorAll(
    'section .wrap, .feature, .plan, .service, .content-card, .security, .reward, .vps-card, .callout'
  );
  targets.forEach((el, i) => {
    if (!el.classList.contains('page-hero')) el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min((i % 4) * 65, 195)}ms`;
  });

  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  targets.forEach(el => observer.observe(el));
})();
