'use strict';

const config = window.INVITATION || {};
const $ = (selector) => document.querySelector(selector);
const eventStart = new Date(config.eventStart || '');
const hasDate = Number.isFinite(eventStart.getTime());
const timeZone = 'Asia/Ho_Chi_Minh';

function fillAll(selector, value) {
  if (value) document.querySelectorAll(selector).forEach((element) => { element.textContent = value; });
}
fillAll('[data-full-name]', config.fullName);
fillAll('[data-short-name]', config.shortName);
// Each guest receives a link with ?to=...; textContent keeps the name plain text.
const guestName = (new URLSearchParams(window.location.search).get('to') || '')
  .replace(/\s+/g, ' ').trim();
const recipientName = guestName || config.defaultGuestName || 'Bạn';
fillAll('[data-guest-name]', recipientName);
$('.letter-salutation').textContent = `${recipientName} thân mến,`;
fillAll('[data-university]', config.university);
fillAll('[data-major]', config.major);
fillAll('[data-cohort]', config.cohort);
fillAll('[data-address]', config.address);
if (config.invitation) $('#invitation-copy').textContent = config.invitation;
if (config.fullName) document.title = `${config.shortName || config.fullName} · Thiệp mời tốt nghiệp`;
$('.portrait-caption > span').textContent = config.fullName || 'Nguyễn Huỳnh Anh Thư';
const mapQuery = encodeURIComponent(config.mapQuery || `${config.university}, ${config.address}`);
$('#map-link').href = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
$('#venue-map').src = `https://www.google.com/maps?q=${mapQuery}&output=embed&z=17&hl=vi`;

