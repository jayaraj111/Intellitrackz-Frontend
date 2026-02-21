import { ChangeDetectorRef, Component, Inject, inject, OnInit } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CompanyService } from 'src/app/services/master/company.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-company',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule],
  templateUrl: './company.component.html',
  styleUrl: './company.component.scss'
})

export class CompanyComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  parsedUser: any = null;
  user: any = null;
  companyForm!: FormGroup;
  isEditMode = false;
  companyId: number | null = null;
  showSpinner = false;

  constructor(private snackBar: MatSnackBar, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyServcie: CompanyService, private router: Router,
    private dialogRef: MatDialogRef<CompanyComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  initForm(): void {
    this.companyForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.maxLength(100)]],
      address: ['', [Validators.required, Validators.maxLength(250)]],
      contactNumber: [''],
      email: [''],
      isActive: [true]
    });
  }



  ngOnInit() {
    this.initForm();

    if (this.data !== null) {
      this.companyId = this.data;
      this.isEditMode = true;
      this.loadCompanyData(this.companyId ?? 0);
    }
  }


  loadCompanyData(id: number): void {
    this.showSpinner = true;

    this.companyServcie.getCompanyById(id).subscribe({
      next: (data) => {

        const mapped = {
          ...data,
          isActive: data.status === 'Y'
        };

        this.companyForm.patchValue(mapped);
        this.showSpinner = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error fetching company:', error);
        this.openSnackBar('Error loading company data', 'Close',);
        this.showSpinner = false;
        this.cdr.detectChanges();
        this.closeDialog();

      }
    });
  }

  onSubmit(): void {
    if (this.companyForm.invalid) return;
    this.showSpinner = true;

    const companyData = {
      id: this.companyId,
      companyName: this.companyForm.value.companyName,
      address: this.companyForm.value.address,
      contactNumber: this.companyForm.value.contactNumber,
      email: this.companyForm.value.email,
      status: this.companyForm.value.isActive ? 'Y' : 'N'
    };

    const request$ = this.isEditMode
      ? this.companyServcie.updateCompany(this.companyId!, companyData)
      : this.companyServcie.createCompany(companyData);

    request$.subscribe({
      next: () => {
        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar(
          this.isEditMode ? 'Company updated successfully' : 'Company created successfully',
          'Close'
        );

        this.closeDialog();
      },

      error: (err) => {
        console.error('Company save error:', err);

        this.showSpinner = false;
        this.cdr.detectChanges();
        this.openSnackBar('Error saving company', 'Close');
      }
    });
  }

  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, {
      duration: 3000,
      panelClass: ['snack-style'],
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }



  closeDialog() {
    this.dialogRef.close();
  }

}

