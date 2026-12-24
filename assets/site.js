document.documentElement.classList.add("js");
const menu = document.querySelector(".hamb");
const navigation = document.querySelector("#navigation");
menu.hidden = false;
function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Закрыть меню" : "Меню");
  navigation.classList.toggle("open", open);
}
menu.addEventListener("click", event => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  showMenu(open);
  if (open && event.detail === 0) navigation.querySelector("a")?.focus();
});
function closeMenuOutside(event) {
  if (menu.getAttribute("aria-expanded") === "true" && !event.target.closest(".mast")) showMenu(false);
}
document.addEventListener("pointerdown", closeMenuOutside);
document.addEventListener("focusin", closeMenuOutside);
navigation.addEventListener("click", () => showMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    showMenu(false);
    menu.focus();
  }
});
const priceTools = document.querySelector(".price-tools");
if (priceTools) {
  priceTools.hidden = false;
  const input = priceTools.querySelector("input");
  const buttons = Array.from(priceTools.querySelectorAll("button"));
  const countLabel = document.querySelector("#price-count");
  const reset = document.querySelector("#price-reset");
  const more = document.querySelector("#search-all");
  const emptyState = document.querySelector("#no-results");
  const advice = document.querySelector("#search-advice");
  const normalize = value => value.toLocaleLowerCase("ru").replaceAll("ё", "е")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const groups = Array.from(document.querySelectorAll("[data-group]"), section => ({
    section,
    items: Array.from(section.querySelectorAll("[data-price]"), row => ({
      row,
      name: normalize(row.cells[0].textContent),
      terms: normalize(row.cells[0].textContent + " " + row.dataset.price).split(" ")
    }))
  }));
  let active = "all";
  function filterPrices() {
    const query = normalize(input.value).replace(/^сколько стоит\s+/u, "");
    const words = query ? query.split(" ") : [];
    let total = 0;
    let visible = 0;
    for (const {section, items} of groups) {
      const inSection = active === "all" || active === section.dataset.group;
      let shown = 0;
      for (const {row, terms, name} of items) {
        const matches = name.includes(query) || words.every(word => terms.some(term => term.startsWith(word)));
        if (matches) total++;
        row.hidden = !(matches && inSection);
        if (!row.hidden) shown++;
      }
      section.hidden = shown === 0;
      visible += shown;
    }
    const filtered = input.value.length > 0 || active !== "all";
    countLabel.textContent = filtered ? "Найдено позиций — " + visible : "";
    reset.hidden = !filtered;
    emptyState.hidden = visible > 0;
    more.hidden = visible > 0 || total === 0;
    advice.textContent = total ? "В других разделах прайса есть совпадения."
      : "Попробуйте другое название услуги или уточните её стоимость по телефону.";
  }
  function selectSection(value) {
    active = value;
    for (const item of buttons) item.setAttribute("aria-pressed", String(item.dataset.filter === value));
    filterPrices();
  }
  input.addEventListener("input", filterPrices);
  for (const button of buttons) {
    button.addEventListener("click", () => selectSection(button.dataset.filter));
  }
  reset.addEventListener("click", () => {
    input.value = "";
    selectSection("all");
    input.focus();
  });
  more.addEventListener("click", () => {
    selectSection("all");
    input.focus();
  });
  filterPrices();
}
// Tag managers can subscribe without collecting phone numbers or patient information.
document.addEventListener("click", event => {
  const anchor = event.target.closest("a[href]");
  if (!anchor) return;
  const target = anchor.getAttribute("href");
  const name = target.startsWith("tel:") ? "phone_click" :
    anchor.closest(".map-actions") ? "route_click" : null;
  if (name) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event: name});
  }
});
const copyAddress = document.querySelector("#copy-address");
if (copyAddress) {
  copyAddress.hidden = false;
  copyAddress.addEventListener("click", async () => {
    const address = document.querySelector("#clinic-address");
    const status = document.querySelector("#copy-status");
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = "Адрес скопирован";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Адрес выделен. Скопируйте его через меню браузера.";
    }
  });
}
const teamFilters = document.querySelector(".team-filters");
if (teamFilters) {
  teamFilters.hidden = false;
  const profiles = document.querySelectorAll(".team-directory .team-card");
  const count = document.querySelector(".team-count");
  teamFilters.addEventListener("click", event => {
    const selected = event.target.closest("[data-role]");
    if (!selected) return;
    for (const button of teamFilters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    let visible = 0;
    for (const profile of profiles) {
      profile.hidden = selected.dataset.role !== "" && !profile.dataset.specialty.split("|").includes(selected.dataset.role);
      if (!profile.hidden) visible++;
    }
    count.textContent = "Профилей в списке — " + visible;
  });
}
const booking = document.querySelector("#booking-form");
if (booking) {
  const service = booking.querySelector("#visit-service");
  const rateNote = booking.querySelector("#selected-rate");
  const rates = JSON.parse(document.querySelector("#booking-rates").textContent);
  const params = new URLSearchParams(location.search);
  const requested = booking.dataset.service || params.get("usluga");
  const item = booking.dataset.item || params.get("poziciya");
  if ([...service.options].some(option => option.value === requested)) service.value = requested;
  function showPrice() {
    const group = rates[service.value];
    const rate = group && (service.value === requested && Object.hasOwn(group, item) ? group[item] : Object.values(group)[0]);
    rateNote.hidden = !rate;
    rateNote.textContent = rate ? rate[0] + " — " + rate[1] + " BYN по прайсу" : "";
    booking.elements.namedItem("Прайс").value = rateNote.textContent;
  }
  service.addEventListener("change", showPrice);
  showPrice();
  booking.querySelector('#visit-day').addEventListener('invalid', () => { booking.querySelector('.booking-preferences').open = true; });
}

function setupServiceFolio(folio) {
  const slides = Array.from(folio.querySelectorAll(".folio-slide"));
  const rows = Array.from(folio.querySelectorAll(".folio-row"));
  const controls = folio.querySelector(".folio-controls");
  if (slides.length < 2) return;
  const [previous, next] = controls.querySelectorAll("button");
  const counter = controls.querySelector(".folio-index");
  const status = controls.querySelector(".folio-status");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let current = 0;
  let requested = 0;
  let direction = 1;
  let announce = false;
  let running = false;
  let animations = [];

  reduced.addEventListener("change", () => {
    if (reduced.matches) animations.forEach(animation => animation.finish());
  });

  async function render() {
    if (running) return;
    running = true;
    try {
      while (requested !== current) {
        const target = requested;
        const incoming = slides[target];
        const media = incoming.querySelector(".folio-media");
        const image = media.querySelector("img");
        image.loading = "eager";
        await image.decode().catch(() => {});
        if (target !== requested) continue;
        const outgoing = slides[current];
        outgoing.classList.replace("is-current", "is-leaving");
        outgoing.inert = true;
        outgoing.setAttribute("aria-hidden", "true");
        incoming.inert = false;
        incoming.removeAttribute("aria-hidden");
        incoming.classList.add("is-current");
        rows[current].classList.remove("is-current");
        rows[target].classList.add("is-current");
        current = target;
        counter.textContent = [current + 1, slides.length].map(n => String(n).padStart(2, "0")).join(" / ");
        if (announce) status.textContent = incoming.querySelector(".folio-title").textContent;
        try {
          if (!reduced.matches && media.animate) {
            const start = direction > 0 ? "100% 0, 100% 0, 100% 100%, 107% 100%" : "0 0, 0 0, -7% 100%, 0 100%";
            const timing = { duration: 560, easing: "cubic-bezier(.55,.04,.18,1)" };
            animations = [
              media.animate([{clipPath: "polygon(" + start + ")"}, {clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)"}], timing),
              image.animate([{transform: "translateX(" + (direction * 2) + "%) scale(1.06)"}, {transform: "none"}], timing),
              outgoing.querySelector("img").animate([{transform: "none"}, {transform: "scale(1.04)"}], timing)
            ];
            await Promise.allSettled(animations.map(animation => animation.finished));
          }
        } finally {
          outgoing.classList.remove("is-leaving");
          animations = [];
        }
      }
    } finally {
      running = false;
    }
  }
  function select(index, step, manual) {
    requested = (index + slides.length) % slides.length;
    direction = step;
    announce = manual;
    render();
  }
  rows.forEach((row, index) => {
    row.addEventListener("pointerenter", event => {
      if (fine.matches && event.pointerType === "mouse") select(index, Math.sign(index - current), false);
    });
    row.addEventListener("focus", () => select(index, Math.sign(index - current), false));
  });
  previous.addEventListener("click", () => select(requested - 1, -1, true));
  next.addEventListener("click", () => select(requested + 1, 1, true));
  controls.hidden = false;
}

document.querySelectorAll(".service-folio").forEach(setupServiceFolio);

// Native POST keeps the provider's CAPTCHA and delivery errors visible.
const bookingScript = document.querySelector('script[src*="/site.js"]');
for (const form of document.querySelectorAll('#booking-form, #footer-booking')) {
  const phone = form.querySelector('input[type="tel"]');
  const date = form.querySelector('input[type="date"]');
  const service = form.querySelector('select');
  if (form.id === 'footer-booking') {
    const syncDate = () => date.classList.toggle('has-selection', Boolean(date.value));
    date.addEventListener('input', syncDate);
    date.addEventListener('change', syncDate);
    service.addEventListener('change', () => service.classList.add('has-selection'));
    window.addEventListener('pageshow', () => {
      syncDate();
      if (service.selectedIndex > 0) service.classList.add('has-selection');
    });
  }
  const submit = form.querySelector('[type="submit"]');
  const label = submit.innerHTML;
  date.min = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Minsk'}).format(new Date());
  form.elements.namedItem('_next').value = new URL('../spasibo/', bookingScript.src).href;
  // Do not copy URL query parameters: only the page path is needed in the email.
  form.elements.namedItem('_url').value = location.origin + location.pathname;
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  form.addEventListener('submit', event => {
    const digits = phone.value.replace(/\D/g, '');
    const valid = /^[+\d\s()-]+$/.test(phone.value) && digits.length >= 7 && digits.length <= 15 && !/^(375)?0+$/.test(digits);
    phone.setCustomValidity(valid ? '' : 'Введите действующий номер телефона из 7–15 цифр.');
    if (!form.reportValidity()) { event.preventDefault(); return; }
    form.elements.namedItem('Услуга').value = service.selectedOptions[0].textContent;
    submit.disabled = true;
    submit.textContent = 'Переходим к отправке…';
  });
  window.addEventListener('pageshow', () => { submit.disabled = false; submit.innerHTML = label; });
  form.hidden = false;
}

const expertSection = document.querySelector('.team-editorial');
if (expertSection) {
  const rail = expertSection.querySelector('.expert-portraits');
  const portraits = [...rail.querySelectorAll('[data-expert]')];
  const controls = expertSection.querySelector('.expert-controls');
  const status = controls.querySelector('.expert-status');
  const [prev, next] = controls.querySelectorAll('button');
  const mobile = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'expert-slider';
  slider.setAttribute('aria-label', 'Прокрутка списка врачей');
  slider.min = 0;
  controls.insertBefore(slider, status);
  let selected = 0;
  let last = 0;
  function update(index) {
    selected = Math.max(0, Math.min(index, last));
    slider.value = selected;
    slider.setAttribute('aria-valuetext', 'Врачи ' + (selected + 1) + '–' + (selected + portraits.length - last) + ' из ' + portraits.length);
    prev.disabled = !mobile.matches && selected === 0;
    next.disabled = !mobile.matches && selected === last;
    status.textContent = String(selected + 1).padStart(2, '0') + ' / ' + String(portraits.length).padStart(2, '0');
  }
  function move(index, animate = true) {
    if (mobile.matches) index = (index + portraits.length) % portraits.length;
    update(index);
    rail.scrollTo({
      left: last ? selected * (rail.scrollWidth - rail.clientWidth) / last : 0,
      behavior: animate && !reduced.matches && !mobile.matches ? 'smooth' : 'instant'
    });
  }
  function layout() {
    last = Math.max(0, portraits.length - (mobile.matches ? 1 : 4));
    controls.hidden = !last;
    slider.max = last;
    slider.style.setProperty('--thumb', 100 / (last + 1) + '%');
    move(selected, false);
  }
  prev.addEventListener('click', () => move(selected - 1));
  next.addEventListener('click', () => move(selected + 1));
  slider.addEventListener('input', () => move(slider.valueAsNumber));
  let timer;
  rail.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const distance = rail.scrollWidth - rail.clientWidth;
      if (distance > 0) update(Math.round(rail.scrollLeft * last / distance));
    }, 120);
  }, {passive:true});
  mobile.addEventListener('change', layout);
  layout();
}
