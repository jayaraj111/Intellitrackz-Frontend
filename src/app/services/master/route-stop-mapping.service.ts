import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({
  providedIn: 'root',
})

export class RouteStopMappingService {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient, private authService: AuthenticationService) { }

  getAllRouteStopMapping(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/routeStopMapping`, { headers: this.authService.getAuthHeaders() });
  }

  getRouteStopById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/routeStopMapping/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  saveRouteStopMapping(payload: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/routeStopMapping/save-mapping`, payload, { headers: this.authService.getAuthHeaders() });
  }

  searchMappings(q: string) {
     return this.http.get<any[]>(`${this.apiUrl}/routeStopMapping/search?q=${q}`, { headers: this.authService.getAuthHeaders() });
  }

  deleteMapping(routeId: number) {
    return this.http.delete(`${this.apiUrl}/routeStopMapping/${routeId}`, { headers: this.authService.getAuthHeaders() });
  }

  



}


