document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_OFICIAL = '5521969509850';

  // Vídeo em telão e botão de som
  const heroVideo = document.getElementById('heroVideo');
  const toggleSoundBtn = document.getElementById('toggleSoundBtn');

  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.play().catch(() => {});

    if (toggleSoundBtn) {
      toggleSoundBtn.addEventListener('click', () => {
        heroVideo.muted = !heroVideo.muted;
        toggleSoundBtn.textContent = heroVideo.muted ? 'Ativar som 🔇' : 'Silenciar 🔊';
        if (heroVideo.paused) {
          heroVideo.play().catch(() => {});
        }
      });
    }
  }

  // Vídeo da Seção 05 (Sobre o escritório)
  document.querySelectorAll('.sb-about-video').forEach((video) => {
    video.muted = true;
    video.play().catch(() => {});
  });

  // Menu mobile
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const aberto = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(aberto));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Carrossel automático com setas, paginação e arraste
  const slidesWrap = document.getElementById('carouselSlides');
  const carouselBox = document.getElementById('carouselBox');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const pagination = document.getElementById('carouselPagination');

  if (slidesWrap && carouselBox) {
    const cards = Array.from(slidesWrap.children);
    const AUTOPLAY_MS = 2200;
    let index = 0;
    let startX = 0;
    let dragging = false;
    let autoplayId = null;
    let pauseTimeoutId = null;
    let isHovered = false;

    const visibleCount = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    };

    const maxIndex = () => Math.max(0, cards.length - visibleCount());

    const buildDots = () => {
      if (!pagination) return;
      pagination.innerHTML = '';
      const total = maxIndex() + 1;
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        if (i === index) dot.classList.add('active');
        dot.addEventListener('click', () => {
          index = i;
          renderSlide();
          pauseAutoplayTemporary();
        });
        pagination.appendChild(dot);
      }
    };

    const renderSlide = () => {
      if (!cards.length) return;
      index = Math.max(0, Math.min(index, maxIndex()));
      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(slidesWrap).gap) || 24;
      slidesWrap.style.transform = `translateX(-${index * (cardWidth + gap)}px)`;

      if (pagination) {
        Array.from(pagination.children).forEach((d, idx) => {
          d.classList.toggle('active', idx === index);
        });
      }
    };

    const stepNext = () => {
      const max = maxIndex();
      if (max <= 0) {
        index = 0;
        renderSlide();
        return;
      }
      index = index < max ? index + 1 : 0;
      renderSlide();
    };

    const stopAutoplay = () => {
      if (autoplayId !== null) {
        window.clearInterval(autoplayId);
        autoplayId = null;
      }
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (maxIndex() <= 0) return;

      autoplayId = window.setInterval(() => {
        if (!isHovered && !dragging && !document.hidden) {
          stepNext();
        }
      }, AUTOPLAY_MS);
    };

    const pauseAutoplayTemporary = () => {
      stopAutoplay();
      if (pauseTimeoutId !== null) {
        window.clearTimeout(pauseTimeoutId);
      }
      pauseTimeoutId = window.setTimeout(() => {
        startAutoplay();
      }, AUTOPLAY_MS * 1.5);
    };

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        index = index > 0 ? index - 1 : maxIndex();
        renderSlide();
        pauseAutoplayTemporary();
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        stepNext();
        pauseAutoplayTemporary();
      });
    }

    carouselBox.addEventListener('mouseenter', () => {
      isHovered = true;
    });

    carouselBox.addEventListener('mouseleave', () => {
      isHovered = false;
    });

    carouselBox.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      dragging = true;
      stopAutoplay();
    });

    carouselBox.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const diff = e.clientX - startX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) index = index < maxIndex() ? index + 1 : 0;
        else index = index > 0 ? index - 1 : maxIndex();
        renderSlide();
      }
      pauseAutoplayTemporary();
    });

    carouselBox.addEventListener('pointercancel', () => {
      dragging = false;
      startAutoplay();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    window.addEventListener('resize', () => {
      buildDots();
      renderSlide();
      startAutoplay();
    });

    buildDots();
    renderSlide();
    startAutoplay();
  }

  // Selecionar área no carrossel e rolar até o agendamento
  const selectArea = document.getElementById('areaInteresse');
  const bookingSec = document.getElementById('sec-09-agendamento');
  document.querySelectorAll('.pick-area').forEach((btn) => {
    btn.addEventListener('click', () => {
      const area = btn.getAttribute('data-area');
      if (selectArea && area) selectArea.value = area;
      if (bookingSec) bookingSec.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Envio do formulário para WhatsApp oficial + salvamento local no navegador
  const form = document.getElementById('bookingForm');
  const alertBox = document.getElementById('bookingAlert');
  const savedNote = document.getElementById('bookingSavedNote');
  const STORAGE_KEY = 'sb_agendamento_ultimo';

  const nomeInput = document.getElementById('nomeCliente');
  const modalidadeInput = document.getElementById('modalidadeAtendimento');

  try {
    const rawSaved = window.localStorage.getItem(STORAGE_KEY);
    if (rawSaved) {
      const parsed = JSON.parse(rawSaved);
      if (parsed && typeof parsed === 'object') {
        if (parsed.nome && nomeInput) nomeInput.value = parsed.nome;
        if (parsed.area && selectArea) selectArea.value = parsed.area;
        if (parsed.modalidade && modalidadeInput) modalidadeInput.value = parsed.modalidade;
        if (parsed.nome && savedNote) {
          savedNote.textContent = `Último preenchimento salvo neste navegador para ${parsed.nome}.`;
          savedNote.classList.add('show');
        }
      }
    }
  } catch (_) {
    // Ignora caso o navegador bloqueie localStorage
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nome = nomeInput ? nomeInput.value.trim() : '';
      const area = selectArea ? selectArea.value : '';
      const modalidade = modalidadeInput ? modalidadeInput.value : 'Presencial';

      if (nome.length < 2) {
        if (alertBox) {
          alertBox.textContent = 'Por favor, informe seu nome antes de continuar.';
          alertBox.classList.add('show');
        }
        if (nomeInput) nomeInput.focus();
        return;
      }

      if (alertBox) {
        alertBox.textContent = '';
        alertBox.classList.remove('show');
      }

      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ nome, area, modalidade, atualizadoEm: new Date().toISOString() })
        );
      } catch (_) {
        // Ignora caso o navegador bloqueie localStorage
      }

      if (savedNote) {
        savedNote.textContent = `Dados salvos neste navegador. Abrindo WhatsApp com ${area}...`;
        savedNote.classList.add('show');
      }

      const mensagem = [
        'Olá, SUED & BATISTA ADVOGADOS!',
        'Gostaria de agendar um atendimento jurídico.',
        `Nome: ${nome}`,
        `Área de interesse: ${area}`,
        `Modalidade: ${modalidade}`
      ].join('\n');

      const url = `https://wa.me/${WHATSAPP_OFICIAL}?text=${encodeURIComponent(mensagem)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // Animações de entrada ao rolar
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.anim-item');

  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in-view'));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    items.forEach((el) => io.observe(el));
  }
});