import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface Address {
  id: string;
  userId: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  default: boolean;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class AddressService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  getAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.API_URL}/addresses`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  createAddress(address: Partial<Address>): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/addresses`, address, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  updateAddress(id: string, address: Partial<Address>): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/addresses/${id}`, address, {
      headers: this.authService.getAuthorizationHeader()
    });
  }

  deleteAddress(id: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/addresses/${id}`, {
      headers: this.authService.getAuthorizationHeader()
    });
  }
}
