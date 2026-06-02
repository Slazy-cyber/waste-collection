export function generateReference(): string {
  return `WC-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

export function generateReceiptNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `RCP-${year}${month}-${random}`;
}

export const LOCAL_GOVERNMENTS = [
  "Agege", "Ajeromi-Ifelodun", "Alimosho", "Amuwo-Odofin", "Apapa",
  "Badagry", "Epe", "Eti-Osa", "Ibeju-Lekki", "Ifako-Ijaiye",
  "Ikeja", "Ikorodu", "Kosofe", "Lagos Island", "Lagos Mainland",
  "Mushin", "Ojo", "Oshodi-Isolo", "Shomolu", "Surulere",
  // Extend as needed for your state
  "Ibadan North", "Ibadan North-East", "Ibadan North-West",
  "Ibadan South-East", "Ibadan South-West", "Akinyele", "Egbeda",
  "Lagelu", "Ido", "Ona-Ara",
];

export const WASTE_TYPES = [
  { value: "general", label: "General Waste" },
  { value: "recyclable", label: "Recyclable Waste" },
  { value: "hazardous", label: "Hazardous Waste" },
  { value: "bulky", label: "Bulky Items" },
];

export const PICKUP_FEE = 1500; // NGN per pickup
