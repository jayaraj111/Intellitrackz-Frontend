import { AfterViewInit, Component, ViewChild, inject } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PassengerAllocationComponent } from '../passenger-allocation/passenger-allocation.component';
import Swal from 'sweetalert2';
import { PassengerAllocationService } from 'src/app/services/master/passenger-allocation.service';

@Component({
  selector: 'app-passenger-allocation-list',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './passenger-allocation-list.component.html',
  styleUrl: './passenger-allocation-list.component.scss'
})

export class PassengerAllocationListComponent {
  constructor(private snackbar: MatSnackBar, private passengerAllocationService: PassengerAllocationService) {
  }

  showSpinner: boolean = false;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = ['passengername', 'route', 'stop','actions'];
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
      this.passengerAllocationService.getAll().subscribe({
        next: (companies) => {
          this.dataSource.data = companies;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Failed to load procedures', err)
      });
    } else {
      this.passengerAllocationService.search(filterValue).subscribe({
        next: (companies) => {
          this.dataSource.data = companies;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  openAddNewPassengerAllocation(): void {
    const dialogRef = this.dialog.open(PassengerAllocationComponent, {
      data: null,
      width: '800px',
      height: '750px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllPassengerAllocations();
    });
  }

  EditPassengerAllocation(id: number): void {
    const dialogRef = this.dialog.open(PassengerAllocationComponent, {
      data: id,
      width: '900px',
      height: '750px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllPassengerAllocations();
    });
  }

//    EditPassengerAllocation(row: any): void {
//   const dialogRef = this.dialog.open(PassengerAllocationComponent, {
//     data: {
//       routeId: row.routeId   
//     },
//     width: '900px',
//     height: '750px'
//   });

//   dialogRef.afterClosed().subscribe(() => {
//     this.getAllPassengerAllocations();
//   });
// }

  ngOnInit() {
    this.getAllPassengerAllocations();
  }

  getAllPassengerAllocations() {
    this.showSpinner = true;
    setTimeout(() => {
      this.passengerAllocationService.getAll().subscribe(

        (data: any) => {
          this.showSpinner = false;
          if (data) {
            this.dataSource.data = data;
          }
        },
        (error: any) => {
          this.showSpinner = false;
          console.error('Error fetching Passenger Allocation data', error);
          this.dataSource.data = [];
        }
      );
    }, 1000);
  }

  deletePassengerAllocation(id: number): void {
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

        this.passengerAllocationService.delete(id).subscribe(
          (data) => {
            Swal.fire({
              title: "Deleted!",
              text: "Passenger Allocation has been deleted.",
              icon: "success"
            }).then(() => {
              this.getAllPassengerAllocations();
            });

            this.showSpinner = false;
          },
          (error) => {
            console.error('Error deleting company:', error);

            if (error.status === 403) {
              this.openSnackBar('You do not have permission to delete this company.', 'Close');
            } else if (error.status === 404) {
              this.openSnackBar('Passenger Allocation not found.', 'Close');
            } else {
              this.openSnackBar('Error deleting company.', 'Close');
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
