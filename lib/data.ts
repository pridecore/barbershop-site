// Єдине джерело правди для демо-режиму та seed-скрипта.
export type Service = { id: string; title: string; duration: number; price: number; tool: string; desc: string };
export type Master = { id: string; name: string; dative: string; role: string; rating: number; reviews: number; bio: string; work: number };

export const SERVICES: Service[] = [
  { id: "fade", title: "Fade", duration: 60, price: 900, tool: "clipper", desc: "Перехід від шкіри до довжини без жодної межі. Машинка, ножиці, контур бритвою." },
  { id: "classic", title: "Класична стрижка", duration: 50, price: 800, tool: "scissors", desc: "Ножиці й гребінець. Форма, яка тримається шість тижнів і не просить укладки." },
  { id: "crop", title: "Crop / текстура", duration: 45, price: 800, tool: "comb", desc: "Коротка фактурна чілка, чіткий низ. Для тих, хто встає і йде." },
  { id: "beard", title: "Борода", duration: 30, price: 500, tool: "comb", desc: "Геометрія щік і шиї, довжина під форму обличчя, гарячий рушник наприкінці." },
  { id: "shave", title: "Гаряче гоління", duration: 40, price: 700, tool: "razor", desc: "Небезпечна бритва, піна, два рушники. Тиша в кріслі включена." },
  { id: "combo", title: "Стрижка + борода", duration: 90, price: 1300, tool: "scissors", desc: "Повний кадр: голова, борода, контури. Одна година тридцять без поспіху." },
  { id: "style", title: "Укладання", duration: 20, price: 300, tool: "pomade", desc: "Помада або глина, текстур-спрей. Виходиш так, ніби це вийшло саме." },
];

type Hours = { open: string; close: string; off: number[] }; // off: 0 = неділя … 6 = субота
export const MASTERS: (Master & { hours: Hours })[] = [
  { id: "artem", name: "Артем", dative: "Артема", role: "Fade та скін-фейд", rating: 4.9, reviews: 612, bio: "Дев'ять років із машинкою. Каже, що фейд — це математика.", work: 1, hours: { open: "10:00", close: "21:00", off: [1] } },
  { id: "danylo", name: "Данило", dative: "Данила", role: "Класика й ножиці", rating: 4.8, reviews: 438, bio: "Працює ножицями там, де інші беруть машинку. Не поспішає.", work: 2, hours: { open: "10:00", close: "21:00", off: [2] } },
  { id: "marko", name: "Марко", dative: "Марка", role: "Бороди та гоління", rating: 5.0, reviews: 297, bio: "Бритва — його мова. Гарячий рушник — його підпис.", work: 3, hours: { open: "11:00", close: "21:00", off: [0] } },
  { id: "ihor", name: "Ігор", dative: "Ігоря", role: "Crop і текстура", rating: 4.9, reviews: 355, bio: "Короткі фактурні форми. Найшвидше крісло в клубі, найточніше.", work: 4, hours: { open: "10:00", close: "20:00", off: [3] } },
];

export const WORKS = [1, 2, 3, 4, 5].map((n) => ({ n, before: `/images/works/work-${n}-before.webp`, after: `/images/works/work-${n}-after.webp` }));
export const toolSrc = (tool: string) => `/images/cutouts/tools/${tool}.webp`;
export const masterSrc = (id: string) => `/images/cutouts/masters/${id}.webp`;

export const ADDRESS = "Тут може бути ваша адреса";
export const money = (n: number) => new Intl.NumberFormat("uk-UA").format(n) + " ₴";
