import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: number;
  quantity: number;
  price: number;
  color: string;
  product?: {
    id: number;
    name: string;
    img: string;
  };
}

export interface Order {
  id: string;
  userId: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  couponId?: string | null;
  coupon?: {
    id: string;
    code: string;
    type: string;
    value: number;
  } | null;
  discountApplied?: number;
  items?: OrderItem[];
  user?: {
    name: string;
    email: string;
    phone?: string | null;
  };
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  createOrder(orderData: {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    items: Array<{ productId: number; quantity: number; price: number; color: string }>;
    couponCode?: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/orders/checkout`, orderData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API_URL}/orders`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  getOrderById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.API_URL}/orders/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  // Admin APIs
  getAllOrdersAdmin(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API_URL}/admin/orders`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateOrderStatusAdmin(id: string, status: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/orders/${id}/status`, { status }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  getAllUsersAdmin(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/admin/users`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  createUserAdmin(userData: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/admin/users`, userData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateUserAdmin(id: string, userData: any): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/users/${id}`, userData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteUserAdmin(id: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/users/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateUserRoleAdmin(id: string, role: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/users/${id}/role`, { role }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  // Coupon Administrative API Methods
  getAllCouponsAdmin(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/admin/coupons`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  createCouponAdmin(couponData: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/admin/coupons`, couponData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateCouponAdmin(id: string, couponData: any): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/coupons/${id}`, couponData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteCouponAdmin(id: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/coupons/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  // User Checkout Coupon Verification API
  validateCoupon(code: string, subtotal: number): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/coupons/validate`, { code, subtotal }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }
}
