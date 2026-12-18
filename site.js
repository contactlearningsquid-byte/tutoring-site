(() => {
  const nav = document.getElementById('nav');
  const toggle = document.querySelector('.toggle');
  const dialog = document.getElementById('intro');
  const status = dialog.querySelector('.copy-status');
  const help = status.textContent;
  let copyTimer;

  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }

  toggle.addEventListener('click', event => {
    const opening = !nav.classList.contains('open');
    setMenu(opening);
    if (opening && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

  // Keep the contact section as the destination in browsers without dialogs.
  document.querySelectorAll('[data-intro]').forEach(link => {
    link.addEventListener('click', event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
    });
  });
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  function resetCopy() {
    clearTimeout(copyTimer);
    dialog.querySelectorAll('[data-copy]').forEach(button => button.classList.remove('copied'));
    status.textContent = help;
  }
  dialog.addEventListener('close', resetCopy);
  dialog.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      resetCopy();
      const value = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        button.classList.add('copied');
        status.textContent = value.includes('@') ? 'Email address copied.' : 'Phone number copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(button.parentNode.querySelector('small'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Use Copy on the selected text.';
      }
      copyTimer = setTimeout(resetCopy, 4000);
    });
  });

  // Preserve a draft on devices that expect the iOS SMS separator.
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    document.querySelectorAll('[data-sms]').forEach(link => {
      link.setAttribute('href', link.getAttribute('href').replace('?body=', '&body='));
    });
  }
})();
