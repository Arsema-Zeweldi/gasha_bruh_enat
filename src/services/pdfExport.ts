import { jsPDF } from 'jspdf';
import type { DeepfakeCertificateRecord, EvidenceRecord, Language } from '../types/gasha';

function loadImageDimensions(dataUrl: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.width || 800, h: img.height || 600 });
    img.onerror = () => resolve({ w: 800, h: 600 });
    img.src = dataUrl;
  });
}

export async function exportEvidencePackPdf(
  items: EvidenceRecord[],
  caseSummary: string,
  _lang: Language
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const generatedAt = new Date().toISOString();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GASHA (SHIELD) - CRYPTOGRAPHIC EVIDENCE PACK', margin, 15);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Generated (UTC ISO): ${generatedAt}`, margin, 23);
  doc.text(`Total Verified Exhibits: ${items.length} | Zero-Knowledge Client Export`, margin, 29);

  let y = 44;

  // Formal Incident Summary Box
  doc.setDrawColor(148, 163, 184);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('FORMAL INCIDENT SUMMARY & CHAIN OF INTEGRITY', margin + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const summaryBody =
    caseSummary.trim() ||
    'Digital evidence preserved locally via Gasha Zero-Knowledge Evidence Locker. Each exhibit below carries its original SHA-256 cryptographic digest computed at capture time to verify non-tampering for Ethiopian Police (991), EWLA, or legal counsel.';
  const wrappedSummary = doc.splitTextToSize(summaryBody, contentWidth - 8);
  doc.text(wrappedSummary.slice(0, 4), margin + 4, y + 14);

  y += 42;

  // Support Directory Strip
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(239, 68, 68);
  doc.roundedRect(margin, y, contentWidth, 14, 2, 2, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'ETHIOPIA EMERGENCY & LEGAL REFERRAL: Police 991  |  Women & GBV Helpline 7711  |  EWLA Legal Aid',
    margin + 4,
    y + 9
  );

  y += 22;

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    if (y > pageHeight - 105) {
      doc.addPage();
      y = 18;
    }

    // Exhibit Header
    doc.setFillColor(30, 41, 59);
    doc.rect(margin, y, contentWidth, 9, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(
      `EXHIBIT #${idx + 1} - ${item.fileName} (${item.triage.tier.toUpperCase()}${
        item.triage.category ? `: ${item.triage.category}` : ''
      })`,
      margin + 3,
      y + 6
    );
    y += 13;

    // Metadata
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('Captured Timestamp (ISO):', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(item.capturedAt, margin + 46, y);
    y += 5;

    doc.setFont('helvetica', 'bold');
    doc.text('SHA-256 Integrity Hash:', margin, y);
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.text(item.sha256, margin + 46, y);
    y += 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('Resolution / Size:', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `${item.width}x${item.height}px | ${(item.fileSize / 1024).toFixed(1)} KB | OCR: ${item.ocrLanguage}`,
      margin + 46,
      y
    );
    y += 7;

    // Screenshot Preview
    try {
      const dims = await loadImageDimensions(item.imageDataUrl);
      const maxImgW = contentWidth * 0.55;
      const maxImgH = 62;
      const ratio = Math.min(maxImgW / dims.w, maxImgH / dims.h);
      const drawW = Math.max(25, dims.w * ratio);
      const drawH = Math.max(20, dims.h * ratio);

      const imgFormat = item.mimeType.includes('png') ? 'PNG' : 'JPEG';
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, drawW, drawH);
      doc.addImage(item.imageDataUrl, imgFormat, margin, y, drawW, drawH);

      // Right column: Notes & OCR text
      const textColX = margin + drawW + 5;
      const textColW = contentWidth - drawW - 5;
      let textY = y + 4;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('Victim / Incident Note:', textColX, textY);
      textY += 4.5;
      doc.setFont('helvetica', 'normal');
      const noteText = item.note.trim() || '(No manual note attached)';
      const noteLines = doc.splitTextToSize(noteText, textColW).slice(0, 5);
      doc.text(noteLines, textColX, textY);
      textY += noteLines.length * 4 + 4;

      doc.setFont('helvetica', 'bold');
      doc.text('Extracted OCR / Threat Text:', textColX, textY);
      textY += 4.5;
      doc.setFont('helvetica', 'normal');
      // jsPDF standard helvetica does not render Ge'ez glyphs natively; keep ASCII fallback note if non-latin present
      const sanitizedOcr = (item.ocrText || '(No text extracted)')
        .replace(/[^\x20-\x7E\n]/g, '·');
      const ocrLines = doc.splitTextToSize(sanitizedOcr, textColW).slice(0, 7);
      doc.text(ocrLines, textColX, textY);

      y += Math.max(drawH, 60) + 10;
    } catch {
      y += 12;
    }
  }

  doc.save(`Gasha-Evidence-Pack-${generatedAt.slice(0, 10)}.pdf`);
}

export function exportDeepfakeCertificatePdf(cert: DeepfakeCertificateRecord): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Outer border
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, w, h, 'F');

  doc.setDrawColor(56, 189, 248);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, w - 20, h - 20);

  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.4);
  doc.rect(14, 14, w - 28, h - 28);

  // Header
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('GASHA (SHIELD) DIGITAL INTEGRITY AUTHORITY', 22, 30);

  doc.setTextColor(248, 250, 252);
  doc.setFontSize(14);
  doc.text('CRYPTOGRAPHIC TAMPER & NON-CONSENSUAL CONTENT CERTIFICATE', 22, 40);

  // Status Pill
  doc.setFillColor(185, 28, 28);
  doc.roundedRect(22, 48, 138, 11, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10.5);
  doc.text(`STATUS: ${cert.status.toUpperCase()}`, 26, 55.5);

  // Details Block
  let y = 74;
  const rows: [string, string][] = [
    ['Verification ID:', cert.verificationId],
    ['Classification:', cert.category],
    ['Trusted Timestamp (UTC):', cert.timestamp],
    ['Platform / Context:', cert.platformHint || 'Unspecified online distribution'],
    ['Original File Reference:', cert.fileName],
    ['Media SHA-256 Digest:', cert.imageHash],
  ];

  for (const [label, value] of rows) {
    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(label, 22, y);

    doc.setTextColor(241, 245, 249);
    doc.setFont(label.includes('SHA-256') ? 'courier' : 'helvetica', 'normal');
    doc.setFontSize(label.includes('SHA-256') ? 9.5 : 10.5);
    const wrapped = doc.splitTextToSize(value, 145);
    doc.text(wrapped, 76, y);
    y += wrapped.length * 6 + 6;
  }

  // QR Code Box on Right
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(w - 86, 52, 62, 74, 3, 3, 'F');
  doc.addImage(cert.qrDataUrl, 'PNG', w - 81, 57, 52, 52);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('SCAN TO VERIFY', w - 55, 115, { align: 'center' });
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.text(cert.verificationId, w - 55, 121, { align: 'center' });

  // Zero-PII Privacy Footer
  doc.setDrawColor(51, 65, 85);
  doc.line(22, h - 32, w - 22, h - 32);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'ZERO-KNOWLEDGE PRIVACY NOTICE: This certificate proves cryptographic existence and unauthorized status of the hashed media without storing or exposing the victim\'s personal identity or the image itself.',
    22,
    h - 23,
    { maxWidth: w - 44 }
  );

  doc.save(`${cert.verificationId}.pdf`);
}

