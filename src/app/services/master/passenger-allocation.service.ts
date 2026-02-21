import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({ providedIn: 'root' })
export class PassengerAllocationService {

  private baseUrl = `${environment.apiUrl}/passenger-allocation`;

  constructor(
    private http: HttpClient,
    private authService: AuthenticationService
  ) { }

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(
      this.baseUrl,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/route/${id}`,
      { headers: this.authService.getAuthHeaders() }
    );
  }

 getByRoute(routeId: number): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.baseUrl}/route/${routeId}`,
    { headers: this.authService.getAuthHeaders() }
  );
}



  search(query: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/search?q=${encodeURIComponent(query)}`,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  createBulk(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/sync`, payload,
      { headers: this.authService.getAuthHeaders() });
  }
  update(id: number, payload: any): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/${id}`,
      payload,
      { headers: this.authService.getAuthHeaders() }
    );
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(
      `${this.baseUrl}/${id}`,
      { headers: this.authService.getAuthHeaders() }
    );
  }


}
