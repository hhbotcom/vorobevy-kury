"use strict";
const locationZones = {"OLX. \"Сити плюс 2. Сайран\"": "Центр и запад Алматы", "RAMS CITY (Rams city 13блок)": "Юг Алматы", "TAYMAS Общий Чат": "Юг Алматы", "Аккент Коршылер": "Запад и область", "Алма сити": "Запад и область", "Алма сити 4 ОЛХ": "Запад и область", "Асыл Арман ЖК": "Запад и область", "Барахолка Оркендеу": "Центр и запад Алматы", "ЖЕТЫГЕН ПЛЮС (АЛАТАУ)": "Север области", "ЖК Alem City": "Запад и область", "ЖК City Plus Olx": "Центр и запад Алматы", "ЖК АККЕНТ": "Запад и область", "ЖК Абая 130": "Центр и запад Алматы", "ЖК Арай": "Центр и запад Алматы", "ЖК Асыл тау": "Центр и запад Алматы", "ЖК Атрия": "Юг Алматы", "ЖК Берекет": "Центр и запад Алматы", "ЖК Блум Хаус": "Восток и центр", "ЖК Восточный Парк": "Восток и центр", "ЖК Комфорт": "Юг Алматы", "ЖК Оркендеу": "Центр и запад Алматы", "ЖК Престиж": "Юг Алматы", "ЖК Теремки-проспект Сейфуллина": "Север Алматы", "ЖК.КРИСТАЛЛ": "Центр и запад Алматы", "Жк Аманат": "Юг Алматы", "Жк ХАН ТЕНГРИ": "Юг Алматы", "КОШМАМБЕТ- olx 2": "Запад и область", "КУПИ ПРОДАЙ МКР Айгерим": "Северо-запад Алматы", "КУПИ-ПРОДАЙ СИТИ+2": "Центр и запад Алматы", "Купи и Продай (НУРКЕНТ)": "Северо-запад Алматы", "Купи продай Ж/К Кристалл": "Центр и запад Алматы", "НЕДВИЖИМОСТЬ Асыл Арман": "Запад и область", "ОЛХ - 1 Коянкус": "Север области", "ОЛХ 1-2- Шанырак Улжан": "Северо-запад Алматы", "РЕКЛАМНЫЙ ЧАТ TAYMAS": "Юг Алматы", "Реклама ЖК «Jana Qainar»": "Восток и область", "Реклама ЖК Умай": "Восток и центр", "Саялы 2 #Бизнес чат 1": "Северо-запад Алматы", "УЛЖАН 1,2 РЕКЛАМА": "Северо-запад Алматы"};
const schedules = {
  "Запад и область": [1,4],
  "Северо-запад Алматы": [1,4],
  "Центр и запад Алматы": [2,5],
  "Юг Алматы": [2,5],
  "Восток и центр": [3,6],
  "Север Алматы": [3,6],
  "Восток и область": [3,6],
  "Север области": [3,6]
};
const zoneLabels = {
  "Запад и область": "Запад и область",
  "Северо-запад Алматы": "Северо-запад Алматы",
  "Центр и запад Алматы": "Центр и запад Алматы",
  "Юг Алматы": "Юг Алматы",
  "Восток и центр": "Восток и центр",
  "Север Алматы": "Север Алматы",
  "Восток и область": "Восток области",
  "Север области": "Север области"
};
const names = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
const form = document.querySelector('#orderForm');
const complex = document.querySelector('#complex');
const zone = document.querySelector('#zone');
const zoneField = document.querySelector('#zone-field');
const deliveryField = document.querySelector('#delivery-field');
const deliveryDate = document.querySelector('#delivery-date');
const deliveryNote = document.querySelector('#delivery-note');
let selectedZone = '';
function upcomingDates(days, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Almaty',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);
  const part = key => Number(parts.find(p => p.type === key).value);
  const base = new Date(Date.UTC(part('year'),part('month')-1,part('day')));
  const results = [];
  for(let offset=1; offset<=7; offset++) {
    const date = new Date(base.getTime() + offset*86400000);
    if(days.includes(date.getUTCDay())) {
      results.push({value:date.toISOString().slice(0,10),label:new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(date)});
    }
  }
  return results;
}
function updateDelivery() {
  const name = complex.value;
  const mapped = locationZones[name];
  const needsChoice = Boolean(name && !mapped);
  zoneField.hidden = !needsChoice;
  zone.disabled = !needsChoice;
  zone.required = needsChoice;
  if(!needsChoice) zone.value = '';
  selectedZone = mapped || (needsChoice ? zone.value : '');
  const days = schedules[selectedZone];
  deliveryField.hidden = !days;
  deliveryDate.disabled = !days;
  deliveryDate.replaceChildren(new Option('Выберите дату', ''));
  if(!days) return;
  const dates = upcomingDates(days);
  dates.forEach(d => deliveryDate.add(new Option(d.label,d.value)));
  deliveryNote.textContent = `Предварительные дни: ${names[days[0]]} и ${names[days[1]]}. Точную дату подтвердим в WhatsApp.`;
}
complex.addEventListener('change',updateDelivery);
zone.addEventListener('change',updateDelivery);
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!selectedZone || !deliveryDate.value) { deliveryDate.focus(); return; }
  const data=new FormData(form);
  const deliveryText = deliveryDate.selectedOptions[0].textContent;
  const text=['Здравствуйте! Хочу сделать заказ в «Воробьёвы куры».',`Имя: ${data.get('name')}`,`Телефон: ${data.get('phone')}`,`ЖК или район: ${data.get('complex')}`,`Направление доставки: ${zoneLabels[selectedZone]}`,`Желаемый день доставки: ${deliveryText} (${deliveryDate.value}), требуется подтверждение`,`Адрес: ${data.get('address')}`,`Заказ: ${data.get('product')}`,`Количество тушек: ${data.get('quantity')}`,'Цена: 2500 ₸/кг; тушка 2–3 кг',data.get('comment')?`Комментарий: ${data.get('comment')}`:''].filter(Boolean).join('\n');
  window.location.href='https://wa.me/77771867725?text='+encodeURIComponent(text);
});
updateDelivery();
