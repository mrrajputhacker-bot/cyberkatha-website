/* CyberKatha site behaviour. No libraries. Every page works without this file. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // Mobile menu
  const menu = $('.menu'), nav = $('#nav');
  if (menu && nav) {
    const set = (open) => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', open);
      menu.textContent = open ? 'Close' : 'Menu';
    };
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
      next.textContent = at === tabs.length - 1 ? 'Start again' : 'Next step: ' + tabs[at + 1].textContent.trim();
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
      const f = document.createElement('iframe'), t = $('h3', a).textContent;
      f.src = `https://www.instagram.com/reel/${a.dataset.reelId}/embed/`;
      f.title = 'Instagram video: ' + t; f.allow = 'encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true;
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
      count.textContent = items.filter((i) => !i.hidden).length + ' resources shown';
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
      const msg = e.validity.valueMissing ? 'Please fill this in.'
        : e.validity.typeMismatch ? 'Enter an email address such as name@example.com.'
        : e.validity.patternMismatch ? (e.dataset.pattern || 'Please check this entry.') : '';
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
      const label = (e) => $(`label[for="${e.id}"]`, form).textContent.replace(' (optional)', '').replace(/\?$/, '').trim();
      const value = (e) => e.tagName === 'SELECT' ? e.selectedOptions[0].textContent : e.value.trim();
      const ready = $('.ready', form), title = $('[data-title]', ready), info = $('[data-info]', ready), box = $('textarea', ready), row = $('.row', ready);
      const text = fields.filter((e) => e.value.trim()).map((e) => label(e) + ': ' + value(e)).join('\n');
      const mail = (why) => {
        const subject = form.dataset.subject + (topic ? ': ' + value(topic) : '');
        title.textContent = 'Your message is ready to send';
        info.textContent = (why || '') + 'Nothing has been sent yet. Open it in your email app and press send, or copy the text and email it to ' + form.dataset.to + '.';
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
          title.textContent = 'Message received';
          info.textContent = 'Thank you. We will reply to the email address you gave.';
          box.hidden = row.hidden = true;
          form.reset();
        } catch { mail('The form could not reach our server. '); }
        btn.disabled = false;
      } else mail();
      ready.focus();
    });
    $('[data-copy]', form).addEventListener('click', async (e) => {
      const box = $('.ready textarea', form);
      try { await navigator.clipboard.writeText(box.value); e.target.textContent = 'Copied'; }
      catch { box.select(); e.target.textContent = 'Press Ctrl or Cmd + C'; }
    });
  });

  $$('[data-print]').forEach((b) => b.addEventListener('click', () => print()));
}
