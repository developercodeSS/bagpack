import { Response } from 'express';
import prisma from '../services/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

/**
 * 1. User Administration
 */
export async function getAllUsers(req: AuthenticatedRequest, res: Response) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        dob: true,
        orderUpdates: true,
        promotions: true,
        restocks: true,
        newsletter: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(users);
  } catch (error) {
    console.error('Admin fetch users error:', error);
    return res.status(500).json({ error: 'An error occurred fetching users list.' });
  }
}

export async function createUser(req: AuthenticatedRequest, res: Response) {
  const {
    name,
    email,
    password,
    role,
    phone,
    dob,
    orderUpdates,
    promotions,
    restocks,
    newsletter,
  } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  try {
    // Check if email already registered
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and their shopping cart inside a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: role || 'user',
          phone: phone || null,
          dob: dob || null,
          orderUpdates: orderUpdates !== undefined ? Boolean(orderUpdates) : true,
          promotions: promotions !== undefined ? Boolean(promotions) : false,
          restocks: restocks !== undefined ? Boolean(restocks) : true,
          newsletter: newsletter !== undefined ? Boolean(newsletter) : false,
        },
      });

      await tx.cart.create({
        data: {
          userId: user.id,
        },
      });

      return user;
    });

    return res.status(201).json({
      message: 'User created successfully.',
      user: {
        id: result.id,
        name: result.name,
        email: result.email,
        role: result.role,
        phone: result.phone,
        dob: result.dob,
        orderUpdates: result.orderUpdates,
        promotions: result.promotions,
        restocks: result.restocks,
        newsletter: result.newsletter,
        createdAt: result.createdAt,
      },
    });
  } catch (error: any) {
    console.error('Admin create user error:', error);
    return res.status(500).json({ error: 'An error occurred while creating the user.' });
  }
}

export async function updateUser(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const {
    name,
    email,
    password,
    role,
    phone,
    dob,
    orderUpdates,
    promotions,
    restocks,
    newsletter,
  } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // If email is changing, make sure it is not taken
    if (email && email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        return res.status(400).json({ error: 'Email is already in use by another user.' });
      }
    }

    const updateData: any = {
      name: name !== undefined ? name : undefined,
      email: email !== undefined ? email : undefined,
      role: role !== undefined ? role : undefined,
      phone: phone !== undefined ? phone : undefined,
      dob: dob !== undefined ? dob : undefined,
      orderUpdates: orderUpdates !== undefined ? Boolean(orderUpdates) : undefined,
      promotions: promotions !== undefined ? Boolean(promotions) : undefined,
      restocks: restocks !== undefined ? Boolean(restocks) : undefined,
      newsletter: newsletter !== undefined ? Boolean(newsletter) : undefined,
    };

    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        dob: true,
        orderUpdates: true,
        promotions: true,
        restocks: true,
        newsletter: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({ message: 'User updated successfully.', user: updated });
  } catch (error: any) {
    console.error('Admin update user error:', error);
    return res.status(500).json({ error: 'An error occurred while updating the user.' });
  }
}

export async function deleteUser(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Don't let an admin delete themselves (if they are logged in)
    if (req.user && req.user.id === id) {
      return res.status(400).json({ error: 'Self-deletion is prohibited. You cannot delete your own account.' });
    }

    await prisma.user.delete({ where: { id } });
    return res.status(200).json({ message: 'User deleted successfully.' });
  } catch (error: any) {
    console.error('Admin delete user error:', error);
    return res.status(500).json({ error: 'An error occurred while deleting the user.' });
  }
}

export async function updateUserRole(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { role } = req.body;

  if (role !== 'user' && role !== 'admin') {
    return res.status(400).json({ error: 'Invalid role. Must be either "user" or "admin".' });
  }

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });
    return res.status(200).json({ message: 'User role updated successfully.', user: updated });
  } catch (error) {
    console.error('Admin update role error:', error);
    return res.status(500).json({ error: 'An error occurred updating user role.' });
  }
}

/**
 * 2. Order Audits & Status Management
 */
