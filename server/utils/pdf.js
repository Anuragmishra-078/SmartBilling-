const PDFDocument = require('pdfkit');

const money = (n) =>
  'Rs. ' +
  Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function buildInvoicePdf(invoice, stream) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(stream);

  const ink = '#1B2430';
  const muted = '#5B6675';
  const line = '#D3D9E0';

  // Header
  doc.font('Helvetica-Bold').fontSize(24).fillColor(ink).text('INVOICE', 50, 50);
  doc.font('Helvetica').fontSize(10).fillColor(muted);
  doc.text(`No. ${invoice.invoiceNumber}`, 50, 82);
  doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}`, 50, 96);

  doc.font('Helvetica-Bold').fontSize(10).fillColor(muted).text('Billed to', 350, 52);
  doc.font('Helvetica-Bold').fontSize(12).fillColor(ink).text(invoice.customerName, 350, 68, { width: 195 });
  if (invoice.customerEmail) {
    doc.font('Helvetica').fontSize(10).fillColor(muted).text(invoice.customerEmail, 350, doc.y + 2, { width: 195 });
  }

  // Table header
  let y = 140;
  doc.moveTo(50, y).lineTo(545, y).strokeColor(ink).lineWidth(1).stroke();
  y += 8;
  doc.font('Helvetica-Bold').fontSize(10).fillColor(ink);
  doc.text('Item', 50, y, { width: 270 });
  doc.text('Qty', 330, y, { width: 50, align: 'right' });
  doc.text('Price', 390, y, { width: 80, align: 'right' });
  doc.text('Amount', 480, y, { width: 65, align: 'right' });
  y += 20;
  doc.moveTo(50, y).lineTo(545, y).strokeColor(line).lineWidth(0.5).stroke();
  y += 8;

  // Rows
  doc.font('Helvetica').fontSize(10).fillColor(ink);
  invoice.items.forEach((item) => {
    const nameHeight = doc.heightOfString(item.name, { width: 270 });
    const rowHeight = Math.max(18, nameHeight + 6);
    if (y + rowHeight > 740) {
      doc.addPage();
      y = 50;
    }
    doc.text(item.name, 50, y, { width: 270 });
    doc.text(String(item.qty), 330, y, { width: 50, align: 'right' });
    doc.text(money(item.price), 390, y, { width: 80, align: 'right' });
    doc.text(money(item.qty * item.price), 480, y, { width: 65, align: 'right' });
    y += rowHeight;
    doc.moveTo(50, y - 2).lineTo(545, y - 2).strokeColor(line).lineWidth(0.5).stroke();
  });

  // Totals
  if (y + 110 > 760) {
    doc.addPage();
    y = 50;
  }
  y += 14;
  const totalRow = (label, value, bold) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 12 : 10).fillColor(ink);
    doc.text(label, 340, y, { width: 110 });
    doc.text(value, 450, y, { width: 95, align: 'right' });
    y += bold ? 22 : 18;
  };
  totalRow('Subtotal', money(invoice.subtotal));
  if (invoice.discount > 0) totalRow('Discount', '- ' + money(invoice.discount));
  totalRow(`Tax (${invoice.taxRate}%)`, money(invoice.taxAmount));
  doc.moveTo(340, y - 2).lineTo(545, y - 2).strokeColor(ink).lineWidth(1).stroke();
  y += 6;
  totalRow('Total', money(invoice.total), true);

  // Note
  if (invoice.note) {
    y += 20;
    if (y + 80 > 780) {
      doc.addPage();
      y = 50;
    }
    doc.font('Helvetica-Bold').fontSize(10).fillColor(muted).text('Note', 50, y);
    doc.font('Helvetica').fontSize(10).fillColor(ink).text(invoice.note, 50, y + 16, { width: 495 });
  }

  doc.end();
}

module.exports = { buildInvoicePdf };
