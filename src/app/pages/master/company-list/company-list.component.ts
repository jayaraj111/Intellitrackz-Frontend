import { AfterViewInit, Component, ViewChild, inject } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CompanyService } from 'src/app/services/master/company.service';
import { CompanyComponent } from '../company/company.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './company-list.component.html',
  styleUrl: './company-list.component.scss'
})

export class CompanyListComponent {
  constructor(private snackbar: MatSnackBar, private companyService: CompanyService) {
  }

  showSpinner: boolean = false;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = ['name', 'address', 'contactNumber', 'email', 'active', 'actions'];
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
      this.companyService.getAllCompanies().subscribe({
        next: (companies) => {
          this.dataSource.data = companies;
          if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
          }
        },
        error: (err) => console.error('Failed to load procedures', err)
      });
    } else {
      this.companyService.searchCompany(filterValue).subscribe({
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

  openAddNewCompany(): void {
    const dialogRef = this.dialog.open(CompanyComponent, {
      data: null,
      width: '800px',
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllCompanies();
    });
  }

  EditCompanies(id: number): void {
    const dialogRef = this.dialog.open(CompanyComponent, {
      data: id,
      width: '800px',
    });
    dialogRef.afterClosed().subscribe(result => {
      this.getAllCompanies();
    });
  }

  ngOnInit() {
    this.getAllCompanies();
  }

  getAllCompanies() {
    this.showSpinner = true;
    setTimeout(() => {
      this.companyService.getAllCompanies().subscribe(

        (data: any) => {
          this.showSpinner = false;
          if (data) {
            this.dataSource.data = data;
          }
        },
        (error: any) => {
          this.showSpinner = false;
          console.error('Error fetching Company data', error);
          this.dataSource.data = [];
        }
      );
    }, 1000);
  }

  deleteCompany(id: number): void {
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

        this.companyService.deleteCompany(id).subscribe(
          (data) => {
            Swal.fire({
              title: "Deleted!",
              text: "Company has been deleted.",
              icon: "success"
            }).then(() => {
              this.getAllCompanies();
            });

            this.showSpinner = false;
          },
          (error) => {
            console.error('Error deleting company:', error);

            if (error.status === 403) {
              this.openSnackBar('You do not have permission to delete this company.', 'Close');
            } else if (error.status === 404) {
              this.openSnackBar('Company not found.', 'Close');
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
