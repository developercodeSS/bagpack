import { Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getUserAddresses(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json(addresses);
  } catch (error: any) {
    console.error('Error fetching user addresses:', error);
    return res.status(500).json({ error: 'An error occurred while fetching addresses.' });
  }
}

export async function createAddress(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const { label, street, city, state, zip, country, default: isDefault } = req.body;

  if (!label || !street || !city || !state || !zip || !country) {
    return res.status(400).json({ error: 'All address fields (label, street, city, state, zip, country) are required.' });
  }

  try {
    // If setting as default, unset previous default addresses
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { default: false }
      });
    }

    // Check if this is the user's first address, if so make it default
    const count = await prisma.address.count({ where: { userId: req.user.id } });
    const setAsDefault = count === 0 ? true : Boolean(isDefault);

    const address = await prisma.address.create({
      data: {
        userId: req.user.id,
        label,
        street,
        city,
        state,
        zip,
        country,
        default: setAsDefault
      }
    });

    return res.status(201).json({
      message: 'Address saved successfully.',
      address
    });
  } catch (error: any) {
    console.error('Error creating address:', error);
    return res.status(500).json({ error: 'An error occurred while saving the address.' });
  }
}

export async function updateAddress(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const { id } = req.params;
  const { label, street, city, state, zip, country, default: isDefault } = req.body;

  try {
    const existing = await prisma.address.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Address not found or unauthorized.' });
    }

    // If setting as default, unset others first
    if (isDefault && !existing.default) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { default: false }
      });
    }

    const updated = await prisma.address.update({
      where: { id },
      data: {
        label,
        street,
        city,
        state,
        zip,
        country,
        default: isDefault !== undefined ? Boolean(isDefault) : undefined
      }
    });

    return res.status(200).json({
      message: 'Address updated successfully.',
      address: updated
    });
  } catch (error: any) {
    console.error('Error updating address:', error);
    return res.status(500).json({ error: 'An error occurred while updating the address.' });
  }
}

export async function deleteAddress(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const { id } = req.params;

  try {
    const existing = await prisma.address.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Address not found or unauthorized.' });
    }

    await prisma.address.delete({
      where: { id }
    });

    // If we deleted the default address, promote another address to default if exists
    if (existing.default) {
      const another = await prisma.address.findFirst({
        where: { userId: req.user.id }
      });
      if (another) {
        await prisma.address.update({
          where: { id: another.id },
          data: { default: true }
        });
      }
    }

    return res.status(200).json({
      message: 'Address deleted successfully.'
    });
  } catch (error: any) {
    console.error('Error deleting address:', error);
    return res.status(500).json({ error: 'An error occurred while deleting the address.' });
  }
}
