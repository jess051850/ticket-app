import { PurchasedTicket } from '../types/ticket';

export function formatNTD(amount: number): string {
  return `NT$ ${amount.toLocaleString('en-US')}`;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function generateSerialCode(dateShort: string): string {
  const mmdd = dateShort.split('.').slice(1).join('') || '0516';
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `KP-2026-${mmdd}-${suffix}`;
}

export async function shareContent(payload: {
  title: string;
  text: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(`${payload.title}\n${payload.text}`);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export async function downloadTicketPassPng(
  ticket: PurchasedTicket,
  qrSvgElement: SVGSVGElement | null
): Promise<boolean> {
  try {
    const width = 760;
    const height = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, width, height);

    const cardX = 48;
    const cardY = 48;
    const cardW = width - 96;
    const cardH = height - 96;

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#E1BFB5';
    ctx.stroke();
    ctx.clip();

    try {
      const heroImg = new Image();
      heroImg.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        heroImg.onload = () => resolve();
        heroImg.onerror = () => reject(new Error('image load failed'));
        heroImg.src = ticket.image;
      });
      const imgH = 310;
      const scale = Math.max(cardW / heroImg.width, imgH / heroImg.height);
      const dw = heroImg.width * scale;
      const dh = heroImg.height * scale;
      ctx.drawImage(heroImg, cardX - (dw - cardW) / 2, cardY - (dh - imgH) / 2, dw, dh);
    } catch {
      ctx.fillStyle = '#2F312F';
      ctx.fillRect(cardX, cardY, cardW, 310);
    }

    ctx.fillStyle = '#92F5A4';
    drawRoundedRect(ctx, cardX + 36, cardY + 340, 148, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#007233';
    ctx.font = '600 18px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('有效電子票券', cardX + 110, cardY + 359);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#59413A';
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    ctx.fillText('實名制入場', cardX + cardW - 36, cardY + 359);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1A1C1A';
    ctx.font = '700 30px "Noto Sans TC", sans-serif';
    ctx.fillText(ticket.concertTitle.slice(0, 26), cardX + 36, cardY + 422);

    ctx.fillStyle = '#59413A';
    ctx.font = '400 22px "Noto Sans TC", sans-serif';
    ctx.fillText(`${ticket.dateLabel} · ${ticket.venueShort}`, cardX + 36, cardY + 464);

    ctx.strokeStyle = '#E1BFB5';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 36, cardY + 502);
    ctx.lineTo(cardX + cardW - 36, cardY + 502);
    ctx.stroke();

    const col1 = cardX + 36;
    const col2 = cardX + cardW / 2 + 12;
    const drawField = (label: string, val: string, x: number, y: number, accent = false) => {
      ctx.fillStyle = '#59413A';
      ctx.font = '500 18px "Noto Sans TC", sans-serif';
      ctx.fillText(label, x, y);
      ctx.fillStyle = accent ? '#9B2F00' : '#1A1C1A';
      ctx.font = '700 24px "Noto Sans TC", sans-serif';
      ctx.fillText(val, x, y + 34);
    };

    drawField('票價區域', ticket.tierName, col1, cardY + 532);
    drawField('入場張數', `${ticket.quantity} 張`, col2, cardY + 532);
    drawField('持票人姓名', ticket.holderName, col1, cardY + 610);
    drawField('實付金額', formatNTD(ticket.totalPrice), col2, cardY + 610, true);

    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = '#E1BFB5';
    ctx.beginPath();
    ctx.moveTo(cardX + 36, cardY + 686);
    ctx.lineTo(cardX + cardW - 36, cardY + 686);
    ctx.stroke();
    ctx.setLineDash([]);

    if (qrSvgElement) {
      const svgData = new XMLSerializer().serializeToString(qrSvgElement);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      try {
        const qrImg = new Image();
        await new Promise<void>((resolve, reject) => {
          qrImg.onload = () => resolve();
          qrImg.onerror = () => reject(new Error('qr load failed'));
          qrImg.src = url;
        });
        const qrSize = 210;
        const qrX = cardX + (cardW - qrSize) / 2;
        const qrY = cardY + 716;
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRect(ctx, qrX - 16, qrY - 16, qrSize + 32, qrSize + 32, 16);
        ctx.fill();
        ctx.strokeStyle = '#E1BFB5';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1A1C1A';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillText(ticket.serialCode, width / 2, cardY + 954);

    ctx.restore();

    const link = document.createElement('a');
    link.download = `${ticket.serialCode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    return true;
  } catch {
    return false;
  }
}
