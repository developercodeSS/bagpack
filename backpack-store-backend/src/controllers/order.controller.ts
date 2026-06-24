import { Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function checkout(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });

  try {
    // 1. Get user cart and items
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cannot checkout. Shopping cart is empty.' });
    }

    // Validate stock levels before checkout
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          error: `Cannot checkout. Product "${item.product.name}" has only ${item.product.stock} items remaining in stock, but you requested ${item.quantity}.`
        });
      }
    }

    // 2. Calculate values
    const subtotal = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    // Coupon Validation Logic
    const { couponCode } = req.body;
    let couponId: string | null = null;
    let discountApplied = 0.0;

    if (couponCode) {
      const cleanCode = couponCode.toString().trim().toUpperCase();
      const coupon = await prisma.coupon.findUnique({
        where: { code: cleanCode }
      });

      if (!coupon) {
        return res.status(400).json({ error: 'Invalid coupon code.' });
      }
      if (!coupon.isActive) {
        return res.status(400).json({ error: 'This coupon code has been deactivated.' });
      }
      if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
        return res.status(400).json({ error: 'This coupon code has expired.' });
      }
      if (coupon.minAmount && subtotal < coupon.minAmount) {
        return res.status(400).json({
          error: `This coupon requires a minimum subtotal of $${coupon.minAmount.toFixed(2)}. Your current subtotal is $${subtotal.toFixed(2)}.`
        });
      }

      couponId = coupon.id;
      if (coupon.type === 'percentage') {
        discountApplied = subtotal * (coupon.value / 100);
      } else if (coupon.type === 'fixed') {
        discountApplied = coupon.value;
      }
      discountApplied = Math.min(discountApplied, subtotal);
      discountApplied = parseFloat(discountApplied.toFixed(2));
    }

    const discountedSubtotal = subtotal - discountApplied;
    const tax = parseFloat((discountedSubtotal * 0.1).toFixed(2)); // 10% tax on discounted subtotal
    const shipping = discountedSubtotal > 150 ? 0.0 : 15.0; // Free shipping above $150
    const total = parseFloat((discountedSubtotal + tax + shipping).toFixed(2));

    // 3. Complete checkout via a database transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create the main Order record
      const newOrder = await tx.order.create({
        data: {
          userId: req.user!.id,
          subtotal,
          tax,
          shipping,
          total,
          couponId,
          discountApplied,
          status: 'processing',
        },
      });

      // Create Order Items
      const orderItemData = cart.items.map((item) => ({
        orderId: newOrder.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price, // Lock in price at checkout
        color: item.color,
      }));

      await tx.orderItem.createMany({
        data: orderItemData,
      });

      // Decrement the stock counts atomically
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      // Clear the user's cart items
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    // Fetch the newly created order with items and products for the response
    const completedOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        coupon: true,
        items: {
          include: { product: true },
        },
      },
    });

    return res.status(201).json({
      message: 'Order placed successfully.',
      order: completedOrder,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return res.status(500).json({ error: 'An error occurred during checkout.' });
  }
}

export async function getUserOrders(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });

  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(orders);
  } catch (error) {
    console.error('Fetch user orders error:', error);
    return res.status(500).json({ error: 'An error occurred fetching orders.' });
  }
}

export async function getOrderById(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });
  const { id } = req.params;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
        coupon: true,
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    // Only the order owner or an admin can access order details
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access forbidden. You do not own this order.' });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error('Fetch order detail error:', error);
    return res.status(500).json({ error: 'An error occurred fetching order details.' });
  }
}
