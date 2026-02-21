import { ChangeDetectorRef, Component, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators, FormArray, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from 'src/app/material.module';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TablerIconsModule } from 'angular-tabler-icons';

// Services
import { UserService } from 'src/app/services/master/user.service';
import { RouteService } from 'src/app/services/master/route.service';
import { RouteStopService } from 'src/app/services/master/route-stop.service';
import { PassengerAllocationService } from 'src/app/services/master/passenger-allocation.service';
import { RouteStopMappingService } from 'src/app/services/master/route-stop-mapping.service';

@Component({
  selector: 'app-passenger-allocation',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule],
  templateUrl: './passenger-allocation.component.html',
  styleUrl: './passenger-allocation.component.scss'
})
export class PassengerAllocationComponent implements OnInit {
  isEditMode = false;
  showSpinner = false;

  passengers: any[] = [];
  mappedstops: any[] = [];
  routes: any[] = [];
  filteredRoutes: any[] = [];

  displayedColumns: string[] = ['order', 'passenger', 'stopName', 'actions'];
  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // Single source of truth form
  passengerRouteStopForm = new FormGroup({
    routeId: new FormControl<number | null>(null, Validators.required),
    allocations: new FormArray([])
  });

  constructor(
    private snackBar: MatSnackBar,
    private routeService: RouteService,
    private passengerAllocationService: PassengerAllocationService,
    private routeStopMappingService: RouteStopMappingService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<PassengerAllocationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
    this.loadRoutes();
    this.fetchPassengers();

    if (this.data) {
      this.isEditMode = true;
      this.loadExistingAllocation(this.data);
      console.log(this.data);
    }
    else {
      // Add first empty row for new mode
      this.addRow();
    }
  }

//   ngOnInit() {
//   this.loadRoutes();
//   this.fetchPassengers();

//   if (this.data?.routeId) {
//     this.isEditMode = true;
//     this.passengerRouteStopForm
//       .get('routeId')
//       ?.setValue(this.data.routeId);

//     this.loadExistingAllocation(this.data.routeId);
//   } else {
//     this.addRow();
//   }
// }


  get allocations(): FormArray {
    return this.passengerRouteStopForm.get('allocations') as FormArray;
  }

  loadRoutes() {
    this.routeService.getAllRoutes().subscribe(res => {
      this.routes = res;
      this.filteredRoutes = res;
    });
  }

  fetchPassengers(): void {
    this.userService.getAllPassengers().subscribe(data => {
      this.passengers = data || [];
    });
  }

  onRouteSearch(event: any) {
    const search = event.target.value.toLowerCase();
    this.filteredRoutes = this.routes.filter(r =>
      r.routeName.toLowerCase().includes(search)
    );
  }

  onRouteSelected(routeId: number) {
    this.passengerRouteStopForm.get('routeId')?.setValue(routeId);
    this.allocations.clear();
    this.showSpinner = true;

    this.routeStopMappingService.getRouteStopById(routeId).subscribe({
      next: (res: any) => {
        if (res && res.stops && Array.isArray(res.stops)) {
          this.mappedstops = res.stops;
        } else {
          this.mappedstops = [];
        }

        this.showSpinner = false;
        this.addRow();
        this.updateTable();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.showSpinner = false;
        this.openSnackBar('Error loading stops', 'Close');
      }
    });
  }
  loadStopsByRoute(routeId: number) {
    this.showSpinner = true;
    this.routeStopMappingService.getRouteStopById(routeId).subscribe({
      next: (res) => {
        this.mappedstops = res;
        this.showSpinner = false;
        this.cdr.detectChanges();
      },
      error: () => this.showSpinner = false
    });
  }

  getRouteNameById(id: number): string {
    return this.routes.find(r => r.routeId === id)?.routeName || '';
  }

  getPassengerName(id: number): string {
    return this.passengers.find(p => p.userId === id)?.fullName || 'N/A';
  }

  getStopName(stopId: number): string {
    if (!stopId || !this.mappedstops) return 'N/A';
    const stop = this.mappedstops.find(s => s.stopId === stopId);
    return stop ? stop.stopName : 'N/A';
  }


