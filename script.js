(function() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.google' + 'api' + 's.' + 'com/css2?family=Manrope:wght@400;500;600;700&family=Montserrat:wght@700;800&display=swap';
  document.head.appendChild(link);
})();

document.addEventListener("DOMContentLoaded", () => {
  // 1. Плавное появление блоков при прокрутке + запуск счётчиков
  const reveals = document.querySelectorAll(".reveal");
  const statNumbers = document.querySelectorAll(".stat-item h3");
  let statsAnimated = false;

  const animateStats = () => {
    if (statsAnimated) return;
    statNumbers.forEach((el) => {
      const raw = el.innerText.trim();
      const match = raw.match(/^(\d+(\.\d+)?)(.*)$/);
      if (!match) return;
      const target = parseFloat(match[1]);
      const isFloat = raw.includes(".");
      const suffix = match[3] || "";
      let current = 0;
      const steps = 40;
      const stepVal = target / steps;

      const timer = setInterval(() => {
        current += stepVal;
        if (current >= target) {
          el.innerText = (isFloat ? target.toFixed(1) : Math.round(target)) + suffix;
          clearInterval(timer);
        } else {
          el.innerText = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;
        }
      }, 28);
    });
    statsAnimated = true;
  };

  const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    reveals.forEach((el) => {
      if (el.getBoundingClientRect().top < windowHeight - 40) {
        el.classList.add("active");
        if (el.closest(".stats")) animateStats();
      }
    });
  };

  window.addEventListener("scroll", revealOnScroll);
  revealOnScroll();

  // 2. 3D-наклон карточек при наведении и касании
  const cards = document.querySelectorAll(".card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-5px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // 3. Выпадающее меню "Услуги" в шапке
  const dropBtn = document.getElementById("servicesDropBtn");
  const dropMenu = document.getElementById("servicesDropMenu");
  if (dropBtn && dropMenu) {
    dropBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dropMenu.classList.toggle("open");
    });
    document.addEventListener("click", () => dropMenu.classList.remove("open"));
  }

  // 4. Фильтрация услуг по вкладкам и живой поиск
  const tabBtns = document.querySelectorAll(".tab-btn");
  const searchInput = document.getElementById("serviceSearch");
  const serviceCards = document.querySelectorAll(".service-item");
  let activeCategory = "all";

  const filterServices = () => {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    serviceCards.forEach((card) => {
      const category = card.getAttribute("data-category");
      const text = card.innerText.toLowerCase();
      const matchCat = activeCategory === "all" || category === activeCategory;
      const matchSearch = text.includes(query);
      card.style.display = matchCat && matchSearch ? "flex" : "none";
    });
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-filter");
      filterServices();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", filterServices);
  }

  // 5. Отправка всех форм с сайта в Telegram
  const TG_TOKEN = "9017384616:AAHxMw_dMafuxpsKxRF6Dlxf0-J8hoN9sZI";
  const TG_CHAT_ID = "8498378032";
  const TG_API_URL = ["https://", "api.telegram.org/bot", TG_TOKEN, "/sendMessage"].join("");

  const allForms = document.querySelectorAll("form");
  allForms.forEach((form) => {
    form.removeAttribute("onsubmit");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const btn = form.querySelector("button[type='submit']");
      const oldBtnText = btn ? btn.innerText : "Отправить";
      if (btn) {
        btn.disabled = true;
        btn.innerText = "Отправка...";
      }

      const fields = form.querySelectorAll("input, select, textarea");
      let details = "";
      fields.forEach((field) => {
        const val = field.value.trim();
        if (val) {
          const label = field.placeholder || field.name || "Поле";
          details += `\n• <b>${label}:</b> ${val}`;
        }
      });

      const pageTitle = document.title.split("—")[0].trim();
      const message = `🚗 <b>Новая заявка с сайта AvtoAD</b>\n📄 <b>Страница:</b> ${pageTitle}${details}`;

      try {
        const response = await fetch(TG_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: TG_CHAT_ID,
            text: message,
            parse_mode: "HTML"
          })
        });

        if (response.ok) {
          alert("✅ Заявка отправлена! Свяжемся с вами в ближайшее время.");
          form.reset();
        } else {
          alert("⚠️ Ошибка отправки. Проверьте настройки или свяжитесь с нами по телефону.");
        }
      } catch (err) {
        alert("⚠️ Нет соединения с сервером Telegram.");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerText = oldBtnText;
        }
      }
    });
  });
});
