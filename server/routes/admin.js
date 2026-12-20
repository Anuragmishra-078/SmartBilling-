
const express = require('express');
const User = require('../models/User');
const Invoice = require('../models/Invoice');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect, allowRoles('admin'));

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id }
    })
      .select('-password')
      .sort('-createdAt');

    const counts = await Invoice.aggregate([
      {
        $group: {
          _id: '$user',
          count: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      }
    ]);

    const byUser = Object.fromEntries(
      counts.map((c) => [c._id.toString(), c])
    );

    res.json({
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        profilePicture: u.profilePicture || '',
        createdAt: u.createdAt,
        invoiceCount: byUser[u._id.toString()]?.count || 0,
        revenue: byUser[u._id.toString()]?.revenue || 0
      }))
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