  createAllocationRow(data?: any): FormGroup {
    return new FormGroup({
      passengerId: new FormControl(data?.userId || null, Validators.required),
      stopId: new FormControl(data?.stopId || null, Validators.required),
      isEdit: new FormControl(data ? false : true)
    });
  }

  addRow() {
    this.allocations.push(this.createAllocationRow());
    this.updateTable();
  }

  editRow(row: any) {
    row.get('isEdit')?.setValue(true);
    this.updateTable();
  }

  doneEditing(row: any) {
    if (row.valid) {
      const currentPassengerId = row.get('passengerId').value;
      const currentIndex = this.allocations.controls.indexOf(row);

      // Duplicate check
      const isDuplicate = this.allocations.controls.some((control, index) => {
        return index !== currentIndex && control.get('passengerId')?.value === currentPassengerId;
      });

      if (isDuplicate) {
        this.openSnackBar('This passenger is already added to the list.', 'Close');
        return;
      }

      row.get('isEdit')?.setValue(false);
      if (currentIndex === this.allocations.length - 1) {
        this.addRow();
      }
      this.updateTable();
    } else {
      row.markAllAsTouched();
    }
  }

  removeRow(index: number) {
    this.allocations.removeAt(index);
    if (this.allocations.length === 0) this.addRow();
    this.updateTable();
  }

  updateTable() {
    this.dataSource.data = this.allocations.controls;
    this.dataSource.paginator = this.paginator;
  }

  // loadExistingAllocation(routeId: number) {
  //   this.showSpinner = true;
  //   this.onRouteSelected(routeId); 

  //   this.passengerAllocationService.getById(routeId).subscribe({
  //     next: (data: any[]) => {
  //       this.allocations.clear();
  //       data.forEach(item => {
  //         this.allocations.push(this.createAllocationRow(item));
  //       });
  //       this.addRow();
  //       this.updateTable();
  //       this.showSpinner = false;
  //     },
  //     error: () => this.showSpinner = false
  //   });
  // }



  loadExistingAllocation(routeId: number) {
    this.showSpinner = true;

    // 1️⃣ Load stops FIRST
    this.routeStopMappingService.getRouteStopById(routeId).subscribe({
      next: (res: any) => {
        this.mappedstops = res?.stops ?? [];

        // 2️⃣ Load allocations by ROUTE (NOT by ID)
        this.passengerAllocationService.getByRoute(routeId).subscribe({
          next: (data: any[]) => {
            this.allocations.clear();

            data.forEach(item => {
              const row = this.createAllocationRow({
                userId: item.userId,
                stopId: item.stopId   // MASTER StopId
              });

              row.get('isEdit')?.setValue(false);
              this.allocations.push(row);
            });

            this.addRow();
            this.updateTable();
            this.showSpinner = false;
          },
          error: () => {
            this.showSpinner = false;
            this.openSnackBar('Failed to load allocations', 'Close');
          }
        });
      },
      error: () => {
        this.showSpinner = false;
        this.openSnackBar('Failed to load stops', 'Close');
      }
    });
  }


  onSubmit(): void {
    const routeId = this.passengerRouteStopForm.get('routeId')?.value;
    if (!routeId) {
      this.openSnackBar('Please select a route.', 'Close');
      return;
    }

    const allocations = this.allocations.controls
      .filter(x => !x.get('isEdit')?.value && x.get('passengerId')?.value)
      .map(x => ({
        userId: Number(x.value.passengerId),
        stopId: Number(x.value.stopId)
      }));
    if (allocations.length === 0) {
      this.openSnackBar('Please confirm at least one allocation.', 'Close');
      return;
    }

    const payload = {
      routeId: routeId,
      allocations: allocations
    };

    this.showSpinner = true;
    this.passengerAllocationService.createBulk(payload).subscribe({
      next: () => {
        this.showSpinner = false;
        this.openSnackBar('Allocations saved successfully', 'Close');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.showSpinner = false;
        console.error('Save Error:', err);
        this.openSnackBar('Error saving allocations', 'Close');
      }
    });
  }
  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, { duration: 3000 });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}