// Aaj ki date "YYYY-MM-DD" format mein
export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function validateProduct(data) {
  const errors = {};

  const name = data.name.trim();
  if (!name) errors.name = "Product ka naam zaroori hai";
  else if (name.length < 2) errors.name = "Kam se kam 2 letters likho";

  if (!data.purchaseDate) errors.purchaseDate = "Purchase date daalo";
  else if (data.purchaseDate > todayISO())
    errors.purchaseDate = "Future date nahi ho sakti";

  const months = Number(data.warrantyMonths);
  if (!Number.isInteger(months) || months < 1 || months > 120)
    errors.warrantyMonths = "1 se 120 mahine ke beech likho";

  if (data.price !== "" && (isNaN(Number(data.price)) || Number(data.price) < 0))
    errors.price = "Sahi price daalo";

  const phone = data.servicePhone.trim();
  if (phone && !/^[0-9+\-\s]{6,15}$/.test(phone))
    errors.servicePhone = "Sahi number daalo";

  return errors;
}