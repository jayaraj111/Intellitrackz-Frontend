import { Component, ViewChild, inject } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UsersComponent } from '../users/users.component';
import Swal from 'sweetalert2';
import { UserService } from 'src/app/services/master/user.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.scss'
})

export class UsersListComponent {
  constructor(private snackbar: MatSnackBar, private userService: UserService) {
  }

  showSpinner: boolean = false;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [ 'fullName','username', 'userType', 'phoneNumber','email','remarks', 'active', 'actions'];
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
      this.userService.getAllUsers().subscribe({
        next: (users) => {
          this.dataSource.data = users;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Failed to load procedures', err)
      });
    } else {
      this.userService.searchUser(filterValue).subscribe({
        next: (users) => {
          this.dataSource.data = users;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  openAddNewUser(): void {
    const dialogRef = this.dialog.open(UsersComponent, {
      data: null,
      width: '900px',
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllUsers();
    });
  }

  Edituser(id: number): void {
    const dialogRef = this.dialog.open(UsersComponent, {
      data: id,
      width: '900px'
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllUsers();
    });
  }

  ngOnInit() {
    this.getAllUsers();
  }

  getAllUsers() {
    this.showSpinner = true;
    setTimeout(() => {
      this.userService.getAllUsers().subscribe(

        (data: any) => {
          this.showSpinner = false;
          if (data) {
            this.dataSource.data = data;
          }
        },
        (error: any) => {
          this.showSpinner = false;
          console.error('Error fetching user data', error);
          this.dataSource.data = [];
        }
      );
    }, 1000);
  }

  deleteUser(id: number): void {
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

        this.userService.deleteUser(id).subscribe(
          (data) => {
            Swal.fire({
              title: "Deleted!",
              text: "user has been deleted.",
              icon: "success"
            }).then(() => {
              this.getAllUsers();
            });

            this.showSpinner = false;
          },
          (error) => {
            console.error('Error deleting user:', error);

            if (error.status === 403) {
              this.openSnackBar('You do not have permission to delete this user.', 'Close');
            } else if (error.status === 404) {
              this.openSnackBar('user not found.', 'Close');
            } else {
              this.openSnackBar('Error deleting user.', 'Close');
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
