import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface Product {
  id: number;
  name: string;
  category: string;
  color: string;
  img: string;
  price: number;
  original: number;
  rating: number;
  reviews: string;
  dots: string[];
  images: string[];
  description: string;
  specifications: string[];
  features: string[];
  stock: number;
  createdAt?: string;
}

export interface Review {
  id: string;
  productId: number;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    name: string;
    email: string;
  };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  getProducts(filters?: {
    category?: string;
    color?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    sortBy?: string;
  }): Observable<Product[]> {
    let params: any = {};
    if (filters) {
      if (filters.category && filters.category !== 'all') params.category = filters.category;
      if (filters.color) params.color = filters.color;
      if (filters.minPrice !== undefined) params.minPrice = filters.minPrice.toString();
      if (filters.maxPrice !== undefined) params.maxPrice = filters.maxPrice.toString();
      if (filters.minRating !== undefined && filters.minRating > 0) params.minRating = filters.minRating.toString();
      if (filters.sortBy) params.sortBy = filters.sortBy;
    }
    return this.http.get<Product[]>(`${this.API_URL}/products`, { params });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.API_URL}/products/${id}`);
  }

  getProductReviews(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.API_URL}/products/${productId}/reviews`);
  }

  submitReview(productId: number, rating: number, comment: string): Observable<any> {
    return this.http.post<any>(
      `${this.API_URL}/products/${productId}/reviews`,
      { rating, comment },
      { headers: this.authService.getAuthorizationHeader() }
    );
  }

  // Admin APIs
  createProduct(productData: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/admin/products`, productData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateProduct(id: number, productData: any): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/products/${id}`, productData, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/products/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteReview(reviewId: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/reviews/${reviewId}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  // ==========================================
  // 🏷️ CATEGORY & SUBCATEGORY ADMIN API METHODS
  // ==========================================
  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/categories`);
  }

  createCategory(name: string, img?: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/admin/categories`, { name, img }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateCategory(id: number, name: string, img?: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/categories/${id}`, { name, img }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/categories/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  createSubcategory(name: string, categoryId: number): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/admin/subcategories`, { name, categoryId }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateSubcategory(id: number, name: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/admin/subcategories/${id}`, { name }, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteSubcategory(id: number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/subcategories/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }
}
