import { Component, Inject, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter, MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';

// Services
import { TripService } from 'src/app/services/trip.service'; // Adjust path if necessary
import { RouteService } from 'src/app/services/master/route.service';
import { VehicleService } from 'src/app/services/master/vehicle.service';
import { UserService } from 'src/app/services/master/user.service';

import * as _moment from 'moment';
import 'moment/locale/en-gb';

// Reuse the same date format as Vehicles
export const MY_DATE_FORMATS = {
  parse: { dateInput: 'DD/MM/YYYY' },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-trip',
  standalone: true,
  imports: [
    MaterialModule,
    TablerIconsModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    CommonModule,
    MatDatepickerModule,
    MatDialogModule
  ],
  templateUrl: './trip.component.html',
  styleUrl: './trip.component.scss',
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
export class TripComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  showSpinner = false;
  
  routes: any[] = [];
  vehicles: any[] = [];
  drivers: any[] = [];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private tripService: TripService,
    private routeService: RouteService,
    private vehicleService: VehicleService,
    private userService: UserService,
    public dialogRef: MatDialogRef<TripComponent>,
    @Inject(MAT_DIALOG_DATA) public id: number
  ) {}

  ngOnInit() {
    this.initForm();
    this.isEdit = !!this.id;
    this.loadDropdownData();

    if (this.isEdit) {
      this.loadTripData();
    }
  }

  initForm(): void {
  this.form = this.fb.group({
    tripDate: [_moment(), Validators.required], // 👈 today
    sessionName: ['', Validators.required],
    routeId: ['', Validators.required],
    vehicleId: ['', Validators.required],
    driverId: ['', Validators.required],
    plannedStartTime: [''],
    plannedEndTime: ['']
  });
}


  loadDropdownData() {
    this.showSpinner = true;
    this.routeService.getAllRoutes().subscribe(res => { this.routes = res; this.cdr.detectChanges(); });
    this.vehicleService.getAllVehicles().subscribe(res => { this.vehicles = res; this.cdr.detectChanges(); });
    this.userService.getDrivers().subscribe(res => { 
      this.drivers = res; 
      this.showSpinner = false;
      this.cdr.detectChanges(); 
    });
  }

  loadTripData() {
    this.showSpinner = true;
    this.tripService.getById(this.id).subscribe({
      next: (res) => {
        this.form.patchValue(res);
        this.showSpinner = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.showSpinner = false;
        this.openSnackBar('Error loading trip data', 'Close');
        this.closeDialog();
      }
    });
  }

  // save() {
  //   if (this.form.invalid) return;

  //   this.showSpinner = true;
  //   const tripData = {
  //     ...this.form.value,
  //     id: this.id ? this.id : null
  //   };

  //   const request$ = this.isEdit
  //     ? this.tripService.update(this.id, tripData)
  //     : this.tripService.create(tripData);

  //   request$.subscribe({
  //     next: () => {
  //       this.showSpinner = false;
  //       this.openSnackBar(
  //         this.isEdit ? 'Trip updated successfully' : 'Trip created successfully',
  //         'Close'
  //       );
  //       this.dialogRef.close(true);
  //     },
  //     error: (err) => {
  //       console.error('Trip save error:', err);
  //       this.showSpinner = false;
  //       this.openSnackBar('Error saving trip', 'Close');
  //       this.cdr.detectChanges();
  //     }
  //   });
  // }
  save() {
  if (this.form.invalid) return;

  this.showSpinner = true;

  const formValue = this.form.value;

  const tripData = {
    ...formValue,
    tripDate: _moment(formValue.tripDate).format('YYYY-MM-DD'), 
    id: this.id ? this.id : null
  };

  const request$ = this.isEdit
    ? this.tripService.update(this.id, tripData)
    : this.tripService.create(tripData);

  request$.subscribe({
    next: () => {
      this.showSpinner = false;
      this.openSnackBar(
        this.isEdit ? 'Trip updated successfully' : 'Trip created successfully',
        'Close'
      );
      this.dialogRef.close(true);
    },
    error: (err) => {
      console.error('Trip save error:', err);
      this.showSpinner = false;
      this.openSnackBar('Error saving trip', 'Close');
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

  closeDialog() {
    this.dialogRef.close();
  }
}

