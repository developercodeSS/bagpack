import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface CartItem {
  cartItemId?: string; // DB ID (if logged in)
  id: number;          // Product ID
  name: string;
  img: string;
  price: number;
  original: number;
  quantity: number;
  color: string;
}

type CartItemInput = Omit<CartItem, 'quantity'>;

@Injectable({ providedIn: 'root' })
export class CartService {
  private API_URL = environment.apiUrl;
  private _items$ = new BehaviorSubject<CartItem[]>([]);
  private isLoggedIn = false;

  readonly items$ = this._items$.asObservable();

  readonly count$ = this.items$.pipe(
    map(items => items.reduce((sum, i) => sum + i.quantity, 0))
  );

  readonly subtotal$ = this.items$.pipe(
    map(items => items.reduce((sum, i) => sum + i.price * i.quantity, 0))
  );

  private loadedUserId: string | null = null;

  constructor(private http: HttpClient, private auth: AuthService) {
    // Listen to login state to load cart or local guest cart
    this.auth.user$.subscribe(user => {
      this.isLoggedIn = !!user;
      const currentId = user ? user.id : null;
      if (this.loadedUserId !== currentId) {
        this.loadedUserId = currentId;
        this.loadCart();
      }
    });
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  /**
   * Load cart from backend (if logged in) or localStorage (if guest)
   */
  loadCart(): void {
    if (this.isLoggedIn) {
      this.http.get<CartItem[]>(`${this.API_URL}/cart`, {
        headers: this.auth.getAuthorizationHeader()
      }).subscribe({
        next: (items) => {
          this._items$.next(items);
        },
        error: (err) => {
          console.error('Error loading cart from backend', err);
          this.loadGuestCart();
        }
      });
    } else {
      this.loadGuestCart();
    }
  }

  private loadGuestCart(): void {
    if (!this.isBrowser()) return;
    const stored = localStorage.getItem('guest_cart');
    if (stored) {
      try {
        this._items$.next(JSON.parse(stored));
      } catch (e) {
        this._items$.next([]);
      }
    } else {
      this._items$.next([]);
    }
  }

  private saveGuestCart(items: CartItem[]): void {
    this._items$.next(items);
    if (this.isBrowser()) {
      localStorage.setItem('guest_cart', JSON.stringify(items));
    }
  }

  addItem(input: CartItemInput): void {
    if (this.isLoggedIn) {
      this.http.post(`${this.API_URL}/cart/add`, {
        productId: input.id,
        color: input.color
      }, {
        headers: this.auth.getAuthorizationHeader()
      }).subscribe({
        next: () => this.loadCart(),
        error: (err) => console.error('Add to cart error', err)
      });
    } else {
      const current = this._items$.getValue();
      const existing = current.find(i => i.id === input.id && i.color === input.color);
      if (existing) {
        const updated = current.map(i =>
          i.id === input.id && i.color === input.color
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
        this.saveGuestCart(updated);
      } else {
        const updated = [...current, { ...input, quantity: 1 }];
        this.saveGuestCart(updated);
      }
    }
  }

  removeItem(id: number): void {
    if (this.isLoggedIn) {
      this.http.delete(`${this.API_URL}/cart/remove/${id}`, {
        headers: this.auth.getAuthorizationHeader()
      }).subscribe({
        next: () => this.loadCart(),
        error: (err) => console.error('Remove from cart error', err)
      });
    } else {
      const updated = this._items$.getValue().filter(i => i.id !== id);
      this.saveGuestCart(updated);
    }
  }

  updateQuantity(id: number, qty: number): void {
    if (qty < 1) { this.removeItem(id); return; }

    if (this.isLoggedIn) {
      this.http.put(`${this.API_URL}/cart/update`, {
        productId: id,
        quantity: qty
      }, {
        headers: this.auth.getAuthorizationHeader()
      }).subscribe({
        next: () => this.loadCart(),
        error: (err) => console.error('Update cart qty error', err)
      });
    } else {
      const updated = this._items$.getValue().map(i => i.id === id ? { ...i, quantity: qty } : i);
      this.saveGuestCart(updated);
    }
  }

  clearCart(): void {
    if (this.isLoggedIn) {
      this.http.delete(`${this.API_URL}/cart/clear`, {
        headers: this.auth.getAuthorizationHeader()
      }).subscribe({
        next: () => this._items$.next([]),
        error: (err) => console.error('Clear cart error', err)
      });
    } else {
      this.saveGuestCart([]);
    }
  }
}
