import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({
  providedIn: 'root',
})

export class VehicleService {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient, private authService: AuthenticationService) { }

  getAllVehicles(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vehicle`, { headers: this.authService.getAuthHeaders() });
  }

  getVehicleById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vehicle/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  searchVehicle(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vehicle/search?q=${query}`, { headers: this.authService.getAuthHeaders() });
  }

  createVehicle(vehicleData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/vehicle`, vehicleData, { headers: this.authService.getAuthHeaders() });
  }

  updateVehicle(id: number, vehicleData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/vehicle/${id}`, vehicleData, { headers: this.authService.getAuthHeaders() });
  }

  deleteVehicle(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/vehicle/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  getVehicleDocuments(vehicleId: number) {
    return this.http.get<any[]>(`${this.apiUrl}/vehicle-documents/${vehicleId}`, { headers: this.authService.getAuthHeaders() }
    );
  }

  createVehicleDocument(data: any) {
    return this.http.post<any>(`${this.apiUrl}/vehicle-documents`, data, { headers: this.authService.getAuthHeaders() });
  }

  deleteVehicleDocument(id: number) {
    return this.http.delete(`${this.apiUrl}/vehicle-documents/${id}`, { headers: this.authService.getAuthHeaders() }
    );
  }

  uploadVehiclePhoto(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.apiUrl}/vehicle/upload-photo`, formData);
  }

}


