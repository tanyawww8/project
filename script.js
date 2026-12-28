'use strict';

// Элементы меню.
const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');
const submenuButtons = document.querySelectorAll('.submenu-toggle');

// Открываем и закрываем основное меню на мобильном экране.
burger.addEventListener('click', function () {
  const isOpen = navLinks.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(isOpen));
});

// Выпадающие подменю: работают и мышью, и нажатием.
submenuButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    const parent = button.closest('.has-submenu');
    const isOpen = parent.classList.toggle('submenu-open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
});

// После перехода по ссылке закрываем мобильную навигацию.
navLinks.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () {
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});


// Слайдер последних кейсов: стрелки, точки и адаптация под ширину экрана.
const sliderTrack = document.querySelector('[data-slider-track]');
if (sliderTrack) {
  const sliderItems = Array.from(sliderTrack.children);
  const prevButton = document.querySelector('[data-slider-prev]');
  const nextButton = document.querySelector('[data-slider-next]');
  const dotsBox = document.querySelector('[data-slider-dots]');
  let currentSlide = 0;

  function visibleSlides() {
    return window.matchMedia('(max-width: 760px)').matches ? 1 : 3;
  }
  function maxSlide() {
    return Math.max(0, sliderItems.length - visibleSlides());
  }
  sliderItems.forEach(function (_, index) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider-dot';
    dot.setAttribute('aria-label', 'Показать кейс ' + (index + 1));
    dot.addEventListener('click', function () {
      currentSlide = Math.min(index, maxSlide());
      updateSlider();
    });
    dotsBox.appendChild(dot);
  });
  function updateSlider() {
    currentSlide = Math.max(0, Math.min(currentSlide, maxSlide()));
    const itemWidth = sliderItems[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(sliderTrack).columnGap) || 0;
    sliderTrack.style.transform = 'translateX(-' + (currentSlide * (itemWidth + gap)) + 'px)';
    Array.from(dotsBox.children).forEach(function (dot, index) {
      dot.setAttribute('aria-current', String(index === currentSlide));
      dot.hidden = index > maxSlide();
    });
    prevButton.disabled = currentSlide === 0;
    nextButton.disabled = currentSlide === maxSlide();
    prevButton.style.opacity = prevButton.disabled ? '.45' : '1';
    nextButton.style.opacity = nextButton.disabled ? '.45' : '1';
  }
  prevButton.addEventListener('click', function () { currentSlide -= 1; updateSlider(); });
  nextButton.addEventListener('click', function () { currentSlide += 1; updateSlider(); });
  window.addEventListener('resize', updateSlider);
  updateSlider();
}

// Форма и поля.
const form = document.getElementById('contact-form');
const statusBox = document.getElementById('form-status');
const submitButton = form.querySelector('button[type="submit"]');
const storageKey = 'drupalCoderContactForm';
const fieldNames = ['fio', 'email', 'phone', 'organization', 'message'];

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = 'form-status ' + type;
}

// Сохраняем незавершённое заполнение, чтобы оно не пропало при обновлении.
function saveFormData() {
  const data = {};
  fieldNames.forEach(function (name) {
    data[name] = form.elements[name].value;
  });
  data.consent = form.elements.consent.checked;

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (error) {
    // Если LocalStorage недоступен, форма продолжает работать без сохранения.
  }
}

// Восстанавливаем ранее введённые значения.
function restoreFormData() {
  let data;
  try {
    data = JSON.parse(window.localStorage.getItem(storageKey));
  } catch (error) {
    data = null;
  }

  if (!data) return;

  fieldNames.forEach(function (name) {
    if (typeof data[name] === 'string') {
      form.elements[name].value = data[name];
    }
  });
  form.elements.consent.checked = data.consent === true;
}

function clearFormData() {
  form.reset();
  try {
    window.localStorage.removeItem(storageKey);
  } catch (error) {
    // Ничего не делаем: отправка уже завершилась.
  }
}

// Отправляем форму на тот же Formcarry, что и в предыдущем задании.
function sendForm() {
  const payload = {};
  fieldNames.forEach(function (name) {
    payload[name] = form.elements[name].value;
  });
  payload.consent = form.elements.consent.checked ? 'yes' : '';

  submitButton.disabled = true;
  submitButton.textContent = 'Отправка...';
  showStatus('Отправляем заявку…', '');

  fetch(form.action, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Сервер вернул ошибку');
      }
      return response.json();
    })
    .then(function (result) {
      // Formcarry в предыдущем задании возвращал code: 200 при успехе.
      if (result && result.code === 200) {
        clearFormData();
        showStatus('Спасибо! Ваша заявка отправлена.', 'success');
      } else {
        showStatus('Не удалось отправить заявку. Проверьте данные и попробуйте ещё раз.', 'error');
      }
    })
    .catch(function () {
      showStatus('Ошибка отправки. Проверьте подключение и попробуйте ещё раз.', 'error');
    })
    .then(function () {
      submitButton.disabled = false;
      submitButton.textContent = 'Отправить заявку';
    });
}

form.addEventListener('input', saveFormData);
form.addEventListener('change', saveFormData);
form.addEventListener('submit', function (event) {
  event.preventDefault();
  if (!form.reportValidity()) return;
  sendForm();
});

restoreFormData();
