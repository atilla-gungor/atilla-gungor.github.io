/**
 * ATİLLA GÜNGÖR (atillagungor.com) - ANA JAVASCRIPT DOSYASI
 * Özellikler:
 * 1. Mobil Hamburger Menü Kontrolü
 * 2. Sıkça Sorulan Sorular (Akordeon)
 * 3. Hizmet Kartlarından İletişim Formuna Konu Aktarımı
 * 4. Formspree AJAX (Fetch) Gönderimi, Doğrulama ve Honeypot Kontrolü
 * 5. Yukarı Çık Butonu ve Kaydırma Tepkisi
 * 6. Google Consent Mode v2 & Dinamik GA4 Yükleyici
 */

(function () {
  'use strict';

  /* ========================================================================
     1. GOOGLE ANALYTICS 4 & CONSENT MODE V2 YÖNETİMİ
     ======================================================================== */
  const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX'; // Gerçek GA4 Ölçüm Kimliğinizle değiştirin
  const CONSENT_STORAGE_KEY = 'ag_cookie_consent_v1';
  let gaScriptLoaded = false;

  function loadGoogleAnalytics() {
    if (gaScriptLoaded || !GA_MEASUREMENT_ID || GA_MEASUREMENT_ID === 'G-XXXXXXXXXX') {
      // Yer tutucu kimlik aktifken dışarıya gereksiz ağ isteği atmaz;
      // Gerçek G-XXXX kodunu girdiğinizde otomatik yüklenir.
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

    // Menü bağlantılarına tıklanınca mobil menüyü kapat
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ========================================================================
     3. SIKÇA SORULAN SORULAR (AKORDEON)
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

        // Diğer açık öğeleri kapat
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

        // Seçili öğeyi aç/kapat
        if (!isExpanded) {
          btn.setAttribute('aria-expanded', 'true');
          answer.hidden = false;
          if (icon) icon.textContent = '−';
        }
      });
    });
  }

  /* ========================================================================
     4. HİZMET KARTINDAN FORMA KONU AKTARIMI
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
     5. İLETİŞİM FORMU DOĞRULAMA & FORMSPREE AJAX GÖNDERİMİ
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

      // Honeypot kontrolü (bot doldurduysa sessizce dur)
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
        setError('message', 'Lütfen mesajınızı ve ilçe bilgisini yazınız.');
        isValid = false;
      }

      if (!kvkk.checked) {
        setError('kvkkConsent', 'Devam etmek için KVKK aydınlatma metnini onaylamalısınız.');
        isValid = false;
      }

      if (!isValid) return;

      // Gönderim durumu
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
          statusBox.textContent = 'Mesajınız başarıyla alındı. En kısa sürede sizinle iletişime geçeceğiz.';
          statusBox.classList.add('is-success');
          statusBox.hidden = false;
        } else {
          throw new Error('Sunucu hatası');
        }
      } catch (err) {
        statusBox.textContent = 'Gönderim sırasında bir hata oluştu. Lütfen +90 553 318 83 79 numaralı telefondan doğrudan ulaşınız.';
        statusBox.classList.add('is-error');
        statusBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  /* ========================================================================
     6. YUKARI ÇIK BUTONU & KAYDIRMA KONTROLÜ
     ======================================================================== */
  function initScrollControls() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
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
    initFaqAccordion();
    initServicePrefill();
    initContactForm();
    initScrollControls();
  });
})();