import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthenticationService, private router: Router) {}

  canActivate(): boolean {
    const user = this.authService.getuserDetails();

    if (!user) {
      this.router.navigate(['/authentication/login']);
      return false;
    }

    return true;
  }
}
