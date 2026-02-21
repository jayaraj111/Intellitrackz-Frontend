import { Component } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthenticationRequest, AuthenticationService, userDetails } from 'src/app/services/authentication.service';

@Component({
  selector: 'app-side-login',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    CommonModule
  ],
  templateUrl: './side-login.component.html',
})
export class AppSideLoginComponent {
  showSpinner: boolean = false;
  hidePassword = true;
  constructor(private router: Router, private snackbar: MatSnackBar, private authService: AuthenticationService) { }


  form = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  });

  get f() {
    return this.form.controls;
  }

  submit() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  const authRequest: AuthenticationRequest = {
    username: this.form.value.username ?? '',
    password: this.form.value.password ?? ''
  };

  this.showSpinner = true;

  this.authService.login(authRequest).subscribe({
    next: (response) => {
      this.showSpinner = false;

      if (!response.success || !response.data?.loginResponse) {
        this.openSnackBar('Invalid login response', 'Retry');
        return;
      }

      const login = response.data.loginResponse;
      const info = this.authService.getUserInfoFromToken(login.token);

      const storeuserDetails: userDetails = {
        AuthToken: login.token,
        UserId: login.userId,
        UserName: login.username,
        FullName: login.fullName,
        UserType: login.userType,
        CompanyId: login.companyId
      };

      this.authService.storeuserDetails(storeuserDetails);

      this.openSnackBar('Login Successful', 'Done');
      this.router.navigate(['/dashboard']);
    },

    error: (err) => {
      this.showSpinner = false;

      if (err.status === 401) {
        this.openSnackBar('Invalid username or password', 'Retry');
      } else {
        this.openSnackBar('An error occurred, please try again', 'Retry');
      }
    }
  });
}


  openSnackBar(message: string, action: string) {
    this.snackbar.open(message, action, {
      duration: 3000,
      panelClass: ['snack-style'],
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }




}
