// import { Component, Inject, OnInit, ViewChild } from '@angular/core';
// import { FormGroup, FormControl, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// import { MaterialModule } from 'src/app/material.module';
// import { RouteService } from 'src/app/services/master/route.service';
// import { MatTableDataSource } from '@angular/material/table';
// import { MatPaginator } from '@angular/material/paginator';
// import { RouteStopService } from 'src/app/services/master/route-stop.service';
// import { MatSnackBar } from '@angular/material/snack-bar';
// import { RouteStopMappingService } from 'src/app/services/master/route-stop-mapping.service';
// import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

// @Component({
//   selector: 'app-route-stop-mapping',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule, MaterialModule],
//   templateUrl: './route-stop-mapping.component.html',
//   styleUrl: './route-stop-mapping.component.scss'
// })
// export class RouteStopMappingComponent implements OnInit {

//   routes: any[] = [];
//   filteredRoutes: any[] = [];
//   stopsMaster: any[] = [];
//   isEditMode = false;
//   showSpinner = false;
//   displayedColumns: string[] = ['order', 'stopName','gap','arrival', 'actions'];
//   dataSource = new MatTableDataSource<any>();

//   @ViewChild(MatPaginator) paginator!: MatPaginator;

//   routeStopForm = new FormGroup({
//     routeId: new FormControl<number | null>(null, Validators.required),
//     stops: new FormArray([])
//   });

//   constructor(
//     private routeService: RouteService,
//     private stopService: RouteStopService,
//     private snackbar: MatSnackBar,
//     private routeStopMappingService: RouteStopMappingService,
//     private dialogRef: MatDialogRef<RouteStopMappingComponent>,
//     @Inject(MAT_DIALOG_DATA) public data: any
//   ) { }

//   ngOnInit(): void {
//     this.loadRoutes();
//     this.loadStops();
//     if (this.data) {
//       this.isEditMode = true;
//       this.fetchRouteMappingForEdit(this.data);
//     }
//   }

//   loadRoutes() {
//     this.routeService.getAllRoutes().subscribe(res => {
//       this.routes = res;
//       this.filteredRoutes = res;
//     });
//   }

//   loadStops() {
//     this.stopService.getAllRouteStop().subscribe(res => {
//       this.stopsMaster = res;
//     });
//   }

//   onRouteSearch(event: any) {
//     const search = event.target.value.toLowerCase();
//     this.filteredRoutes = this.routes.filter(r =>
//       r.routeName.toLowerCase().includes(search)
//     );
//   }

//   onRouteSelected(routeId: number) {
//     this.routeStopForm.get('routeId')?.setValue(routeId);
//     this.routeStopForm.get('routeId')?.markAsTouched();
//     this.routeStopForm.get('routeId')?.updateValueAndValidity();
//     if (this.stops.length === 0) {
//       this.addRow();
//     }
//     this.updateTable();
//   }

//   getRouteNameById(id: number): string {
//     return this.routes.find(r => r.routeId === id)?.routeName || '';
//   }

//   fetchRouteMappingForEdit(routeId: number) {
//     this.showSpinner = true;
//     this.routeStopMappingService.getRouteStopById(routeId).subscribe({
//       next: (res: any) => {
//         this.showSpinner = false;
//         if (res) {
//           this.routeStopForm.patchValue({ routeId: res.routeId });
//           this.stops.clear();
//           res.stops.forEach((s: any) => {
//             this.stops.push(new FormGroup({
//               stopId: new FormControl(s.stopId, Validators.required),
//               isEdit: new FormControl(false)
//             }));
//           });
//           this.addRow();
//           this.updateTable();
//         }
//       },
//       error: (err) => {
//         this.showSpinner = false;
//         console.error("Could not load mapping", err);
//       }
//     });
//   }
//   get stops(): FormArray {
//     return this.routeStopForm.get('stops') as FormArray;
//   }

//  changeGap(row: any, diff: number) {
//   const current = Number(row.get('gapMinutes')?.value || 0);

//   row.get('gapMinutes')?.setValue(current + diff);

//   this.calculateArrivalTimes();
// }


//   createStopRow(): FormGroup {
//   return new FormGroup({
//     stopId: new FormControl(null, Validators.required),
//     gapMinutes: new FormControl(0),
//     arrivalTime: new FormControl('00:00'),
//     isEdit: new FormControl(true)
//   });
// }


