const STORAGE = { settings: 'le-wedding-settings-v1', rsvps: 'le-wedding-rsvps-v1' };
const defaults = {
  groom: 'Erick Ramon', bride: 'Letícia Monteiro', weddingDate: '',
  ceremonyName: '', ceremonyAddress: '', ceremonyTime: '',
  receptionName: '', receptionAddress: '', receptionTime: '', pixKey: ''
};
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
let settings = { ...defaults, ...read(STORAGE.settings, {}) };
let responses = read(STORAGE.rsvps, []);
const byId = id => document.getElementById(id);
const safeText = (value, fallback) => value && String(value).trim() ? String(value).trim() : fallback;
const save = () => localStorage.setItem(STORAGE.settings, JSON.stringify(settings));
const dateValue = value => value ? new Date(value) : null;
const prettyDate = value => { const date = dateValue(value); return date && !Number.isNaN(date.getTime()) ? new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date) : 'Data a confirmar'; };
const prettyTime = value => value ? `${value}h` : 'Horário a confirmar';
function mapHref(address) { return address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : 'https://maps.google.com'; }
function render() {
  byId('hero-groom').textContent = settings.groom;
  byId('hero-bride').textContent = settings.bride;
  const date = dateValue(settings.weddingDate);
  byId('hero-date').textContent = date && !Number.isNaN(date.getTime()) ? prettyDate(settings.weddingDate) : 'Uma nova história começa aqui';
  byId('ceremony-name').textContent = safeText(settings.ceremonyName, 'Local a definir');
  byId('ceremony-address').textContent = safeText(settings.ceremonyAddress, 'Em breve compartilharemos o endereço.');
  byId('ceremony-date').textContent = date ? prettyDate(settings.weddingDate) : 'Data a confirmar';
  byId('ceremony-time').textContent = prettyTime(settings.ceremonyTime);
  byId('ceremony-map').href = mapHref(settings.ceremonyAddress);
  byId('reception-name').textContent = safeText(settings.receptionName, 'Local a definir');
  byId('reception-address').textContent = safeText(settings.receptionAddress, 'Os detalhes serão atualizados em breve.');
  byId('reception-date').textContent = date ? prettyDate(settings.weddingDate) : 'Data a confirmar';
  byId('reception-time').textContent = prettyTime(settings.receptionTime);
  byId('reception-map').href = mapHref(settings.receptionAddress);
  byId('pix-display').textContent = safeText(settings.pixKey, 'Chave Pix a ser informada');
  const form = byId('settings-form');
  Object.entries(settings).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; });
  renderStats();
  countdown();
}
function countdown() {
  const target = dateValue(settings.weddingDate);
  if (!target || Number.isNaN(target.getTime()) || target.getTime() <= Date.now()) {
    ['days', 'hours', 'minutes', 'seconds'].forEach(id => byId(id).textContent = '—'); return;
  }
  let seconds = Math.floor((target.getTime() - Date.now()) / 1000);
  const days = Math.floor(seconds / 86400); seconds %= 86400;
  const hours = Math.floor(seconds / 3600); seconds %= 3600;
  const minutes = Math.floor(seconds / 60); seconds %= 60;
  byId('days').textContent = String(days).padStart(2, '0');
  byId('hours').textContent = String(hours).padStart(2, '0');
  byId('minutes').textContent = String(minutes).padStart(2, '0');
  byId('seconds').textContent = String(seconds).padStart(2, '0');
}
function renderStats() {
  const confirmed = responses.filter(item => item.status === 'confirmed');
  byId('stat-total').textContent = responses.length;
  byId('stat-confirmed').textContent = confirmed.length;
  byId('stat-declined').textContent = responses.filter(item => item.status === 'declined').length;
  byId('stat-guests').textContent = confirmed.reduce((sum, item) => sum + 1 + Number(item.companions || 0), 0);
}
let toastTimer;
function toast(message) { const el = byId('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
function openAdmin() { byId('drawer-backdrop').hidden = false; byId('admin-drawer').hidden = false; document.body.style.overflow = 'hidden'; }
function closeAdmin() { byId('drawer-backdrop').hidden = true; byId('admin-drawer').hidden = true; document.body.style.overflow = ''; }
['admin-open', 'admin-open-footer'].forEach(id => byId(id).addEventListener('click', openAdmin));
byId('admin-close').addEventListener('click', closeAdmin);
byId('drawer-backdrop').addEventListener('click', closeAdmin);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeAdmin(); });
byId('settings-form').addEventListener('submit', event => {
  event.preventDefault(); const data = new FormData(event.currentTarget);
  for (const key of Object.keys(defaults)) settings[key] = String(data.get(key) || '').trim();
  if (!settings.groom) settings.groom = defaults.groom;
  if (!settings.bride) settings.bride = defaults.bride;
  save(); render(); toast('Alterações salvas neste navegador.');
});
byId('rsvp-form').elements.status.addEventListener('change', event => { byId('companions-field').hidden = event.target.value !== 'confirmed'; });
byId('rsvp-form').addEventListener('submit', event => {
  event.preventDefault(); const data = new FormData(event.currentTarget);
  const status = String(data.get('status'));
  responses.push({ name: String(data.get('name')).trim(), status, companions: status === 'confirmed' ? Number(data.get('companions') || 0) : 0, note: String(data.get('note') || '').trim(), createdAt: new Date().toISOString() });
  localStorage.setItem(STORAGE.rsvps, JSON.stringify(responses));
  byId('rsvp-message').textContent = status === 'confirmed' ? 'Que alegria! Sua confirmação foi registrada neste navegador.' : 'Obrigado por nos avisar. Sentiremos sua falta!';
  event.currentTarget.reset(); byId('companions-field').hidden = true; renderStats();
});
byId('copy-pix').addEventListener('click', async () => {
  if (!settings.pixKey) { toast('A chave Pix ainda não foi informada.'); return; }
  try { await navigator.clipboard.writeText(settings.pixKey); toast('Chave Pix copiada!'); }
  catch { toast('Não foi possível copiar. Selecione a chave no painel.'); }
});
function inviteText() { return `Com carinho, Erick Ramon e Letícia Monteiro convidam você para celebrar o casamento. ${location.href}`; }
byId('share-whatsapp').addEventListener('click', () => window.open(`https://wa.me/?text=${encodeURIComponent(inviteText())}`, '_blank', 'noopener,noreferrer'));
byId('share-native').addEventListener('click', async () => {
  if (navigator.share) { try { await navigator.share({ title: 'Erick & Letícia — Nosso casamento', text: inviteText(), url: location.href }); } catch {} }
  else { try { await navigator.clipboard.writeText(location.href); toast('Link do convite copiado!'); } catch { toast('Copie o link pela barra do navegador.'); } }
});
byId('show-qr').addEventListener('click', () => {
  const panel = byId('qr-panel'); panel.hidden = !panel.hidden;
  if (!panel.hidden) byId('qr-image').src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(location.href)}`;
});
byId('export-rsvp').addEventListener('click', () => {
  if (!responses.length) { toast('Ainda não há respostas para exportar.'); return; }
  const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [['Nome', 'Status', 'Acompanhantes', 'Observação', 'Data da resposta'], ...responses.map(r => [r.name, r.status === 'confirmed' ? 'Confirmado' : 'Recusado', r.companions, r.note, r.createdAt])];
  const csv = '\ufeff' + rows.map(row => row.map(quote).join(';')).join('\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); link.download = 'respostas-rsvp-le.csv'; link.click(); URL.revokeObjectURL(link.href);
});
byId('clear-rsvp').addEventListener('click', () => {
  if (!responses.length) { toast('Não há respostas armazenadas.'); return; }
  if (window.confirm('Apagar todas as respostas deste navegador? Esta ação não pode ser desfeita.')) { responses = []; localStorage.removeItem(STORAGE.rsvps); renderStats(); toast('Respostas apagadas deste navegador.'); }
});
render(); setInterval(countdown, 1000);
