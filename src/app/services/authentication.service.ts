import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { jwtDecode } from 'jwt-decode';

export interface AuthenticationRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

interface DecodedToken {
  sub?: string;
  username?: string;
  exp?: number;
  iat?: number;
  [key: string]: any;
}

// export interface userDetails {
//   AuthToken: string;
//   UserName: string;
// }

export interface userDetails {
  AuthToken: string;
  UserName: string;
  UserId: number;
  UserType: string;
  FullName: string;
  CompanyId: number;
}

@Injectable({
  providedIn: 'root',
})

export class AuthenticationService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient, private router: Router, private location: Location) { }

  public usernameSubject = new BehaviorSubject<string | null>(null);
  username$ = this.usernameSubject.asObservable();

  login(authenticationRequest: AuthenticationRequest): Observable<any> {
    return this.http.post(this.apiUrl + "/user/login", authenticationRequest);
  }

  register(registerRequest: RegisterRequest): Observable<any> {
    return this.http.post(this.apiUrl + "/auth/Register", registerRequest);
  }

  getUserDetailsById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user/user-details/${id}`, { headers: this.getAuthHeaders() });
  }

  changePassword(payload: any) {
    return this.http.post(this.apiUrl + "/user/change-password", payload);
  }

  updateUserProfile(id: number, data: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/user/update-profile/${id}`, data);
  }

  storeuserDetails(user: userDetails) {
    const decoded: any = jwtDecode(user.AuthToken);

    const userInfo: userDetails = {
      AuthToken: user.AuthToken,
      UserName: decoded.unique_name || "",
      UserId: Number(decoded.sub),
      UserType: decoded.userType || "",
      FullName: decoded.fullName || decoded.unique_name,
      CompanyId: Number(decoded.companyId) || 0
    };

    localStorage.setItem("userDetails", JSON.stringify(userInfo));
    localStorage.setItem("token", user.AuthToken);

    this.usernameSubject.next(userInfo.FullName);
  }




  clearuserDetails() {
    localStorage.removeItem('userDetails');
    this.usernameSubject.next(null);
  }

  getuserDetails() {
    const savedUser = localStorage.getItem('userDetails');
    return savedUser ? JSON.parse(savedUser) : null;
  }


  getUserInfoFromToken(token: string) {
    const decoded: any = jwtDecode(token);

    return {
      UserId: Number(decoded.sub),
      UserName: decoded.unique_name,
      FullName: decoded.fullName || decoded.unique_name,
      UserType: decoded.userType,
      CompanyId: Number(decoded.companyId)
    };
  }




  getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  

  onLogOut() {
    this.clearuserDetails();
    this.router.navigate(['/authentication/login']).then(() => {
      this.location.replaceState('/authentication/login');
    });
  }

  isTokenExpired(token: string): boolean {
    try {
      const decoded: any = jwtDecode(token);
      return Date.now() >= decoded.exp * 1000;
    } catch {
      return true;
    }
  }

}