//   calculateArrivalTimes() {
//     let totalMinutes = 0;

//     this.stops.controls.forEach((row, index) => {

//       if (index === 0) {
//         row.get('arrivalTime')?.setValue('00:00');
//         return;
//       }

//       totalMinutes += Number(row.get('gapMinutes')?.value || 0);

//       const hrs = Math.floor(totalMinutes / 60)
//         .toString()
//         .padStart(2, '0');

//       const mins = (totalMinutes % 60)
//         .toString()
//         .padStart(2, '0');

//       row.get('arrivalTime')?.setValue(`${hrs}:${mins}`);
//     });

//     this.updateTable();
//   }


//   addRow() {
//     this.stops.push(this.createStopRow());
//     this.updateTable();

//     setTimeout(() => {
//       if (this.paginator) {
//         this.paginator.lastPage();
//       }
//     });
//   }

//   editRow(row: any) {
//     row.get('isEdit')?.setValue(true);
//     this.updateTable();
//   }

//   // doneEditing(row: any) {
//   //   if (row.valid) {
//   //     const currentStopId = row.get('stopId').value;
//   //     const currentIndex = this.stops.controls.indexOf(row);

//   //     const isDuplicate = this.stops.controls.some((control, index) => {
//   //       return index !== currentIndex && control.get('stopId')?.value === currentStopId;
//   //     });

//   //     if (isDuplicate) {
//   //       this.openSnackBar('This stop has already been added to this route.', 'Close');
//   //       return;
//   //     }

//   //     row.get('isEdit')?.setValue(false);

//   //     if (currentIndex === this.stops.length - 1) {
//   //       this.addRow();
//   //     }

//   //     this.updateTable();
//   //   } else {
//   //     row.markAllAsTouched();
//   //   }
//   // }

//   doneEditing(row: any) {
//     if (row.valid) {

//       row.get('isEdit')?.setValue(false);

//       const currentIndex = this.stops.controls.indexOf(row);

//       if (currentIndex === this.stops.length - 1) {
//         this.addRow();
//       }

//       this.updateTable();
//     } else {
//       row.markAllAsTouched();
//     }
//     this.calculateArrivalTimes();
//   }


//   removeRow(index: number) {
//     this.stops.removeAt(index);
//     if (this.stops.length === 0) {
//       this.addRow();
//     }
//     this.updateTable();
//   }

//   updateTable() {
//     this.dataSource.data = this.stops.controls;
//     this.dataSource.paginator = this.paginator;
//   }

//   getStopName(id: number): string {
//     return this.stopsMaster.find(x => x.stopId === id)?.stopName || '';
//   }

//   hasValidStops(): boolean {
//     const hasRoute = !!this.routeStopForm.get('routeId')?.value;
//     const hasFinishedStop = this.stops.controls.some(x => x.get('isEdit')?.value === false);
//     return hasRoute && hasFinishedStop;
//   }

//   onSubmit() {
//     // const finalStops = this.stops.controls
//     //   .filter(x => !x.get('isEdit')?.value && x.get('stopId')?.value)
//     //   .map((x, i) => ({
//     //     stopId: x.value.stopId,
//     //     stopOrder: i + 1
//     //   }));

//     const finalStops = this.stops.controls
//   .filter(x => !x.get('isEdit')?.value && x.get('stopId')?.value)
//   .map((x, i) => ({
//     stopId: x.value.stopId,
//     stopOrder: i + 1,
//     plannedArrivalTime: x.value.arrivalTime   
//   }));

//     if (finalStops.length === 0) {
//       this.openSnackBar('Please complete at least one stop by clicking "Done".', 'Close');
//       return;
//     }

//     const payload = {
//       routeId: this.routeStopForm.value.routeId,
//       stops: finalStops
//     };

//     this.showSpinner = true;
//     this.routeStopMappingService.saveRouteStopMapping(payload).subscribe({
//       next: (res) => {
//         this.showSpinner = false;
//         this.openSnackBar('Route stop mapping saved successfully.', 'Done');
//         this.dialogRef.close(true);
//       },
//       error: (err) => {
//         this.showSpinner = false;
//         console.error('Save failed', err);
//         this.openSnackBar('Error saving mapping. Please try again.', 'Close');
//       }
//     });
//   }

