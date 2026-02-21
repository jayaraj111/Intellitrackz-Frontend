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
  selector: 'app-vehicles',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule, MatDatepickerModule],
  templateUrl: './vehicles.component.html',
  styleUrl: './vehicles.component.scss',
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


export class VehiclesComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  vehicleForm!: FormGroup;
  isEditMode = false;
  vehicleId: number | null = null;
  showSpinner = false;
  selectedItem: any = [];
  items: any[] = [];
  vehiclePhotoUrl: string | null = null;

  constructor(private snackBar: MatSnackBar, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyService: CompanyService, private vehicleServcie: VehicleService, private router: Router,
    private dialogRef: MatDialogRef<VehiclesComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  initForm(): void {
    this.vehicleForm = this.fb.group({
      registrationNumber: ['', [Validators.required, Validators.maxLength(20)]],
      model: ['', [Validators.required, Validators.maxLength(50)]],
      companyId: [''],//['', Validators.required],
      imeiId: [''],
      vehiclePhotoUrl: ['/assets/images/vehicle/vehicle-placeholder.jpg'],
      remarks: [''],
      isActive: [true]
    });
  }


  trackById(index: number, item: any): number {
    return item.id;
  }

  ngOnInit() {
    this.initForm();
    this.fetchCompanies()
    if (this.data !== null) {
      this.vehicleId = this.data;
      this.isEditMode = true;
      this.loadVehicleData(this.vehicleId ?? 0);
    }
  }
loadVehicleData(id: number): void {
  this.showSpinner = true;

  this.vehicleServcie.getVehicleById(id).subscribe({
    next: (data) => {

      const mapped = {
        ...data,
        vehiclePhotoUrl: data.vehiclePhotoUrl || '/assets/images/vehicle/vehicle-placeholder.jpg', 
        isActive: data.status === 'Y'
      };

      this.vehicleForm.patchValue(mapped);

      this.showSpinner = false;
      this.cdr.detectChanges();
    },

    error: (error) => {
      console.error('Error fetching vehicle:', error);
      this.snackBar.open('Error loading vehicle data', 'Close', { duration: 3000 });

      this.showSpinner = false;
      this.cdr.detectChanges();
      this.closeDialog();
    }
  });
}


  onVehiclePhotoSelected(event: any) {
  const file = event.target.files[0];
  if (!file) return;

  this.vehicleServcie.uploadVehiclePhoto(file)
    .subscribe(res => {
      this.vehiclePhotoUrl = res.photoUrl;
      this.vehicleForm.patchValue({
        vehiclePhotoUrl: res.photoUrl
      });
      this.cdr.detectChanges();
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
    if (this.vehicleForm.invalid) return;
    this.showSpinner = true;
    const toNull = (value: any) => (value === '' || value === undefined ? null : value);

    const vehicleData = {
      id: this.vehicleId,
      registrationNumber: this.vehicleForm.value.registrationNumber,
      model: this.vehicleForm.value.model,
      imeiId: this.vehicleForm.value.imeiId,
      vehiclePhotoUrl: this.vehicleForm.value.vehiclePhotoUrl,
      remarks: this.vehicleForm.value.remarks,
      status: this.vehicleForm.value.isActive ? 'Y' : 'N'
    };

    const request$ = this.isEditMode
      ? this.vehicleServcie.updateVehicle(this.vehicleId!, vehicleData)
      : this.vehicleServcie.createVehicle(vehicleData);

    request$.subscribe({
      next: () => {
        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar(
          this.isEditMode ? 'Vehicle updated successfully' : 'Vehicle created successfully',
          'Close'
        );

        this.closeDialog();
      },

      error: (err) => {
        console.error('Vehicle save error:', err);

        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar('Error saving vehicle', 'Close');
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
  event.target.src = '/assets/images/vehicle/vehicle-placeholder.jpg';
}

  closeDialog() {
    this.dialogRef.close();
  }

}

