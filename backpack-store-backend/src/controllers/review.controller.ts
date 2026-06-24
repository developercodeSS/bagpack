import { Request, Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

/**
 * Fetch all reviews for a specific product
 */
export async function getProductReviews(req: Request, res: Response) {
  const productId = parseInt(req.params.id);

  if (isNaN(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  try {
    const reviews = await prisma.review.findMany({
      where: { productId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json(reviews);
  } catch (error: any) {
    console.error('Error fetching product reviews:', error);
    return res.status(500).json({ error: 'An error occurred fetching reviews.' });
  }
}

/**
 * Create or update a review for a specific product
 */
export async function createOrUpdateReview(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authorized.' });
  }

  const productId = parseInt(req.params.id);
  const { rating, comment } = req.body;

  if (isNaN(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  const numericRating = parseInt(rating);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
  }

  if (!comment || typeof comment !== 'string' || comment.trim() === '') {
    return res.status(400).json({ error: 'Comment must be a non-empty string.' });
  }

  try {
    // 1. Verify that the product actually exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    // 2. Add or update review and recalculate ratings in a database transaction
    const savedReview = await prisma.$transaction(async (tx) => {
      // Upsert the user review for this product
      const review = await tx.review.upsert({
        where: {
          productId_userId: {
            productId,
            userId: req.user!.id,
          },
        },
        update: {
          rating: numericRating,
          comment: comment.trim(),
        },
        create: {
          productId,
          userId: req.user!.id,
          rating: numericRating,
          comment: comment.trim(),
        },
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });

      // Calculate new aggregated values
      const allReviews = await tx.review.findMany({
        where: { productId },
      });

      const totalReviews = allReviews.length;
      const sumRatings = allReviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = totalReviews > 0 ? parseFloat((sumRatings / totalReviews).toFixed(1)) : 5.0;

      // Update cached rating & review count string in the Product table
      await tx.product.update({
        where: { id: productId },
        data: {
          rating: averageRating,
          reviews: totalReviews.toString(),
        },
      });

      return review;
    });

    return res.status(200).json({
      message: 'Review saved successfully.',
      review: savedReview,
    });
  } catch (error: any) {
    console.error('Error saving product review:', error);
    return res.status(500).json({ error: 'An error occurred while saving your review.' });
  }
}

/**
 * Admin: Delete a review and recalculate overall product ratings
 */
export async function deleteReview(req: AuthenticatedRequest, res: Response) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access forbidden. Admins only.' });
  }

  const reviewId = req.params.id;

  try {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    const { productId } = review;

    await prisma.$transaction(async (tx) => {
      // 1. Delete the review record
      await tx.review.delete({
        where: { id: reviewId },
      });

      // 2. Fetch remaining reviews to recalculate averages
      const remainingReviews = await tx.review.findMany({
        where: { productId },
      });

      const totalReviews = remainingReviews.length;
      const sumRatings = remainingReviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = totalReviews > 0 ? parseFloat((sumRatings / totalReviews).toFixed(1)) : 5.0;

      // 3. Update cached rating & review count string in the Product table
      await tx.product.update({
        where: { id: productId },
        data: {
          rating: averageRating,
          reviews: totalReviews.toString(),
        },
      });
    });

    return res.status(200).json({ message: 'Review deleted successfully.' });
  } catch (error: any) {
    console.error('Error deleting review:', error);
    return res.status(500).json({ error: 'An error occurred while deleting the review.' });
  }
}
