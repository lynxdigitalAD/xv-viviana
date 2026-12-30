(() => {
  'use strict';
  const ticket = document.querySelector('#guest-pass .guest-ticket');
  const button = document.getElementById('guest-confirm-automatic');
  if (!ticket || !button) return;
  const title = ticket.querySelector('.guest-confirmation-title');
  const description = ticket.querySelector('.guest-confirmation > p');
  const status = document.getElementById('guest-rsvp-status');
  const deadline = document.getElementById('guest-confirmation-deadline');
  const identity = [...ticket.querySelectorAll('.guest-ticket-kicker,.guest-ticket-intro,.guest-name,.guest-pass-count,.guest-ticket-note')];
  const name = document.getElementById('guest-name');
  const passes = document.getElementById('guest-passes');
  const label = ticket.querySelector('.guest-passes-label');
  const originalTitle = title.textContent;
  const originalDescription = description.textContent;
  const section = ticket.closest('#guest-pass');
  // Measure the original pending layout without changing the visible response card.
  const sectionReference = section.cloneNode(true);
  sectionReference.removeAttribute('id');
  sectionReference.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
  sectionReference.querySelector('.guest-passes-number').textContent = '1';
  sectionReference.querySelector('.guest-rsvp-status').remove();
  sectionReference.setAttribute('aria-hidden', 'true');
  let reserveSection = false;
  let pendingSectionSize = null;
  let sectionResizeFrame = 0;
  const parameters = new URL(location.href).searchParams;
  const tokens = parameters.getAll('invite');
  const personalized = parameters.getAll('p');
  const hasInvitation = tokens.length > 0 || personalized.length > 0;
  let token = null;
  if (!personalized.length && tokens.length === 1 && /^[a-f0-9]{64}$/.test(tokens[0])) {
    token = tokens[0];
  } else if (!tokens.length && personalized.length === 1) {
    const value = personalized[0];
    // A fixed-length suffix is unambiguous even when the secret contains hyphens.
    const separator = value.length - 44;
    const slug = value.slice(0, separator);
    const code = value.slice(-43);
    if (separator > 0 && value[separator] === '-' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && /^[A-Za-z0-9_-]{43}$/.test(code)) token = code;
  }
  let pending = null;
  let busy = false;
  let generation = 0;
  let quantity = 1;
  let choice = 'confirmed';
  function preserveSectionHeight() {
    if (!reserveSection) return;
    const width = section.getBoundingClientRect().width;
    if (!width) return;
    const reference = sectionReference.cloneNode(true);
    reference.style.cssText = `position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;width:${width}px;max-width:none;height:auto;min-height:0;transform:none`;
    document.body.append(reference);
    let height = reference.getBoundingClientRect().height;
    reference.remove();
    const viewport = `${window.innerWidth}:${window.innerHeight}`;
    if (pending) {
      section.style.height = 'auto';
      height = Math.max(height, section.getBoundingClientRect().height);
      pendingSectionSize = { viewport, height };
    } else if (pendingSectionSize?.viewport === viewport) {
      height = Math.max(height, pendingSectionSize.height);
    }
    section.style.removeProperty('height');
    section.style.minHeight = `${height}px`;
  }
  document.getElementById('open-invitation')?.addEventListener('click', preserveSectionHeight);
  window.addEventListener('resize', () => {
    cancelAnimationFrame(sectionResizeFrame);
    sectionResizeFrame = requestAnimationFrame(preserveSectionHeight);
  });
  document.fonts.ready.then(preserveSectionHeight);
  document.fonts.addEventListener('loadingdone', preserveSectionHeight);
  const dialog = document.createElement('dialog');
  dialog.className = 'guest-ticket guest-rsvp-modal';
  dialog.setAttribute('aria-labelledby', 'guest-rsvp-question');
  dialog.innerHTML = `
    <form method="dialog" class="guest-rsvp-form">
      <h2 class="guest-confirmation-title" id="guest-rsvp-question">¿Podrán acompañarnos?</h2>
      <fieldset class="guest-rsvp-options"><legend>Respuesta de asistencia</legend>
        <label><input type="radio" name="attendance" value="confirmed" checked> Sí, asistiremos</label>
        <label><input type="radio" name="attendance" value="declined"> No podremos asistir</label>
      </fieldset>
      <div id="guest-rsvp-quantity"><p>¿Cuántas personas asistirán?</p>
        <div class="guest-rsvp-counter"><button type="button" data-step="-1" aria-label="Quitar una persona">−</button><output id="guest-rsvp-count" aria-live="polite">1</output><button type="button" data-step="1" aria-label="Agregar una persona">+</button></div>
        <p id="guest-rsvp-limit"></p>
      </div>
      <p class="guest-rsvp-status" id="guest-rsvp-error" role="alert"></p>
      <button type="submit" class="guest-whatsapp-button" id="guest-rsvp-send">Enviar respuesta</button>
      <button type="button" class="guest-whatsapp-button" id="guest-rsvp-cancel">Cancelar</button>
    </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const count = dialog.querySelector('output');
  const quantityArea = dialog.querySelector('#guest-rsvp-quantity');
  const error = dialog.querySelector('#guest-rsvp-error');
  const send = dialog.querySelector('#guest-rsvp-send');
  const steps = [...dialog.querySelectorAll('[data-step]')];
  function updateControls() {
    count.textContent = String(quantity);
    quantityArea.hidden = choice !== 'confirmed';
    steps[0].disabled = busy || quantity <= 1;
    steps[1].disabled = busy || !pending || quantity >= pending.passesAssigned;
    dialog.querySelectorAll('input').forEach((input) => { input.disabled = busy; });
    send.disabled = busy || !pending;
    send.textContent = busy ? 'Enviando…' : 'Enviar respuesta';
  }
  function clearIdentity() {
    name.textContent = 'Familia invitada';
    passes.textContent = '—';
    identity.forEach((element) => { element.hidden = true; });
  }
  function unavailable(message = 'Este enlace de invitación no está disponible.') {
    if (deadline) deadline.hidden = true;
    reserveSection = false;
    section.classList.remove('is-responded');
    section.style.removeProperty('height');
    section.style.removeProperty('min-height');
    pending = null;
    dialog.close();
    clearIdentity();
    title.hidden = false; title.textContent = 'Invitación';
    description.textContent = message;
    button.hidden = true;
    status.textContent = '';
  }
  function responded() {
    if (deadline) deadline.hidden = true;
    reserveSection = true;
    preserveSectionHeight();
    pending = null;
    quantity = 1;
    choice = 'confirmed';
    form.reset();
    count.textContent = '1';
    error.textContent = '';
    dialog.close();
    clearIdentity();
    section.classList.add('is-responded');
    title.hidden = false; title.textContent = '✓ RESPUESTA REGISTRADA';
    description.textContent = 'La respuesta correspondiente a esta invitación ya fue recibida.';
    button.hidden = true;
    status.textContent = '';
  }
  async function request(action, data) {
    const base = window.INVITATION_CONFIG?.rsvp?.apiBase;
    if (!base || !token) throw new Error('unavailable');
    const url = new URL(`/api/public/invitation/${token}/${action}`, base);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, {
        method: data ? 'POST' : 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer', signal: controller.signal,
        ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
      });
      if (!response.ok) { const error = new Error('unavailable'); error.status = response.status; throw error; }
      return await response.json();
    } finally { clearTimeout(timer); }
  }
  async function load() {
    const current = ++generation;
    section.classList.remove('is-responded');
    pending = null;
    if (!hasInvitation) {
      button.disabled = true;
      status.textContent = 'Abre tu enlace personalizado para confirmar.';
      return;
    }
    if (!token) { unavailable(); return; }
    reserveSection = true;
    preserveSectionHeight();
    clearIdentity();
    button.disabled = true;
    status.textContent = 'Consultando tu invitación…';
    try {
      const data = await request('status');
      if (current !== generation) return;
      if (data.valid === true && data.responded === true) { responded(); return; }
      if (data.valid !== true || data.responded !== false || typeof data.displayName !== 'string' || !Number.isInteger(data.passesAssigned) || data.passesAssigned < 1 || data.passesAssigned > 100) throw new Error('unavailable');
      pending = { displayName: data.displayName, passesAssigned: data.passesAssigned };
      name.textContent = pending.displayName;
      passes.textContent = String(pending.passesAssigned);
      label.textContent = pending.passesAssigned === 1 ? 'PASE' : 'PASES';
      identity.forEach((element) => { element.hidden = false; });
      title.hidden = true; title.textContent = originalTitle;
      description.textContent = originalDescription;
      if (deadline) deadline.hidden = data.showConfirmationDeadline === false;
      button.hidden = false;
      button.disabled = false;
      status.textContent = '';
      preserveSectionHeight();
    } catch { if (current === generation) unavailable(); }
  }
  button.addEventListener('click', () => {
    if (!pending || busy) return;
    quantity = 1;
    choice = 'confirmed';
    form.reset();
    error.textContent = '';
    dialog.querySelector('#guest-rsvp-limit').textContent = `Máximo ${pending.passesAssigned} ${pending.passesAssigned === 1 ? 'persona' : 'personas'}.`;
    updateControls();
    dialog.showModal();
  });
  form.addEventListener('change', () => {
    choice = form.elements.attendance.value;
    updateControls();
  });
  steps.forEach((step) => step.addEventListener('click', () => {
    if (!pending || busy) return;
    quantity = Math.max(1, Math.min(pending.passesAssigned, quantity + Number(step.dataset.step)));
    updateControls();
  }));
  dialog.querySelector('#guest-rsvp-cancel').addEventListener('click', () => { if (!busy) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (busy) event.preventDefault(); });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!pending || busy) return;
    if (!['confirmed', 'declined'].includes(choice) || (choice === 'confirmed' && (!Number.isInteger(quantity) || quantity < 1 || quantity > pending.passesAssigned))) return;
    busy = true;
    error.textContent = '';
    updateControls();
    try {
      const data = await request('rsvp', choice === 'confirmed' ? { status: choice, confirmedGuests: quantity } : { status: choice });
      if (data.valid === true && data.responded === true) responded();
      else throw new Error('unavailable');
    } catch (cause) {
      if ([404, 409].includes(cause.status)) await load();
      else error.textContent = 'No pudimos registrar la respuesta. Inténtalo de nuevo.';
    } finally { busy = false; updateControls(); }
  });
  window.addEventListener('pageshow', (event) => { if (event.persisted) void load(); });
  window.addEventListener('pagehide', () => { if (token) { generation++; pending = null; clearIdentity(); dialog.close(); } });
  void load();
})();
