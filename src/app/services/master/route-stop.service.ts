import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({
  providedIn: 'root',
})

export class RouteStopService {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient,private authService: AuthenticationService) { }

  getAllRouteStop(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/routeStop`, { headers: this.authService.getAuthHeaders() });
  }

  getRouteStopById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/routeStop/${id}`, { headers: this.authService.getAuthHeaders() });
  }


  searchRouteStop(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/routeStop/search?q=${query}`, { headers: this.authService.getAuthHeaders() });
  }

  createRouteStop(routeStopData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/routeStop`, routeStopData, { headers: this.authService.getAuthHeaders() });
  }

  updateRouteStop(id: number, routeStopData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/routeStop/${id}`, routeStopData, { headers: this.authService.getAuthHeaders() });
  }

  deleteRouteStop(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/routeStop/${id}`, { headers: this.authService.getAuthHeaders() });
  }

 checkStopExists(name: string, id?: number | null) {
  let url = `${this.apiUrl}/routeStop/exists?name=${encodeURIComponent(name)}`;
  if (id) {
    url += `&excludeId=${id}`;
  }

  return this.http.get<{ exists: boolean }>(url, { 
    headers: this.authService.getAuthHeaders() 
  });
}
  

}


