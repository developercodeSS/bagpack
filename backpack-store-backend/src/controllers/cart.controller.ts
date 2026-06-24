import { Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getCart(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });

  try {
    // 1. Find user cart, create if doesn't exist
    let cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: req.user.id },
        include: {
          items: {
            include: { product: true },
          },
        },
      });
    }

    // 2. Format database records to match the frontend CartItem type exactly
    // In frontend: id = product_id
    const formattedItems = cart.items.map((item) => ({
      cartItemId: item.id, // Database record ID
      id: item.productId,   // Matches the frontend CartItem.id
      name: item.product.name,
      img: item.product.img,
      price: item.product.price,
      original: item.product.original,
      quantity: item.quantity,
      color: item.color,
    }));

    return res.status(200).json(formattedItems);
  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({ error: 'An error occurred fetching the cart.' });
  }
}

export async function addToCart(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });
  const { productId, color } = req.body;

  if (!productId || !color) {
    return res.status(400).json({ error: 'Product ID and color are required.' });
  }

  try {
    // 1. Ensure user has a cart
    let cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: req.user.id } });
    }

    // 2. Verify product exists
    const product = await prisma.product.findUnique({ where: { id: parseInt(productId) } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    // 3. Check if product with the SAME color is already in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: product.id,
        color: color.toString(),
      },
    });

    if (existingItem) {
      // Increment quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + 1 },
      });
      return res.status(200).json({ message: 'Quantity updated.', item: updatedItem });
    } else {
      // Create new cart item
      const newItem = await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          quantity: 1,
          color: color.toString(),
        },
      });
      return res.status(201).json({ message: 'Added to cart.', item: newItem });
    }
  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({ error: 'An error occurred adding to the cart.' });
  }
}

export async function updateCartItemQuantity(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });
  const { productId, quantity } = req.body;

  if (productId === undefined || quantity === undefined) {
    return res.status(400).json({ error: 'Product ID and quantity are required.' });
  }

  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found.' });
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: parseInt(productId),
      },
    });

    if (!item) {
      return res.status(404).json({ error: 'Item not found in cart.' });
    }

    if (quantity < 1) {
      // Remove item
      await prisma.cartItem.delete({ where: { id: item.id } });
      return res.status(200).json({ message: 'Item removed from cart.' });
    }

    const updated = await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: parseInt(quantity) },
    });

    return res.status(200).json({ message: 'Quantity updated.', item: updated });
  } catch (error) {
    console.error('Update quantity error:', error);
    return res.status(500).json({ error: 'An error occurred updating the quantity.' });
  }
}

export async function removeFromCart(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });
  const productId = parseInt(req.params.productId);

  if (isNaN(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found.' });
    }

    // Delete all cart items matching this product in user's cart
    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
        productId,
      },
    });

    return res.status(200).json({ message: 'Product removed from cart.' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    return res.status(500).json({ error: 'An error occurred removing from cart.' });
  }
}

export async function clearCart(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });

  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found.' });
    }

    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    return res.status(200).json({ message: 'Cart cleared successfully.' });
  } catch (error) {
    console.error('Clear cart error:', error);
    return res.status(500).json({ error: 'An error occurred clearing the cart.' });
  }
}
