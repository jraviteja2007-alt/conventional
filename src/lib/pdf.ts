import { Quotation, SiteSettings } from '@/types';

function escapePdfText(text: string): string {
  return text
    .replace(/₹/g, 'Rs. ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars = 88): string[] {
  const lines: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const words = rawLine.trim().split(/\s+/);
    let current = '';
    for (const w of words) {
      if (!w) continue;
      if ((current + ' ' + w).trim().length > maxChars) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = (current + ' ' + w).trim();
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

interface PdfLine {
  text: string;
  size?: number;
  bold?: boolean;
  gapBefore?: number;
  rightText?: string;
}

function buildPdfBlob(lines: PdfLine[]): Blob {
  const pageHeight = 842; // A4 pt
  const pageWidth = 595;
  const marginX = 46;
  const topY = 796;
  const bottomY = 52;

  const pages: string[][] = [[]];
  let y = topY;

  for (const line of lines) {
    const size = line.size || 10;
    const lineHeight = size + 5;
    y -= line.gapBefore || 0;

    if (y - lineHeight < bottomY) {
      pages.push([]);
      y = topY;
    }

    const cmds = pages[pages.length - 1];
    const fontRef = line.bold ? '/F2' : '/F1';

    if (line.text === '---RULE---') {
      cmds.push(`0.75 w 0.8 0.8 0.8 RG ${marginX} ${y + 4} m ${pageWidth - marginX} ${y + 4} l S 0 0 0 RG`);
      y -= 10;
      continue;
    }

    cmds.push(`BT ${fontRef} ${size} Tf ${marginX} ${y} Td (${escapePdfText(line.text)}) Tj ET`);

    if (line.rightText) {
      const approxWidth = line.rightText.length * (size * 0.52);
      const rx = Math.max(marginX + 220, pageWidth - marginX - approxWidth);
      cmds.push(`BT ${fontRef} ${size} Tf ${rx} ${y} Td (${escapePdfText(line.rightText)}) Tj ET`);
    }

    y -= lineHeight;
  }

  // Construct PDF objects
  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
  const pageObjIds: number[] = [];
  let nextId = 5;

  const pageEntries: { pageId: number; contentId: number; stream: string }[] = [];
  for (const cmds of pages) {
    const contentStream = cmds.join('\n');
    const pageId = nextId++;
    const contentId = nextId++;
    pageObjIds.push(pageId);
    pageEntries.push({ pageId, contentId, stream: contentStream });
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`
  );
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  for (const entry of pageEntries) {
    objects.push(
      `${entry.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${entry.contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${entry.contentId} 0 obj\n<< /Length ${entry.stream.length} >>\nstream\n${entry.stream}\nendstream\nendobj\n`
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadQuotationPdf(quotation: Quotation, settings?: SiteSettings | null) {
  const brandName = settings?.name || 'AKHEEL EVENTS';
  const brandPos = settings?.brandPositioning || 'Convention Hall & Event Management';
  const phone = settings?.phone || '+91 94402 58592';
  const email = settings?.email || 'bookings@akheelevents.com';
  const address = settings?.address || '';

  const lines: PdfLine[] = [
    { text: brandName.toUpperCase(), size: 18, bold: true, rightText: `QUOTATION: ${quotation.quotationNumber}` },
    { text: brandPos, size: 10, bold: true, rightText: `Status: ${quotation.status}` },
    { text: `Phone: ${phone} | Email: ${email}`, size: 9, rightText: `Valid Till: ${quotation.validTill}` },
  ];

  if (address) {
    lines.push({ text: address, size: 8 });
  }

  lines.push({ text: '---RULE---', gapBefore: 6 });

  lines.push({ text: 'PREPARED FOR:', size: 10, bold: true, gapBefore: 4 });
  lines.push({
    text: `Customer: ${quotation.customerName} (${quotation.customerPhone})`,
    size: 10,
    rightText: `Event Category: ${quotation.eventCategory}`,
  });
  if (quotation.customerEmail || quotation.eventDate) {
    lines.push({
      text: `Email: ${quotation.customerEmail || 'N/A'}`,
      size: 9,
      rightText: `Event Date: ${quotation.eventDate || 'TBD'}`,
    });
  }
  lines.push({
    text: `Location: ${quotation.location || 'To Be Confirmed'}`,
    size: 9,
    rightText: `Estimated Guests: ${quotation.guestCount || 'TBD'}`,
  });
  if (quotation.hallName) {
    lines.push({ text: `Selected Venue Space: ${quotation.hallName}`, size: 9, bold: true });
  }

  lines.push({ text: '---RULE---', gapBefore: 6 });
  lines.push({ text: 'SERVICE-WISE QUOTATION BREAKDOWN', size: 11, bold: true, gapBefore: 4, rightText: 'AMOUNT (INR)' });
  lines.push({ text: '---RULE---', gapBefore: 2 });

  for (const item of quotation.lineItems) {
    lines.push({
      text: `${item.title} [${item.category}] (${item.quantity} x Rs. ${item.unitPrice.toLocaleString('en-IN')})`,
      size: 9,
      rightText: `Rs. ${item.total.toLocaleString('en-IN')}`,
    });
    if (item.notes) {
      lines.push({ text: `   Note: ${item.notes}`, size: 8 });
    }
  }

  if (quotation.additionalCharges.length > 0) {
    lines.push({ text: 'ADDITIONAL CHARGES:', size: 9, bold: true, gapBefore: 6 });
    for (const chg of quotation.additionalCharges) {
      lines.push({
        text: `  - ${chg.label}`,
        size: 9,
        rightText: `Rs. ${chg.amount.toLocaleString('en-IN')}`,
      });
    }
  }

  lines.push({ text: '---RULE---', gapBefore: 6 });
  lines.push({
    text: 'Subtotal',
    size: 10,
    rightText: `Rs. ${quotation.subtotal.toLocaleString('en-IN')}`,
  });

  if (quotation.discountAmount > 0) {
    lines.push({
      text: `Discount${quotation.discountNote ? ` (${quotation.discountNote})` : ''}`,
      size: 9,
      rightText: `- Rs. ${quotation.discountAmount.toLocaleString('en-IN')}`,
    });
  }

  lines.push({
    text: `Taxes / GST (${quotation.taxPercent}%)`,
    size: 9,
    rightText: `Rs. ${quotation.taxAmount.toLocaleString('en-IN')}`,
  });

  lines.push({
    text: 'FINAL ESTIMATED AMOUNT',
    size: 12,
    bold: true,
    gapBefore: 4,
    rightText: `Rs. ${quotation.finalAmount.toLocaleString('en-IN')}`,
  });

  lines.push({ text: '---RULE---', gapBefore: 8 });
  lines.push({ text: 'TERMS & CONDITIONS:', size: 10, bold: true, gapBefore: 2 });
  for (const tLine of wrapText(quotation.termsAndConditions, 90)) {
    lines.push({ text: tLine, size: 8 });
  }

  lines.push({
    text: 'Note: This quotation is an estimate and does not confirm a hall booking or event reservation until formally approved and confirmed.',
    size: 8,
    bold: true,
    gapBefore: 8,
  });

  const blob = buildPdfBlob(lines);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${quotation.quotationNumber}_${quotation.customerName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
