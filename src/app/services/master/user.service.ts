import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({
  providedIn: 'root',
})

export class UserService {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient,private authService: AuthenticationService) { }

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user`, { headers: this.authService.getAuthHeaders() });
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  searchUser(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/search?q=${query}`, { headers: this.authService.getAuthHeaders() });
  }

  createUser(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/user`, userData, { headers: this.authService.getAuthHeaders() });
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/user/${id}`, userData, { headers: this.authService.getAuthHeaders() });
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  getAllPassengers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/passengers`, { headers: this.authService.getAuthHeaders() });
  }

  getDrivers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/drivers`, { headers: this.authService.getAuthHeaders() });
  }

  

}


