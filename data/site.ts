import { menu } from "@/data/menu";

export const images = {
  hero: "/images/rotisserie-hero.jpeg",
  wholeRoast: "/images/whole-roast.jpeg",
  chickenPortion: "/images/chicken-portions.jpeg",
  chickenQuarter: "/images/roasted-quarter.jpeg",
  rice: null,
} as const;

export const videos = {
  hero: "/videos/rotisserie-hero.mp4",
} as const;

export const content = {
  metadata: {
    title: "LE COQ O'RIZ&CO — The art of rotisserie",
    description: "A contemporary rotisserie, made for sharing.",
  },
  brand: {
    name: "LE COQ O'RIZ",
    suffix: "&CO",
    copyright: "LE COQ O'RIZ&CO",
  },
  nav: [
    { label: "Home", href: "#home" },
    { label: "Menu", href: "#menu" },
    { label: "Offers", href: "#offers" },
    { label: "Contact", href: "#contact" },
  ],
  accessibility: {
    skipToContent: "Skip to content",
    brandHome: "home",
    primaryNavigation: "Primary navigation",
    footerNavigation: "Footer navigation",
    mobileNavigation: "Mobile navigation",
    chooseFormula: "Choose a formula",
    previousDishes: "Previous dishes",
    nextDishes: "Next dishes",
    closeDishDetails: "Close dish details",
    openNavigation: "Open navigation",
    closeNavigation: "Close navigation",
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
  },
  hero: {
    eyebrow: "Contemporary rotisserie",
    titleLineOne: "THE ART OF",
    titleLineTwo: "ROTISSERIE",
    subtitle: "Freshly roasted. Beautifully served.",
    primaryAction: "EXPLORE OUR MENU",
    imageAlt: "Rotisserie chicken cooking in a dark pan",
  },
  signature: {
    title: "Signature dishes",
    photoNote: "LOCAL FOOD PHOTOGRAPHY",
    pricePlaceholder: "[Price to be confirmed]",
    detailsPlaceholder: "Dish details coming soon",
    viewDish: "View details for",
    dishes: [
      {
        number: "01",
        title: "Whole roasted chicken",
        image: images.wholeRoast,
        alt: "A whole roasted chicken on a wooden board",
      },
      {
        number: "02",
        title: "Chicken portions",
        image: images.chickenPortion,
        alt: "Roasted chicken portions in a serving pan",
      },
      {
        number: "03",
        title: "Roasted chicken quarter",
        image: images.chickenQuarter,
        alt: "A roasted chicken quarter in a serving pan",
      },
    ],
  },
  menu: {
    title: "A menu in motion",
    selectPlate: "View details for",
    detailsPlaceholder: "Dish details coming soon",
    beltLabel: "Moving menu conveyor",
    photoNote: "RICE PHOTOGRAPHY NEEDED",
  },
  offers: {
    eyebrow: "Made for sharing",
    title: "Special offers",
    note: "Choose between the two formulas.",
    detailsPlaceholder: "Offer details coming soon",
    cards: menu[0].items.map((item) => ({
      title: item.name,
      price: item.price,
    })),
  },
  contact: {
    eyebrow: "See you soon",
    titleLineOne: "Meet us",
    titleLineTwo: "at the table",
    introduction: "We look forward to welcoming you.",
    addressLabel: "Address",
    address: "[Adresse à confirmer]",
    phoneLabel: "Phone",
    phone: "[Numéro à confirmer]",
    hoursLabel: "Opening hours",
    hours: "[Horaires à confirmer]",
    mapPlaceholder: "Google Maps integration placeholder",
  },
  footer: {
    taglineLineOne: "The pleasure of rotisserie,",
    taglineLineTwo: "made for sharing.",
    websiteNote: "Website demo",
    backToTop: "Back to top ↑",
  },
  imagePlaceholder: "FOOD PHOTO NEEDED",
} as const;

export const imageAssetChecklist = [
  "rotisserie-hero.jpeg",
  "whole-roast.jpeg",
  "chicken-portions.jpeg",
  "roasted-quarter.jpeg",
  "rice-*.* (missing)",
] as const;