function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, document.baseURI);
    return ['http:', 'https:', 'file:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

const portraitUrl = safeImageUrl(config.portrait);
if (portraitUrl) {
  const image = new Image();
  image.alt = `Ảnh chân dung của ${config.fullName}`;
  image.addEventListener('load', () => {
    $('#portrait-visual').replaceChildren(image);
    $('.hero-art').setAttribute('aria-label', image.alt);
  });
  image.src = portraitUrl;
}

const galleryPhotos = Array.isArray(config.gallery) ? config.gallery : [];
let loadedPhotos = 0;
galleryPhotos.slice(0, 3).forEach((photo, index) => {
  const url = safeImageUrl(photo.src);
  if (!url) return;
  const card = $$('.memory-card')[index];
  const image = new Image();
  image.alt = photo.alt || `Kỷ niệm tốt nghiệp ${index + 1}`;
  image.decoding = 'async';
  image.addEventListener('load', () => {
    card.querySelector('.memory-visual').replaceChildren(image);
    card.classList.add('has-photo');
    card.querySelector('figcaption').textContent = photo.caption || photo.alt || 'Một khoảnh khắc đáng nhớ';
    loadedPhotos += 1;
    $('.gallery-note').textContent = loadedPhotos === 3
      ? 'Những mảnh ghép nhỏ, những kỷ niệm thật to.'
      : 'Những khung hình còn lại sẽ sớm được bổ sung.';
  });
  image.src = url;
});
function $$(selector) { return [...document.querySelectorAll(selector)]; }

if (hasDate) {
  const weekday = new Intl.DateTimeFormat('vi-VN', { timeZone, weekday: 'long' }).format(eventStart);
  const date = new Intl.DateTimeFormat('vi-VN', { timeZone, day: '2-digit', month: '2-digit', year: 'numeric' }).format(eventStart);
  const formatTime = (value) => new Intl.DateTimeFormat('vi-VN', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(value);
  const eventEnd = getEventEnd();
  const hours = `${formatTime(eventStart)} – ${formatTime(eventEnd)}`;
  fillAll('[data-event-compact]', `${weekday} · ${date.replaceAll('/', '.')}`);
  fillAll('[data-event-numeric]', date.replaceAll('/', '.'));
  fillAll('[data-event-hours]', hours);
  fillAll('[data-event-weekday]', weekday);
  const dateParts = new Intl.DateTimeFormat('en-GB', { timeZone, day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(eventStart);
  for (const part of dateParts) {
    if (['day', 'month', 'year'].includes(part.type)) fillAll(`[data-event-${part.type}]`, part.value);
  }
  document.querySelectorAll('[data-event-compact]').forEach((element) => { element.dateTime = eventStart.toISOString(); });
  renderMonthCalendar(eventStart);
  $('#event-date').textContent = `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${date}`;
  $('#event-time').textContent = `${formatTime(eventStart)} – ${formatTime(eventEnd)} · Giờ Việt Nam`;
  $('#save-calendar').disabled = false;
  $('#calendar-note').textContent = 'Lưu lịch hẹn để không bỏ lỡ ngày đặc biệt này nhé.';
  $('#countdown-note').textContent = 'Chờ đến ngày được gặp bạn và chụp chung một tấm hình.';
} else {
  $('#month-calendar').hidden = true;
  fillAll('[data-event-compact]', 'Ngày hẹn sẽ cập nhật');
  fillAll('[data-event-numeric]', 'Sắp bật mí');
  fillAll('[data-event-hours]', 'Giờ sẽ cập nhật');
  fillAll('[data-event-weekday]', 'Hẹn bạn một ngày gần nhất');
  ['day', 'month', 'year'].forEach((part) => fillAll(`[data-event-${part}]`, '—'));
  document.querySelectorAll('[data-event-compact]').forEach((element) => { element.removeAttribute('datetime'); });
  $('#event-date').textContent = 'Sẽ được bật mí sớm';
  $('#event-time').textContent = 'Thư sẽ cập nhật thời gian tại đây nhé.';
}
$('#photo-time').hidden = false;
$('#photo-time').textContent = config.photoTime || 'Giờ hẹn chụp ảnh sẽ được cập nhật sau.';

function renderMonthCalendar(date) {
  // Build the month from Vietnam's date; UTC arithmetic keeps weekday alignment
  // independent of the timezone configured on the guest's device.
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const value = (type) => Number(parts.find((part) => part.type === type).value);
  const year = value('year');
  const month = value('month');
  const eventDay = value('day');
  const mondayOffset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  const fragment = document.createDocumentFragment();
  for (let weekStart = 0; weekStart < cellCount; weekStart += 7) {
    const row = document.createElement('tr');
    for (let column = 0; column < 7; column += 1) {
      const cell = document.createElement('td');
      const day = weekStart + column - mondayOffset + 1;
      if (day >= 1 && day <= daysInMonth) {
        const time = document.createElement('time');
        time.dateTime = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        time.textContent = String(day);
        cell.appendChild(time);
        if (day === eventDay) {
          cell.className = 'calendar-event';
          time.setAttribute('aria-label', `Ngày ${day} tháng ${month} năm ${year}, lễ tốt nghiệp`);
          const heart = document.createElement('span');
          heart.className = 'calendar-heart';
          heart.textContent = '♥';
          heart.setAttribute('aria-hidden', 'true');
          cell.appendChild(heart);
        }
      }
      row.appendChild(cell);
    }
    fragment.appendChild(row);
  }
  $('#month-calendar-days').replaceChildren(fragment);
  $('#month-calendar-caption').textContent = `Lịch tháng ${month} năm ${year}, lễ tốt nghiệp vào ngày ${eventDay}.`;
}

function getEventEnd() {
  const end = new Date(config.eventEnd || '');
  return Number.isFinite(end.getTime()) && end > eventStart ? end : new Date(eventStart.getTime() + 2 * 60 * 60 * 1000);
}

function updateCountdown() {
  if (!hasDate) return;
  const remaining = Math.max(0, eventStart.getTime() - Date.now());
  const units = [
    ['days', Math.floor(remaining / 86400000)],
    ['hours', Math.floor(remaining / 3600000) % 24],
    ['minutes', Math.floor(remaining / 60000) % 60],
    ['seconds', Math.floor(remaining / 1000) % 60],
  ];
  units.forEach(([id, value]) => { $(`#${id}`).textContent = String(value).padStart(2, '0'); });
  if (remaining === 0) {
    const ongoing = Date.now() < getEventEnd().getTime();
    $('#countdown-label').textContent = ongoing ? 'NGÀY ĐẶC BIỆT CỦA THƯ ĐÃ ĐẾN!' : 'CẢM ƠN VÌ ĐÃ LÀ MỘT PHẦN CỦA HÀNH TRÌNH';
    $('#countdown-note').textContent = ongoing ? 'Hẹn gặp bạn tại buổi lễ nhé!' : 'Một ngày khép lại, những kỷ niệm vẫn còn mãi.';
  }
}
updateCountdown();
if (hasDate) setInterval(() => { if (!document.hidden) updateCountdown(); }, 1000);

// Native fields post to the existing Google Form. Its real response is shown
// in a visible iframe; iframe load is never treated as proof of successful saving.
function googleFormUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    return url.hostname === 'forms.gle' || (url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms/')) ? url.href : null;
  } catch { return null; }
}
const formUrl = googleFormUrl(config.googleFormUrl);
const rsvpForm = $('#rsvp-form');
const rsvpName = $('#rsvp-name');
const rsvpSubmit = $('#rsvp-submit');
const rsvpResult = $('#rsvp-result');
const rsvpResponse = $('#rsvp-response');
const rsvpStatus = $('#rsvp-status');
let awaitingRsvp = false;
let rsvpTimeout;
rsvpName.value = guestName;
if (formUrl) {
  const rsvp = $('#rsvp-link');
  rsvp.href = formUrl;
  rsvp.target = '_blank';
  rsvp.rel = 'noopener noreferrer';
  const url = new URL(formUrl);
  if (url.hostname === 'docs.google.com' && /^\/forms\/d\/e\/[^/]+\/viewform$/.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/viewform$/, '/formResponse');
    url.search = '?embedded=true';
    rsvpForm.action = url.href;
    rsvpForm.target = 'rsvp-response';
  } else {
    rsvpSubmit.disabled = true;
    rsvpStatus.textContent = 'Bạn mở phiếu xác nhận bên dưới để gửi phản hồi nhé.';
  }
} else {
  rsvpSubmit.disabled = true;
  $('#rsvp-link').removeAttribute('href');
  rsvpStatus.textContent = 'Thư sẽ mở phần xác nhận tham dự sớm nhé.';
}
rsvpName.addEventListener('input', () => rsvpName.setCustomValidity(''));
rsvpForm.addEventListener('submit', (event) => {
  if (awaitingRsvp || rsvpSubmit.disabled) { event.preventDefault(); return; }
  rsvpName.value = rsvpName.value.trim();
  if (!rsvpName.value) {
    event.preventDefault();
    rsvpName.setCustomValidity('Bạn điền tên để Thư biết ai đang gửi lời hẹn nhé.');
    rsvpName.reportValidity();
    return;
  }
  awaitingRsvp = true;
  rsvpSubmit.disabled = true;
  rsvpForm.hidden = true;
  rsvpResult.hidden = false;
  rsvpResult.setAttribute('aria-busy', 'true');
  rsvpStatus.textContent = 'Đang gửi lời hẹn của bạn…';
  rsvpTimeout = setTimeout(() => {
    rsvpStatus.textContent = 'Nếu chưa thấy thông báo, bạn có thể mở phiếu xác nhận riêng bên dưới nhé.';
    rsvpResult.removeAttribute('aria-busy');
  }, 20000);
  // Let the browser perform a regular HTML form POST, including validation.
});
rsvpResponse.addEventListener('load', () => {
  if (!awaitingRsvp) return;
  clearTimeout(rsvpTimeout);
  rsvpResult.removeAttribute('aria-busy');
  rsvpStatus.textContent = '';
  // Google displays either confirmation or validation errors inside this frame.
});
$('#rsvp-back').addEventListener('click', () => {
  clearTimeout(rsvpTimeout);
  awaitingRsvp = false;
  rsvpSubmit.disabled = false;
  rsvpForm.hidden = false;
  rsvpResult.hidden = true;
  rsvpResponse.src = 'about:blank';
  rsvpResult.removeAttribute('aria-busy');
  rsvpStatus.textContent = '';
  rsvpName.focus();
});

// Calendar times are serialized in UTC so calendar apps use the correct local time.
function escapeICS(value) {
  return String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}
function calendarTimestamp(date) { return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'); }
function foldICSLine(line) {
  const encoder = new TextEncoder();
  let result = '';
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) { result += '\r\n '; bytes = 1; }
    result += character;
    bytes += size;
  }
  return result;
}
function createCalendar() {
  if (!hasDate) return '';
  const name = config.fullName || 'Anh Thư';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Anh Thu//Graduation Invitation//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:graduation-${eventStart.getTime()}-anhthu@invitation.local`,
    `DTSTAMP:${calendarTimestamp(new Date())}`, `DTSTART:${calendarTimestamp(eventStart)}`, `DTEND:${calendarTimestamp(getEventEnd())}`,
    `SUMMARY:${escapeICS(`Lễ tốt nghiệp · ${name}`)}`,
    `LOCATION:${escapeICS(`${config.university}, ${config.address}`)}`,
    `DESCRIPTION:${escapeICS(`Cùng ${name} lưu lại khoảnh khắc tốt nghiệp.\nNgành: ${config.major} · ${config.cohort}\n${config.photoTime || 'Giờ hẹn chụp ảnh sẽ được cập nhật sau.'}${formUrl ? `\nXác nhận tham dự: ${formUrl}` : ''}`)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Ngày mai mình có hẹn với Anh Thư!', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(foldICSLine).join('\r\n') + '\r\n';
}
$('#save-calendar').addEventListener('click', () => {
  const calendar = createCalendar();
  if (!calendar) return;
  const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'AnhThu-TotNghiep.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast('Đã tạo lịch hẹn. Mở file vừa tải để thêm vào lịch của bạn nhé!');
});

let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 5000);
}

const welcome = $('#welcome');
let opening = false;
function closeWelcome() {
  welcome.close();
  document.body.classList.remove('modal-open');
  $('#hero-title').setAttribute('tabindex', '-1');
  $('#hero-title').focus({ preventScroll: true });
}
if (typeof welcome.showModal === 'function') {
  welcome.showModal();
  document.body.classList.add('modal-open');
  $('#open-invitation').addEventListener('click', () => {
    if (opening) return;
    opening = true;
    $('#open-invitation').classList.add('open');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      welcome.classList.add('is-opening');
      setTimeout(closeWelcome, reducedMotion ? 0 : 550);
    }, reducedMotion ? 0 : 450);
  });
  welcome.addEventListener('cancel', (event) => { event.preventDefault(); closeWelcome(); });
}

// Original soft chime melody, synthesized locally; no autoplay or external music files.
let audio;
let musicOn = false;
let musicTimer;
let nextNoteTime = 0;
let noteIndex = 0;
const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 0, 523.25, 392, 440, 523.25, 659.25, 0, 587.33, 523.25, 440, 0];
function playNote(frequency, when, duration, volume) {
  if (!frequency) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(volume, when + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(when);
  oscillator.stop(when + duration + 0.05);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
}
function scheduleMusic() {
  if (!musicOn || audio.state !== 'running') return;
  while (nextNoteTime < audio.currentTime + 0.4) {
    playNote(melody[noteIndex % melody.length], nextNoteTime, 1.6, 0.065);
    if (noteIndex % 8 === 0) {
      const chord = noteIndex % 16 === 0 ? [130.81, 164.81, 196] : [110, 130.81, 164.81];
      chord.forEach((frequency) => playNote(frequency, nextNoteTime, 4, 0.018));
    }
    nextNoteTime += 0.65;
    noteIndex += 1;
  }
}
function musicState(enabled) {
  musicOn = enabled;
  $('#music-toggle').setAttribute('aria-pressed', String(enabled));
  $('#music-toggle').setAttribute('aria-label', enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền');
  $('#music-label').textContent = enabled ? 'Tắt nhạc' : 'Bật nhạc';
}
let musicBusy = false;
$('#music-toggle').addEventListener('click', async () => {
  if (musicBusy) return;
  musicBusy = true;
  try {
    if (musicOn) {
      clearInterval(musicTimer);
      await audio.suspend();
      musicState(false);
    } else {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio unavailable');
      audio ||= new AudioContext();
      await audio.resume();
      nextNoteTime = audio.currentTime + 0.08;
      musicState(true);
      scheduleMusic();
      musicTimer = setInterval(scheduleMusic, 180);
    }
  } catch {
    clearInterval(musicTimer);
    musicState(false);
    toast('Trình duyệt chưa phát được nhạc. Bạn thử lại sau nhé.');
  } finally { musicBusy = false; }
});
document.addEventListener('visibilitychange', async () => {
  updateCountdown();
  if (document.hidden && musicOn) {
    clearInterval(musicTimer);
    musicState(false);
    try { await audio.suspend(); } catch { /* Some mobile browsers suspend audio automatically. */ }
  }
});
