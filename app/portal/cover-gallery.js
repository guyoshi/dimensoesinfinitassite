/* Galeria de capas do portal: usa as capas reais dos catálogos existentes. */
(() => {
  const view = document.getElementById('coverGalleryGroups');
  const dialog = document.getElementById('coverLightbox');
  if (!view || !dialog || !window.PORTAL_DATA) return;

  const image = document.getElementById('coverLightboxImage');
  const sagaLabel = document.getElementById('coverLightboxSaga');
  const titleLabel = document.getElementById('coverLightboxTitle');
  const countLabel = document.getElementById('coverLightboxCount');
  const closeButton = document.getElementById('coverLightboxClose');
  const previousButton = document.getElementById('coverLightboxPrev');
  const nextButton = document.getElementById('coverLightboxNext');
  let covers = [];
  let activeIndex = 0;
  let previousFocus = null;
  let rendered = false;
  let touchStart = null;

  const node = (tag, className, content) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = String(content);
    return element;
  };

  function collect() {
    const registry = window.PORTAL_DATA;
    const extra = window.DI_SAGAS || {};
    return registry.sagas.map(saga => {
      const library = saga.id === 'ciclo-de-jesed'
        ? registry.books
        : (extra[saga.id] && extra[saga.id].books) || [];
      const volumes = library
        .filter(book => typeof book.cover === 'string' && book.cover.trim())
        .slice()
        .sort((a, b) => Number(a.order) - Number(b.order));
      return { saga, volumes };
    }).filter(group => group.volumes.length);
  }

  function render() {
    if (rendered) return;
    rendered = true;
    const groups = collect();
    const fragment = document.createDocumentFragment();
    covers = [];

    groups.forEach(group => {
      const section = node('section', 'portal-cover-group');
      section.setAttribute('aria-label', group.saga.name);
      const heading = node('div', 'portal-cover-group-heading');
      heading.appendChild(node('h2', '', group.saga.name));
      heading.appendChild(node('span', 'portal-cover-group-count',
        group.volumes.length === 1 ? '1 capa' : group.volumes.length + ' capas'));
      section.appendChild(heading);
      const grid = node('div', 'portal-cover-grid');

      group.volumes.forEach(book => {
        const index = covers.length;
        covers.push({ book, saga: group.saga });
        const button = node('button', 'portal-cover-tile');
        button.type = 'button';
        button.setAttribute('aria-label', 'Ampliar capa de ' + book.name + ', série ' + group.saga.name);
        const artwork = node('span', 'portal-cover-artwork');
        const preview = node('img', 'portal-cover-thumbnail');
        preview.src = book.cover;
        preview.alt = 'Capa do livro ' + book.name;
        preview.loading = 'lazy';
        preview.decoding = 'async';
        preview.addEventListener('error', () => {
          button.classList.add('portal-cover-unavailable');
          button.disabled = true;
          artwork.replaceChildren(node('span', 'portal-cover-missing', 'Capa temporariamente indisponível'));
        }, { once: true });
        artwork.appendChild(preview);
        button.appendChild(artwork);
        const caption = node('span', 'portal-cover-caption');
        caption.appendChild(node('small', '', 'Livro ' + book.order));
        caption.appendChild(node('strong', '', book.name));
        button.appendChild(caption);
        button.addEventListener('click', () => open(index, button));
        grid.appendChild(button);
      });

      section.appendChild(grid);
      fragment.appendChild(section);
    });

    if (covers.length === 0) {
      view.replaceChildren(node('p', 'portal-cover-empty', 'As primeiras capas aparecerão aqui assim que forem publicadas.'));
    } else {
      view.replaceChildren(fragment);
    }
  }

  function show(index) {
    if (!covers.length) return;
    activeIndex = (index + covers.length) % covers.length;
    const entry = covers[activeIndex];
    image.hidden = false;
    image.alt = 'Capa de ' + entry.book.name + ', da série ' + entry.saga.name;
    image.src = entry.book.cover;
    sagaLabel.textContent = entry.saga.name;
    titleLabel.textContent = entry.book.name;
    countLabel.textContent = (activeIndex + 1) + ' / ' + covers.length;
    // Carrega apenas as capas vizinhas para tornar a troca suave.
    for (const delta of [-1, 1]) {
      const neighbour = new Image();
      neighbour.src = covers[(activeIndex + delta + covers.length) % covers.length].book.cover;
    }
  }

  function open(index, sourceButton) {
    previousFocus = sourceButton;
    show(index);
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('portal-cover-viewing');
    closeButton.focus();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  function move(delta) {
    if (dialog.open && covers.length) show(activeIndex + delta);
  }

  closeButton.addEventListener('click', close);
  previousButton.addEventListener('click', () => move(-1));
  nextButton.addEventListener('click', () => move(1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    else if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('portal-cover-viewing');
    previousFocus?.focus();
    previousFocus = null;
  });
  dialog.addEventListener('touchstart', event => {
    if (event.touches.length === 1) touchStart = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    if (!touchStart || event.changedTouches.length !== 1) return;
    const diffX = event.changedTouches[0].clientX - touchStart.x;
    const diffY = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(diffX) >= 55 && Math.abs(diffX) > Math.abs(diffY) * 1.4) {
      move(diffX < 0 ? 1 : -1);
    }
  }, { passive: true });
  image.addEventListener('error', () => { image.hidden = true; });
  window.PORTAL_COVER_GALLERY = { render, close };
})();
