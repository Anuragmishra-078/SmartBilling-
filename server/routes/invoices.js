const express = require('express');
const Invoice = require('../models/Invoice');
const { protect } = require('../middleware/auth');
const { calculateTotals } = require('../utils/calc');
const { generateNote } = require('../utils/ai');
const { buildInvoicePdf } = require('../utils/pdf');

const router = express.Router();
router.use(protect);

// Reads and cleans the items sent by the client; returns null if anything is invalid
function cleanItems(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const items = raw.map((i) => ({
    name: String(i.name || '').trim(),
    qty: Number(i.qty),
    price: Number(i.price),
  }));
  const valid = items.every(
    (i) => i.name && Number.isFinite(i.qty) && i.qty > 0 && Number.isFinite(i.price) && i.price >= 0
  );
  return valid ? items : null;
}

// Normal users can only touch their own invoices, admins can touch all
const canAccess = (invoice, user) =>
  user.role === 'admin' || invoice.user.toString() === user._id.toString();

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const invoices = await Invoice.find(filter).populate('user', 'name email').sort('-createdAt');
    res.json({ invoices });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { customerName, customerEmail = '', note = '' } = req.body;
    const taxRate = Number(req.body.taxRate) || 0;
    const discount = Number(req.body.discount) || 0;
    const items = cleanItems(req.body.items);

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ message: 'Customer name is required' });
    }
    if (!items) {
      return res.status(400).json({ message: 'Add at least one item with a name, quantity and price' });
    }
    if (taxRate < 0 || taxRate > 100 || discount < 0) {
      return res.status(400).json({ message: 'Tax must be 0-100 and discount cannot be negative' });
    }

    const totals = calculateTotals(items, taxRate, discount);
    const invoice = await Invoice.create({
      user: req.user._id,
      invoiceNumber: `INV-${Date.now().toString().slice(-8)}`,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      items,
      taxRate,
      discount,
      note: note.trim(),
      ...totals,
    });
    res.status(201).json({ invoice });
  } catch (err) {
    next(err);
  }
});

router.post('/ai-note', async (req, res) => {
  try {
    const { customerName } = req.body;
    const items = cleanItems(req.body.items);

    if (!customerName || !items) {
      return res.status(400).json({
        message: 'Enter customer name and valid items first'
      });
    }

    const { total } = calculateTotals(
      items,
      Number(req.body.taxRate) || 0,
      Number(req.body.discount) || 0
    );

    const note = await generateNote({
      customerName,
      items,
      total
    });

    return res.status(200).json({
      success: true,
      note
    });

  } catch (error) {
    console.error("AI Route Error:", error.message);

    return res.status(502).json({
      success: false,
      message: error.message
    });
  }
});


router.get('/:id', async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('user', 'name email');
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!canAccess({ user: invoice.user._id }, req.user)) {
      return res.status(403).json({ message: 'You do not have access to this invoice' });
    }
    res.json({ invoice });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/pdf', async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!canAccess(invoice, req.user)) {
      return res.status(403).json({ message: 'You do not have access to this invoice' });
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    buildInvoicePdf(invoice, res);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!canAccess(invoice, req.user)) {
      return res.status(403).json({ message: 'You do not have access to this invoice' });
    }
    await invoice.deleteOne();
    res.json({ message: 'Invoice deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
