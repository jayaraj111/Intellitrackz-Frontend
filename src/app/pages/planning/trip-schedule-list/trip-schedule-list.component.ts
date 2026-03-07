import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { TripScheduleService } from 'src/app/services/master/trip-schedule.service';
import { TripScheduleComponent } from '../trip-schedule/trip-schedule.component';
import Swal from 'sweetalert2';
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TripService } from 'src/app/services/trip.service';

@Component({
  selector: 'app-trip-schedule-list',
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
  templateUrl: './trip-schedule-list.component.html',
  styleUrl: './trip-schedule-list.component.scss'
})
export class TripScheduleListComponent implements OnInit {
  dataSource = new MatTableDataSource<any>([]);
  showSpinner = false;
  searchText = '';
  displayedColumns: string[] = ['tripName', 'route', 'dates', 'days', 'status', 'actions'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private tripScheduleService: TripScheduleService,
    private tripService:TripService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private snackbar: MatSnackBar,
  ) { }

  ngOnInit(): void {
    this.loadSchedules();
  }

  loadSchedules(): void {
    this.showSpinner = true;
    this.tripScheduleService.getAll().subscribe({
      next: (res) => {
        this.dataSource.data = res;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.showSpinner = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.showSpinner = false;
        this.cdr.detectChanges();
      }
    });
  }

  search(): void {
    this.dataSource.filter = this.searchText.trim().toLowerCase();
  }

  openDialog(id: number | null = null): void {
    const dialogRef = this.dialog.open(TripScheduleComponent, {
      width: '900px',
      data: id,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadSchedules();
    });
  }

  getDaysString(s: any): string {
    const days = [];
    if (s.mon) days.push('Mon');
    if (s.tue) days.push('Tue');
    if (s.wed) days.push('Wed');
    if (s.thu) days.push('Thu');
    if (s.fri) days.push('Fri');
    if (s.sat) days.push('Sat');
    if (s.sun) days.push('Sun');
    return days.length === 7 ? 'Daily' : days.join(', ');
  }

  deleteSchedule(id: number): void {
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
        this.tripScheduleService.delete(id).subscribe({
          next: () => {
            this.showSpinner = false;
            Swal.fire({
              title: "Deleted!",
              text: "Schedule has been deactivated.",
              icon: "success"
            }).then(() => {
              this.loadSchedules();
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

  generateTrips(schedule: any) {

    const payload = {
      scheduleId: schedule.tripScheduleId,
      startDate: schedule.tripStartDate,
      endDate: schedule.tripEndDate
    };

    this.tripService.generateFromSchedule(payload)
      .subscribe({
        next: () => {
          this.openSnackBar(
            'Trips generated successfully',
            'Close',
          );
          this.loadSchedules();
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