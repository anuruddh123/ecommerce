import { db } from '../config/db.js';

export const placeOrder = (req, res) => {
  try {
    const { products, address, paymentMethod, couponCode } = req.body;

    if (!products || !products.length) {
      return res.status(400).json({ success: false, message: 'Cart items are required' });
    }

    if (!address) {
      return res.status(400).json({ success: false, message: 'Shipping address is required' });
    }

    let subtotal = 0;
    const orderProducts = [];

    for (const item of products) {
      const product = db.products.find(p => p._id === item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.name || item.productId}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }

      const itemPrice = product.discountPrice || product.price;
      subtotal += itemPrice * item.quantity;

      orderProducts.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        price: itemPrice,
        image: product.thumbnail || product.images?.[0],
      });

      // Decrement stock
      product.stock = Math.max(0, product.stock - item.quantity);
    }

    let couponDiscount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = db.coupons.find(c => c.code.toLowerCase() === couponCode.toLowerCase() && c.active);
      if (coupon && subtotal >= coupon.minOrderValue) {
        if (coupon.discountType === 'percentage') {
          couponDiscount = Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity);
        } else {
          couponDiscount = Math.min(coupon.discountValue, coupon.maxDiscount || Infinity);
        }
        appliedCoupon = coupon.code;
        coupon.usedCount = (coupon.usedCount || 0) + 1;
      }
    }

    const settings = db.settings;
    const shipping = subtotal >= (settings.freeShippingThreshold || 999) ? 0 : (settings.shippingCharge || 99);
    const tax = Math.round(subtotal * ((settings.taxRate || 18) / 100));
    const total = subtotal - couponDiscount + shipping + tax;

    const orderNumber = `SV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const newOrder = {
      _id: `ord${Date.now()}`,
      orderNumber,
      userId: req.user?._id || 'guest',
      customerName: req.user?.name || address.fullName || 'Valued Customer',
      customerEmail: req.user?.email || address.email || 'customer@example.com',
      products: orderProducts,
      subtotal,
      discount: 0,
      couponDiscount,
      couponCode: appliedCoupon,
      shipping,
      tax,
      total,
      address,
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      orderStatus: 'confirmed',
      trackingNumber: `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`,
      timeline: [
        { status: 'Order Placed', date: new Date().toISOString(), completed: true },
        { status: 'Confirmed', date: new Date().toISOString(), completed: true },
        { status: 'Processing', date: null, completed: false },
        { status: 'Packed', date: null, completed: false },
        { status: 'Shipped', date: null, completed: false },
        { status: 'Out for Delivery', date: null, completed: false },
        { status: 'Delivered', date: null, completed: false },
      ],
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);

    // Update analytics
    db.analytics.totalOrders = (db.analytics.totalOrders || 0) + 1;
    if (newOrder.paymentStatus === 'paid' || newOrder.orderStatus === 'delivered') {
      db.analytics.totalRevenue = (db.analytics.totalRevenue || 0) + total;
    }

    // Add admin notification
    db.notifications.unshift({
      _id: `n${Date.now()}`,
      type: 'order',
      message: `New order #${orderNumber} received for ₹${total.toLocaleString('en-IN')}`,
      read: false,
      createdAt: new Date().toISOString(),
    });

    db.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: newOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyOrders = (req, res) => {
  try {
    const orders = db.orders.filter(o => o.userId === req.user._id);
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderById = (req, res) => {
  try {
    const { id } = req.params;
    const order = db.orders.find(o => o._id === id || o.orderNumber === id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrders = (req, res) => {
  try {
    const { status, search } = req.query;
    let orders = [...db.orders];

    if (status && status !== 'all') {
      orders = orders.filter(o => o.orderStatus?.toLowerCase() === status.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      orders = orders.filter(o =>
        o.orderNumber?.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerEmail?.toLowerCase().includes(q) ||
        o._id?.toLowerCase().includes(q)
      );
    }

    res.status(200).json({ success: true, total: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const DEFAULT_TIMELINE = [
  { status: 'Order Placed', date: null, completed: true },
  { status: 'Confirmed', date: null, completed: true },
  { status: 'Processing', date: null, completed: false },
  { status: 'Packed', date: null, completed: false },
  { status: 'Shipped', date: null, completed: false },
  { status: 'Out for Delivery', date: null, completed: false },
  { status: 'Delivered', date: null, completed: false },
];

export const updateOrderStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const orderIndex = db.orders.findIndex(o => o._id === id || o.orderNumber === id);
    if (orderIndex === -1) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const statusMap = {
      'pending': 0,
      'confirmed': 1,
      'processing': 2,
      'packed': 3,
      'shipped': 4,
      'out-for-delivery': 5,
      'delivered': 6,
      'cancelled': -1,
      'returned': -1,
      'refunded': -1,
    };

    const targetIndex = statusMap[status] !== undefined ? statusMap[status] : 2;
    const baseTimeline = (db.orders[orderIndex].timeline && db.orders[orderIndex].timeline.length > 0)
      ? db.orders[orderIndex].timeline
      : DEFAULT_TIMELINE;

    const timeline = baseTimeline.map((step, i) => {
      const isCompleted = targetIndex >= 0 && i <= targetIndex;
      return {
        ...step,
        completed: isCompleted,
        date: isCompleted ? (step.date || new Date().toISOString()) : null,
      };
    });

    db.orders[orderIndex].orderStatus = status;
    db.orders[orderIndex].timeline = timeline;

    if (['shipped', 'out-for-delivery'].includes(status) && !db.orders[orderIndex].trackingNumber) {
      db.orders[orderIndex].trackingNumber = `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`;
    }

    if (status === 'delivered') {
      db.orders[orderIndex].paymentStatus = 'paid';
    }

    db.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: db.orders[orderIndex],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
