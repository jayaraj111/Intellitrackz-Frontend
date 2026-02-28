import { Component, Inject, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VehicleService } from 'src/app/services/master/vehicle.service';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter, MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';
import * as _moment from 'moment';
import 'moment/locale/en-gb';
import { CompanyService } from 'src/app/services/master/company.service';
import { AuthenticationService } from 'src/app/services/authentication.service';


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
  selector: 'app-edit-profile',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule, MatDatepickerModule],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.scss',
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


export class EditProfileComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  profileForm!: FormGroup;
  isEditMode = false;
  userId: number | null = null;
  showSpinner = false;
  photoUrl: string | null = null;
  companyName: string = '';
  selectedFile: File | null = null;

  constructor(private snackBar: MatSnackBar, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyService: CompanyService, public authService: AuthenticationService, private router: Router,
    private dialogRef: MatDialogRef<EditProfileComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  initForm(): void {
    this.profileForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(50)]],
      dateOfBirth: ['',],
      phoneNumber: [''],
      email: [''],
      photoUrl: ['/assets/images/profile/user-1.jpg']
    });
  }

  trackById(index: number, item: any): number {
    return item.id;
  }

  ngOnInit() {
    this.initForm();
    if (this.data !== null) {
      this.userId = this.data;
      this.isEditMode = true;
      this.loadProfileData(this.userId ?? 0);
    }
  }

  loadProfileData(id: number): void {
    this.showSpinner = true;
    this.authService.getUserDetailsById(id).subscribe({
      next: (data) => {
        this.companyName = data.companyName;

        const mapped = {
          ...data,
          photoUrl: (data.photoUrl && data.photoUrl !== '')
            ? data.photoUrl
            : '/assets/images/profile/user-1.jpg'
        };

        this.profileForm.patchValue(mapped);
        this.showSpinner = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.showSpinner = false;
        this.cdr.detectChanges();
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.profileForm.patchValue({ photoUrl: reader.result });
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;
    this.showSpinner = true;

    const formData = new FormData();
    formData.append('FullName', this.profileForm.value.fullName);
    formData.append('Email', this.profileForm.value.email);
    formData.append('PhoneNumber', this.profileForm.value.phoneNumber);

    if (this.profileForm.value.dateOfBirth) {
      formData.append('DateOfBirth', new Date(this.profileForm.value.dateOfBirth).toISOString());
    }

    if (this.selectedFile) {
      formData.append('Photo', this.selectedFile, this.selectedFile.name);
    }

    this.authService.updateUserProfile(this.userId!, formData).subscribe({
      next: (res) => {
        this.showSpinner = false;
        this.openSnackBar('Profile updated successfully', 'Close');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.showSpinner = false;
        this.openSnackBar('Error updating profile', 'Close');
        this.cdr.detectChanges();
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

  onImageError(event: any) {
    event.target.src = '/assets/images/profile/user-1.jpg';
  }

  closeDialog() {
    this.dialogRef.close();
  }

}

