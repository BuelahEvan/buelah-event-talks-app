/* =============================================
   BigQuery Release Notes — Main Script
   ============================================= */

let currentTweetLink = '';

/* ── Helpers ──────────────────────────────── */

function formatDate(isoString) {
  if (!isoString) return 'Unknown date';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  } catch {
    return isoString;
  }
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').trim();
}

function truncate(text, maxLen) {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + '…';
}

/* ── Card Builder ─────────────────────────── */

function buildCard(entry, index) {
  const card = document.createElement('article');
  card.className = 'card';
  card.setAttribute('data-index', index);

  const formattedDate = formatDate(entry.published || entry.updated);
  const hasContent    = entry.content && entry.content.trim().length > 0;
  const plainText     = hasContent ? stripHtml(entry.content) : '';
  const needsExpand   = plainText.length > 300;

  /* ---- tweet pre-fill text ---- */
  const tweetPreview = truncate(plainText, 200);
  const tweetUrl     = entry.link || '';
  const escapedTitle = (entry.title || '').replace(/"/g, '&quot;');
  const escapedPreview = tweetPreview.replace(/"/g, '&quot;');

  card.innerHTML = `
    <div class="card-header">
      <div>
        <div class="card-meta">
          <span class="date-badge">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="1" y="2" width="10" height="9" rx="1.5"/>
              <line x1="4" y1="1" x2="4" y2="3"/>
              <line x1="8" y1="1" x2="8" y2="3"/>
              <line x1="1" y1="5" x2="11" y2="5"/>
            </svg>
            ${formattedDate}
          </span>
        </div>
        <h2 class="card-title">${entry.title || 'BigQuery Update'}</h2>
      </div>
    </div>

    ${hasContent ? `
    <div class="card-content" id="content-${index}">
      ${entry.content}
    </div>` : ''}

    <div class="card-footer">
      <div class="card-links">
        ${needsExpand ? `
        <button class="expand-btn" id="expand-${index}" onclick="toggleExpand(${index})">
          Show more
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" width="10" height="10">
            <polyline points="2,4 6,8 10,4"/>
          </svg>
        </button>` : ''}
        ${tweetUrl ? `
        <a class="card-link-btn" href="${tweetUrl}" target="_blank" rel="noopener">
          <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M5 2H2a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1V9"/>
            <path d="M8 1h5v5"/>
            <line x1="13" y1="1" x2="6" y2="8"/>
          </svg>
          View on Cloud
        </a>` : ''}
      </div>

      <button
        class="tweet-btn"
        onclick="openTweetModal('${escapedTitle}', '${escapedPreview}', '${tweetUrl}')"
        title="Share this update on X (Twitter)"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.258 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
        </svg>
        Tweet
      </button>
    </div>
  `;

  return card;
}

/* ── Expand / Collapse ────────────────────── */

function toggleExpand(index) {
  const content = document.getElementById(`content-${index}`);
  const btn     = document.getElementById(`expand-${index}`);
  if (!content) return;

  const expanded = content.classList.toggle('expanded');
  btn.innerHTML = expanded
    ? `Show less <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" width="10" height="10"><polyline points="2,8 6,4 10,8"/></svg>`
    : `Show more <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" width="10" height="10"><polyline points="2,4 6,8 10,4"/></svg>`;
}

/* ── Load Release Notes ───────────────────── */

async function loadReleaseNotes() {
  const feed        = document.getElementById('feed');
  const loadingEl   = document.getElementById('loadingState');
  const errorEl     = document.getElementById('errorState');
  const errorMsg    = document.getElementById('errorMessage');
  const refreshBtn  = document.getElementById('refreshBtn');
  const entryCount  = document.getElementById('entryCount');
  const countNum    = document.getElementById('countNumber');

  /* reset UI */
  feed.style.display      = 'none';
  errorEl.style.display   = 'none';
  loadingEl.style.display = 'flex';
  entryCount.style.display = 'none';
  refreshBtn.disabled     = true;
  refreshBtn.classList.add('loading');
  feed.innerHTML          = '';

  try {
    const res  = await fetch('/api/release-notes');
    const data = await res.json();

    if (!data.success) {
      throw new Error(data.error || 'Unknown server error');
    }

    const entries = data.entries || [];

    if (entries.length === 0) {
      feed.innerHTML = `
        <div style="text-align:center;padding:80px 0;color:var(--text-muted);">
          <p style="font-size:1rem;font-weight:500;">No release notes found.</p>
          <p style="font-size:0.85rem;margin-top:6px;">The feed may be empty or unavailable.</p>
        </div>`;
    } else {
      entries.forEach((entry, i) => {
        feed.appendChild(buildCard(entry, i));
      });
      countNum.textContent      = entries.length;
      entryCount.style.display  = 'flex';
    }

    loadingEl.style.display = 'none';
    feed.style.display      = 'grid';

    /* brief flash animation on refresh */
    feed.style.animation = 'none';
    requestAnimationFrame(() => { feed.style.animation = ''; });

  } catch (err) {
    console.error('Failed to load release notes:', err);
    loadingEl.style.display = 'none';
    errorMsg.textContent    = err.message || 'Could not connect to the server.';
    errorEl.style.display   = 'flex';
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.classList.remove('loading');
  }
}

/* ── Tweet Modal ──────────────────────────── */

function openTweetModal(title, preview, url) {
  const modal    = document.getElementById('tweetModal');
  const textarea = document.getElementById('tweetText');

  /* Compose default tweet */
  const hashTags = '#BigQuery #GoogleCloud #GCP';
  let draft = '';
  if (title && title !== 'BigQuery Update') {
    draft = `📢 ${title}\n\n${preview}\n\n${hashTags}`;
  } else {
    draft = `📢 BigQuery Update:\n\n${preview}\n\n${hashTags}`;
  }

  /* If URL fits within 280 chars, append it */
  const withUrl = draft + (url ? `\n\n${url}` : '');
  const finalDraft = withUrl.length <= 280 ? withUrl : truncate(draft, 280 - (url ? url.length + 2 : 0)) + (url ? `\n\n${url}` : '');

  currentTweetLink = url;
  textarea.value   = finalDraft.slice(0, 280);
  updateCharCount();

  modal.style.display = 'flex';
  requestAnimationFrame(() => textarea.focus());

  /* trap keyboard */
  document.addEventListener('keydown', handleModalKey);
}

function closeTweetModal(event) {
  /* allow clicks only on the overlay itself, not the modal box */
  if (event && event.target !== document.getElementById('tweetModal')) return;
  _closeModal();
}

function _closeModal() {
  document.getElementById('tweetModal').style.display = 'none';
  document.removeEventListener('keydown', handleModalKey);
}

function handleModalKey(e) {
  if (e.key === 'Escape') _closeModal();
}

function updateCharCount() {
  const textarea  = document.getElementById('tweetText');
  const counter   = document.querySelector('.char-count');
  const charUsed  = document.getElementById('charUsed');
  const len       = textarea.value.length;

  charUsed.textContent = len;
  counter.classList.remove('warning', 'danger');
  if (len > 260) counter.classList.add('danger');
  else if (len > 230) counter.classList.add('warning');
}

function postTweet() {
  const text = document.getElementById('tweetText').value.trim();
  if (!text) return;

  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(tweetUrl, '_blank', 'noopener,noreferrer,width=600,height=500');
  _closeModal();
}

/* ── Wire textarea char counter ──────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('tweetText')
    .addEventListener('input', updateCharCount);

  /* Close modal button */
  document.getElementById('modalClose')
    .addEventListener('click', _closeModal);

  /* Initial load */
  loadReleaseNotes();
});
