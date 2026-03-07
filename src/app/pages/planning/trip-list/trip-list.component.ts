import { Component, OnInit, ViewChild, inject, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { TripComponent } from '../trip/trip.component';
import { TripService } from 'src/app/services/trip.service';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { TripScheduleComponent } from '../trip-schedule/trip-schedule.component';
import * as L from 'leaflet';
import { LatLngTuple } from 'leaflet';
import { MapViewComponent } from '../map-view/map-view.component';

@Component({
  selector: 'app-trip-list',
  standalone: true,
  imports: [
    MaterialModule,
    TablerIconsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatSnackBarModule,
    CommonModule,
    FormsModule
  ],
  templateUrl: './trip-list.component.html',
  styleUrl: './trip-list.component.scss'
})
export class TripListComponent implements OnInit, AfterViewInit {
  showSpinner: boolean = false;
  searchText: string = '';
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = ['date', 'session', 'route', 'vehicle', 'driver', 'status', 'actions'];

  private readonly dialog = inject(MatDialog);
  private readonly snackbar = inject(MatSnackBar);

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  map!: L.Map;

  constructor(
    private tripService: TripService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loadTrips();
  }

  ngAfterViewInit() {

    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.map = L.map('map').setView(
      [10.5276, 76.2144], 13
    );

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    ).addTo(this.map);

  }

  //  openDialogForMapView(id?: number) {
  //     const dialogRef = this.dialog.open(MapViewComponent, {
  //       width: '900px',
  //       data: id ?? null
  //     });

  //     dialogRef.afterClosed().subscribe(result => {
  //       this.loadTrips();
  //     });
  //   }

  openDialogForMapView(id: number) {
    this.dialog.open(MapViewComponent, {
      width: '900px',
      data: id
    });
  }



  loadTripPath(id: number) {

    this.tripService.getTripPath(id)
      .subscribe((points) => {

        const latlngs: L.LatLngTuple[] =
          points.map(p => [
            Number(p.latitude),
            Number(p.longitude)
          ]);

        if (!latlngs.length) return;

        const polyline =
          L.polyline(latlngs, { weight: 5 })
            .addTo(this.map);

        this.map.fitBounds(polyline.getBounds());
      });
  }

  loadTrips() {
    this.showSpinner = true;
    setTimeout(() => {
      this.tripService.getAll().subscribe({
        next: (res: any) => {
          this.dataSource.data = res || [];
          this.showSpinner = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.showSpinner = false;
          console.error('Error fetching trips', err);
          this.dataSource.data = [];
        }
      });
    }, 1000);
  }

  search() {
    const filterValue = this.searchText.trim().toLowerCase();

    if (!filterValue) {
      this.loadTrips();
    } else {
      this.tripService.search(filterValue).subscribe({
        next: (res: any) => {
          this.dataSource.data = res || [];
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  openDialog(id?: number) {
    const dialogRef = this.dialog.open(TripComponent, {
      width: '900px',
      data: id ?? null
    });

    dialogRef.afterClosed().subscribe(result => {
      this.loadTrips();
    });
  }

  deleteTrip(id: number): void {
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
        this.tripService.delete(id).subscribe({
          next: () => {
            this.showSpinner = false;
            Swal.fire({
              title: "Deleted!",
              text: "Trip has been deleted.",
              icon: "success"
            }).then(() => {
              this.loadTrips();
            });
          },
          error: (error) => {
            this.showSpinner = false;
            this.openSnackBar('Error deleting trip.', 'Close');
          }
        });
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