export type MenuCategory = {
  name: string;
  items: { name: string; price: number }[];
};

export type ConveyorMenuItem = {
  name: string;
  price: number;
  category: string;
  image: string | null;
};

export const menu: MenuCategory[] = [
  {
    name: "Formules",
    items: [
      { name: "Formule Coq O Riz & Co", price: 13.9 },
      { name: "Formule Coq O Riz & Co Demi", price: 9.9 },
    ],
  },
  {
    name: "Plats",
    items: [
      { name: "Butter Chicken", price: 5.9 },
      { name: "Pâtes au poulet", price: 3.9 },
    ],
  },
  {
    name: "Accompagnements",
    items: [{ name: "Pommes de terre rôties", price: 3 }],
  },
  {
    name: "Boissons",
    items: [{ name: "Boissons", price: 1.5 }],
  },
];

export const formatPrice = (price: number): string =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(price);
