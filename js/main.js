/* =========================================================================
   The EIT Project — progressive enhancement (vanilla JS, no dependencies)
   ========================================================================= */
(function () {
  'use strict';

  /* ---- Header: become solid when the opening hero has passed ---------- */
  var header = document.getElementById('siteHeader');
  var openingHero = document.querySelector('.hero');
  var onScroll = function () {
    if (!header) return;
    var solidAt = openingHero
      ? openingHero.offsetTop + openingHero.offsetHeight - header.offsetHeight
      : 24;
    if (window.scrollY >= solidAt) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---- External application form destinations ------------------------ */
  /* Central destinations keep application links consistent site-wide. */
  var formLinks = {
    member: 'https://forms.gle/tVJ1k4aBRcqMKHpt5',
    artist: 'https://forms.gle/G4bZfHHUvCMJZfmv5',
    ambassador: 'https://forms.gle/spj6wqDWkSCzgVMh8',
    sponsor: 'https://forms.gle/zBF5Jkms2qKqgCET8',
    partner: 'https://forms.gle/9QsWackvrFsB1U7w6'
  };
  document.querySelectorAll('[data-form-link]').forEach(function (link) {
    var destination = formLinks[link.getAttribute('data-form-link')];
    if (!destination) return;
    link.href = destination;
    link.target = '_blank';
    link.rel = 'noopener';
  });

  /* ---- Support dropdown: hover, keyboard and touch -------------------- */
  var supportMenus = Array.from(document.querySelectorAll('[data-support-menu]'));
  var closeSupportMenus = function () {
    supportMenus.forEach(function (menu) {
      menu.querySelector('[data-support-toggle]').setAttribute('aria-expanded', 'false');
      menu.querySelector('.support-menu__links').hidden = true;
    });
  };
  supportMenus.forEach(function (menu) {
    var toggle = menu.querySelector('[data-support-toggle]');
    var links = menu.querySelector('.support-menu__links');
    var openMenu = function () {
      closeAboutMenus();
      closeSupportMenus();
      toggle.setAttribute('aria-expanded', 'true');
      links.hidden = false;
    };
    toggle.addEventListener('click', function (event) {
      if (event.detail > 0 && window.matchMedia('(hover: hover)').matches) {
        openMenu();
        return;
      }
      if (toggle.getAttribute('aria-expanded') === 'true') closeSupportMenus();
      else openMenu();
    });
    menu.addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover)').matches) openMenu();
    });
    menu.addEventListener('mouseleave', function () {
      if (!menu.contains(document.activeElement)) closeSupportMenus();
    });
    menu.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!menu.contains(document.activeElement)) closeSupportMenus();
      }, 0);
    });
  });
  document.addEventListener('click', function (event) {
    if (!supportMenus.some(function (menu) { return menu.contains(event.target); })) closeSupportMenus();
  });
  document.addEventListener('keydown', function (event) {
    var openMenu = supportMenus.find(function (menu) {
      return menu.querySelector('[data-support-toggle]').getAttribute('aria-expanded') === 'true';
    });
    if (event.key === 'Escape' && openMenu) {
      event.preventDefault();
      openMenu.querySelector('[data-support-toggle]').focus();
      closeSupportMenus();
    }
    if (event.key === 'ArrowDown' && event.target.matches('[data-support-toggle]')) {
      event.preventDefault();
      closeSupportMenus();
      event.target.setAttribute('aria-expanded', 'true');
      var links = event.target.nextElementSibling;
      links.hidden = false;
      links.querySelector('a').focus();
    }
  });

  /* ---- About pages: native dropdown with hover and keyboard support --- */
  var aboutMenus = Array.from(document.querySelectorAll('[data-about-menu]'));
  var closeAboutMenus = function () {
    aboutMenus.forEach(function (menu) { menu.open = false; });
  };
  aboutMenus.forEach(function (menu) {
    var summary = menu.querySelector('summary');
    menu.addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover)').matches) {
        closeSupportMenus();
        menu.open = true;
      }
    });
    summary.addEventListener('click', function (event) {
      closeSupportMenus();
      if (event.detail > 0 && window.matchMedia('(hover: hover)').matches) {
        event.preventDefault();
        menu.open = true;
      }
    });
    menu.addEventListener('mouseleave', function () {
      if (!menu.contains(document.activeElement)) menu.open = false;
    });
    menu.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!menu.contains(document.activeElement)) menu.open = false;
      }, 0);
    });
    summary.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        closeSupportMenus();
        menu.open = true;
        menu.querySelector('a').focus();
      }
    });
  });
  document.addEventListener('click', function (event) {
    if (!aboutMenus.some(function (menu) { return menu.contains(event.target); })) closeAboutMenus();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    var openMenu = aboutMenus.find(function (menu) { return menu.open; });
    if (openMenu) {
      event.preventDefault();
      openMenu.open = false;
      openMenu.querySelector('summary').focus();
    }
  });

  /* ---- Homepage hero carousel ---------------------------------------- */
  var carousel = document.getElementById('heroCarousel');
  if (carousel) {
    var slides = Array.from(carousel.querySelectorAll('.hero-slide'));
    var dots = Array.from(document.querySelectorAll('[data-carousel-dot]'));
    var previous = document.querySelector('[data-carousel-prev]');
    var next = document.querySelector('[data-carousel-next]');
    var currentSlide = 0;
    var carouselTimer;

    var showSlide = function (index) {
      currentSlide = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === currentSlide;
        slide.classList.toggle('is-previous', !active && slide.classList.contains('is-active'));
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dots.forEach(function (dot, i) {
        var active = i === currentSlide;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    };
    var stopCarousel = function () { window.clearInterval(carouselTimer); };
    var startCarousel = function () {
      stopCarousel();
      if (document.hidden || slides.length < 2) return;
      // Reduced-motion CSS removes transitions; pictures still advance automatically.
      carouselTimer = window.setInterval(function () { showSlide(currentSlide + 1); }, 3500);
    };
    if (previous) previous.addEventListener('click', function () { showSlide(currentSlide - 1); startCarousel(); });
    if (next) next.addEventListener('click', function () { showSlide(currentSlide + 1); startCarousel(); });
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () { showSlide(Number(dot.getAttribute('data-carousel-dot'))); startCarousel(); });
    });
    window.addEventListener('pageshow', startCarousel);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopCarousel(); else startCarousel();
    });
    showSlide(0);
    startCarousel();
  }

  /* ---- Mobile navigation toggle --------------------------------------- */
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    var mobileNav = window.matchMedia('(max-width: 1080px)');
    var previousOverflow = '';
    var closeNav = function (restoreFocus) {
      closeSupportMenus();
      closeAboutMenus();
      var wasOpen = navLinks.classList.contains('open');
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      navLinks.inert = mobileNav.matches;
      if (wasOpen) document.body.style.overflow = previousOverflow;
      if (wasOpen && restoreFocus) hamburger.focus();
    };
    hamburger.addEventListener('click', function () {
      if (navLinks.classList.contains('open')) { closeNav(false); return; }
      previousOverflow = document.body.style.overflow;
      navLinks.inert = false;
      navLinks.classList.add('open');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    });
    // Close menu when a link is chosen
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') closeNav(true);
      if (e.key === 'Tab' && navLinks.classList.contains('open')) {
        var items = Array.from(navLinks.querySelectorAll('a, button, summary')).filter(function (item) {
          return item.getClientRects().length > 0;
        }).concat(hamburger);
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var syncNav = function () { closeNav(false); navLinks.inert = mobileNav.matches; };
    mobileNav.addEventListener('change', syncNav);
    syncNav();
  }

  /* ---- Photo galleries: original links remain the no-JS fallback ------ */
  var galleryLinks = Array.from(document.querySelectorAll('[data-gallery-photo]'));
  if (galleryLinks.length && typeof HTMLDialogElement !== 'undefined') {
    var viewer = document.createElement('dialog');
    viewer.className = 'photo-viewer';
    viewer.setAttribute('aria-label', 'Event photo viewer');
    viewer.innerHTML = '<div class="photo-viewer__toolbar"><span class="photo-viewer__count" aria-live="polite"></span><button class="photo-viewer__button" type="button" data-viewer-close autofocus>Close</button></div><img class="photo-viewer__image" alt="" /><p class="photo-viewer__caption"></p><div class="photo-viewer__controls"><button class="photo-viewer__button" type="button" data-viewer-prev>\u2190 Previous photo</button><button class="photo-viewer__button" type="button" data-viewer-next>Next photo \u2192</button></div>';
    document.body.appendChild(viewer);
    var viewerImage = viewer.querySelector('img');
    var viewerCaption = viewer.querySelector('.photo-viewer__caption');
    var viewerCount = viewer.querySelector('.photo-viewer__count');
    var photoIndex = 0;
    var viewerOverflow = '';
    var showPhoto = function (index) {
      photoIndex = (index + galleryLinks.length) % galleryLinks.length;
      var photoLink = galleryLinks[photoIndex];
      var thumbnail = photoLink.querySelector('img');
      viewerImage.src = photoLink.href;
      viewerImage.alt = thumbnail.alt;
      viewerCaption.textContent = thumbnail.alt;
      viewerCount.textContent = 'Photo ' + (photoIndex + 1) + ' of ' + galleryLinks.length;
    };
    galleryLinks.forEach(function (link, index) {
      link.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        showPhoto(index);
        viewerOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        viewer.showModal();
      });
    });
    viewer.querySelector('[data-viewer-close]').addEventListener('click', function () { viewer.close(); });
    viewer.querySelector('[data-viewer-prev]').addEventListener('click', function () { showPhoto(photoIndex - 1); });
    viewer.querySelector('[data-viewer-next]').addEventListener('click', function () { showPhoto(photoIndex + 1); });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(photoIndex - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(photoIndex + 1); }
    });
    viewer.addEventListener('close', function () { document.body.style.overflow = viewerOverflow; });
    viewer.addEventListener('click', function (e) {
      if (e.target !== viewer) return;
      var bounds = viewer.getBoundingClientRect();
      if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) viewer.close();
    });
  }

  /* ---- Pledge figures: count up once with rolling odometer digits ------ */
  var counters = Array.from(document.querySelectorAll('[data-count-to]'));
  var counterMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var animateCounter = function (counter) {
    if (counterMotion.matches) return;
    var target = Number(counter.getAttribute('data-count-to'));
    var finalText = counter.textContent.trim();
    var accessibleNumber = document.createElement('span');
    accessibleNumber.className = 'visually-hidden';
    accessibleNumber.textContent = finalText;
    var visual = document.createElement('span');
    visual.className = 'odometer';
    visual.setAttribute('aria-hidden', 'true');
    var places = finalText.replace(/\D/g, '').length;
    var reels = [];
    Array.from(finalText).forEach(function (character) {
      if (!/\d/.test(character)) {
        var symbol = document.createElement('span');
        symbol.textContent = character;
        visual.appendChild(symbol);
        return;
      }
      places -= 1;
      var digit = document.createElement('span');
      digit.className = 'odometer-digit';
      var track = document.createElement('span');
      track.className = 'odometer-track';
      // The final zero makes the wrap from 9 to 0 visually continuous.
      for (var n = 0; n <= 10; n += 1) {
        var number = document.createElement('span');
        number.textContent = String(n % 10);
        track.appendChild(number);
      }
      digit.appendChild(track);
      visual.appendChild(digit);
      reels.push({ track: track, place: Math.pow(10, places) });
    });
    counter.replaceChildren(accessibleNumber, visual);
    var started;
    var render = function (value) {
      reels.forEach(function (reel) {
        var position = (value / reel.place) % 10;
        reel.track.style.transform = 'translateY(-' + (position * 1.1) + 'em)';
      });
    };
    var tick = function (now) {
      if (started === undefined) started = now;
      var progress = Math.min((now - started) / 2200, 1);
      if (counterMotion.matches) progress = 1;
      render(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) window.requestAnimationFrame(tick);
    };
    render(0);
    window.requestAnimationFrame(tick);
  };
  if (counters.length && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          counterObserver.unobserve(entry.target);
          animateCounter(entry.target);
        }
      });
    }, { threshold: .5 });
    counters.forEach(function (counter) { counterObserver.observe(counter); });
  }

  /* ---- Scroll reveal --------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Parallax-lite on hero backgrounds (reduced-motion safe) --------- */
  var heroes = document.querySelectorAll('.hero__bg');
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches && heroes.length) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY;
        heroes.forEach(function (bg) {
          if (y < window.innerHeight) bg.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0)';
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---- Contact form: validation + send via Web3Forms (emails to us) --- */
  var form = document.getElementById('contactFormEl');
  var status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var name = form.querySelector('#name');
      var email = form.querySelector('#email');
      var subject = form.querySelector('#subject');
      var message = form.querySelector('#message');
      var valid = true;

      [name, email, message].forEach(function (field) {
        field.classList.remove('invalid');
        if (!field.value.trim()) { field.classList.add('invalid'); valid = false; }
      });
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      if (!emailOk) { email.classList.add('invalid'); valid = false; }

      if (!valid) {
        status.textContent = 'Please fill in the required fields with a valid email address.';
        status.classList.add('show');
        status.style.background = 'rgba(180,40,40,.1)';
        status.style.borderColor = 'rgba(180,40,40,.4)';
        status.style.color = '#a32222';
        var invalidField = form.querySelector('.invalid');
        if (invalidField) invalidField.focus();
        return;
      }

      /* Disable the button while sending so it isn't submitted twice. */
      var btn = form.querySelector('button[type="submit"]');
      var btnText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending\u2026'; }

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            access_key: 'cc54ef36-66ee-48bd-bf44-6978378abcc3',
            from_name: 'Website Contact Form',
            name: name.value.trim(),
            email: email.value.trim(),
            subject: subject.value.trim() || 'New contact form submission',
            message: message.value.trim()
          })
        });
        const data = await res.json();
        if (res.ok && data && data.success) {
          status.textContent = 'Thank you \u2014 your message has been received. We\'ll be in touch soon!';
          status.style.background = '';
          status.style.borderColor = '';
          status.style.color = '';
          status.classList.add('show');
          form.reset();
        } else {
          throw new Error(data && data.message ? data.message : 'Something went wrong.');
        }
      } catch (err) {
        status.textContent = 'Sorry, that did not go through. Please email us directly at contact@theeitproject.com.';
        status.classList.add('show');
        status.style.background = 'rgba(180,40,40,.1)';
        status.style.borderColor = 'rgba(180,40,40,.4)';
        status.style.color = '#a32222';
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btnText; }
      }
    });
  }

  /* ---- Smooth scroll for in-page anchors (offset for fixed header) ------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (target) {
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });
})();
