import { LETTER_FONTS, Letter, PAPER_THEMES, SEAL_COLORS } from '../types';
import { formatDateLong } from './storage';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function downloadLetterAsHtml(letter: Letter): void {
  const paper = PAPER_THEMES[letter.paperTheme] || PAPER_THEMES.cotton;
  const seal = SEAL_COLORS[letter.sealColor] || SEAL_COLORS.burgundy;
  const font = LETTER_FONTS[letter.fontStyle] || LETTER_FONTS.serif;
  const dateLabel = formatDateLong(letter.sealedAt || letter.updatedAt);
  const paragraphs = letter.body
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
    .join('\n');

  const safeTitle = escapeHtml(letter.title || 'A Letter For You');
  const safeRecipient = escapeHtml(letter.recipientName || 'Someone Special');
  const safeSalutation = escapeHtml(letter.salutation || '');
  const safeClosing = escapeHtml(letter.closing || '');
  const safeSignature = escapeHtml(letter.signature || '');
  const safePs = letter.postscript ? escapeHtml(letter.postscript) : '';
  const safeInitial = escapeHtml((letter.sealInitial || letter.recipientName?.[0] || 'D').toUpperCase().slice(0, 1));
  const safeOccasion = escapeHtml(letter.occasion);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${safeTitle} — For ${safeRecipient}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    background: #F4F4F5;
    color: #161925;
    font-family: "Plus Jakarta Sans", -apple-system, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px 16px;
  }
  .wrap { width: 100%; max-width: 680px; }
  .envelope-stage {
    text-align: center;
    transition: opacity 400ms ease, transform 500ms ease;
  }
  .envelope {
    position: relative;
    max-width: 440px;
    aspect-ratio: 16 / 10;
    margin: 0 auto 24px;
    background: ${paper.bgHex};
    border: 1px solid ${paper.borderHex};
    border-radius: 6px;
    box-shadow: 0 20px 50px rgba(22,25,37,0.08);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 28px;
    text-align: left;
  }
  .flap {
    position: absolute;
    inset: 0 0 auto 0;
    height: 58%;
    background: ${paper.isDark ? '#1E2433' : '#EFECE5'};
    clip-path: polygon(0 0, 100% 0, 50% 100%);
    border-bottom: 1px solid ${paper.borderHex};
  }
  .seal {
    position: absolute;
    top: 52%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 62px;
    height: 62px;
    border-radius: 999px;
    background: ${seal.hex};
    border: 3px solid ${seal.ringHex};
    color: ${seal.textHex};
    font-family: "Cormorant Garamond", serif;
    font-size: 26px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 20px rgba(0,0,0,0.22);
  }
  .to-line {
    font-family: "Cormorant Garamond", serif;
    font-size: 24px;
    color: ${paper.textHex};
    position: relative;
    z-index: 2;
  }
  .meta {
    font-size: 12px;
    color: ${paper.mutedHex};
    margin-top: 4px;
    position: relative;
    z-index: 2;
  }
  .btn {
    border: none;
    background: ${seal.hex};
    color: #fff;
    padding: 12px 28px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
  }
  .letter {
    display: none;
    background: ${paper.bgHex};
    color: ${paper.textHex};
    border: 1px solid ${paper.borderHex};
    border-radius: 4px;
    padding: 56px 48px;
    box-shadow: 0 24px 60px rgba(22,25,37,0.08);
    font-family: ${font.cssFamily};
  }
  .letter.open { display: block; animation: rise 500ms cubic-bezier(0.16, 1, 0.3, 1); }
  @keyframes rise {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .letter-meta {
    font-family: "IBM Plex Mono", monospace;
    font-size: 12px;
    color: ${paper.mutedHex};
    margin-bottom: 32px;
    display: flex;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1px solid ${paper.borderHex};
    padding-bottom: 14px;
  }
  h1 { font-family: "Cormorant Garamond", serif; font-size: 30px; font-weight: 500; margin: 0 0 24px; line-height: 1.2; }
  .salutation { font-size: 20px; font-style: italic; margin: 0 0 20px; }
  .body p { font-size: ${letter.fontStyle === 'mono' ? '15px' : '19px'}; line-height: 1.75; margin: 0 0 18px; }
  .signoff { margin-top: 36px; font-size: 19px; }
  .signature { font-family: "Cormorant Garamond", serif; font-size: 28px; font-style: italic; margin-top: 6px; }
  .ps { margin-top: 32px; padding-top: 18px; border-top: 1px solid ${paper.borderHex}; font-size: 15px; color: ${paper.mutedHex}; font-style: italic; }
  .reclose { margin-top: 24px; text-align: center; }
  .reclose button { background: transparent; border: none; color: #525866; font-size: 13px; cursor: pointer; text-decoration: underline; }
  @media (max-width: 600px) { .letter { padding: 36px 24px; } }
</style>
</head>
<body>
  <div class="wrap">
    <div id="stage" class="envelope-stage">
      <div class="envelope">
        <div class="flap"></div>
        <div class="seal">${safeInitial}</div>
        <div class="to-line">For ${safeRecipient}</div>
        <div class="meta">${safeOccasion} · ${escapeHtml(dateLabel)}</div>
      </div>
      <button class="btn" id="openBtn">Break Seal &amp; Read Letter</button>
    </div>

    <article id="letter" class="letter" aria-label="Letter">
      <div class="letter-meta">
        <span>${safeOccasion}</span>
        <span>${escapeHtml(dateLabel)}</span>
      </div>
      <h1>${safeTitle}</h1>
      ${safeSalutation ? `<div class="salutation">${safeSalutation}</div>` : ''}
      <div class="body">${paragraphs}</div>
      <div class="signoff">
        <div>${safeClosing}</div>
        <div class="signature">${safeSignature}</div>
      </div>
      ${safePs ? `<div class="ps">P.S. ${safePs}</div>` : ''}
      <div class="reclose">
        <button id="closeBtn">Fold letter back into envelope</button>
      </div>
    </article>
  </div>
  <script>
    const stage = document.getElementById('stage');
    const letter = document.getElementById('letter');
    document.getElementById('openBtn').onclick = () => {
      stage.style.display = 'none';
      letter.classList.add('open');
    };
    document.getElementById('closeBtn').onclick = () => {
      letter.classList.remove('open');
      stage.style.display = 'block';
    };
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = (letter.title || 'letter').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'letter';
  a.href = url;
  a.download = `${slug}-for-${(letter.recipientName || 'someone').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function copyLetterAsText(letter: Letter): Promise<void> {
  const dateLabel = formatDateLong(letter.sealedAt || letter.updatedAt);
  const parts = [
    letter.title ? `${letter.title}` : '',
    dateLabel ? `${dateLabel}` : '',
    '',
    letter.salutation,
    '',
    letter.body,
    '',
    letter.closing,
    letter.signature,
    letter.postscript ? `\nP.S. ${letter.postscript}` : '',
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));
  return navigator.clipboard.writeText(parts.join('\n').trim());
}
