import { Component, Inject, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouteService } from 'src/app/services/master/route.service';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter, MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';
import * as _moment from 'moment';
import 'moment/locale/en-gb';
import { CompanyService } from 'src/app/services/master/company.service';
import { MapSelectorDialogComponent } from '../../planning/map-selector-dialog/map-selector-dialog.component';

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
  selector: 'app-routes',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule, MatDatepickerModule],
  templateUrl: './routes.component.html',
  styleUrl: './routes.component.scss',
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


export class RoutesComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  routeForm!: FormGroup;
  isEditMode = false;
  routeId: number | null = null;
  showSpinner = false;
  selectedItem: any = [];
  items: any[] = [];

  constructor(private snackBar: MatSnackBar, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyService: CompanyService, private routeServcie: RouteService, private router: Router,
    private dialogRef: MatDialogRef<RoutesComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  initForm(): void {
    this.routeForm = this.fb.group({
      routeName: ['', [Validators.required, Validators.maxLength(250)]],
      companyId: [''],//['', Validators.required],
      startLocationLat: [''],
      startLocationLng: [''],
      endLocationLat: [''],
      endLocationLng: [''],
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
      this.routeId = this.data;
      this.isEditMode = true;
      this.loadRouteData(this.routeId ?? 0);
    }
  }

  loadRouteData(id: number): void {
    this.showSpinner = true;

    this.routeServcie.getRouteById(id).subscribe({
      next: (data) => {

        const mapped = {
          ...data,
          isActive: data.status === 'Y'
        };

        this.routeForm.patchValue(mapped);

        this.showSpinner = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error fetching route:', error);
        this.snackBar.open('Error loading route data', 'Close', { duration: 3000 });

        this.showSpinner = false;
        this.cdr.detectChanges();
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


  openStartLocationPicker() {

    const dialogRef =
      this.dialog.open(MapSelectorDialogComponent, {
        width: '900px',
        data: {
          latitude: this.routeForm.value.startLocationLat,
          longitude: this.routeForm.value.startLocationLng
        }
      });

    dialogRef.afterClosed()
      .subscribe(loc => {

        if (!loc) return;

        this.routeForm.patchValue({
          startLocationLat: loc.latitude,
          startLocationLng: loc.longitude
        });
      });
  }

  openEndLocationPicker() {

    const dialogRef =
      this.dialog.open(MapSelectorDialogComponent, {
        width: '900px',
        data: {
          latitude: this.routeForm.value.endLocationLat,
          longitude: this.routeForm.value.endLocationLng
        }
      });

    dialogRef.afterClosed()
      .subscribe(loc => {

        if (!loc) return;

        this.routeForm.patchValue({
          endLocationLat: loc.latitude,
          endLocationLng: loc.longitude
        });
      });
  }


  onSubmit(): void {
    if (this.routeForm.invalid) return;
    this.showSpinner = true;

    const routeData = {
      id: this.routeId,
      //companyId: this.routeForm.value.companyId,
      routeName: this.routeForm.value.routeName,
      startLocationLat: parseFloat(this.routeForm.value.startLocationLat),
      startLocationLng: parseFloat(this.routeForm.value.startLocationLng),
      endLocationLat: parseFloat(this.routeForm.value.endLocationLat),
      endLocationLng: parseFloat(this.routeForm.value.endLocationLng),
      remarks: this.routeForm.value.remarks,
      status: this.routeForm.value.isActive ? 'Y' : 'N'
    };

    const request$ = this.isEditMode
      ? this.routeServcie.updateRoute(this.routeId!, routeData)
      : this.routeServcie.createRoute(routeData);

    request$.subscribe({
      next: () => {
        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar(
          this.isEditMode ? 'Route updated successfully' : 'Route created successfully',
          'Close'
        );

        this.closeDialog();
      },

      error: (err) => {
        console.error('Route save error:', err);
        //console.log("Validation Errors:", err.error?.errors);

        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar('Error saving route', 'Close');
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

