
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from './authentication.service';

export interface TripPathPoint {
  latitude: number;
  longitude: number;
  loggedAt: string;
}

@Injectable({ providedIn: 'root' })
export class TripService {
  private api = `${environment.apiUrl}/trips`;

  constructor(private http: HttpClient, private auth: AuthenticationService) { }

  getAll() {
    return this.http.get<any[]>(this.api, { headers: this.auth.getAuthHeaders() });
  }

  getById(id: number) {
    return this.http.get<any>(`${this.api}/${id}`, { headers: this.auth.getAuthHeaders() });
  }

  search(q: string) {
    return this.http.get<any[]>(`${this.api}/search?q=${q}`, { headers: this.auth.getAuthHeaders() });
  }

  create(payload: any) {
    return this.http.post(this.api, payload, { headers: this.auth.getAuthHeaders() });
  }

  update(id: number, payload: any) {
    return this.http.put(`${this.api}/${id}`, payload, { headers: this.auth.getAuthHeaders() });
  }

  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`, { headers: this.auth.getAuthHeaders() });
  }

  generateFromSchedule(data: any): Observable<any> {
    return this.http.post(`${this.api}/generate-from-schedule`, null, {
      params: data,
      headers: this.auth.getAuthHeaders()
    });
  }

  getTripPath(tripId: number) {
    return this.http.get<TripPathPoint[]>(
       `${this.api}/${tripId}/route-path`, { headers: this.auth.getAuthHeaders() });
  }

}
