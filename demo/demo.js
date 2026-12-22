const { isolateMixed, localizeDigits, parseNumber } = RtlToolkit;

function fillForm(side, id) {
  const text = translations[id];
  const after = side === "after";
  const form = document.querySelector(`.${side} form`);
  form.lang = text.lang;
  form.dir = "rtl";
  form.replaceChildren(document.querySelector("#form").content.cloneNode(true));

  for (const element of form.querySelectorAll("[data-text]")) {
    const key = element.dataset.text;
    element.textContent = after ? isolateMixed(localizeDigits(text[key], id)) : text[key];
    element.toggleAttribute("data-check", text.check.includes(key));
  }
  for (const input of form.querySelectorAll("input")) {
    input.id = `${side}-${input.name}`;
    form.querySelector(`label[data-text="${input.name}"]`).htmlFor = input.id;
  }

  const { name, phone, price, date } = form.elements;
  name.value = text.sampleName;
  phone.value = after ? localizeDigits("+1 202 555 0143", id) : "+1 202 555 0143";
  price.value = text.samplePrice;
  date.value = after ? localizeDigits("2026-12-22", id) : "2026-12-22";

  const output = form.querySelector("output");
  output.htmlFor = price.id;
  const showPrice = () => {
    if (!after) {
      output.value = `Number() reads: ${Number(price.value)}`;
      return;
    }
    const result = parseNumber(price.value);
    output.value = `parseNumber() reads: ${result.ok ? result.value : `refused, ${result.reason}`}`;
  };
  price.addEventListener("input", showPrice);
  showPrice();

  if (after) {
    form.querySelector(".help").classList.add("rtk-border-start", "rtk-ps");
    form.querySelector("svg").classList.add("rtk-flip", "rtk-ms");
    phone.classList.add("rtk-ltr-value");
    date.classList.add("rtk-ltr-value");
  }
}

function show() {
  const wanted = location.hash.slice(1);
  const id = Object.hasOwn(translations, wanted) ? wanted : "ar";
  fillForm("before", id);
  fillForm("after", id);
  for (const link of document.querySelectorAll("#languages a")) {
    if (link.hash === `#${id}`) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
}

for (const [id, { lang, language }] of Object.entries(translations)) {
  const link = Object.assign(document.createElement("a"), { href: `#${id}`, lang, textContent: language });
  document.querySelector("#languages").append(link);
}
addEventListener("hashchange", show);
show();
