document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = new Date().getFullYear();
});


/* =========================================================
   HEADER
   ========================================================= */

const header = document.querySelector('[data-header]');

if (header) {
  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };

  updateHeader();

  window.addEventListener('scroll', updateHeader, {
    passive: true
  });
}


/* =========================================================
   BOTÓN DE DESCARGA FLOTANTE
   ========================================================= */

const topDownloadButton = document.querySelector('#mainDownloadButton');
const bottomDownloadButton = document.querySelector('#bottomDownloadButton');
const stickyDownload = document.querySelector('#stickyDownload');

if (topDownloadButton && bottomDownloadButton && stickyDownload) {
  let isTopVisible = true;
  let isBottomVisible = false;

  const updateSticky = () => {
    stickyDownload.classList.toggle(
      'is-visible',
      !isTopVisible && !isBottomVisible
    );
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.target === topDownloadButton) {
        isTopVisible = entry.isIntersecting;
      }

      if (entry.target === bottomDownloadButton) {
        isBottomVisible = entry.isIntersecting;
      }
    });

    updateSticky();
  }, {
    threshold: 0.2
  });

  observer.observe(topDownloadButton);
  observer.observe(bottomDownloadButton);
}


/* =========================================================
   CARRUSEL VERIFACTU
   ========================================================= */

document.querySelectorAll('[data-vf-carousel]').forEach((carousel) => {
  const viewport = carousel.querySelector(
    '[data-vf-carousel-viewport]'
  );

  const track = carousel.querySelector(
    '[data-vf-carousel-track]'
  );

  const prevButton = carousel.querySelector(
    '[data-vf-carousel-prev]'
  );

  const nextButton = carousel.querySelector(
    '[data-vf-carousel-next]'
  );


  if (!viewport || !track) {
    return;
  }


  const originalCards = Array.from(track.children);

  if (originalCards.length === 0) {
    return;
  }


  /* =======================================================
     DUPLICAR TARJETAS PARA CREAR EL BUCLE
     ======================================================= */

  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);

    clone.setAttribute('aria-hidden', 'true');

    track.appendChild(clone);
  });


  const autoScrollSpeed = 50;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isHovered = false;
  let isFocused = false;
  let isInteracting = false;
  let animationFrame = null;
  let previousFrameTime = null;
  let autoScrollPosition = viewport.scrollLeft;

  /* =======================================================
     MEDIDAS
     ======================================================= */

  const getLoopWidth = () => {
    const firstCard = track.children[0];
    const firstClone = track.children[originalCards.length];

    if (!firstCard || !firstClone) {
      return 0;
    }

    return firstClone.offsetLeft - firstCard.offsetLeft;
  };


  const getCardStep = () => {
    const firstCard = track.children[0];
    const secondCard = track.children[1];

    if (!firstCard) {
      return 300;
    }

    if (!secondCard) {
      return firstCard.offsetWidth;
    }

    return secondCard.offsetLeft - firstCard.offsetLeft;
  };


  /* =======================================================
     MOVIMIENTO AUTOMÁTICO
     ======================================================= */

  const stopAutoScroll = () => {
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    previousFrameTime = null;
    autoScrollPosition = viewport.scrollLeft;
  };

  const animateAutoScroll = (timestamp) => {
    if (previousFrameTime !== null) {
      const elapsed = timestamp - previousFrameTime;
      const loopWidth = getLoopWidth();
      autoScrollPosition += autoScrollSpeed * elapsed / 1000;

      if (loopWidth > 0 && autoScrollPosition >= loopWidth) {
        autoScrollPosition -= loopWidth;
      }

      viewport.scrollLeft = autoScrollPosition;
    }

    previousFrameTime = timestamp;
    animationFrame = requestAnimationFrame(animateAutoScroll);
  };

  const scheduleAutoScroll = () => {
    stopAutoScroll();

    if (reducedMotion.matches || document.hidden || isHovered || isFocused || isInteracting) {
      return;
    }

    animationFrame = requestAnimationFrame(animateAutoScroll);
  };


  /* =======================================================
     PAUSA AL PONER EL RATÓN ENCIMA
     ======================================================= */

  carousel.addEventListener('mouseenter', () => {
    isHovered = true;
    stopAutoScroll();
  });


  carousel.addEventListener('mouseleave', () => {
    isHovered = false;
    scheduleAutoScroll();
  });


  /* =======================================================
     PAUSA POR TECLADO
     ======================================================= */

  carousel.addEventListener('focusin', () => {
    isFocused = true;
    stopAutoScroll();
  });


  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      isFocused = false;
      scheduleAutoScroll();
    }
  });


  /* =======================================================
     INTERACCIÓN TÁCTIL / RATÓN
     ======================================================= */

  viewport.addEventListener('pointerdown', () => {
    isInteracting = true;
    stopAutoScroll();
  });


  const endPointerInteraction = () => {
    isInteracting = false;
    scheduleAutoScroll();
  };

  viewport.addEventListener('pointerup', endPointerInteraction);


  viewport.addEventListener('pointercancel', endPointerInteraction);


  /* =======================================================
     MOVIMIENTO MANUAL
     ======================================================= */

  const moveCarousel = (direction) => {
    const step = getCardStep();
    const loopWidth = getLoopWidth();

    if (loopWidth <= 0) {
      return;
    }


    /*
     * Si estamos ya sobre la segunda copia,
     * volvemos instantáneamente a la equivalente
     * de la primera copia.
     */
    if (viewport.scrollLeft >= loopWidth) {
      viewport.scrollLeft -= loopWidth;
    }


    /*
     * Si queremos ir hacia la izquierda estando
     * cerca del inicio, saltamos primero a la
     * segunda copia equivalente.
     */
    if (
      direction < 0 &&
      viewport.scrollLeft < step
    ) {
      viewport.scrollLeft += loopWidth;
    }


    viewport.scrollBy({
      left: step * direction,
      behavior: 'smooth'
    });
  };

  /* =======================================================
     BOTÓN DERECHA
     ======================================================= */

  nextButton?.addEventListener('click', () => {
    moveCarousel(1);
    scheduleAutoScroll();
  });


  /* =======================================================
     BOTÓN IZQUIERDA
     ======================================================= */

  prevButton?.addEventListener('click', () => {
    moveCarousel(-1);
    scheduleAutoScroll();
  });


  /* =======================================================
     MANTENER EL BUCLE TAMBIÉN EN MOVIMIENTO MANUAL
     ======================================================= */

  let normalizeTimeout = null;

  viewport.addEventListener('scroll', () => {
    clearTimeout(normalizeTimeout);

    /*
     * Esperamos a que termine el scroll suave antes
     * de normalizar la posición.
     *
     * Así evitamos cortar la animación de los botones.
     */
    normalizeTimeout = setTimeout(() => {
      const loopWidth = getLoopWidth();

      if (loopWidth <= 0) {
        return;
      }

      if (viewport.scrollLeft >= loopWidth) {
        viewport.scrollLeft -= loopWidth;
      }
    }, 120);
  }, {
    passive: true
  });


  /* =======================================================
     ACCESIBILIDAD: REDUCIR MOVIMIENTOÉS DE USAR LAS FLECHAS
     ======================================================= */

  /* =======================================================
     ACCESIBILIDAD: REDUCIR MOVIMIENTO
     ======================================================= */

  reducedMotion.addEventListener?.('change', scheduleAutoScroll);
  document.addEventListener('visibilitychange', scheduleAutoScroll);
  scheduleAutoScroll();
});