//   openSnackBar(message: string, action: string) {
//     this.snackbar.open(message, action, {
//       duration: 3000,
//       panelClass: ['snack-style'],
//       verticalPosition: 'bottom',
//       horizontalPosition: 'center',
//     });
//   }

//   closeDialog() {
//     this.dialogRef.close();
//   }
// }

import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import {
  FormGroup, FormControl, Validators,
  FormArray, ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from 'src/app/material.module';
import { RouteService } from 'src/app/services/master/route.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { RouteStopService } from 'src/app/services/master/route-stop.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouteStopMappingService } from 'src/app/services/master/route-stop-mapping.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-route-stop-mapping',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './route-stop-mapping.component.html',
  styleUrl: './route-stop-mapping.component.scss'
})
export class RouteStopMappingComponent implements OnInit {

  routes: any[] = [];
  filteredRoutes: any[] = [];
  stopsMaster: any[] = [];
  isEditMode = false;
  showSpinner = false;

  displayedColumns = ['order', 'stopName', 'gap', 'arrival', 'actions'];
  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  routeStopForm = new FormGroup({
    routeId: new FormControl<number | null>(null, Validators.required),
    stops: new FormArray([])
  });

  constructor(
    private routeService: RouteService,
    private stopService: RouteStopService,
    private snackbar: MatSnackBar,
    private routeStopMappingService: RouteStopMappingService,
    private dialogRef: MatDialogRef<RouteStopMappingComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.loadRoutes();
    this.loadStops();

    if (this.data) {
      this.isEditMode = true;
      this.fetchRouteMappingForEdit(this.data);
    }
  }

  get stops(): FormArray {
    return this.routeStopForm.get('stops') as FormArray;
  }

  // -------------------------
  // Load Data
  // -------------------------

  loadRoutes() {
    this.routeService.getAllRoutes().subscribe(res => {
      this.routes = res;
      this.filteredRoutes = res;
    });
  }

  loadStops() {
    this.stopService.getAllRouteStop().subscribe(res => {
      this.stopsMaster = res;
    });
  }

  onRouteSearch(event: any) {
    const search = event.target.value.toLowerCase();
    this.filteredRoutes =
      this.routes.filter(r => r.routeName.toLowerCase().includes(search));
  }

  onRouteSelected(routeId: number) {
    this.routeStopForm.get('routeId')?.setValue(routeId);

    if (this.stops.length === 0) {
      this.addRow();
    }

    this.updateTable();
  }

  getRouteNameById(id: number): string {
    return this.routes.find(r => r.routeId === id)?.routeName || '';
  }

  // fetchRouteMappingForEdit(routeId: number) {
  //   this.showSpinner = true;

  //   this.routeStopMappingService.getRouteStopById(routeId).subscribe({
  //     next: (res: any) => {
  //       this.showSpinner = false;

  //       this.routeStopForm.patchValue({ routeId: res.routeId });
  //       this.stops.clear();

  //       res.stops.forEach((s: any) => {
  //         this.stops.push(new FormGroup({
  //           stopId: new FormControl(s.stopId, Validators.required),
  //           gapMinutes: new FormControl(0),
  //           arrivalTime: new FormControl(s.plannedArrivalTime || '00:00'),
  //           isEdit: new FormControl(false)
  //         }));
  //       });

  //       this.addRow();
  //       this.calculateArrivalTimes();
  //     },
  //     error: () => this.showSpinner = false
  //   });
  // }

  fetchRouteMappingForEdit(routeId: number) {
  this.showSpinner = true;

  this.routeStopMappingService.getRouteStopById(routeId).subscribe({
    next: (res: any) => {
      this.showSpinner = false;

      this.routeStopForm.patchValue({ routeId: res.routeId });
      this.stops.clear();

      let previousMinutes = 0;

      res.stops.forEach((s: any, index: number) => {

        const [h, m] = (s.plannedArrivalTime || '00:00')
          .split(':')
          .map(Number);

        const totalMinutes = (h * 60) + m;

        const gap =
          index === 0 ? 0 : totalMinutes - previousMinutes;

        this.stops.push(new FormGroup({
          stopId: new FormControl(s.stopId, Validators.required),
          gapMinutes: new FormControl(gap),
          arrivalTime: new FormControl(s.plannedArrivalTime),
          isEdit: new FormControl(false)
        }));

        previousMinutes = totalMinutes;
      });

      this.addRow();   // blank row for new stop
      this.updateTable();

      // ❌ REMOVE calculateArrivalTimes() here
    },
    error: () => this.showSpinner = false
  });
}


