import { Component, Inject, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouteStopService } from 'src/app/services/master/route-stop.service';
import { Router } from '@angular/router';
import { CompanyService } from 'src/app/services/master/company.service';
import { RouteService } from 'src/app/services/master/route.service';
import { MapSelectorDialogComponent } from '../../planning/map-selector-dialog/map-selector-dialog.component';



@Component({
  selector: 'app-route-stop',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule],
  templateUrl: './route-stop.component.html',
  styleUrl: './route-stop.component.scss'
})


export class RouteStopComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  routeStopForm!: FormGroup;
  form!: FormGroup;
  isEditMode = false;
  routeStopId: number | null = null;
  showSpinner = false;
  selectedItem: any = [];
  items: any[] = [];
  routes: any[] = [];
  filteredRoutes: any[] = [];

  constructor(private snackBar: MatSnackBar, private routeService: RouteService, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyService: CompanyService, private routeStopServcie: RouteStopService, private router: Router,
    private dialogRef: MatDialogRef<RouteStopComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  initForm(): void {
    this.routeStopForm = this.fb.group({
      stopName: ['', [Validators.required, Validators.maxLength(200)]],
      companyId: [''],
      latitude: [''],
      longitude: [''],
      isActive: [true]
    });
  }


  trackById(index: number, item: any): number {
    return item.id;
  }

  ngOnInit() {
    this.initForm();
    if (this.data !== null) {
      this.routeStopId = this.data;
      this.isEditMode = true;
      this.loadRouteStopData(this.routeStopId ?? 0);
    }



  }



  loadRouteStopData(id: number): void {
    this.showSpinner = true;

    this.routeStopServcie.getRouteStopById(id).subscribe({
      next: (data) => {

        const mapped = {
          ...data,
          isActive: data.status === 'Y'
        };

        this.routeStopForm.patchValue(mapped);

        this.showSpinner = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error fetching Stop:', error);
        this.snackBar.open('Error loading Stop data', 'Close', { duration: 3000 });

        this.showSpinner = false;
        this.cdr.detectChanges();
        this.closeDialog();
      }
    });
  }

  openMapSelector() {

    const dialogRef =
      this.dialog.open(MapSelectorDialogComponent, {
        width: '900px',
        data: {
          latitude: this.routeStopForm.value.latitude,
          longitude: this.routeStopForm.value.longitude
        }
      });

    dialogRef.afterClosed()
      .subscribe(result => {

        if (!result) return;

        this.routeStopForm.patchValue({
          stopName: result.stopName,
          latitude: result.latitude,
          longitude: result.longitude
        });
      });
  }

  // onSubmit(): void {
  //   if (this.routeStopForm.invalid) return;
  //   this.showSpinner = true;
  //   const toNull = (value: any) => (value === '' || value === undefined ? null : value);

  //   const routeStopData = {
  //     id: this.routeStopId,
  //    // companyId: this.routeStopForm.value.companyId,
  //     routeId: this.routeStopForm.value.routeId,
  //     stopName: this.routeStopForm.value.stopName,
  //     stopOrder: this.routeStopForm.value.stopOrder,
  //     latitude: parseFloat(this.routeStopForm.value.latitude),
  //     longitude: parseFloat(this.routeStopForm.value.longitude),
  //     status: this.routeStopForm.value.isActive ? 'Y' : 'N'
  //   };

  //    this.routeStopServcie.checkStopExists(this.routeStopForm.value.stopName).subscribe(res => {

  //     if (res.exists) {
  //       console.log(res)
  //       this.openSnackBar(
  //         'This stop already exists',
  //         'Close'
  //       );

  //       return;
  //     }
  //   });

  //   const request$ = this.isEditMode
  //     ? this.routeStopServcie.updateRouteStop(this.routeStopId!, routeStopData)
  //     : this.routeStopServcie.createRouteStop(routeStopData);

  //   request$.subscribe({
  //     next: () => {
  //       this.showSpinner = false;
  //       this.cdr.detectChanges();
  //       this.openSnackBar(
  //         this.isEditMode ? 'Stop updated successfully' : 'Stop created successfully',
  //         'Close'
  //       );

  //       this.closeDialog();
  //     },

  //     error: (err) => {
  //       console.error('RouteStop save error:', err);

  //       this.showSpinner = false;
  //       this.cdr.detectChanges();
  //       this.openSnackBar('Error saving routeStop', 'Close');
  //     }
  //   });
  // }

  onSubmit(): void {

    if (this.routeStopForm.invalid) return;

    this.showSpinner = true;

    const routeStopData = {
      id: this.routeStopId,
      routeId: this.routeStopForm.value.routeId,
      stopName: this.routeStopForm.value.stopName,
      stopOrder: this.routeStopForm.value.stopOrder,
      latitude: parseFloat(this.routeStopForm.value.latitude),
      longitude: parseFloat(this.routeStopForm.value.longitude),
      status: this.routeStopForm.value.isActive ? 'Y' : 'N'
    };

    // ⭐ FIRST CHECK DUPLICATE
    this.routeStopServcie
      .checkStopExists(routeStopData.stopName)
      .subscribe(res => {

        // 🚨 BLOCK ONLY WHEN CREATING
        if (res.exists && !this.isEditMode) {

          this.showSpinner = false;

          this.openSnackBar(
            'This stop already exists',
            'Close'
          );

          return;
        }

        // ✅ SAFE TO SAVE
        const request$ = this.isEditMode
          ? this.routeStopServcie.updateRouteStop(
            this.routeStopId!,
            routeStopData)
          : this.routeStopServcie.createRouteStop(
            routeStopData);

        request$.subscribe({
          next: () => {

            this.showSpinner = false;
            this.cdr.detectChanges();

            this.openSnackBar(
              this.isEditMode
                ? 'Stop updated successfully'
                : 'Stop created successfully',
              'Close'
            );

            this.closeDialog();
          },

          error: err => {

            this.showSpinner = false;
            this.cdr.detectChanges();

            this.openSnackBar(
              'Error saving stop',
              'Close'
            );
          }
        });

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



