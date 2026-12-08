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

/* ---------- 表单验证与提交反馈 ---------- */
(function initFormValidation() {
  // 仅在 guide.html 页面初始化表单验证
  var form = document.querySelector('#guide .contact-form form');
  if (!form) return;

  // 获取表单元素
  var nameInput = form.querySelector('#name');
  var phoneInput = form.querySelector('#phone');
  var dateInput = form.querySelector('#travel-date');
  var peopleInput = form.querySelector('#people');
  var remarkTextarea = form.querySelector('#remark');
  var submitBtn = form.querySelector('button[type="submit"]');
  var formActions = form.querySelector('.form-actions');

  // 错误信息容器创建
  function showError(input, message) {
    // 移除已有的错误提示
    var existingError = input.parentNode.querySelector('.error-message');
    if (existingError) existingError.remove();

    // 创建错误元素
    var errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.color = 'var(--primary)';
    errorDiv.style.fontSize = '12px';
    errorDiv.style.marginTop = '4px';
    errorDiv.style.display = 'block';
    errorDiv.innerText = message;

    input.parentNode.style.borderColor = 'var(--primary)';
    input.parentNode.appendChild(errorDiv);
  }

  // 清除错误样式
  function clearError(input) {
    var existingError = input.parentNode.querySelector('.error-message');
    if (existingError) existingError.remove();
    input.parentNode.style.borderColor = '';
  }

  // 手机号码校验
  function isValidPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone.value);
  }

  // 表单提交前验证
  form.addEventListener('submit', function (e) {
    var valid = true;

    // 清除之前的错误
    clearError(nameInput);
    clearError(phoneInput);
    clearError(dateInput);

    // 姓名验证：非空检查
    if (!nameInput.value.trim()) {
      showError(nameInput, '请输入姓名');
      valid = false;
    }

    // 手机验证：非空 + 格式检查
    if (!phoneInput.value.trim()) {
      showError(phoneInput, '请输入手机号码');
      valid = false;
    } else if (!isValidPhone(phoneInput)) {
      showError(phoneInput, '请输入有效的手机号码（以13-19开头的11位号码）');
      valid = false;
    }

    // 日期验证：非空检查
    if (!dateInput.value) {
      showError(dateInput, '请选择计划出行日期');
      valid = false;
    }

    // 同行人数（可选） - 如果填写则检查最小值
    if (peopleInput.value.trim()) {
      if (parseInt(peopleInput.value) < 1) {
        showError(peopleInput, '人数至少为 1');
        valid = false;
      }
    }

    // 如果验证通过，显示提交中状态并防止重复提交
    if (valid) {
      // 禁用提交按钮并显示加载状态
      submitBtn.disabled = true;
      submitBtn.innerHTML = '提交中...';
      // 这里可以添加实际的提交逻辑或 AJAX
      // 暂时在 2 秒后重置（演示用）
      setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '提交咨询';
        // 这里本可以发送表单数据，演示后重置
        form.reset();
      }, 2000);
      e.preventDefault(); // 演示环境下防止实际提交，实际去掉此行
    } else {
      e.preventDefault();
    }
  });

  // 实时字段验证（输入时清除错误）
  [nameInput, phoneInput, dateInput].forEach(function (input) {
    input.addEventListener('input', function () {
      clearError(input);
    });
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