export async function getAllOrders(req: AuthenticatedRequest, res: Response) {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        coupon: true,
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(orders);
  } catch (error) {
    console.error('Admin fetch orders error:', error);
    return res.status(500).json({ error: 'An error occurred fetching all orders.' });
  }
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Order status is required.' });
  }

  const targetStatus = status.toString().toLowerCase();

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const isTransitioningToCancelled = targetStatus === 'cancelled' && order.status !== 'cancelled';

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: { status: targetStatus },
        include: {
          items: { include: { product: true } },
        },
      });

      if (isTransitioningToCancelled) {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }
      }

      return updatedOrder;
    });

    return res.status(200).json({ message: 'Order status updated successfully.', order: updated });
  } catch (error) {
    console.error('Admin update order status error:', error);
    return res.status(500).json({ error: 'An error occurred updating order status.' });
  }
}

/**
 * 3. Products Inventory CRUD
 */
export async function createProduct(req: AuthenticatedRequest, res: Response) {
  const {
    name,
    category,
    subcategory,
    categoryId,
    subcategoryId,
    color,
    img,
    price,
    original,
    dots,           // Array or Comma-separated string
    images,         // Array or Comma-separated string
    description,
    specifications, // Array or Comma-separated string
    features,       // Array or Comma-separated string
    stock,          // Core stock value
  } = req.body;

  if (!name || !category || !color || !img || price === undefined || original === undefined) {
    return res.status(400).json({ error: 'Core product details (name, category, color, img, price, original) are required.' });
  }

  try {
    // Utility to ensure arrays are stored as comma-separated strings in Prisma SQL
    const formatField = (field: any) => {
      if (Array.isArray(field)) return field.join(',');
      return field ? field.toString() : '';
    };

    let dbCategoryId: number | null = null;
    let categoryName = category || '';

    if (categoryId) {
      dbCategoryId = parseInt(categoryId);
      const cat = await prisma.category.findUnique({ where: { id: dbCategoryId } });
      if (cat) {
        categoryName = cat.name;
      }
    } else if (category && category.trim()) {
      const existingCat = await prisma.category.findUnique({ where: { name: category.trim() } });
      if (existingCat) {
        dbCategoryId = existingCat.id;
      } else {
        const newCat = await prisma.category.create({ data: { name: category.trim() } });
        dbCategoryId = newCat.id;
      }
    }

    let dbSubcategoryId: number | null = null;
    let subcategoryName = subcategory || null;

    if (subcategoryId) {
      dbSubcategoryId = parseInt(subcategoryId);
      const sub = await prisma.subcategory.findUnique({ where: { id: dbSubcategoryId } });
      if (sub) {
        subcategoryName = sub.name;
      }
    } else if (subcategory && subcategory.trim() && dbCategoryId) {
      const existingSub = await prisma.subcategory.findFirst({
        where: { name: subcategory.trim(), categoryId: dbCategoryId }
      });
      if (existingSub) {
        dbSubcategoryId = existingSub.id;
      } else {
        const newSub = await prisma.subcategory.create({
          data: { name: subcategory.trim(), categoryId: dbCategoryId }
        });
        dbSubcategoryId = newSub.id;
      }
    }

    const newProduct = await prisma.product.create({
      data: {
        name,
        category: categoryName,
        subcategory: subcategoryName,
        categoryId: dbCategoryId,
        subcategoryId: dbSubcategoryId,
        color: color.toString().toLowerCase(),
        img,
        price: parseFloat(price),
        original: parseFloat(original),
        stock: stock !== undefined ? parseInt(stock) : 50,
        rating: 5.0, // New products default
        reviews: '0',
        dots: formatField(dots),
        images: formatField(images || img), // Fallback gallery to main image
        description: description || 'A premium custom backpack.',
        specifications: formatField(specifications || 'Material: Premium blend'),
        features: formatField(features || 'Ergonomic design'),
      },
    });

    return res.status(201).json({
      message: 'Product created successfully.',
      product: newProduct,
    });
  } catch (error) {
    console.error('Admin create product error:', error);
    return res.status(500).json({ error: 'An error occurred creating the product.' });
  }
}

