const $ = (id) => document.getElementById(id);
const fields = {
  number: $("cardNumber"), name: $("cardName"), expiry: $("expiry"), cvv: $("cvv")
};
const onlyDigits = (value) => value.replace(/\D/g, "");
function formatNumber(value) {
  return onlyDigits(value).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(value) {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}
function luhnValid(number) {
  let sum = 0, doubleDigit = false;
  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);
    if (doubleDigit) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit; doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}
function setError(field, message) {
  const input = fields[field];
  const error = $(`${field}Error`);
  input.classList.toggle("invalid", Boolean(message));
  error.textContent = message || "";
}
function updatePreview() {
  const digits = onlyDigits(fields.number.value);
  $("previewNumber").textContent = digits ? formatNumber(digits).padEnd(19, "•").replace(/(.{4})/g, "$1 ").trim() : "•••• •••• •••• ••••";
  $("previewName").textContent = fields.name.value.trim().toUpperCase() || "YOUR NAME";
  $("previewExpiry").textContent = fields.expiry.value || "MM/YY";
  $("previewCvv").textContent = fields.cvv.value ? "•".repeat(fields.cvv.value.length) : "•••";
  $("cardBrand").textContent = digits.startsWith("4") ? "VISA" : (/^(5[1-5]|2[2-7])/.test(digits) ? "MASTERCARD" : (/^3[47]/.test(digits) ? "AMEX" : "CARD"));
}
fields.number.addEventListener("input", () => {
  fields.number.value = formatNumber(fields.number.value);
  setError("number", ""); updatePreview();
});
fields.name.addEventListener("input", () => {
  fields.name.value = fields.name.value.replace(/[^a-zA-Z .'-]/g, "").toUpperCase();
  setError("name", ""); updatePreview();
});
fields.expiry.addEventListener("input", () => {
  fields.expiry.value = formatExpiry(fields.expiry.value);
  setError("expiry", ""); updatePreview();
});
fields.cvv.addEventListener("input", () => {
  fields.cvv.value = onlyDigits(fields.cvv.value).slice(0, 4);
  setError("cvv", ""); updatePreview();
});
fields.cvv.addEventListener("focus", () => $("bankCard").classList.add("flipped"));
fields.cvv.addEventListener("blur", () => $("bankCard").classList.remove("flipped"));

$("paymentForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const number = onlyDigits(fields.number.value);
  const name = fields.name.value.trim();
  const expiry = fields.expiry.value;
  const cvv = fields.cvv.value;
  let valid = true;
  if (number.length < 13 || number.length > 19 || !luhnValid(number)) { setError("number", "Enter a valid card number."); valid = false; }
  if (name.length < 2) { setError("name", "Enter the cardholder name."); valid = false; }
  const match = expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) { setError("expiry", "Use MM/YY format."); valid = false; }
  else {
    const month = Number(match[1]), year = 2000 + Number(match[2]);
    const now = new Date();
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) { setError("expiry", "This card has expired."); valid = false; }
  }
  if (!/^\d{3,4}$/.test(cvv)) { setError("cvv", "Enter a 3 or 4 digit CVV."); valid = false; }
  if (!valid) return;
  $("paymentForm").hidden = true;
  $("successState").hidden = false;
  launchConfetti();
});
$("resetButton").addEventListener("click", () => {
  $("paymentForm").reset();
  $("paymentForm").hidden = false;
  $("successState").hidden = true;
  Object.keys(fields).forEach((key) => setError(key, ""));
  $("bankCard").classList.remove("flipped");
  updatePreview();
});
function launchConfetti() {
  const colors = ["#55d9ed", "#8a78ff", "#5be0b2", "#f5d47b", "#ff8da1"];
  for (let i = 0; i < 65; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.cssText = `position:fixed;z-index:20;left:${Math.random()*100}vw;top:-12px;width:6px;height:10px;background:${colors[i%colors.length]};border-radius:2px;pointer-events:none;`;
    document.body.appendChild(piece);
    const drift = (Math.random() - .5) * 220;
    const duration = 1200 + Math.random() * 1200;
    piece.animate([{transform:"translate3d(0,0,0) rotate(0)",opacity:1},{transform:`translate3d(${drift}px,105vh,0) rotate(${Math.random()*900}deg)`,opacity:0}],{duration,easing:"cubic-bezier(.2,.7,.3,1)"});
    setTimeout(() => piece.remove(), duration + 50);
  }
}
updatePreview();