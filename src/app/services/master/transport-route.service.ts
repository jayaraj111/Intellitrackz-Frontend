import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface TransportRoute {
  routeId?: number;
  companyId: number;
  routeName: string;
  startLocationLat: number;
  startLocationLng: number;
  endLocationLat: number;
  endLocationLng: number;
  remarks?: string;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class TransportRouteService {

  private baseUrl = '/api/transportRoute';

  constructor(private http: HttpClient) {}

  getById(id: number): Observable<TransportRoute> {
    return this.http.get<TransportRoute>(`${this.baseUrl}/${id}`);
  }

  create(route: TransportRoute): Observable<TransportRoute> {
    return this.http.post<TransportRoute>(this.baseUrl, route);
  }

  update(id: number, route: TransportRoute): Observable<TransportRoute> {
    return this.http.put<TransportRoute>(`${this.baseUrl}/${id}`, route);
  }
}
