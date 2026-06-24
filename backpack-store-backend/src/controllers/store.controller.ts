import { Request, Response } from 'express';
import prisma from '../services/db.js';

export async function getAllStores(req: Request, res: Response) {
  try {
    const dbStores = await prisma.store.findMany();

    // Map database records to enrich them with SVG coordinates and labels for frontend compatibility
    const enrichedStores = dbStores.map((store) => {
      let type: 'Flagship' | 'Partner Retailer' | 'Online Stockist' = 'Partner Retailer';
      let distance = '0.0 mi';
      let mapX = '0%';
      let mapY = '0%';

      if (store.name.includes('Mayfair')) {
        type = 'Flagship';
        distance = '0.3 mi';
        mapX = '18%';
        mapY = '38%';
      } else if (store.name.includes('Notting Hill')) {
        type = 'Partner Retailer';
        distance = '1.1 mi';
        mapX = '36%';
        mapY = '22%';
      } else if (store.name.includes('Edinburgh')) {
        type = 'Flagship';
        distance = '402 mi';
        mapX = '55%';
        mapY = '18%';
      } else if (store.name.includes('Green Roots')) {
        type = 'Partner Retailer';
        distance = '119 mi';
        mapX = '28%';
        mapY = '58%';
      } else if (store.name.includes('Apothecary')) {
        type = 'Partner Retailer';
        distance = '213 mi';
        mapX = '45%';
        mapY = '40%';
      } else if (store.name.includes('Online') || store.name.includes('NatureShelf')) {
        type = 'Online Stockist';
        distance = 'Online';
        mapX = '75%';
        mapY = '65%';
      }

      return {
        id: store.id,
        name: store.name,
        type,
        address: store.address,
        city: store.city,
        phone: store.phone,
        hours: store.hours,
        distance,
        lat: store.lat,
        lng: store.lng,
        mapX,
        mapY,
      };
    });

    return res.status(200).json(enrichedStores);
  } catch (error) {
    console.error('Fetch stores error:', error);
    return res.status(500).json({ error: 'An error occurred fetching physical stores.' });
  }
}