export async function downloadDeepfakeCertificatePng(
  cert: DeepfakeCertificateRecord
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 880;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borders
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  // Title
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('GASHA (ጋሻ) • CRYPTOGRAPHIC TAMPER-SEAL CERTIFICATE', 84, 125);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Non-Consensual / AI-Manipulated Media Verification Record', 84, 168);

  // Status badge
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(84, 200, 620, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`STATUS: ${cert.status.toUpperCase()}`, 104, 232);

  // Metadata rows
  const fields: [string, string][] = [
    ['VERIFICATION ID', cert.verificationId],
    ['CLASSIFICATION', cert.category],
    ['TRUSTED TIMESTAMP', cert.timestamp],
    ['PLATFORM / CONTEXT', cert.platformHint || 'Online / Messaging Distribution'],
    ['SHA-256 MEDIA DIGEST', cert.imageHash],
  ];

  let y = 310;
  for (const [k, v] of fields) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(k, 84, y);
    ctx.fillStyle = '#f8fafc';
    ctx.font = k.includes('SHA-256')
      ? '18px monospace'
      : '600 21px system-ui, -apple-system, sans-serif';

    if (v.length > 48) {
      ctx.fillText(v.slice(0, 48), 84, y + 30);
      ctx.fillText(v.slice(48), 84, y + 56);
      y += 102;
    } else {
      ctx.fillText(v, 84, y + 32);
      y += 82;
    }
  }

  // QR card
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(980, 200, 320, 390);

  const qrImg = new Image();
  await new Promise<void>((resolve) => {
    qrImg.onload = () => resolve();
    qrImg.onerror = () => resolve();
    qrImg.src = cert.qrDataUrl;
  });
  ctx.drawImage(qrImg, 1005, 220, 270, 270);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN QR TO VERIFY', 1140, 526);
  ctx.font = '16px monospace';
  ctx.fillText(cert.verificationId, 1140, 558);

  // Footer
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(
    'Zero-Knowledge Verification: Confirms unauthorized media SHA-256 hash & timestamp without exposing victim identity.',
    84,
    792
  );

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `${cert.verificationId}.png`;
  link.click();
}
