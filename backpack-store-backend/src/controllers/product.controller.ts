import { Request, Response } from 'express';
import prisma from '../services/db.js';

/**
 * Utility to format product database row into clean array types matching the frontend
 */
function formatProduct(product: any) {
  return {
    ...product,
    dots: product.dots ? product.dots.split(',') : [],
    images: product.images ? product.images.split(',') : [],
    specifications: product.specifications ? product.specifications.split(',') : [],
    features: product.features ? product.features.split(',') : [],
  };
}

export async function getAllProducts(req: Request, res: Response) {
  const { category, color, minPrice, maxPrice, minRating, sortBy } = req.query;

  try {
    // 1. Build dynamic where clause
    const where: any = {};

    if (category && category !== 'all') {
      // Handles case-insensitive matches (e.g. travel matches Travel)
      where.category = {
        equals: category.toString().charAt(0).toUpperCase() + category.toString().slice(1).toLowerCase(),
      };
    }

    if (color) {
      where.color = {
        equals: color.toString().toLowerCase(),
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) {
        where.price.gte = parseFloat(minPrice.toString());
      }
      if (maxPrice) {
        where.price.lte = parseFloat(maxPrice.toString());
      }
    }

    if (minRating) {
      where.rating = {
        gte: parseFloat(minRating.toString()),
      };
    }

    // 2. Build order by clause
    let orderBy: any = {};
    if (sortBy === 'price-low') {
      orderBy = { price: 'asc' };
    } else if (sortBy === 'price-high') {
      orderBy = { price: 'desc' };
    } else if (sortBy === 'rating') {
      orderBy = { rating: 'desc' };
    } else {
      // 'popular' default - order by rating desc then reviews count (if it were numeric)
      orderBy = [
        { rating: 'desc' },
        { id: 'asc' }
      ];
    }

    // Fetch products
    const dbProducts = await prisma.product.findMany({
      where,
      orderBy,
    });

    // Format products (convert comma-separated DB strings to arrays for frontend)
    const formattedProducts = dbProducts.map(formatProduct);

    return res.status(200).json(formattedProducts);
  } catch (error) {
    console.error('Fetch products error:', error);
    return res.status(500).json({ error: 'An error occurred fetching products.' });
  }
}

export async function getProductById(req: Request, res: Response) {
  const productId = parseInt(req.params.id);

  if (isNaN(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    return res.status(200).json(formatProduct(product));
  } catch (error) {
    console.error('Fetch product detail error:', error);
    return res.status(500).json({ error: 'An error occurred fetching product details.' });
  }
}