export async function updateProduct(req: AuthenticatedRequest, res: Response) {
  const productId = parseInt(req.params.id);
  if (isNaN(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  const {
    name,
    category,
    subcategory,
    categoryId,
    subcategoryId,
    color,
    img,
    price,
    original,
    rating,
    reviews,
    dots,
    images,
    description,
    specifications,
    features,
    stock,
  } = req.body;

  try {
    const existing = await prisma.product.findUnique({ where: { id: productId } });
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const formatField = (field: any) => {
      if (Array.isArray(field)) return field.join(',');
      return field !== undefined ? field.toString() : undefined;
    };

    let dbCategoryId: number | null | undefined = undefined;
    let categoryName: string | undefined = undefined;

    if (categoryId !== undefined) {
      if (categoryId === null) {
        dbCategoryId = null;
        categoryName = '';
      } else {
        dbCategoryId = parseInt(categoryId);
        const cat = await prisma.category.findUnique({ where: { id: dbCategoryId } });
        if (cat) {
          categoryName = cat.name;
        }
      }
    } else if (category !== undefined) {
      if (category === '') {
        dbCategoryId = null;
        categoryName = '';
      } else {
        const existingCat = await prisma.category.findUnique({ where: { name: category.trim() } });
        if (existingCat) {
          dbCategoryId = existingCat.id;
          categoryName = existingCat.name;
        } else {
          const newCat = await prisma.category.create({ data: { name: category.trim() } });
          dbCategoryId = newCat.id;
          categoryName = newCat.name;
        }
      }
    }

    let dbSubcategoryId: number | null | undefined = undefined;
    let subcategoryName: string | null | undefined = undefined;

    const resolvedCatId = dbCategoryId !== undefined ? dbCategoryId : existing.categoryId;

    if (subcategoryId !== undefined) {
      if (subcategoryId === null) {
        dbSubcategoryId = null;
        subcategoryName = null;
      } else {
        dbSubcategoryId = parseInt(subcategoryId);
        const sub = await prisma.subcategory.findUnique({ where: { id: dbSubcategoryId } });
        if (sub) {
          subcategoryName = sub.name;
        }
      }
    } else if (subcategory !== undefined) {
      if (subcategory === '' || subcategory === null) {
        dbSubcategoryId = null;
        subcategoryName = null;
      } else if (resolvedCatId) {
        const existingSub = await prisma.subcategory.findFirst({
          where: { name: subcategory.trim(), categoryId: resolvedCatId }
        });
        if (existingSub) {
          dbSubcategoryId = existingSub.id;
          subcategoryName = existingSub.name;
        } else {
          const newSub = await prisma.subcategory.create({
            data: { name: subcategory.trim(), categoryId: resolvedCatId }
          });
          dbSubcategoryId = newSub.id;
          subcategoryName = newSub.name;
        }
      }
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        name: name || undefined,
        category: categoryName !== undefined ? categoryName : undefined,
        subcategory: subcategoryName !== undefined ? subcategoryName : undefined,
        categoryId: dbCategoryId !== undefined ? dbCategoryId : undefined,
        subcategoryId: dbSubcategoryId !== undefined ? dbSubcategoryId : undefined,
        color: color ? color.toString().toLowerCase() : undefined,
        img: img || undefined,
        price: price !== undefined ? parseFloat(price) : undefined,
        original: original !== undefined ? parseFloat(original) : undefined,
        stock: stock !== undefined ? parseInt(stock) : undefined,
        rating: rating !== undefined ? parseFloat(rating) : undefined,
        reviews: reviews || undefined,
        dots: formatField(dots),
        images: formatField(images),
        description: description || undefined,
        specifications: formatField(specifications),
        features: formatField(features),
      },
    });

    return res.status(200).json({ message: 'Product updated successfully.', product: updated });
  } catch (error) {
    console.error('Admin update product error:', error);
    return res.status(500).json({ error: 'An error occurred updating the product.' });
  }
}

export async function deleteProduct(req: AuthenticatedRequest, res: Response) {
  const productId = parseInt(req.params.id);
  if (isNaN(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  try {
    const existing = await prisma.product.findUnique({ where: { id: productId } });
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    await prisma.product.delete({ where: { id: productId } });
    return res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Admin delete product error:', error);
    return res.status(500).json({ error: 'An error occurred deleting the product.' });
  }
}
