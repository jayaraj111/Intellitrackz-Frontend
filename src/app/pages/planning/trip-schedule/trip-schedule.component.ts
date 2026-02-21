import { Component, Inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';

// Material & Icons
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';

// Services
import { RouteService } from 'src/app/services/master/route.service';
import { RouteStopMappingService } from 'src/app/services/master/route-stop-mapping.service';
import { TripScheduleService } from 'src/app/services/master/trip-schedule.service';

// Date Handling
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter, MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';
import * as _moment from 'moment';

// 2. Define the format (Matches your TripComponent style)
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
  selector: 'app-trip-schedule',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    TablerIconsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatSnackBarModule,
    MatDatepickerModule
  ],
  templateUrl: './trip-schedule.component.html',
  styleUrl: './trip-schedule.component.scss',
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
export class TripScheduleComponent implements OnInit {
  form!: FormGroup;
  showSpinner = false;
  isEdit = false;
  
  routes: any[] = [];
  routePreview: any[] = [];

  constructor(
    private fb: FormBuilder,
    private routeService: RouteService,
    private routeStopService: RouteStopMappingService,
    private tripService: TripScheduleService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<TripScheduleComponent>,
    @Inject(MAT_DIALOG_DATA) public id: number
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.isEdit = !!this.id;

    // Load Routes for dropdown
    this.routeService.getAllRoutes().subscribe((res) => {
      this.routes = res;
      this.cdr.detectChanges();
    });

    if (this.isEdit) {
      this.loadTripData();
    }
  }

  // initForm(): void {
  //   this.form = this.fb.group({
  //     tripName: ['', Validators.required],
  //     tripStartDate: [_moment().format('YYYY-MM-DD'), Validators.required],
  //     tripEndDate: [''],
  //     plannedStartTime: ['06:00', Validators.required],
  //     plannedEndTime: [''],
  //     routeId: [null, Validators.required],
  //     mon: [true],
  //     tue: [true],
  //     wed: [true],
  //     thu: [true],
  //     fri: [true],
  //     sat: [false],
  //     sun: [false]
  //   });
  // }

  initForm(): void {
  this.form = this.fb.group({
    tripName: ['', Validators.required],

    tripStartDate: [_moment(), Validators.required],
    tripEndDate: [null],

    plannedStartTime: ['06:00', Validators.required],

    routeId: [null, Validators.required],

    mon: [true],
    tue: [true],
    wed: [true],
    thu: [true],
    fri: [true],
    sat: [false],
    sun: [false]
  });
}


  loadTripData(): void {
    this.showSpinner = true;
    this.tripService.getById(this.id).subscribe({
      next: (res) => {
        this.form.patchValue(res);
        this.loadRoutePreview();
        this.showSpinner = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.showSpinner = false;
        this.openSnackBar('Error loading trip data', 'Close');
        this.cdr.detectChanges();
      }
    });
  }

  onRouteChange(): void {
    this.loadRoutePreview();
  }

  onStartTimeChange(): void {
    this.loadRoutePreview();
  }

  loadRoutePreview(): void {
    const routeId = this.form.value.routeId;
    const start = this.form.value.plannedStartTime;

    if (!routeId || !start) return;

    this.routeStopService.getRouteStopById(routeId).subscribe((res: any) => {
      if (res && res.stops) {
        this.routePreview = res.stops.map((s: any) => ({
          stopName: s.stopName,
          time: this.calculateArrivalTime(start, s.plannedArrivalTime)
        }));
      }
      this.cdr.detectChanges();
    });
  }

  calculateArrivalTime(start: string, offset: string): string {
    const [sh, sm] = start.split(':').map(Number);
    const [oh, om] = offset.split(':').map(Number);
    let totalMinutes = (sh * 60 + sm) + (oh * 60 + om);

    const h = Math.floor(totalMinutes / 60) % 24;
    const m = totalMinutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

//  save(): void {
//   if (this.form.invalid) return;

//   this.showSpinner = true;
//   this.cdr.detectChanges(); // Ensure spinner shows immediately

//   const formValue = this.form.value;

//   // Prepare data for Backend DTO
//   const formData = {
//     ...formValue,
//     // Format Moment dates to YYYY-MM-DD strings
//     tripStartDate: _moment(formValue.tripStartDate).format('YYYY-MM-DD'),
//     tripEndDate: formValue.tripEndDate ? _moment(formValue.tripEndDate).format('YYYY-MM-DD') : null,
//     id: this.id ? this.id : null
//   };

//   const request$ = this.isEdit
//     ? this.tripService.update(this.id, formData)
//     : this.tripService.create(formData);

//   request$.subscribe({
//     next: () => {
//       this.showSpinner = false;
//       this.openSnackBar(this.isEdit ? 'Trip updated successfully' : 'Trip created successfully', 'Close');
//       this.dialogRef.close(true);
//     },
//     error: (err) => {
//       console.error('Save Error:', err);
//       this.showSpinner = false;
//       this.openSnackBar('Error saving trip schedule', 'Close');
//       this.cdr.detectChanges();
//     }
//   });
// }

save(): void {

  if (this.form.invalid) return;

  this.showSpinner = true;
  this.cdr.detectChanges();

  const v = this.form.value;

  const payload = {
    tripName: v.tripName,
    routeId: v.routeId,

    tripStartDate: _moment(v.tripStartDate).format('YYYY-MM-DD'),
    tripEndDate: v.tripEndDate
      ? _moment(v.tripEndDate).format('YYYY-MM-DD')
      : null,

    plannedStartTime: v.plannedStartTime,

    mon: v.mon,
    tue: v.tue,
    wed: v.wed,
    thu: v.thu,
    fri: v.fri,
    sat: v.sat,
    sun: v.sun
  };

  const request$ = this.isEdit
    ? this.tripService.update(this.id, payload)
    : this.tripService.create(payload);

  request$.subscribe({
    next: () => {
      this.showSpinner = false;
      this.openSnackBar(
        this.isEdit
          ? 'Trip updated successfully'
          : 'Trip created successfully',
        'Close'
      );
      this.dialogRef.close(true);
    },
    error: err => {
      console.error(err);
      this.showSpinner = false;
      this.openSnackBar('Error saving trip', 'Close');
      this.cdr.detectChanges();
    }
  });
}


  openSnackBar(message: string, action: string): void {
    this.snackBar.open(message, action, {
      duration: 3000,
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}