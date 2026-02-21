import { Component, ViewChild, inject } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RoutesComponent } from '../routes/routes.component';
import Swal from 'sweetalert2';
import { RouteService } from 'src/app/services/master/route.service';

@Component({
  selector: 'app-route',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './routes-list.component.html',
  styleUrl: './routes-list.component.scss'
})

export class RoutesListComponent {
  constructor(private snackbar: MatSnackBar, private routeService: RouteService) {
  }

  showSpinner: boolean = false;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [ 'routeName', 'startLocationLat', 'startLocationLng', 'endLocationLat','endLocationLng','active', 'actions']; 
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
      this.routeService.getAllRoutes().subscribe({
        next: (routes) => {
          this.dataSource.data = routes;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Failed to load procedures', err)
      });
    } else {
      this.routeService.searchRoute(filterValue).subscribe({
        next: (routes) => {
          this.dataSource.data = routes;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  openAddNewRoute(): void {
    const dialogRef = this.dialog.open(RoutesComponent, {
      data: null,
      width: '900px',
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllRoutes();
    });
  }

  EditRoute(id: number): void {
    const dialogRef = this.dialog.open(RoutesComponent, {
      data: id,
      width: '900px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllRoutes();
    });
  }

  ngOnInit() {
    this.getAllRoutes();
  }

  getAllRoutes() {
    this.showSpinner = true;
    setTimeout(() => {
      this.routeService.getAllRoutes().subscribe(

        (data: any) => {
          
          this.showSpinner = false;
          if (data) {
            this.dataSource.data = data;
          }
        },
        (error: any) => {
          this.showSpinner = false;
          console.error('Error fetching route data', error);
          this.dataSource.data = [];
        }
      );
    }, 1000);
  }

  deleteRoute(id: number): void {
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

        this.routeService.deleteRoute(id).subscribe(
          (data) => {
            Swal.fire({
              title: "Deleted!",
              text: "Route has been deleted.",
              icon: "success"
            }).then(() => {
              this.getAllRoutes();
            });

            this.showSpinner = false;
          },
          (error) => {
            console.error('Error deleting route:', error);

            if (error.status === 403) {
              this.openSnackBar('You do not have permission to delete this route.', 'Close');
            } else if (error.status === 404) {
              this.openSnackBar('Route not found.', 'Close');
            } else {
              this.openSnackBar('Error deleting route.', 'Close');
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
