import { db } from '../config/db.js';

export const getAnalytics = (req, res) => {
  try {
    const paidOrders = db.orders.filter(o => o.paymentStatus === 'paid' || o.orderStatus === 'delivered');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = db.orders.length;
    const totalCustomers = db.users.filter(u => u.role === 'user').length;
    const averageOrderValue = paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;
    const pendingOrders = db.orders.filter(o => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled').length;

    res.status(200).json({
      success: true,
      data: {
        ...db.analytics,
        totalRevenue,
        totalOrders,
        totalCustomers,
        averageOrderValue,
        pendingOrders,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getNotifications = (req, res) => {
  try {
    res.status(200).json({ success: true, data: db.notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markNotificationRead = (req, res) => {
  try {
    const { id } = req.params;
    if (id === 'all') {
      db.notifications.forEach(n => { n.read = true; });
    } else {
      const notif = db.notifications.find(n => n._id === id);
      if (notif) notif.read = true;
    }
    db.save();
    res.status(200).json({ success: true, message: 'Notification(s) marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
