import { Request, Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

// 1. GET all categories with subcategories
export async function getCategories(req: Request, res: Response) {
  try {
    const categories = await prisma.category.findMany({
      include: {
        subcategories: true
      },
      orderBy: { name: 'asc' }
    });
    return res.status(200).json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ error: 'An error occurred fetching categories.' });
  }
}

// 2. POST create category
export async function createCategory(req: AuthenticatedRequest, res: Response) {
  const { name, img } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  try {
    const existing = await prisma.category.findUnique({ where: { name: name.trim() } });
    if (existing) {
      return res.status(400).json({ error: 'Category name already exists.' });
    }

    const newCategory = await prisma.category.create({
      data: {
        name: name.trim(),
        img: img ? img.trim() : null
      }
    });

    return res.status(201).json(newCategory);
  } catch (error) {
    console.error('Create category error:', error);
    return res.status(500).json({ error: 'An error occurred creating category.' });
  }
}

// 3. PUT update category name
export async function updateCategory(req: AuthenticatedRequest, res: Response) {
  const id = parseInt(req.params.id);
  const { name, img } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid Category ID.' });
  }
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  try {
    const existing = await prisma.category.findUnique({ where: { name: name.trim() } });
    if (existing && existing.id !== id) {
      return res.status(400).json({ error: 'Another category already has this name.' });
    }

    const oldCategory = await prisma.category.findUnique({ where: { id } });
    if (!oldCategory) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name.trim(),
        img: img ? img.trim() : null
      }
    });

    // Also update any products that are using the old category name in their string 'category' field for compatibility
    await prisma.product.updateMany({
      where: { categoryId: id },
      data: { category: name.trim() }
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Update category error:', error);
    return res.status(500).json({ error: 'An error occurred updating category.' });
  }
}

// 4. DELETE category
export async function deleteCategory(req: AuthenticatedRequest, res: Response) {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid Category ID.' });
  }

  try {
    // Delete the category (Cascade deletes subcategories in SQL/Prisma cascade relation)
    await prisma.category.delete({
      where: { id }
    });
    return res.status(200).json({ message: 'Category deleted successfully.' });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(500).json({ error: 'An error occurred deleting category.' });
  }
}

// 5. POST create subcategory
export async function createSubcategory(req: AuthenticatedRequest, res: Response) {
  const { name, categoryId } = req.body;
  const catId = parseInt(categoryId);

  if (!name || !name.trim() || isNaN(catId)) {
    return res.status(400).json({ error: 'Subcategory name and valid categoryId are required.' });
  }

  try {
    const category = await prisma.category.findUnique({ where: { id: catId } });
    if (!category) {
      return res.status(404).json({ error: 'Parent Category not found.' });
    }

    const existing = await prisma.subcategory.findFirst({
      where: {
        name: name.trim(),
        categoryId: catId
      }
    });
    if (existing) {
      return res.status(400).json({ error: 'Subcategory name already exists under this category.' });
    }

    const newSubcat = await prisma.subcategory.create({
      data: {
        name: name.trim(),
        categoryId: catId
      }
    });

    return res.status(201).json(newSubcat);
  } catch (error) {
    console.error('Create subcategory error:', error);
    return res.status(500).json({ error: 'An error occurred creating subcategory.' });
  }
}

// 6. PUT update subcategory name
export async function updateSubcategory(req: AuthenticatedRequest, res: Response) {
  const id = parseInt(req.params.id);
  const { name } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid Subcategory ID.' });
  }
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Subcategory name is required.' });
  }

  try {
    const subcat = await prisma.subcategory.findUnique({ where: { id } });
    if (!subcat) {
      return res.status(404).json({ error: 'Subcategory not found.' });
    }

    const existing = await prisma.subcategory.findFirst({
      where: {
        name: name.trim(),
        categoryId: subcat.categoryId,
        id: { not: id }
      }
    });
    if (existing) {
      return res.status(400).json({ error: 'Another subcategory under the same parent has this name.' });
    }

    const updated = await prisma.subcategory.update({
      where: { id },
      data: { name: name.trim() }
    });

    // Also update any products using this subcategory name string for compatibility
    await prisma.product.updateMany({
      where: { subcategoryId: id },
      data: { subcategory: name.trim() }
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Update subcategory error:', error);
    return res.status(500).json({ error: 'An error occurred updating subcategory.' });
  }
}

// 7. DELETE subcategory
export async function deleteSubcategory(req: AuthenticatedRequest, res: Response) {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid Subcategory ID.' });
  }

  try {
    await prisma.subcategory.delete({ where: { id } });
    return res.status(200).json({ message: 'Subcategory deleted successfully.' });
  } catch (error) {
    console.error('Delete subcategory error:', error);
    return res.status(500).json({ error: 'An error occurred deleting subcategory.' });
  }
}
