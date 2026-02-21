import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from '../authentication.service';


@Injectable({
  providedIn: 'root',
})

export class TripScheduleService  {
  private apiUrl = `${environment.apiUrl}`;
  token = '';

  constructor(private http: HttpClient, private authService: AuthenticationService) { }

    getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl+'/trip-schedule');
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl+'/trip-schedule'}/${id}`);
  }

  create(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl+'/trip-schedule', data);
  }

  update(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl+'/trip-schedule'}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl+'/trip-schedule'}/${id}`);
  }



}


