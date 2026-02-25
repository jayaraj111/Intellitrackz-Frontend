import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({
  providedIn: 'root',
})

export class RouteService {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient, private authService: AuthenticationService) { }

  getAllRoutes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/transportRoute`, { headers: this.authService.getAuthHeaders() });
  }

  getRouteById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/transportRoute/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  searchRoute(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/transportRoute/search?q=${query}`, { headers: this.authService.getAuthHeaders() });
  }

  createRoute(routeData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/transportRoute`, routeData, { headers: this.authService.getAuthHeaders() });
  }

  updateRoute(id: number, routeData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/transportRoute/${id}`, routeData, { headers: this.authService.getAuthHeaders() });
  }

  deleteRoute(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/transportRoute/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  

}


