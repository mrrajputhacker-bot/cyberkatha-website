/* CyberKatha site behaviour. No libraries. Every page works without this file. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // Language. The page holds both languages; this only shows one. English is the default until the visitor chooses.
  const root = document.documentElement, store = { get: () => { try { return localStorage.getItem('ck-lang'); } catch { return null; } }, set: (v) => { try { localStorage.setItem('ck-lang', v); } catch {} } };
  const isHi = () => root.dataset.lang === 'hi', T = (en, hi) => isHi() ? hi : en, later = [], ask = $('.ask'), enTitle = document.title;
  const setLang = (l) => {
    const y = $$('main section, main .hero, main nav').find((e) => e.getBoundingClientRect().bottom > 120), top = y?.getBoundingClientRect().top;
    if (l === 'hi') root.dataset.lang = 'hi'; else delete root.dataset.lang;
    document.title = l === 'hi' ? root.dataset.titleHi || enTitle : enTitle;
    $$('[data-setlang]').forEach((b) => b.hasAttribute('aria-pressed') && b.setAttribute('aria-pressed', b.dataset.setlang === l && !b.closest('.both')));
    ['alt', 'aria-label'].forEach((a) => $$(`[data-hi-${a}]`).forEach((e) => { const k = 'data-en-' + a; if (!e.hasAttribute(k)) e.setAttribute(k, e.getAttribute(a)); e.setAttribute(a, e.getAttribute((l === 'hi' ? 'data-hi-' : 'data-en-') + a)); }));
    $$('option[data-hi]').forEach((o) => { o.dataset.en ??= o.textContent; if (!o.hasAttribute('value')) o.value = o.dataset.en; o.textContent = l === 'hi' ? o.dataset.hi : o.dataset.en; });
    later.forEach((f) => f());
    if (y && scrollY > 200) scrollBy({ top: y.getBoundingClientRect().top - top, behavior: 'instant' }); // keep the reader's place
  };
  const seen = (e) => isHi() ? $('x-hi', e)?.textContent ?? e.textContent : $('x-en', e)?.textContent ?? e.textContent;
  $$('x-hi').forEach((e) => { e.lang = 'hi'; }); // tells screen readers how to read it
  $$('.langs').forEach((e) => { e.hidden = false; });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-setlang]'), two = e.target.closest('[data-both]');
    if (b) { $$('.both').forEach((x) => x.classList.remove('both')); $$('[data-both]').forEach((x) => x.setAttribute('aria-pressed', false)); store.set(b.dataset.setlang); if (ask) ask.hidden = true; setLang(b.dataset.setlang); }
    if (two) { const on = (two.closest('[data-story]') || $('main')).classList.toggle('both'); two.setAttribute('aria-pressed', on); setLang(isHi() ? 'hi' : 'en'); }
    if (e.target.closest('[data-keep]')) { store.set('en'); ask.hidden = true; }
  });
  if (ask && !store.get() && (navigator.languages || [navigator.language]).some((l) => /^hi\b/i.test(l || ''))) ask.hidden = false;

  // Mobile menu
  const menu = $('.menu'), nav = $('#nav');
  if (menu && nav) {
    const set = (open) => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', open);
      menu.textContent = open ? T('Close', 'बंद करें') : T('Menu', 'मेन्यू');
    };
    later.push(() => set(nav.classList.contains('open')));
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => e.target.closest('a') && set(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); }
    });
    document.addEventListener('click', (e) => !e.target.closest('.top') && set(false));
  }

  // Five steps
  const steps = $('[data-steps]');
  if (steps) {
    const tabs = $$('[role=tab]', steps), panels = $$('.panel', steps), fill = $('.track i', steps), next = $('[data-next]', steps);
    let at = 0;
    const show = (i, focus) => {
      at = (i + tabs.length) % tabs.length;
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === at); t.tabIndex = n === at ? 0 : -1; });
      panels.forEach((p, n) => { p.hidden = n !== at; });
      fill.style.width = (at + 1) * 20 + '%';
      next.textContent = at === tabs.length - 1 ? T('Start again', 'फिर से शुरू करें') : T('Next step: ', 'अगला क़दम: ') + seen(tabs[at + 1]).trim();
      const bar = tabs[at].parentElement;
      bar.scrollLeft = tabs[at].offsetLeft - bar.offsetLeft - 20;
      if (focus) tabs[at].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); show(to, true); }
      });
    });
    next.addEventListener('click', () => show(at + 1));
    later.push(() => show(at));
    show(0);
  }

  // Photo strip
  $$('[data-reel]').forEach((reel) => {
    const by = (d) => reel.scrollBy({ left: d * reel.clientWidth * .7, behavior: calm.matches ? 'auto' : 'smooth' });
    $$('[data-by]').forEach((b) => b.addEventListener('click', () => by(+b.dataset.by)));
    reel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); by(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); }
    });
  });

  // Instagram player. Nothing is requested from Instagram until a card is pressed.
  const player = $('.player');
  if (player?.showModal) {
    const frame = $('.frame', player);
    $$('[data-reel-id]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const f = document.createElement('iframe'), t = seen($('h3', a));
      f.src = `https://www.instagram.com/reel/${a.dataset.reelId}/embed/`;
      f.title = T('Instagram video: ', 'इंस्टाग्राम वीडियो: ') + t; f.allow = 'encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.replaceChildren(f);
      $('#player-t').textContent = t; $('[data-open]', player).href = a.href;
      player.showModal();
    }));
    $('[data-close]', player).addEventListener('click', () => player.close());
    player.addEventListener('click', (e) => e.target === player && player.close());
    player.addEventListener('close', () => frame.replaceChildren()); // stops the sound
  }

  // Resource filters
  const filters = $$('[data-filter]');
  if (filters.length) {
    const items = $$('[data-for]'), count = $('[data-count]');
    filters.forEach((b) => b.addEventListener('click', () => {
      filters.forEach((x) => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.filter;
      items.forEach((i) => { i.hidden = f !== 'all' && !i.dataset.for.split(' ').includes(f); });
      count.textContent = items.filter((i) => !i.hidden).length + T(' resources shown', ' चीज़ें दिखाई जा रही हैं');
    }));
  }

  // Forms. With an endpoint set in src/config.js they POST JSON.
  // Without one they prepare an email and say so; nothing is reported as sent.
  $$('form[data-to]').forEach((form) => {
    const topic = form.elements.topic, wanted = location.hash.slice(1);
    if (topic && [...topic.options].some((o) => o.value === wanted)) topic.value = wanted;
    const fields = [...form.elements].filter((e) => e.name && e.name !== 'website');
    const say = (e) => {
      const box = document.getElementById(e.id + '-err');
      const msg = e.validity.valueMissing ? T('Please fill this in.', 'कृपया इसे भरें।')
        : e.validity.typeMismatch ? T('Enter an email address such as name@example.com.', 'ईमेल पता लिखें, जैसे name@example.com')
        : e.validity.patternMismatch ? T(e.dataset.pattern || 'Please check this entry.', 'कम से कम 10 अंकों का फ़ोन नंबर लिखें।') : '';
      if (box) box.textContent = msg;
      msg ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid');
      return !msg;
    };
    fields.forEach((e) => e.addEventListener('blur', () => e.value && say(e)));
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const bad = fields.filter((e) => !say(e));
      if (bad.length) { bad[0].focus(); return; }
      if (form.elements.website?.value) return; // spam trap
      const label = (e) => seen($(`label[for="${e.id}"]`, form)).replace(/ \((optional|वैकल्पिक)\)/, '').replace(/\?$/, '').trim();
      const value = (e) => e.tagName === 'SELECT' ? e.selectedOptions[0].textContent : e.value.trim();
      const ready = $('.ready', form), title = $('[data-title]', ready), info = $('[data-info]', ready), box = $('textarea', ready), row = $('.row', ready);
      const text = fields.filter((e) => e.value.trim()).map((e) => label(e) + ': ' + value(e)).join('\n');
      const mail = (why) => {
        const subject = form.dataset.subject + (topic ? ': ' + value(topic) : '');
        title.textContent = T('Your message is ready to send', 'आपका संदेश भेजने के लिए तैयार है');
        info.textContent = (why || '') + T(`Nothing has been sent yet. Open it in your email app and press send, or copy the text and email it to ${form.dataset.to}.`, `अभी कुछ भेजा नहीं गया है। इसे अपने ईमेल ऐप में खोलकर भेजें, या कॉपी करके ${form.dataset.to} पर ईमेल करें।`);
        box.value = text; box.hidden = false; row.hidden = false;
        $('[data-mail]', ready).href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      };
      ready.hidden = false;
      if (form.dataset.endpoint) {
        const btn = $('[type=submit]', form);
        btn.disabled = true;
        try {
          const r = await fetch(form.dataset.endpoint, {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(Object.fromEntries(fields.map((e) => [e.name, e.value.trim()])))
          });
          if (!r.ok) throw new Error(r.status);
          title.textContent = T('Message received', 'संदेश मिल गया');
          info.textContent = T('Thank you. We will reply to the email address you gave.', 'धन्यवाद। हम आपके दिए ईमेल पर जवाब देंगे।');
          box.hidden = row.hidden = true;
          form.reset();
        } catch { mail(T('The form could not reach our server. ', 'फ़ॉर्म हमारे सर्वर तक नहीं पहुँच पाया। ')); }
        btn.disabled = false;
      } else mail();
      ready.focus();
    });
    $('[data-copy]', form).addEventListener('click', async (e) => {
      const box = $('.ready textarea', form);
      try { await navigator.clipboard.writeText(box.value); e.target.closest('button').textContent = T('Copied', 'कॉपी हो गया'); }
      catch { box.select(); e.target.closest('button').textContent = T('Press Ctrl or Cmd + C', 'Ctrl या Cmd + C दबाएँ'); }
    });
  });

  // Team: each group waits until it is on screen, then its line draws and its photographs hang from it, once.
  const hang = $$('[data-hang]');
  if (hang.length && !calm.matches && 'IntersectionObserver' in window) {
    const see = new IntersectionObserver((list) => list.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      see.unobserve(target);
      target.classList.remove('wait'); target.previousElementSibling.classList.remove('wait');
    }), { threshold: .08 });
    hang.forEach((g) => {
      [...g.children].forEach((p, i) => p.style.setProperty('--i', i % 4 + (i > 3 ? 2 : 0)));
      g.classList.add('wait'); g.previousElementSibling.classList.add('wait'); see.observe(g);
    });
  }

  $$('[data-print]').forEach((b) => b.addEventListener('click', () => print()));
  setLang(isHi() ? 'hi' : 'en');
}
