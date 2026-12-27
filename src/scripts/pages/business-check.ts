// The privacy landing page: the marked options go out with the contact form,
// and every WhatsApp button on the page carries them too.
import { siteConfig } from '../config/site';
import { requireElement } from '../core/dom';
import { initContactForm } from '../features/contact/contact-form';
import { createWeb3FormsSubmitter } from '../features/contact/form-submitter';
import { he } from '../i18n/he';

const WHATSAPP_URL = 'https://wa.me/972542488929?text=';

const chips = [...document.querySelectorAll<HTMLButtonElement>('.chip')];
const whatsappLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('a[href^="https://wa.me/"]'),
];
const field = requireElement<HTMLInputElement>('business-field');
const form = requireElement<HTMLFormElement>('contactForm');
const details = requireElement<HTMLInputElement>('fmsg');
const preview = requireElement<HTMLElement>('message-preview');

const isPressed = (chip: HTMLButtonElement): boolean =>
  chip.getAttribute('aria-pressed') === 'true';

function whatsappMessage(business: string, picked: string[]): string {
  const opening = business
    ? `שלום, יש לי עסק בתחום ${business} ואני רוצה להסדיר בו את הגנת הפרטיות.`
    : 'שלום, יש לי עסק ואני רוצה להסדיר בו את הגנת הפרטיות.';
  return picked.length > 0 ? `${opening}\nיש אצלנו: ${picked.join(', ')}.` : opening;
}

function formDetails(business: string, picked: string[]): string {
  const lines = [`תחום העסק: ${business || 'לא צוין'}`];
  if (picked.length > 0) lines.push(`סומן בעמוד: ${picked.join(', ')}`);
  return lines.join('\n');
}

function update(): void {
  const business = field.value.trim();
  const picked = chips.filter(isPressed).map((chip) => chip.textContent.trim());
  const text = formDetails(business, picked);
  details.value = text;
  preview.textContent = text;
  const href = WHATSAPP_URL + encodeURIComponent(whatsappMessage(business, picked));
  for (const link of whatsappLinks) link.href = href;
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    chip.setAttribute('aria-pressed', String(!isPressed(chip)));
    update();
  });
}
field.addEventListener('input', update);

// The form resets only after a successful send, so the next inquiry starts clean.
form.addEventListener('reset', () => {
  for (const chip of chips) chip.setAttribute('aria-pressed', 'false');
  field.value = '';
  update();
});
update();

initContactForm(form, createWeb3FormsSubmitter(siteConfig.formEndpoint), {
  timeoutMs: siteConfig.submitTimeoutMs,
  copy: {
    nameRequired: he.nameRequired,
    phoneRequired: he.phoneRequired,
    phoneInvalid: he.phoneInvalid,
    consentRequired: he.consentRequired,
    fixFields: he.fixFields,
    label: he.detailsLabel,
    pending: he.submitPending,
    sent: he.submitSent,
    success: he.detailsSent,
    rejected: he.submitRejected,
    timeout: he.submitTimeout,
    offline: he.submitOffline,
  },
});
