// The privacy landing page: builds the WhatsApp message from the marked options.
// Nothing is stored or sent from here. The visitor opens WhatsApp and presses send there.
const WHATSAPP_URL = 'https://wa.me/972542488929?text=';

const chips = [...document.querySelectorAll<HTMLButtonElement>('.chip')];
const field = document.querySelector<HTMLInputElement>('#business-field');
const preview = document.querySelector<HTMLElement>('#message-preview');
const link = document.querySelector<HTMLAnchorElement>('#message-link');

const isPressed = (chip: HTMLButtonElement): boolean =>
  chip.getAttribute('aria-pressed') === 'true';

function buildMessage(business: string, picked: string[]): string {
  const opening = business
    ? `שלום, יש לי עסק בתחום ${business} ואני רוצה להסדיר בו את הגנת הפרטיות.`
    : 'שלום, יש לי עסק ואני רוצה להסדיר בו את הגנת הפרטיות.';
  return picked.length > 0 ? `${opening}\nיש אצלנו: ${picked.join(', ')}.` : opening;
}

function update(): void {
  if (!field || !preview || !link) return;
  const picked = chips.filter(isPressed).map((chip) => chip.textContent.trim());
  const message = buildMessage(field.value.trim(), picked);
  preview.textContent = message;
  link.href = WHATSAPP_URL + encodeURIComponent(message);
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    chip.setAttribute('aria-pressed', String(!isPressed(chip)));
    update();
  });
}
field?.addEventListener('input', update);
update();
