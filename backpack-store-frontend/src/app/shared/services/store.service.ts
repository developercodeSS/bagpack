import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Store {
  id: string;
  name: string;
  type: 'Flagship' | 'Partner Retailer' | 'Online Stockist';
  address: string;
  city: string;
  phone: string;
  hours: string;
  distance: string;
  lat: number;
  lng: number;
  mapX: string;
  mapY: string;
}

@Injectable({ providedIn: 'root' })
export class StoreService {
  private API_URL = environment.apiUrl;


  constructor(private http: HttpClient) {}

  getStores(): Observable<Store[]> {
    return this.http.get<any[]>(`${this.API_URL}/stores`).pipe(
      map(stores => stores.map(s => this.mapDbToStore(s)))
    );
  }

  private mapDbToStore(dbStore: any): Store {
    let type: 'Flagship' | 'Partner Retailer' | 'Online Stockist' = 'Partner Retailer';
    let distance = '0.0 mi';
    let mapX = '50%';
    let mapY = '50%';

    const name = dbStore.name;
    if (name.includes('Mayfair')) {
      type = 'Flagship';
      distance = '0.3 mi';
      mapX = '18%';
      mapY = '38%';
    } else if (name.includes('Notting Hill')) {
      type = 'Partner Retailer';
      distance = '1.1 mi';
      mapX = '36%';
      mapY = '22%';
    } else if (name.includes('Edinburgh')) {
      type = 'Flagship';
      distance = '402 mi';
      mapX = '55%';
      mapY = '18%';
    } else if (name.includes('Green Roots')) {
      type = 'Partner Retailer';
      distance = '119 mi';
      mapX = '28%';
      mapY = '58%';
    } else if (name.includes('Apothecary')) {
      type = 'Partner Retailer';
      distance = '213 mi';
      mapX = '45%';
      mapY = '40%';
    } else if (name.includes('Online')) {
      type = 'Online Stockist';
      distance = 'Online';
      mapX = '75%';
      mapY = '65%';
    }

    return {
      id: dbStore.id,
      name: dbStore.name,
      type: type,
      address: dbStore.address,
      city: dbStore.city,
      phone: dbStore.phone,
      hours: dbStore.hours,
      distance: distance,
      lat: dbStore.lat,
      lng: dbStore.lng,
      mapX: mapX,
      mapY: mapY
    };
  }
}
