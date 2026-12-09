/* ==========================================================
   主脚本 main.js —— 味溯·中华 网站通用交互
   功能：导航与回顶 / 轮播 / 视频播放区 / 古琴音频 / 表单校验
   所有媒体均为外部站点引用，脚本内含加载失败兜底
   ========================================================== */

(function () {
  'use strict';

  /* 标记脚本可用：CSS 只在 html.js 存在时才启用入场动画的初始隐藏 */
  document.documentElement.classList.add('js');

  /* 系统是否要求减少动态效果：尊重用户设置，关闭自动轮播与入场动画 */
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================
     一、导航栏状态 + 回到顶部按钮
     ========================================================== */
  (function initToTopAndNavbar() {
    var toTop = document.getElementById('toTop');
    var navbar = document.querySelector('.navbar');
    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (toTop) {
        toTop.classList.toggle('show', y > 500);
      }
      if (navbar) {
        navbar.classList.toggle('scrolled', y > 40);
      }
      ticking = false;
    }

    // 用 rAF 合并滚动事件，避免高频重排
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    onScroll();

    // 点击按钮平滑回到顶部
    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  })();

  /* ==========================================================
     二、移动端汉堡菜单：点击链接或空白处自动收起
     ========================================================== */
  (function initMobileNav() {
    var toggle = document.getElementById('menu-toggle');
    var nav = document.querySelector('.nav-links');
    if (!toggle || !nav) return;

    function closeMenu() {
      toggle.checked = false;
    }

    // 点击导航链接后收起菜单
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeMenu();
    });

    // 点击页面其他区域时收起
    document.addEventListener('click', function (e) {
      if (!toggle.checked) return;
      if (nav.contains(e.target) || e.target === toggle || e.target.classList.contains('hamburger')) return;
      closeMenu();
    });

    // 按 Esc 收起
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  })();

  /* ==========================================================
     三、图片加载失败兜底
     img 上可写 data-fallback="备用地址1,备用地址2"
     全部失败时在容器上显示带 data-label 的占位样式
     ========================================================== */
  (function initImageFallback() {
    var imgs = document.querySelectorAll('img[data-fallback]');

    Array.prototype.forEach.call(imgs, function (img) {
      img.addEventListener('error', function handleError() {
        var list = (img.getAttribute('data-fallback') || '')
          .split(',')
          .map(function (s) { return s.trim(); })
          .filter(Boolean);

        var next = list.shift();
        if (next) {
          img.setAttribute('data-fallback', list.join(','));
          img.src = next;
          return;
        }

        // 备用图也失效：隐藏图片，显示占位文案
        img.removeEventListener('error', handleError);
        img.style.visibility = 'hidden';
        var box = img.parentElement;
        if (box) {
          box.classList.add('img-box--fallback', 'img-failed');
          box.setAttribute('data-label', img.getAttribute('data-label') || img.alt || '图片加载中');
        }
      });
    });
  })();

  /* ==========================================================
     四、首页轮播：按钮 / 指示点 / 键盘 / 触摸滑动 / 自动播放
     ========================================================== */
  (function initCarousel() {
    var carousel = document.getElementById('carousel');
    if (!carousel) return;                       // 非首页没有轮播

    var track = carousel.querySelector('.slides');
    var slides = carousel.querySelectorAll('.slide');
    var dotsBox = carousel.querySelector('.carousel-dots');
    var prevBtn = carousel.querySelector('.prev');
    var nextBtn = carousel.querySelector('.next');
    var counter = carousel.querySelector('.carousel-counter strong');
    var progress = carousel.querySelector('.carousel-progress');

    var index = 0;
    var total = slides.length;
    var timer = null;
    var DELAY = 5200;                            // 自动播放间隔

    // 动态生成指示点
    for (var i = 0; i < total; i++) {
      var dot = document.createElement('span');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.dataset.index = String(i);
      dot.setAttribute('role', 'button');
      dot.setAttribute('tabindex', '0');
      dot.setAttribute('aria-label', '切换到第 ' + (i + 1) + ' 张');
      dot.addEventListener('click', function () {
        goTo(parseInt(this.dataset.index, 10));
        restart();
      });
      dot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goTo(parseInt(this.dataset.index, 10));
          restart();
        }
      });
      dotsBox.appendChild(dot);
    }

    var dots = dotsBox.querySelectorAll('.dot');

    // 切换到指定索引
    function goTo(i) {
      index = (i + total) % total;
      track.style.transform = 'translateX(-' + index * 100 + '%)';

      for (var d = 0; d < dots.length; d++) {
        dots[d].classList.toggle('active', d === index);
        dots[d].setAttribute('aria-selected', d === index ? 'true' : 'false');
      }
      if (counter) {
        counter.textContent = ('0' + (index + 1)).slice(-2);
      }
      resetProgress();
    }

    // 顶部进度条随自动播放推进
    function resetProgress() {
      if (!progress) return;
      progress.style.transition = 'none';
      progress.style.width = '0%';
      // 强制回流后再启动过渡
      void progress.offsetWidth;
      if (timer) {
        progress.style.transition = 'width ' + DELAY + 'ms linear';
        progress.style.width = '100%';
      }
    }

    // 手动切换后重新计时，避免“刚点完就自动跳”
    function restart() {
      stop();
      start();
    }

    prevBtn.addEventListener('click', function () { goTo(index - 1); restart(); });
    nextBtn.addEventListener('click', function () { goTo(index + 1); restart(); });

    // 键盘左右方向键切换
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { goTo(index - 1); restart(); }
      if (e.key === 'ArrowRight') { goTo(index + 1); restart(); }
    });

    // 触摸滑动
    var startX = 0;
    var deltaX = 0;
    carousel.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      deltaX = 0;
      stop();
    }, { passive: true });

    carousel.addEventListener('touchmove', function (e) {
      deltaX = e.touches[0].clientX - startX;
    }, { passive: true });

    carousel.addEventListener('touchend', function () {
      if (Math.abs(deltaX) > 45) {
        goTo(deltaX < 0 ? index + 1 : index - 1);
      }
      start();
    });

    // 自动播放
    function start() {
      if (reduceMotion || timer) return;
      timer = setInterval(function () { goTo(index + 1); }, DELAY);
      resetProgress();
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (progress) {
        progress.style.transition = 'none';
        progress.style.width = '0%';
      }
    }

    // 鼠标悬停、键盘聚焦、页面隐藏时暂停，离开后恢复
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    goTo(0);
    start();
  })();

  /* ==========================================================
     五、首页影视赏析区：点击封面再加载外部播放器
     延迟注入 iframe，避免首屏加载第三方脚本拖慢页面
     ========================================================== */
  (function initVideoStage() {
    var stage = document.getElementById('homeVideo');
    if (!stage) return;

    var poster = stage.querySelector('.video-poster');
    var status = stage.querySelector('.video-status');
    var iframeSrc = stage.getAttribute('data-src');
    var failText = '视频加载失败，请检查网络或点击右侧链接前往哔哩哔哩观看。';

    poster.addEventListener('click', function () {
      if (!iframeSrc || stage.classList.contains('is-playing')) return;

      // 移除封面，放映外部播放器
      stage.classList.add('is-playing');

      var iframe = document.createElement('iframe');
      iframe.src = iframeSrc;
      iframe.title = '中华美食影像：山水画中走出的中国菜';
      iframe.loading = 'lazy';
      iframe.setAttribute('allowfullscreen', 'true');
      iframe.setAttribute('scrolling', 'no');
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');

      // 加载中提示
      status.innerHTML = '<span>正在加载哔哩哔哩播放器…</span>';
      status.classList.add('is-visible');

      var settled = false;
      iframe.addEventListener('load', function () {
        settled = true;
        status.classList.remove('is-visible');
      });

      // 超时兜底：给出可点击的外部链接
      window.setTimeout(function () {
        if (settled) return;
        status.innerHTML = '<span>' + failText + '</span>' +
          '<a href="https://www.bilibili.com/video/BV1cg411c7TC" target="_blank" rel="noopener">前往观看 ↗</a>';
        status.classList.add('is-visible');
      }, 9000);

      stage.appendChild(iframe);
    });
  })();

  /* ==========================================================
     六、故事页古琴音频：播放状态与失败提示
     ========================================================== */
  (function initAudioCard() {
    var card = document.getElementById('guqinCard');
    if (!card) return;

    var audio = card.querySelector('audio');
    var alertBox = card.querySelector('.audio-alert');
    if (!audio) return;

    function setPlaying(on) {
      card.classList.toggle('is-playing', on);
    }

    audio.addEventListener('play', function () { setPlaying(true); });
    audio.addEventListener('pause', function () { setPlaying(false); });
    audio.addEventListener('ended', function () { setPlaying(false); });

    // 音源加载失败时，提示可替换为本地音源
    audio.addEventListener('error', function () {
      setPlaying(false);
      if (alertBox) alertBox.classList.add('is-visible');
    });
  })();

  /* ==========================================================
     七、寻味咨询表单：校验、错误提示与提交反馈
     ========================================================== */
  (function initFormValidation() {
    var form = document.querySelector('.contact-form form');
    if (!form) return;

    var nameInput = form.querySelector('#name');
    var phoneInput = form.querySelector('#phone');
    var dateInput = form.querySelector('#travel-date');
    var peopleInput = form.querySelector('#people');
    var submitBtn = form.querySelector('button[type="submit"]');
    var feedback = document.querySelector('.form-feedback');

    // 出行日期不能早于今天
    if (dateInput) {
      var today = new Date();
      var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);
      dateInput.min = iso;
    }

    function groupOf(input) {
      return input.closest('.form-group') || input.parentNode;
    }

    function showError(input, message) {
      var group = groupOf(input);
      var old = group.querySelector('.error-message');
      if (old) old.remove();

      var tip = document.createElement('span');
      tip.className = 'error-message';
      tip.textContent = message;
      group.classList.add('input-error');
      group.appendChild(tip);
    }

    function clearError(input) {
      var group = groupOf(input);
      var old = group.querySelector('.error-message');
      if (old) old.remove();
      group.classList.remove('input-error');
    }

    function isValidPhone(phone) {
      return /^1[3-9]\d{9}$/.test(phone.value.trim());
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();                 // 演示环境不真正提交
      var valid = true;

      clearError(nameInput);
      clearError(phoneInput);
      clearError(dateInput);
      if (peopleInput) clearError(peopleInput);

      // 姓名：非空
      if (!nameInput.value.trim()) {
        showError(nameInput, '请输入姓名');
        valid = false;
      }

      // 手机：非空 + 11 位格式
      if (!phoneInput.value.trim()) {
        showError(phoneInput, '请输入手机号码');
        valid = false;
      } else if (!isValidPhone(phoneInput)) {
        showError(phoneInput, '请输入有效的手机号码（以 13-19 开头的 11 位号码）');
        valid = false;
      }

      // 日期：非空 + 不早于今天
      if (!dateInput.value) {
        showError(dateInput, '请选择计划出行日期');
        valid = false;
      } else if (dateInput.min && dateInput.value < dateInput.min) {
        showError(dateInput, '出行日期不能早于今天');
        valid = false;
      }

      // 同行人数：至少 1 人
      if (peopleInput && peopleInput.value && parseInt(peopleInput.value, 10) < 1) {
        showError(peopleInput, '同行人数至少为 1 人');
        valid = false;
      }

      if (!valid) {
        var firstError = form.querySelector('.input-error input, .input-error textarea');
        if (firstError) firstError.focus();
        return;
      }

      // 通过校验：显示提交中 → 显示成功反馈
      submitBtn.disabled = true;
      submitBtn.textContent = '提交中…';

      window.setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = '提交咨询';
        form.reset();
        if (feedback) {
          feedback.classList.add('is-visible');
          feedback.textContent = '咨询已提交，我们会在 1 个工作日内与您联系，祝您寻味愉快！';
        }
      }, 900);
    });

    // 输入时即时清除错误提示
    [nameInput, phoneInput, dateInput, peopleInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () { clearError(input); });
    });
  })();

  /* ==========================================================
     八、滚动入场动画
     ========================================================== */
  (function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    Array.prototype.forEach.call(items, function (el) { observer.observe(el); });
  })();

  /* ==========================================================
     九、页脚年份自动更新
     ========================================================== */
  (function initYear() {
    var el = document.getElementById('year');
    if (el) el.textContent = String(new Date().getFullYear());
  })();
})();
