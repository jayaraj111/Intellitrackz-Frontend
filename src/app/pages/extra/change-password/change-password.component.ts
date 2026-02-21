import { Component, Inject } from '@angular/core';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthenticationRequest, AuthenticationService } from 'src/app/services/authentication.service';

interface ChangePasswordData {
  userId: number;
  requireOldPassword: boolean; // true = normal change, false = first login reset
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,CommonModule
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})

export class ChangePasswordComponent {
   constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ChangePasswordComponent>,
    private authService: AuthenticationService,
    private snackbar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: ChangePasswordData
  ) {
    if (data.requireOldPassword) {
      this.form.controls.oldPassword.addValidators(Validators.required);
    }
  }


  hideOld = true;
  hideNew = true;

  form = this.fb.group({
    oldPassword: [''],
    newPassword: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/)
    ]]
  });

  // get f() {
  //   return this.form.controls;
  // }

  // validatePasswords(): boolean {
  //   const oldPassword = this.form.get('oldPassword')?.value;
  //   const newPassword = this.form.get('newPassword')?.value;
  //   if (oldPassword === newPassword) {
  //     this.openSnackBar('Old and New passwords cannot be the same.', 'Retry');
  //     return false;
  //   }
  //   return true;
  // }

  submit() {
    if (this.form.invalid) return;

    const payload = {
      userId: this.data.userId,
      oldPassword: this.form.value.oldPassword,
      newPassword: this.form.value.newPassword
    };

    this.authService.changePassword(payload).subscribe({
      next: (res: any) => {
        this.snackbar.open(res.message, 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.snackbar.open('Error changing password', 'Close', { duration: 3000 });
      }
    });
  }

  close() {
    this.dialogRef.close(false);
  }

}






