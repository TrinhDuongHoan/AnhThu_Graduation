'use strict';

// Mã mở giao diện: thay chuỗi bên dưới để đổi mã. Phân biệt hoa/thường.
// Đây là khóa giao diện trên trình duyệt, không phải xác thực bảo mật.
const ADMIN_ACCESS_CODE = 'AnhThu2027';

let adminUnlocked = false;
const accessScreen = document.querySelector('#admin-access');
const accessForm = document.querySelector('#admin-access-form');
const accessInput = document.querySelector('#admin-access-code');
const accessError = document.querySelector('#access-error');
const adminContent = document.querySelector('#admin-content');
const adminFooter = document.querySelector('#admin-footer');
const lockButton = document.querySelector('#lock-admin');
const showCode = document.querySelector('#show-access-code');
const adminForm = document.querySelector('#link-form');
const baseInput = document.querySelector('#invitation-base');
const guestInput = document.querySelector('#guest-name');
const result = document.querySelector('#link-result');
const linkOutput = document.querySelector('#invitation-link');
const previewLink = document.querySelector('#preview-link');
const status = document.querySelector('#admin-status');
const storageKey = 'anhthu-invitation-base-url-v1';

function normalizeGuestName(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function invitationBase(value) {
  let url;
  try { url = new URL(value.trim()); } catch {
    throw new Error('Điền địa chỉ đầy đủ của trang thiệp, bắt đầu bằng https:// hoặc http:// nhé.');
  }
  if (!['https:', 'http:', 'file:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Dùng địa chỉ website thiệp mời hợp lệ, không kèm thông tin đăng nhập.');
  }
  // Pasting the generator's own address should still produce an invitation link.
  if (/\/admin(?:\.html)?$/i.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/admin(?:\.html)?$/i, '/index.html');
  }
  return url;
}

function createInvitationLink(base, guest) {
  const name = normalizeGuestName(guest);
  if (!name) throw new Error('Bạn nhập tên người được mời nhé.');
  const url = invitationBase(base);
  url.searchParams.set('to', name);
  return url.href;
}

function isLocalInvitation(url) {
  const host = url.hostname.toLowerCase();
  return url.protocol === 'file:' || host === 'localhost' || host.endsWith('.localhost')
    || host === '127.0.0.1' || host === '[::1]' || host === '0.0.0.0'
    || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

const defaultBase = new URL('index.html', window.location.href);
defaultBase.search = '';
defaultBase.hash = '';
baseInput.value = defaultBase.href;
try {
  // Online, generate links for the host the admin is actually viewing.
  // A locally opened copy can still use the configured published address.
  if (isLocalInvitation(defaultBase) && window.INVITATION?.siteUrl) baseInput.value = invitationBase(window.INVITATION.siteUrl).href;
} catch { /* A valid local preview remains available until the Site URL is set. */ }
try {
  const savedBase = window.localStorage.getItem(storageKey);
  if (savedBase) {
    const savedUrl = invitationBase(savedBase);
    if (!isLocalInvitation(savedUrl) || isLocalInvitation(new URL(baseInput.value))) baseInput.value = savedUrl.href;
  }
} catch { /* Creating links still works if browser storage is unavailable. */ }

const hostName = window.INVITATION?.shortName;
if (hostName) document.querySelector('#preview-host').textContent = hostName;

function clearResult() {
  result.hidden = true;
  linkOutput.value = '';
  previewLink.removeAttribute('href');
  status.textContent = '';
}

function setAdminUnlocked(unlocked) {
  adminUnlocked = unlocked;
  accessScreen.hidden = unlocked;
  adminContent.hidden = !unlocked;
  adminContent.inert = !unlocked;
  adminFooter.hidden = !unlocked;
  lockButton.hidden = !unlocked;
  accessInput.value = '';
  accessInput.type = 'password';
  showCode.checked = false;
  accessError.textContent = '';
  if (unlocked) {
    guestInput.focus();
  } else {
    guestInput.value = '';
    guestInput.setCustomValidity('');
    document.querySelector('#guest-preview-name').textContent = 'Người bạn thương mến';
    clearResult();
    accessInput.focus();
  }
}

accessForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (ADMIN_ACCESS_CODE && accessInput.value === ADMIN_ACCESS_CODE) {
    setAdminUnlocked(true);
  } else {
    accessError.textContent = 'Mã chưa đúng. Bạn kiểm tra chữ hoa, chữ thường rồi thử lại nhé.';
    accessInput.focus();
    accessInput.select();
  }
});
accessInput.addEventListener('input', () => { accessError.textContent = ''; });
showCode.addEventListener('change', () => { accessInput.type = showCode.checked ? 'text' : 'password'; });
lockButton.addEventListener('click', () => setAdminUnlocked(false));

guestInput.addEventListener('input', () => {
  guestInput.setCustomValidity('');
  document.querySelector('#guest-preview-name').textContent = normalizeGuestName(guestInput.value) || 'Người bạn thương mến';
});
baseInput.addEventListener('input', () => baseInput.setCustomValidity(''));
adminForm.addEventListener('input', clearResult);

adminForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!adminUnlocked) return;
  clearResult();
  const name = normalizeGuestName(guestInput.value);
  if (!name) {
    guestInput.setCustomValidity('Bạn nhập tên người được mời nhé.');
    guestInput.reportValidity();
    return;
  }
  let link;
  try { link = createInvitationLink(baseInput.value, name); } catch (error) {
    baseInput.setCustomValidity(error.message);
    baseInput.reportValidity();
    return;
  }
  guestInput.value = name;
  document.querySelector('#result-guest-name').textContent = name;
  document.querySelector('#guest-preview-name').textContent = name;
  linkOutput.value = link;
  previewLink.href = link;
  result.hidden = false;
  const local = isLocalInvitation(new URL(link));
  document.querySelector('#share-note').textContent = local
    ? 'Đây là link xem trên máy hoặc mạng nội bộ. Để gửi cho khách qua Internet, hãy đổi ô địa chỉ phía trên sang website đã đưa lên mạng.'
    : 'Sao chép link này và gửi riêng cho người bạn muốn mời nhé.';
  document.querySelector('#share-note').classList.toggle('local-link-note', local);
  status.textContent = `Đã tạo link mời cho ${name}.`;
  const savedBase = invitationBase(baseInput.value);
  savedBase.searchParams.delete('to');
  try { window.localStorage.setItem(storageKey, savedBase.href); } catch { /* Optional convenience only. */ }
});

document.querySelector('#copy-link').addEventListener('click', async () => {
  if (!adminUnlocked) return;
  const link = linkOutput.value;
  if (!link) return;
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(link);
    status.textContent = 'Đã sao chép link. Bạn dán vào tin nhắn để gửi nhé!';
  } catch {
    linkOutput.focus();
    linkOutput.select();
    linkOutput.setSelectionRange(0, linkOutput.value.length);
    status.textContent = 'Link đã được chọn. Nhấn Ctrl+C (hoặc Cmd+C), hay chạm giữ để sao chép nhé.';
  }
});

document.querySelector('#next-guest').addEventListener('click', () => {
  if (!adminUnlocked) return;
  guestInput.value = '';
  guestInput.setCustomValidity('');
  document.querySelector('#guest-preview-name').textContent = 'Người bạn thương mến';
  clearResult();
  guestInput.focus();
});

// Require the code on every page load; no unlock flag is persisted in storage.
setAdminUnlocked(false);
