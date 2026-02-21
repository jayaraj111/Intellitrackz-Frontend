import { Component, ViewChild, inject } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { VehiclesComponent } from '../vehicles/vehicles.component';
import Swal from 'sweetalert2';
import { VehicleService } from 'src/app/services/master/vehicle.service';
import { VehiclesDocumentsComponent } from '../vehicles-documents/vehicles-documents.component';

@Component({
  selector: 'app-vehicle',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './vehicles-list.component.html',
  styleUrl: './vehicles-list.component.scss'
})

export class VehiclesListComponent {
  constructor(private snackbar: MatSnackBar, private vehicleService: VehicleService) {
  }

  showSpinner: boolean = false;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [ 'registartionNo','model', 'imeiId','documents', 'active', 'actions'];
  readonly dialog = inject(MatDialog);
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();

    if (!filterValue) {
      this.vehicleService.getAllVehicles().subscribe({
        next: (vehicles) => {
          this.dataSource.data = vehicles;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Failed to load procedures', err)
      });
    } else {
      this.vehicleService.searchVehicle(filterValue).subscribe({
        next: (vehicles) => {
          this.dataSource.data = vehicles;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  openAddNewVehicle(): void {
    const dialogRef = this.dialog.open(VehiclesComponent, {
      data: null,
      width: '900px',
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllVehicles();
    });
  }

  openAddDocumentsOfVehicle(id: number): void {
    const dialogRef = this.dialog.open(VehiclesDocumentsComponent, {
      data: id,
      width: '900px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllVehicles();
    });
  }

  EditVehicle(id: number): void {
    const dialogRef = this.dialog.open(VehiclesComponent, {
      data: id,
      width: '900px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllVehicles();
    });
  }

  ngOnInit() {
    this.getAllVehicles();
  }

  getAllVehicles() {
    this.showSpinner = true;
    setTimeout(() => {
      this.vehicleService.getAllVehicles().subscribe(
        (data: any) => {
          this.showSpinner = false;
          if (data) {
            this.dataSource.data = data;
          }
        },
        (error: any) => {
          this.showSpinner = false;
          console.error('Error fetching vehicle data', error);
          this.dataSource.data = [];
        }
      );
    }, 1000);
  }

  deleteVehicle(id: number): void {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#00b9c0",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    }).then((result) => {
      if (result.isConfirmed) {
        this.showSpinner = true;

        this.vehicleService.deleteVehicle(id).subscribe(
          (data) => {
            Swal.fire({
              title: "Deleted!",
              text: "Vehicle has been deleted.",
              icon: "success"
            }).then(() => {
              this.getAllVehicles();
            });

            this.showSpinner = false;
          },
          (error) => {
            console.error('Error deleting vehicle:', error);

            if (error.status === 403) {
              this.openSnackBar('You do not have permission to delete this vehicle.', 'Close');
            } else if (error.status === 404) {
              this.openSnackBar('Vehicle not found.', 'Close');
            } else {
              this.openSnackBar('Error deleting vehicle.', 'Close');
            }

            this.showSpinner = false;
          }
        );
      }
    });
  }

  openSnackBar(message: string, action: string) {
    this.snackbar.open(message, action, {
      duration: 3000,
      panelClass: ['snack-style'],
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }


}
