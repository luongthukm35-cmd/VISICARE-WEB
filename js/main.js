/* VisiCare - hiệu ứng & tương tác dùng chung */
(function () {
  'use strict';
  var doc = document;

  /* --- Sticky navbar đổ bóng khi cuộn + nút lên đầu trang --- */
  var nav = doc.querySelector('.navbar');
  var toTop = doc.createElement('button');
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Lên đầu trang');
  toTop.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15l7-7 7 7"/></svg>';
  doc.body.appendChild(toTop);
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  var atFooter = false;
  function onScroll() {
    var y = window.pageYOffset || doc.documentElement.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    // hiện nút lên đầu trang khi đã cuộn xuống, hoặc khi đã tới footer (kể cả trang ngắn)
    var show = y > 600 || atFooter;
    toTop.classList.toggle('show', show);
    doc.body.classList.toggle('has-top', show);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Nút Zalo/Gọi luôn hiện (kể cả ở footer). Ở đây chỉ dùng footer để hiện nút lên đầu trang --- */
  var footer = doc.querySelector('.footer');
  var floatBtns = doc.querySelector('.float-btns');
  if (footer && floatBtns && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      atFooter = entries[0].isIntersecting;
      onScroll();
    }, { threshold: 0.05 }).observe(footer);
  }

  /* --- Menu thả xuống trên màn hình cảm ứng: chạm lần 1 mở hộp, lần 2 vào trang, chạm ngoài thì đóng --- */
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
    var subs = doc.querySelectorAll('.has-sub');
    subs.forEach(function (li) {
      li.querySelector(':scope > a').addEventListener('click', function (e) {
        if (window.innerWidth <= 1000) return;            // từ 1000px trở xuống dùng menu ☰ (hộp con luôn hiện sẵn)
        if (!li.classList.contains('open')) {
          e.preventDefault();
          subs.forEach(function (o) { o.classList.remove('open'); });
          li.classList.add('open');
        }
      });
    });
    doc.addEventListener('click', function (e) {
      if (!e.target.closest('.has-sub')) subs.forEach(function (o) { o.classList.remove('open'); });
    });
  }

  /* --- Menu mobile --- */
  var toggle = doc.querySelector('.nav-toggle');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('nav-open'); });
    });
  }

  /* --- Hiện dần khi cuộn tới --- */
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* --- Link tel:/mailto:/"#" chưa có đích thật: chặn click (xóa đoạn này khi có số thật) --- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0 || h.indexOf('mailto:') === 0 || h === '#') e.preventDefault();
  });

  /* --- Hộp thoại Đặt lịch khám --- */
  var modal = doc.getElementById('dang-ky-kham');
  if (modal) {
    var form = modal.querySelector('form.dk');
    var done = modal.querySelector('.dk-done');
    var card = modal.querySelector('.modal-card');
    var lastFocus = null;
    var $ = function (id) { return doc.getElementById(id); };
    function openModal(e) {
      if (e) e.preventDefault();
      lastFocus = doc.activeElement;
      form.hidden = false; done.hidden = true; card.classList.remove('is-done'); form.reset();
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('bad'); });
      var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
      var iso = today.toISOString().slice(0, 10);
      $('dk-date').min = iso; $('dk-dob').max = iso;
      modal.hidden = false;
      void modal.offsetWidth;
      modal.classList.add('open');
      doc.body.classList.add('modal-open');
      setTimeout(function () { $('dk-name').focus(); }, 60);
    }
    function closeModal() {
      modal.classList.remove('open');
      doc.body.classList.remove('modal-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    doc.querySelectorAll('[data-book]').forEach(function (b) { b.addEventListener('click', openModal); });
    modal.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
    doc.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') { /* giữ focus trong hộp thoại */
        var f = modal.querySelectorAll('button,input,select,textarea,a[href]');
        f = Array.prototype.filter.call(f, function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    if (location.hash === '#dang-ky-kham') openModal();

    function mark(id, ok) { $(id).closest('.field').classList.toggle('bad', !ok); return ok; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ok = mark('dk-name', $('dk-name').value.trim().length >= 2) && ok;
      var ph = $('dk-phone').value.replace(/[\s.\-()]/g, '');
      ok = mark('dk-phone', /^(\+84|84|0)\d{9}$/.test(ph)) && ok;
      var em = $('dk-mail').value.trim();
      ok = mark('dk-mail', !em || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) && ok;
      var d = $('dk-dob').value;
      ok = mark('dk-dob', !d || d <= $('dk-dob').max) && ok;
      var k = $('dk-date').value;
      ok = mark('dk-date', !k || k >= $('dk-date').min) && ok;
      // đặt cho hôm nay thì giờ khám phải sau giờ hiện tại
      var t = $('dk-time').value, now = new Date();
      var hm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
      ok = mark('dk-time', !(t && k === $('dk-date').min && t <= hm)) && ok;
      if (!ok) { var bad = form.querySelector('.field.bad input, .field.bad select'); if (bad) bad.focus(); return; }
      // TODO: gửi dữ liệu (new FormData(form)) tới server rồi mới hiện thông báo thành công
      var when = '';
      if (k) { var dp = k.split('-'); when = ' Lịch khám ngày ' + dp[2] + '/' + dp[1] + '/' + dp[0] + ($('dk-time').value ? ' lúc ' + $('dk-time').value : '') + ' đã được ghi nhận.'; }
      else when = ' Lịch khám của bạn đã được ghi nhận.';
      done.querySelector('.done-msg').textContent = 'Cảm ơn ' + $('dk-name').value.trim() + '.' + when + ' Phòng khám sẽ liên hệ xác nhận qua số ' + $('dk-phone').value.trim() + '.';
      form.hidden = true; done.hidden = false; card.classList.add('is-done');
    });
    form.querySelectorAll('input,select').forEach(function (el) {
      el.addEventListener('input', function () {
        el.closest('.field').classList.remove('bad');
        if (el.id === 'dk-date') $('dk-time').closest('.field').classList.remove('bad');
      });
    });
  }

  /* --- Đăng nhập / Đăng xuất (DEMO: chỉ lưu trạng thái trong trình duyệt, mặc định là đã đăng nhập) --- */
  function setAuth(v) {
    doc.documentElement.dataset.auth = v;
    try { localStorage.setItem('visicare-auth', v); } catch (err) {}
    if (window.refreshTC) window.refreshTC();
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-logout],[data-login]');
    if (!t) return;
    e.preventDefault();
    // TODO: khi có trang đăng nhập thật thì chuyển hướng ở đây
    setAuth(t.hasAttribute('data-logout') ? 'out' : 'in');
  });

  /* --- Tra cứu hồ sơ: đã đăng nhập thì lọc sẵn danh sách theo tên/mã; chưa đăng nhập thì tra bằng số điện thoại --- */
  var q = doc.getElementById('q');
  if (q && window.RECORDS) {
    var DATA = window.RECORDS;
    var msg = doc.getElementById('tc-msg'), none = doc.getElementById('tc-none');
    var resBox = doc.getElementById('tc-result'), resList = doc.getElementById('tc-recs');
    var cards = doc.querySelectorAll('#tc-list [data-search]');
    var isIn = function () { return doc.documentElement.dataset.auth !== 'out'; };
    var norm = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim(); };
    var ARROW = '<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function say(text) { msg.textContent = text; msg.hidden = !text; }

    // Đã đăng nhập: lọc các thẻ có sẵn theo họ tên / mã
    function filterCards() {
      var v = norm(q.value), shown = 0;
      cards.forEach(function (c) {
        var ok = !v || norm(c.getAttribute('data-search')).indexOf(v) > -1;
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      none.hidden = shown > 0;
    }
    // Chưa đăng nhập: tra bằng số điện thoại
    function byPhone() {
      var p = q.value.replace(/[\s.\-()]/g, '').replace(/^\+?84(?=\d{9}$)/, '0');
      resBox.hidden = true;
      if (!/^0\d{9}$/.test(p)) { say('Vui lòng nhập số điện thoại hợp lệ (10 chữ số).'); return; }
      if (p !== DATA.phone) { say('Không tìm thấy hồ sơ với số điện thoại này. Vui lòng kiểm tra lại hoặc liên hệ phòng khám.'); return; }
      say('');
      resList.innerHTML = DATA.records.map(function (r) {
        return '<a class="hs-card" href="' + r.href + '"><span class="hs-card-main"><b>' + r.name + '</b><small>Mã: ' + r.code + '</small><small>' + r.type + ' · ' + r.date + '</small></span>' + ARROW + '</a>';
      }).join('');
      resBox.hidden = false;
    }
    window.refreshTC = function () {
      q.value = ''; say(''); resBox.hidden = true; filterCards();
      q.placeholder = isIn() ? 'Tìm theo họ tên hoặc mã bệnh nhân...' : 'Nhập số điện thoại để tra cứu...';
      q.setAttribute('inputmode', isIn() ? 'text' : 'tel');
    };
    window.refreshTC();
    q.addEventListener('input', function () { say(''); if (isIn()) filterCards(); });
    q.form.addEventListener('submit', function (e) { e.preventDefault(); if (!isIn()) byPhone(); });
  }

})();
