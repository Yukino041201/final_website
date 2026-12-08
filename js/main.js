/* ==========================================================
   主脚本 main.js —— 味溯·中华 网站通用交互
   功能：轮播图切换 / 回到顶部按钮
   ========================================================== */

/* ---------- 回到顶部按钮 ---------- */
(function initToTop() {
  // 获取各个页面中的回到顶部按钮（ID 为 toTop）
  var toTop = document.getElementById('toTop');
  if (!toTop) return;

  // 滚动事件：滚动超过 500px 显示按钮
  window.addEventListener('scroll', function () {
    if (window.scrollY > 500) {
      toTop.classList.add('show');
    } else {
      toTop.classList.remove('show');
    }
  });

  // 点击按钮平滑回到顶部
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ---------- 轮播图自动切换 ---------- */
(function initCarousel() {
  var carousel = document.getElementById('carousel');
  if (!carousel) return;  // 非首页无轮播，直接返回

  var track = carousel.querySelector('.slides');
  var slides = carousel.querySelectorAll('.slide');
  var dotsBox = carousel.querySelector('.carousel-dots');
  var prevBtn = carousel.querySelector('.prev');
  var nextBtn = carousel.querySelector('.next');

  var index = 0;
  var total = slides.length;
  var timer = null;

  // 动态生成指示点
  for (var i = 0; i < total; i++) {
    var dot = document.createElement('span');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.dataset.index = i;
    dot.addEventListener('click', function () {
      goTo(parseInt(this.dataset.index, 10));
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
    }
  }

  // 上下翻页
  prevBtn.addEventListener('click', function () { goTo(index - 1); });
  nextBtn.addEventListener('click', function () { goTo(index + 1); });

  // 自动播放：每 4 秒切换一张
  function start() { timer = setInterval(function () { goTo(index + 1); }, 4000); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  // 鼠标悬停时暂停自动播放
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);

  start();
})();