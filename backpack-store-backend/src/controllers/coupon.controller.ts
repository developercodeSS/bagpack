import { Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

/**
 * 1. Admin Coupon CRUD Operations
 */
export async function getAllCoupons(req: AuthenticatedRequest, res: Response) {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(coupons);
  } catch (error) {
    console.error('Fetch all coupons error:', error);
    return res.status(500).json({ error: 'An error occurred fetching coupons list.' });
  }
}

export async function createCoupon(req: AuthenticatedRequest, res: Response) {
  const { code, type, value, minAmount, expiresAt, isActive } = req.body;

  if (!code || !type || value === undefined) {
    return res.status(400).json({ error: 'Coupon code, type, and value are required.' });
  }

  const cleanCode = code.toString().trim().toUpperCase();
  if (type !== 'percentage' && type !== 'fixed') {
    return res.status(400).json({ error: 'Invalid coupon type. Must be either "percentage" or "fixed".' });
  }

  if (isNaN(parseFloat(value)) || parseFloat(value) <= 0) {
    return res.status(400).json({ error: 'Coupon value must be a positive number.' });
  }

  try {
    const existing = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (existing) {
      return res.status(400).json({ error: `Coupon code "${cleanCode}" already exists.` });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: cleanCode,
        type,
        value: parseFloat(value),
        minAmount: minAmount !== undefined && minAmount !== null ? parseFloat(minAmount) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    return res.status(201).json({
      message: 'Coupon created successfully.',
      coupon,
    });
  } catch (error) {
    console.error('Create coupon error:', error);
    return res.status(500).json({ error: 'An error occurred while creating the coupon.' });
  }
}

export async function updateCoupon(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { code, type, value, minAmount, expiresAt, isActive } = req.body;

  try {
    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Coupon not found.' });
    }

    const updateData: any = {};

    if (code !== undefined) {
      const cleanCode = code.toString().trim().toUpperCase();
      if (cleanCode !== existing.code) {
        const taken = await prisma.coupon.findUnique({ where: { code: cleanCode } });
        if (taken) {
          return res.status(400).json({ error: `Coupon code "${cleanCode}" is already in use.` });
        }
      }
      updateData.code = cleanCode;
    }

    if (type !== undefined) {
      if (type !== 'percentage' && type !== 'fixed') {
        return res.status(400).json({ error: 'Invalid coupon type. Must be either "percentage" or "fixed".' });
      }
      updateData.type = type;
    }

    if (value !== undefined) {
      if (isNaN(parseFloat(value)) || parseFloat(value) <= 0) {
        return res.status(400).json({ error: 'Coupon value must be a positive number.' });
      }
      updateData.value = parseFloat(value);
    }

    if (minAmount !== undefined) {
      updateData.minAmount = minAmount !== null ? parseFloat(minAmount) : null;
    }

    if (expiresAt !== undefined) {
      updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }

    if (isActive !== undefined) {
      updateData.isActive = Boolean(isActive);
    }

    const updated = await prisma.coupon.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      message: 'Coupon updated successfully.',
      coupon: updated,
    });
  } catch (error) {
    console.error('Update coupon error:', error);
    return res.status(500).json({ error: 'An error occurred while updating the coupon.' });
  }
}

export async function deleteCoupon(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Coupon not found.' });
    }

    await prisma.coupon.delete({ where: { id } });
    return res.status(200).json({ message: 'Coupon deleted successfully.' });
  } catch (error) {
    console.error('Delete coupon error:', error);
    return res.status(500).json({ error: 'An error occurred while deleting the coupon.' });
  }
}

/**
 * 2. User Coupon Validation Operation
 */
export async function validateCoupon(req: AuthenticatedRequest, res: Response) {
  const { code, subtotal } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Coupon code is required.' });
  }

  if (subtotal === undefined || isNaN(parseFloat(subtotal))) {
    return res.status(400).json({ error: 'Valid subtotal amount is required.' });
  }

  const cleanCode = code.toString().trim().toUpperCase();
  const cartSubtotal = parseFloat(subtotal);

  try {
    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });

    if (!coupon) {
      return res.status(404).json({ error: 'Invalid coupon code. Coupon does not exist.' });
    }

    if (!coupon.isActive) {
      return res.status(400).json({ error: 'This coupon code has been deactivated.' });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: 'This coupon code has expired.' });
    }

    if (coupon.minAmount && cartSubtotal < coupon.minAmount) {
      return res.status(400).json({
        error: `This coupon requires a minimum subtotal of $${coupon.minAmount.toFixed(2)}. Your current subtotal is $${cartSubtotal.toFixed(2)}.`
      });
    }

    // Calculate discount amount
    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = cartSubtotal * (coupon.value / 100);
    } else if (coupon.type === 'fixed') {
      discount = coupon.value;
    }

    // Discount cannot exceed the subtotal amount
    discount = Math.min(discount, cartSubtotal);
    discount = parseFloat(discount.toFixed(2));

    return res.status(200).json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
      },
      discount,
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    return res.status(500).json({ error: 'An error occurred during coupon validation.' });
  }
}
