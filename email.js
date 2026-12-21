// The static text works without JavaScript. Set the recipient only on
// interaction, keeping native keyboard activation and copy-link behaviour.
const email = document.querySelector('address [data-email]')
email.href = 'mailto:'
function prepareEmail() {
  email.href = 'mailto:' + email.textContent.trim().replace(' at ', '@')
}
for (const event of ['click', 'contextmenu', 'auxclick', 'dragstart']) {
  email.addEventListener(event, prepareEmail)
}
