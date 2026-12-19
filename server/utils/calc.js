const round = (n) => Math.round(n * 100) / 100;

// Totals are always calculated on the server so the client cannot tamper with them
function calculateTotals(items, taxRate = 0, discount = 0) {
  const subtotal = round(items.reduce((sum, i) => sum + i.qty * i.price, 0));
  const taxable = Math.max(subtotal - discount, 0);
  const taxAmount = round((taxable * taxRate) / 100);
  const total = round(taxable + taxAmount);
  return { subtotal, taxAmount, total };
}

module.exports = { calculateTotals };
