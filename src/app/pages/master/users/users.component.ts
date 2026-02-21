import { Component, Inject, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from 'src/app/services/master/user.service';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter, MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';
import * as _moment from 'moment';
import 'moment/locale/en-gb';
import { CompanyService } from 'src/app/services/master/company.service';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule, MatDatepickerModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS],
    },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],


})


export class UsersComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  userForm!: FormGroup;
  isEditMode = false;
  userId: number | null = null;
  showSpinner = false;
  selectedItem: any = [];
  items: any[] = [];

  constructor(private snackBar: MatSnackBar, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyService: CompanyService, private userServcie: UserService, private router: Router,
    private dialogRef: MatDialogRef<UsersComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

 initForm(): void {
  this.userForm = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(30)]],
    passwordHash: [''],
    companyId: ['', Validators.required],
    userType: ['', Validators.required],
    fullName: [''],
    phoneNumber: [''],
    email: [''],
    remarks: [''],
    isActive: [true]
  });
}



  trackById(index: number, item: any): number {
    return item.id;
  }

  ngOnInit() {
  this.initForm();
  this.fetchCompanies();

  if (this.data) {
    this.isEditMode = true;
    this.userId = this.data;
    this.loadUserData(this.userId ?? 0);
  } else {
    this.userForm.get("passwordHash")?.addValidators([Validators.required]);
    this.userForm.get("passwordHash")?.updateValueAndValidity();
  }
}


 loadUserData(id: number): void {
  this.showSpinner = true;

  this.userServcie.getUserById(id).subscribe({
    next: (data) => {
      this.userForm.patchValue({
        username: data.username,
        companyId: data.companyId,
        userType: data.userType,
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        email: data.email,
        remarks: data.remarks,
        isActive: data.status === 'Y',
        passwordHash: ''   
      });

      this.showSpinner = false;
      this.cdr.detectChanges();
    },
    error: () => {
      this.showSpinner = false;
      this.openSnackBar("Error loading user", "Close");
      this.closeDialog();
    }
  });
}



  fetchCompanies(): void {
    this.showSpinner = true;
    this.companyService.getAllCompanies().subscribe({
      next: (data) => {
        this.items = data || [];
        this.showSpinner = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.items = [];
        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar('Failed to fetch companies.', 'Retry');
      }
    });
  }



 onSubmit(): void {
  if (this.userForm.invalid) return;

  this.showSpinner = true;

  const payload = {
    id: this.userId,
    username: this.userForm.value.username,
    passwordHash: this.userForm.value.passwordHash || null,
    companyId: this.userForm.value.companyId,
    userType: this.userForm.value.userType,
    fullName: this.userForm.value.fullName,
    phoneNumber: this.userForm.value.phoneNumber,
    email: this.userForm.value.email,
    remarks: this.userForm.value.remarks,
    status: this.userForm.value.isActive ? 'Y' : 'N'
  };

  const request$ = this.isEditMode
    ? this.userServcie.updateUser(this.userId!, payload)
    : this.userServcie.createUser(payload);

  request$.subscribe({
    next: () => {
      this.showSpinner = false;
      this.cdr.detectChanges();

      this.openSnackBar(
        this.isEditMode ? 'User updated successfully' : 'User created successfully',
        'Close'
      );

      this.closeDialog();
    },
    error: (err) => {
      console.error('User save error:', err);
      this.showSpinner = false;
      this.cdr.detectChanges();
      this.openSnackBar('Error saving user', 'Close');
    }
  });
}



  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, {
      duration: 3000,
      panelClass: ['snack-style'],
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }

}

