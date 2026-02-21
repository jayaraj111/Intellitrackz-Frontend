import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';




@Injectable({
  providedIn: 'root',
})

export class CompanyService {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient,private authService: AuthenticationService) { }

  getAllCompanies(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/companies`, { headers: this.authService.getAuthHeaders() });
  }

  getCompanyById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/companies/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  searchCompany(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/companies/search?q=${query}`, { headers: this.authService.getAuthHeaders() });
  }

  createCompany(companyData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/companies`, companyData, { headers: this.authService.getAuthHeaders() });
  }

  updateCompany(id: number, companyData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/companies/${id}`, companyData, { headers: this.authService.getAuthHeaders() });
  }

  deleteCompany(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/companies/${id}`, { headers: this.authService.getAuthHeaders() });
  }


  



}


