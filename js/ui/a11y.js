/* Пункт 13: удобство чтения. «Крупный текст» — необязательная настройка S.settings.bigText (true или нет поля), видна через body.bigtext.
   Стили — в css/style.css (раздел «Пункт 13»). Контраст серых подписей поднят в переменной --muted. */
const BigText = {
  on(){ return !!(S && S.settings && S.settings.bigText === true); },
  set(v){ if (!S) return; if (v) S.settings.bigText = true; else delete S.settings.bigText; Save.schedule(); Gfx.apply(); },
  row(){ const cb = el('input', { type: 'checkbox' }); cb.checked = this.on();
    cb.addEventListener('change', () => { this.set(cb.checked); Sound.play('tap'); });
    return el('label', { class: 'setrow' }, el('span', { text: Tr('Крупный текст') }), cb, el('em', { class: 'muted', text: Tr('подписи и кнопки крупнее') })); },
};
