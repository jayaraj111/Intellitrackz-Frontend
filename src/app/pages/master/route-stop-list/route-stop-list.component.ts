import { Component, ViewChild, inject } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouteStopComponent } from '../route-stop/route-stop.component';
import Swal from 'sweetalert2';
import { RouteStopService } from 'src/app/services/master/route-stop.service';

@Component({
  selector: 'app-route-stop-list',
  standalone: true,
   imports: [MaterialModule, TablerIconsModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './route-stop-list.component.html',
  styleUrl: './route-stop-list.component.scss'
})

export class RouteStopListComponent {
  constructor(private snackbar: MatSnackBar, private routeStopService: RouteStopService) {
  }

  showSpinner: boolean = false;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [ 'stopName', 'latitude', 'longitude','active', 'actions'];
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
      this.routeStopService.getAllRouteStop().subscribe({
        next: (routeStop) => {
          this.dataSource.data = routeStop;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Failed to load stops', err)
      });
    } else {
      this.routeStopService.searchRouteStop(filterValue).subscribe({
        next: (routeStop) => {
          this.dataSource.data = routeStop;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  openAddNewRouteStop(): void {
    const dialogRef = this.dialog.open(RouteStopComponent, {
      data: null,
      width: '900px',
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllRouteStop();
    });
  }

  EditRouteStop(id: number): void {
    const dialogRef = this.dialog.open(RouteStopComponent, {
      data: id,
      width: '900px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllRouteStop();
    });
  }

  ngOnInit() {
    this.getAllRouteStop();
  }

  getAllRouteStop() {
    this.showSpinner = true;
    setTimeout(() => {
      this.routeStopService.getAllRouteStop().subscribe(

        (data: any) => {
          this.showSpinner = false;
          if (data) {
            this.dataSource.data = data;
          }
        },
        (error: any) => {
          this.showSpinner = false;
          console.error('Error fetching Stop data', error);
          this.dataSource.data = [];
        }
      );
    }, 1000);
  }

  deleteRouteStop(id: number): void {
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

        this.routeStopService.deleteRouteStop(id).subscribe(
          (data) => {
            Swal.fire({
              title: "Deleted!",
              text: "Stop has been deleted.",
              icon: "success"
            }).then(() => {
              this.getAllRouteStop();
            });

            this.showSpinner = false;
          },
          (error) => {
            console.error('Error deleting routeStop:', error);

            if (error.status === 403) {
              this.openSnackBar('You do not have permission to delete this Stop.', 'Close');
            } else if (error.status === 404) {
              this.openSnackBar('Stop not found.', 'Close');
            } else {
              this.openSnackBar('Error deleting Stop.', 'Close');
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

