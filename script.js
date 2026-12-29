/* HIATO page behaviour */
const nav = document.querySelector('.nav');
const stick = () => nav.classList.toggle('is-stuck', scrollY > innerHeight * .7);
addEventListener('scroll', stick, { passive: true });
stick();

// Concepts: one slat open at a time, by hover, tap or keyboard
const slats = [...document.querySelectorAll('.slat')];
const wide = matchMedia('(min-width: 900px)');
const open = slat => slats.forEach(s => {
    s.classList.toggle('is-open', s === slat);
    s.firstElementChild.setAttribute('aria-expanded', String(!wide.matches || s === slat));
});
slats.forEach(slat => {
    slat.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(slat); });
    slat.firstElementChild.addEventListener('click', () => open(slat));
    slat.firstElementChild.addEventListener('focus', () => open(slat));
});
const sync = () => open(slats.find(s => s.classList.contains('is-open')) || slats[0]);
wide.addEventListener('change', sync);
sync();

// Castelló clip: loads and plays only while on screen, never with reduced motion
const clip = document.querySelector('.work-video');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) clip.play().catch(() => {});
        else clip.pause();
    }, { threshold: .2 }).observe(clip);
}

// Contact: there is no server behind this site, so the form writes a real email
const form = document.querySelector('.contact-form');
form.addEventListener('submit', e => {
    e.preventDefault();
    const { name, message } = Object.fromEntries(new FormData(form));
    location.href = `mailto:hello@allometrik.com?subject=${encodeURIComponent(form.dataset.subject.replace('{name}', name))}&body=${encodeURIComponent(`${message}\n\n${name}`)}`;
    form.querySelector('.form-note').textContent = form.dataset.done;
});
