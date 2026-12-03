const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));
document.querySelector("#year").textContent = new Date().getFullYear();

const dateInput = document.querySelector('input[name="eventDate"]');
if (dateInput) {
  const localToday = new Date();
  dateInput.min = new Date(localToday.getTime() - localToday.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
const form = document.querySelector("#booking-form");
const status = document.querySelector("#form-status");
form?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Envoi en cours…";
  status.textContent = "";
  const data = Object.fromEntries(new FormData(form).entries());
  data.guestCount = Number(data.guestCount);
  try {
    const response = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Une erreur est survenue.");
    status.textContent = result.message;
    form.reset();
  } catch (error) {
    status.textContent = error.message || "Connexion impossible. Réessayez plus tard.";
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Envoyer ma demande <span>↗</span>';
  }
});