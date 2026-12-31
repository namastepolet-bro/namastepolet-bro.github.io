"use strict";

const byId = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const menu = byId("menu");
const navigation = byId("navigation");

function toggleMenu(open) {
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => toggleMenu(!navigation.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia("(max-width: 875px)").addEventListener("change", () => toggleMenu(false));

const examples = [
  {
    intro: "Консультанты помогают заводам выбирать станки. На выставке их стенд стоит среди десятков поставщиков. Через пять минут посетитель уже смотрит другую демонстрацию и забывает разговор. Как консультантам запомниться?",
    hint: "Пусть каждый чужой стенд даёт повод снова обратиться к вам. Что пригодится посетителю у каждого станка?",
    solution: "На сессии придумали дать посетителю QR-код со сравнительной таблицей. У каждого поставщика он открывает её, задаёт вопросы об обслуживании и совместимости, добавляет фото и цены. К концу выставки у него готов личный каталог. Имя консультантов остаётся на той самой странице, где он будет выбирать станок.",
    url: "read/exhibition.html",
    atom: 27
  },
  {
    intro: "На площадке уложены стержни трёх диаметров. Перед заливкой бетона прорабу приходится обходить всю площадку с чертежом и сверять, где какой стержень. Как быстрее заметить ошибку?",
    hint: "Что должна сообщить о себе сама арматура, чтобы её можно было проверить издалека?",
    solution: "Для каждого диаметра выбрали свой цвет и покрасили торцы стержней. Теперь расположение арматуры видно как цветной рисунок. Прораб из одной точки может сравнить группы цветов с чертежом и увидеть, где нужно проверить монтаж вблизи.",
    url: "read/steel.html",
    atom: 9
  },
  {
    intro: "На встрече руководителей Сбера нужно разобрать сложную задачу. Времени около часа. Чтобы научить команду пользоваться одним инструментом ТРИЗ, обычно требуется целый день. Как поступить?",
    hint: "Если убрать из встречи объяснение приёма, как сохранить его действие?",
    solution: "Фаер встроил приёмы прямо в вопросы и упражнения для совещания. Например, руководители могут по очереди описать идеальный результат и обнаружить несовместимые требования. Команда успевает применить метод в ходе обсуждения. Позднее вместе со СберУниверситетом Сергей и Алиса Фаер разработали курс и тренажёр.",
    url: "read/sber.html",
    atom: 4
  }
];

const cards = [...document.querySelectorAll(".case")];
let activeCase = 0;

byId("flip").addEventListener("click", () => {
  byId("flip").hidden = true;
  byId("reversed").hidden = false;
  byId("reversed").querySelector("h3").focus({preventScroll:true});
});
byId("reverse").addEventListener("close", () => {
  byId("flip").hidden = false;
  byId("reversed").hidden = true;
});
byId("reverse-task").addEventListener("click", () => {
  selectAtom(28);
  byId("reverse").close();
});

function showCase(index) {
  activeCase = index;
  const item = examples[index];
  byId("case-tag").textContent = cards[index].querySelector(".mono").textContent;
  byId("case-title").textContent = cards[index].querySelector("strong").textContent;
  byId("case-intro").textContent = item.intro;
  byId("case-hint").textContent = item.hint;
  byId("case-solution").textContent = item.solution;
  byId("source").href = item.url;
  byId("try").textContent = "Взять приём № " + pad(item.atom);
  byId("problem").hidden = false;
  byId("answer").hidden = true;
  byId("hint").open = false;
  byId("example").scrollTop = 0;
}
byId("solve").addEventListener("click", () => {
  byId("answer").hidden = false;
  byId("problem").hidden = true;
  byId("example").scrollTop = 0;
  byId("answer").querySelector("h3").focus({preventScroll:true});
});
byId("again").addEventListener("click", () => {
  showCase(activeCase);
  byId("solve").focus({preventScroll:true});
});
byId("more").addEventListener("click", () => {
  showCase((activeCase + 1) % examples.length);
  byId("example").querySelector(".close").focus();
});
byId("try").addEventListener("click", event => {
  event.preventDefault();
  byId("example").close();
  selectAtom(examples[activeCase].atom);
  location.hash = "atoms";
  revealCard();
});

document.querySelectorAll("[data-dialog]").forEach(opener => {
  opener.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const dialog = byId(opener.dataset.dialog);
    if (dialog.id === "example") showCase(Number(opener.dataset.index));
    if (dialog.id === "directory") {
      byId("search").value = "";
      updateList();
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});

const grid = byId("grid");
const choice = byId("choice");
const initial = Number(new URLSearchParams(location.search).get("atom"));
let selected = Number.isInteger(initial) && initial >= 1 && initial <= atoms.length ? initial : 27;

function revealCard() {
  if (matchMedia("(max-width:875px)").matches) {
    document.querySelector(".paper").scrollIntoView({block:"nearest",behavior:reduceMotion.matches ? "instant":"smooth"});
  }
}

function selectAtom(n) {
  selected = n;
  const [title, detail, question] = atoms[n-1];
  byId("number").textContent = "№ " + pad(n);
  byId("atom-name").textContent = title;
  byId("atom-text").textContent = detail;
  byId("atom-question").textContent = question;
  choice.value = n;
  for (const btn of grid.children) btn.setAttribute("aria-pressed", String(Number(btn.value) === n));
}

atoms.forEach(([title], i) => {
  const n = i+1;
  const label = pad(n) + " · " + title;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = pad(n);
  btn.value = n;
  btn.title = title;
  btn.setAttribute("aria-label", label);
  btn.addEventListener("click", () => {
    selectAtom(n);
    revealCard();
  });
  grid.append(btn);
  choice.add(new Option(label,n));
});
selectAtom(selected);
choice.addEventListener("change", () => selectAtom(Number(choice.value)));
byId("back").addEventListener("click", () => selectAtom(selected === 1 ? atoms.length : selected - 1));
byId("next").addEventListener("click", () => selectAtom(selected % atoms.length + 1));
byId("random").addEventListener("click", () => {
  selectAtom((selected + Math.floor(Math.random() * (atoms.length-1))) % atoms.length + 1);
  revealCard();
});

const normalize = text => text.trim().toLowerCase().replaceAll("ё","е");
function updateList() {
  const matches = byId("matches");
  const query = normalize(byId("search").value);
  matches.replaceChildren();
  atoms.forEach(([title], i) => {
    if (!normalize(pad(i+1) + " " + title).includes(query)) return;
    const btn = document.createElement("button");
    const number = document.createElement("span");
    number.className = "mono";
    number.textContent = pad(i+1);
    btn.append(number, title);
    btn.classList.toggle("active", selected === i+1);
    btn.addEventListener("click", () => {
      selectAtom(i+1);
      byId("directory").close();
      revealCard();
    });
    matches.append(btn);
  });
  if (!matches.childElementCount) matches.textContent = "Ничего не найдено. Попробуйте часть названия.";
  matches.scrollTop = 0;
}
byId("search").addEventListener("input", updateList);

const goal = byId("goal");
const limit = byId("limit");
const promptText = byId("prompt");
const statusText = byId("status");
const draft = byId("draft");
draft.href = byId("sergey-chat").href;

let savedTask;
byId("sample").addEventListener("click", event => {
  if (savedTask) {
    goal.value = savedTask.goal;
    limit.value = savedTask.limit;
    selectAtom(savedTask.atom);
    savedTask = null;
    event.currentTarget.textContent = "Пример с выставки";
    goal.focus();
    return;
  }
  savedTask = {goal: goal.value, limit: limit.value, atom: selected};
  event.currentTarget.textContent = "Вернуть свою задачу";
  goal.value = "Хочу, чтобы покупатели станков вспомнили о нас после выставки.";
  limit.value = "После нас покупатель обойдёт ещё десятки стендов. Мы не можем ходить за ним весь день.";
  selectAtom(27);
  goal.focus();
});
const drafts = {};
let currentDraft = "study";
function updateDraft() {
  statusText.textContent = "";
  drafts[currentDraft] = promptText.value;
}
function showDraft(key) {
  currentDraft = key;
  const letter = key === "sergey";
  byId("for-study").setAttribute("aria-pressed", String(!letter));
  byId("for-sergey").setAttribute("aria-pressed", String(letter));
  byId("result-title").textContent = letter ? "Сообщение Сергею" : "Ваш запрос";
  byId("draft-tip").textContent = letter
    ? "Скопируйте текст, откройте Telegram и вставьте его в чат с Сергеем. Отправку подтверждаете вы."
    : "Отредактируйте запрос и перенесите его в удобный чат.";
  promptText.value = drafts[key];
  draft.hidden = !letter;
  updateDraft();
}
byId("for-study").addEventListener("click", () => showDraft("study"));
byId("for-sergey").addEventListener("click", () => showDraft("sergey"));
promptText.addEventListener("input", updateDraft);
byId("task").addEventListener("submit", event => {
  event.preventDefault();
  for (const field of [goal,limit]) {
    if (!field.value.trim()) {
      field.value = "";
      field.reportValidity();
      return;
    }
  }
  const [title, detail, question] = atoms[selected-1];
  drafts.study = [
    "Помоги мне решить задачу, используя приём № " + pad(selected) + " «" + title + "» из арсенала Сергея Фаера.",
    "Желаемый результат — " + goal.value.trim(),
    "Ограничение — " + limit.value.trim(),
    "Адаптируй это упражнение к моей ситуации. " + detail + " Вопрос для примера — «" + question + "»",
    "Сначала задай мне один уточняющий вопрос и дождись ответа. Затем сформулируй противоречие и предложи три разных постановки задачи с помощью этого приёма. Для каждой предложи конкретный ход, его риск и небольшой эксперимент. Явно отдели допущения от фактов."
  ].join("\n\n");
  drafts.sergey = [
    "Сергей, здравствуйте!",
    "Хочу обсудить с вами задачу.\nЦель — " + goal.value.trim() + "\nОграничение — " + limit.value.trim(),
    "В практикуме мне попался приём № " + pad(selected) + " «" + title + "». Подойдёт ли он здесь? Какой формат работы вы посоветуете?"
  ].join("\n\n");
  showDraft("study");
  byId("result").showModal();
});
byId("clipboard").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(promptText.value);
    statusText.textContent = "Текст скопирован.";
  } catch {
    promptText.focus();
    promptText.select();
    statusText.textContent = "Текст выделен. Выберите «Копировать» или нажмите Ctrl+C (на Mac — ⌘C).";
  }
});
