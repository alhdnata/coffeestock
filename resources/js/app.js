import './bootstrap';
import { animate, stagger } from 'motion';
import Lenis from 'lenis';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const loginForm = document.querySelector('.loginCard');
if (loginForm) {
	const password = loginForm.querySelector('#login-password');
	const toggle = loginForm.querySelector('[data-password-toggle]');
	toggle?.addEventListener('click', () => {
		const visible = password.type === 'password';
		password.type = visible ? 'text' : 'password';
		toggle.setAttribute('aria-pressed', String(visible));
		toggle.setAttribute('aria-label', visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
		password.focus({ preventScroll: true });
	});

	loginForm.addEventListener('submit', (event) => {
		if (loginForm.dataset.submitting === 'true') {
			event.preventDefault();
			return;
		}
		loginForm.dataset.submitting = 'true';
		const submit = loginForm.querySelector('.loginSubmit');
		if (submit) {
			submit.disabled = true;
			submit.setAttribute('aria-busy', 'true');
			submit.innerHTML = '<span class="buttonSpinner" aria-hidden="true"></span><span>Memeriksa...</span>';
		}
	});

	if (!reducedMotion) {
		animate(loginForm.querySelectorAll('.loginEyebrow, h1, .loginLead, label, .loginField, .loginError, .loginSubmit, .loginAccess'),
			{ opacity: [0, 1], y: [12, 0] }, { duration: 0.38, delay: stagger(0.055), ease: 'easeOut' });
		animate(document.querySelector('.loginIntro'), { opacity: [0, 1], x: [-12, 0] }, { duration: 0.45, ease: 'easeOut' });
		animate(document.querySelector('.loginCopyright'), { opacity: [0, 1], y: [6, 0] }, { duration: 0.35, delay: 0.2, ease: 'easeOut' });
	}
}

if (!reducedMotion) {
	const lenis = new Lenis({
		autoRaf: true,
		smoothWheel: true,
		prevent: (node) => Boolean(node.closest('dialog, .dialogBody, aside, .scroll')),
	});

	lenis.on('scroll', ({ scroll }) => {
		document.documentElement.style.setProperty('--coffee-parallax', `${Math.min(scroll * 0.025, 24)}px`);
	});
}

function animatePage(root = document) {
 const formatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
 root.querySelectorAll('.statInfo [data-count-target]:not([data-counted])').forEach((counter) => {
	const target = Number(counter.dataset.countTarget);
	counter.dataset.counted = 'true';
	if (reducedMotion) {
	 counter.textContent = formatter.format(target);
	 return;
	}

	animate(0, target, {
	 duration: 0.3,
	 ease: 'easeOut',
	 onUpdate: (value) => { counter.textContent = formatter.format(Math.round(value)); },
	});
 });

 if (reducedMotion) return;

 const cards = [...root.querySelectorAll('.statCard, .stock, .plot, .latest, .journal, #content > .scroll')]
	.filter((card) => !card.dataset.motionEntered);
 cards.forEach((card) => { card.dataset.motionEntered = 'true'; });
 if (cards.length) {
	animate(cards, { opacity: [0, 1], y: [10, 0] }, {
	 duration: 0.28,
	 delay: stagger(0.04),
			ease: 'easeOut',
		});
	}

 const bars = [...root.querySelectorAll('.graph .bar i')].filter((bar) => !bar.dataset.motionEntered);
 bars.forEach((bar) => { bar.dataset.motionEntered = 'true'; });
	if (bars.length) {
		animate(bars, { scaleY: [0, 1] }, {
	 duration: 0.28,
	 delay: stagger(0.025),
			ease: 'easeOut',
		});
	}

 const rows = [...root.querySelectorAll('#result tbody tr, #content > .scroll tbody tr')]
	.filter((row) => !row.dataset.motionEntered);
 rows.forEach((row) => { row.dataset.motionEntered = 'true'; });
	if (rows.length) {
	animate(rows, { opacity: [0, 1], y: [5, 0] }, {
	 duration: 0.24,
	 delay: stagger(0.02),
			ease: 'easeOut',
		});
	}
}

const app = document.querySelector('#app');
if (app) {
	if (!reducedMotion) {
		animate(document.body, { opacity: [0.96, 1], y: [4, 0] }, { duration: 0.24, ease: 'easeOut' });
	}

	document.addEventListener('click', (event) => {
		const anchor = event.target.closest('a[href]');
		if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		if (anchor.target || anchor.hasAttribute('download') || anchor.href.startsWith('mailto:') || anchor.href.startsWith('tel:')) return;

		const next = new URL(anchor.href, window.location.href);
		if (next.origin !== window.location.origin || next.pathname === window.location.pathname && next.search === window.location.search || next.hash && next.pathname === window.location.pathname) return;
		event.preventDefault();
		if (reducedMotion) {
			window.location.assign(next.href);
			return;
		}

		animate(document.body, { opacity: [1, 0.86], y: [0, -4] }, { duration: 0.22, ease: 'easeIn' }).finished
			.then(() => window.location.assign(next.href));
	}, { capture: true });

	const observer = new MutationObserver((mutations) => {
		if (mutations.some(({ type, target }) => type === 'childList' && target.closest?.('#content'))) {
			animatePage(app);
		}

		const dialog = document.querySelector('#dialog[open]');
		if (dialog && mutations.some(({ type, target }) => type === 'attributes' && target === dialog)) {
			animate(dialog, { opacity: [0, 1], scale: [0.97, 1], y: [8, 0] }, {
			 duration: 0.24,
				ease: 'easeOut',
			});
		}
	});
	observer.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
	const dialog = document.querySelector('#dialog');
	if (dialog) observer.observe(dialog, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
	animatePage(app);
}
