// The native dialog handles focus containment, Enter, Escape and focus restoration.
export function askStory(question, action, value = null) {
  const dialog = document.getElementById('bookAsk');
  const input = dialog.querySelector('input');
  dialog.querySelector('h2').textContent = question;
  dialog.querySelector('button').textContent = action;
  input.hidden = value === null;
  input.value = value ?? '';
  dialog.returnValue = '';
  return new Promise(resolve => {
    dialog.onclose = () => resolve(dialog.returnValue === 'ok' ? input.value : null);
    dialog.showModal();
    if (!input.hidden) input.select();
    else dialog.querySelector('[value=cancel]').focus();
  });
}
