/**
 * ATİLLA GÜNGÖR (atillagungor.com) - ANA JAVASCRIPT DOSYASI
 * Özellikler:
 * 1. Mobil Hamburger Menü Kontrolü
 * 2. Kurumsal Slayt (Slider) Kontrolü ve Otomatik Geçiş
 * 3. Sıkça Sorulan Sorular (Akordeon)
 * 4. Hizmet Kartlarından İletişim Formuna Konu Aktarımı
 * 5. Formspree AJAX (Fetch) Gönderimi, Doğrulama ve Honeypot Kontrolü
 * 6. Yukarı Çık Butonu & #top Bağlantılarında En Üste Kaydırma
 * 7. Google Consent Mode v2 & Dinamik GA4 Yükleyici
 */

(function () {
  'use strict';

  /* ========================================================================
     1. GOOGLE ANALYTICS 4 & CONSENT MODE V2 YÖNETİMİ
     ======================================================================== */
  const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
  const CONSENT_STORAGE_KEY = 'ag_cookie_consent_v1';
  let gaScriptLoaded = false;

  function loadGoogleAnalytics() {
    if (gaScriptLoaded || !GA_MEASUREMENT_ID || GA_MEASUREMENT_ID === 'G-XXXXXXXXXX') {
      if (GA_MEASUREMENT_ID === 'G-XXXXXXXXXX') return;
    }
    gaScriptLoaded = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
  }

  function applyCookieConsent(status) {
    const isGranted = status === 'accepted';
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: isGranted ? 'granted' : 'denied',
        ad_user_data: isGranted ? 'granted' : 'denied',
        ad_personalization: isGranted ? 'granted' : 'denied',
        analytics_storage: isGranted ? 'granted' : 'denied'
      });
    }

    if (isGranted) {
      loadGoogleAnalytics();
    }
  }

  function initCookieConsent() {
    const banner = document.getElementById('cookieBanner');
    const acceptBtn = document.getElementById('cookieAcceptBtn');
    const rejectBtn = document.getElementById('cookieRejectBtn');
    const openPrefsBtns = document.querySelectorAll('#openCookiePrefs, .open-cookie-prefs');

    let savedConsent = null;
    try {
      savedConsent = localStorage.getItem(CONSENT_STORAGE_KEY);
    } catch (e) {
      savedConsent = null;
    }

    if (savedConsent === 'accepted' || savedConsent === 'rejected') {
      applyCookieConsent(savedConsent);
      if (banner) banner.hidden = true;
    } else if (banner) {
      banner.hidden = false;
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        try { localStorage.setItem(CONSENT_STORAGE_KEY, 'accepted'); } catch (e) {}
        applyCookieConsent('accepted');
        if (banner) banner.hidden = true;
      });
    }

    if (rejectBtn) {
      rejectBtn.addEventListener('click', function () {
        try { localStorage.setItem(CONSENT_STORAGE_KEY, 'rejected'); } catch (e) {}
        applyCookieConsent('rejected');
        if (banner) banner.hidden = true;
      });
    }

    openPrefsBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (banner) {
          banner.hidden = false;
          banner.focus();
        }
      });
    });
  }

  /* ========================================================================
     2. MOBİL HAMBURGER MENÜ
     ======================================================================== */
  function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('primaryNav');
    if (!menuBtn || !nav) return;

    menuBtn.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ========================================================================
     3. KURUMSAL SLAYT (SLIDER) KONTROLÜ
     ======================================================================== */
  function initCorporateSlider() {
    const slider = document.getElementById('corporateSlider');
    if (!slider) return;

    const slides = slider.querySelectorAll('.slider-slide');
    const dots = slider.querySelectorAll('.slider-dot');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    if (!slides.length) return;

    let currentIndex = 0;
    let autoPlayTimer = null;
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;

      slides.forEach(function (slide, idx) {
        slide.classList.toggle('is-active', idx === currentIndex);
      });

      dots.forEach(function (dot, idx) {
        const active = idx === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    function startAutoPlay() {
      if (prefersReducedMotion) return;
      stopAutoPlay();
      autoPlayTimer = window.setInterval(function () {
        goToSlide(currentIndex + 1);
      }, 4500);
    }

    function stopAutoPlay() {
      if (autoPlayTimer) {
        window.clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
        startAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
        startAutoPlay();
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        goToSlide(idx);
        startAutoPlay();
      });
    });

    slider.addEventListener('mouseenter', stopAutoPlay);
    slider.addEventListener('mouseleave', startAutoPlay);
    slider.addEventListener('focusin', stopAutoPlay);
    slider.addEventListener('focusout', startAutoPlay);

    startAutoPlay();
  }

  /* ========================================================================
     4. SIKÇA SORULAN SORULAR (AKORDEON)
     ======================================================================== */
  function initFaqAccordion() {
    const items = document.querySelectorAll('.faq-item');
    items.forEach(function (item) {
      const btn = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      const icon = item.querySelector('.faq-icon');
      if (!btn || !answer) return;

      btn.addEventListener('click', function () {
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';

        items.forEach(function (otherItem) {
          const otherBtn = otherItem.querySelector('.faq-question');
          const otherAns = otherItem.querySelector('.faq-answer');
          const otherIcon = otherItem.querySelector('.faq-icon');
          if (otherBtn && otherAns) {
            otherBtn.setAttribute('aria-expanded', 'false');
            otherAns.hidden = true;
            if (otherIcon) otherIcon.textContent = '+';
          }
        });

        if (!isExpanded) {
          btn.setAttribute('aria-expanded', 'true');
          answer.hidden = false;
          if (icon) icon.textContent = '−';
        }
      });
    });
  }

  /* ========================================================================
     5. HİZMET KARTINDAN FORMA KONU AKTARIMI
     ======================================================================== */
  function initServicePrefill() {
    const links = document.querySelectorAll('.service-cta-link[data-subject]');
    const subjectInput = document.getElementById('subject');
    if (!subjectInput) return;

    links.forEach(function (link) {
      link.addEventListener('click', function () {
        const subject = link.getAttribute('data-subject');
        if (subject) {
          subjectInput.value = subject + ' Talebi';
        }
      });
    });
  }

  /* ========================================================================
     6. İLETİŞİM FORMU DOĞRULAMA & FORMSPREE AJAX GÖNDERİMİ
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const submitBtn = document.getElementById('submitBtn');
    const statusBox = document.getElementById('formStatus');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setError(id, message) {
      const el = document.getElementById('error-' + id);
      if (el) el.textContent = message;
    }

    function clearErrors() {
      ['fullName', 'email', 'subject', 'message', 'kvkkConsent'].forEach(function (id) {
        setError(id, '');
      });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearErrors();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.className = 'form-status';
      }

      const honeypot = document.getElementById('website_url');
      if (honeypot && honeypot.value.trim() !== '') {
        return;
      }

      const fullName = document.getElementById('fullName');
      const email = document.getElementById('email');
      const subject = document.getElementById('subject');
      const message = document.getElementById('message');
      const kvkk = document.getElementById('kvkkConsent');

      let isValid = true;

      if (!fullName.value.trim()) {
        setError('fullName', 'Lütfen adınızı ve soyadınızı giriniz.');
        isValid = false;
      }

      if (!email.value.trim()) {
        setError('email', 'Lütfen e-posta adresinizi giriniz.');
        isValid = false;
      } else if (!emailRegex.test(email.value.trim())) {
        setError('email', 'Lütfen geçerli bir e-posta adresi giriniz.');
        isValid = false;
      }

      if (!subject.value.trim()) {
        setError('subject', 'Lütfen talep konusunu belirtiniz.');
        isValid = false;
      }

      if (!message.value.trim()) {
        setError('message', 'Lütfen mesajınızı, semt ve ilçe bilgisini yazınız.');
        isValid = false;
      }

      if (!kvkk.checked) {
        setError('kvkkConsent', 'Devam etmek için KVKK aydınlatma metnini onaylamalısınız.');
        isValid = false;
      }

      if (!isValid) return;

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Gönderiliyor...';

      try {
        const formData = new FormData(form);
        const response = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          form.reset();
          statusBox.textContent = 'Mesajınız başarıyla alındı. En kısa sürede +90 507 690 00 18 veya e-posta üzerinden sizinle iletişime geçeceğiz.';
          statusBox.classList.add('is-success');
          statusBox.hidden = false;
        } else {
          throw new Error('Sunucu hatası');
        }
      } catch (err) {
        statusBox.textContent = 'Gönderim sırasında bir hata oluştu. Lütfen +90 507 690 00 18 numaralı telefondan doğrudan ulaşınız.';
        statusBox.classList.add('is-error');
        statusBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  /* ========================================================================
     7. YUKARI ÇIK BUTONU & #top BAĞLANTILARI
     ======================================================================== */
  function initScrollControls() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    const topLinks = document.querySelectorAll('a[href="#top"]');

    topLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    });

    if (!scrollTopBtn) return;

    function toggleScrollBtn() {
      if (window.scrollY > 360) {
        scrollTopBtn.hidden = false;
      } else {
        scrollTopBtn.hidden = true;
      }
    }

    window.addEventListener('scroll', toggleScrollBtn, { passive: true });
    toggleScrollBtn();

    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  /* ========================================================================
     BAŞLATICI
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    initCookieConsent();
    initMobileMenu();
    initCorporateSlider();
    initFaqAccordion();
    initServicePrefill();
    initContactForm();
    initScrollControls();
  });
})();