  getGlobalIndex(index: number): number {
  if (!this.paginator) return index + 1;

  return (this.paginator.pageIndex * this.paginator.pageSize) + index + 1;
}

isFirstStop(index: number): boolean {
  return this.getGlobalIndex(index) === 1;
}


  // -------------------------
  // Row Helpers
  // -------------------------

  createStopRow(): FormGroup {
    return new FormGroup({
      stopId: new FormControl(null, Validators.required),
      gapMinutes: new FormControl(0),
      arrivalTime: new FormControl('00:00'),
      isEdit: new FormControl(true)
    });
  }

  addRow() {
    this.stops.push(this.createStopRow());
    this.updateTable();

    setTimeout(() => this.paginator?.lastPage());
  }

  editRow(row: any) {
    row.get('isEdit')?.setValue(true);
  }

  doneEditing(row: any) {
    if (!row.valid) {
      row.markAllAsTouched();
      return;
    }

    row.get('isEdit')?.setValue(false);

    const index = this.stops.controls.indexOf(row);

    if (index === this.stops.length - 1) {
      this.addRow();
    }

    this.calculateArrivalTimes();
  }

  removeRow(index: number) {
    this.stops.removeAt(index);

    if (this.stops.length === 0) {
      this.addRow();
    }

    this.calculateArrivalTimes();
  }

  // -------------------------
  // Timing Logic
  // -------------------------

  changeGap(row: any, diff: number) {
    const current = Number(row.get('gapMinutes')?.value || 0);
    row.get('gapMinutes')?.setValue(current + diff);

    this.calculateArrivalTimes();
  }

  calculateArrivalTimes() {
    let totalMinutes = 0;

    this.stops.controls.forEach((row, index) => {
      if (index === 0) {
        row.get('arrivalTime')?.setValue('00:00');
        return;
      }

      totalMinutes += Number(row.get('gapMinutes')?.value || 0);

      const hrs = Math.floor(totalMinutes / 60)
        .toString().padStart(2, '0');

      const mins = (totalMinutes % 60)
        .toString().padStart(2, '0');

      row.get('arrivalTime')?.setValue(`${hrs}:${mins}`);
    });

    this.updateTable();
  }

  // -------------------------
  // Submit
  // -------------------------

  onSubmit() {

  const finalStops = this.stops.controls
  .filter(row => {
    const stopId = row.get('stopId')?.value;
    const isEdit = row.get('isEdit')?.value;
    return !isEdit && !!stopId;
  })
  .map((row, i) => {

    let time = row.get('arrivalTime')?.value;

    // FORCE VALID FORMAT
    if (!time || !/^\d{2}:\d{2}$/.test(time)) {
      time = '00:00';
    }

    return {
      stopId: Number(row.get('stopId')?.value),
      stopOrder: i + 1,
      plannedArrivalTime: time
    };
  });


  if (finalStops.length === 0) {
    this.openSnackBar('Please add at least one stop.', 'Close');
    return;
  }

  const payload = {
    routeId: this.routeStopForm.value.routeId,
    stops: finalStops
  };

  console.log('PAYLOAD', payload);
  this.showSpinner = true;

  this.routeStopMappingService.saveRouteStopMapping(payload).subscribe({
    next: () => {
      this.showSpinner = false;
      this.openSnackBar('Route updated successfully.', 'Done');
      this.dialogRef.close(true);
    },
    error: (err) => {
      this.showSpinner = false;
      console.error(err);
      this.openSnackBar('Save failed.', 'Close');
    }
  });
}

  // -------------------------

  updateTable() {
    this.dataSource.data = this.stops.controls;
    this.dataSource.paginator = this.paginator;
  }

  getStopName(id: number): string {
    return this.stopsMaster.find(x => x.stopId === id)?.stopName || '';
  }

  openSnackBar(message: string, action: string) {
    this.snackbar.open(message, action, { duration: 3000 });
  }

    hasValidStops(): boolean {
    const hasRoute = !!this.routeStopForm.get('routeId')?.value;
    const hasFinishedStop = this.stops.controls.some(x => x.get('isEdit')?.value === false);
    return hasRoute && hasFinishedStop;
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
