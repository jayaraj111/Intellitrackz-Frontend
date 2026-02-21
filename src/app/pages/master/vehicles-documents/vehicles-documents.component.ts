import { Component, Inject, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VehicleService } from 'src/app/services/master/vehicle.service';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter, MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';
import * as _moment from 'moment';
import 'moment/locale/en-gb';
import { CompanyService } from 'src/app/services/master/company.service';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-vehicles-documents',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, FormsModule, ReactiveFormsModule, MatSnackBarModule, CommonModule, MatDatepickerModule],
  templateUrl: './vehicles-documents.component.html',
  styleUrl: './vehicles-documents.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS],
    },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],


})


export class VehiclesDocumentsComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  vehicleForm!: FormGroup;
  isEditMode = false;
  vehicleId: number;
  showSpinner = false;

  vehiclePhotoUrl: string | null = null;
  documents: any[] = [];
  documentForm!: FormGroup;
  selectedPhotoUrl: string | null = null;

  constructor(private snackBar: MatSnackBar, private cdr: ChangeDetectorRef, private fb: FormBuilder, private companyService: CompanyService, private vehicleServcie: VehicleService, private router: Router,
    private dialogRef: MatDialogRef<VehiclesDocumentsComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  trackById(index: number, item: any): number {
    return item.id;
  }

  ngOnInit() {
    this.vehicleId = this.data;
    this.initForm();
    this.loadDocuments();
  }

  initForm() {
    this.documentForm = this.fb.group({
      documentType: ['', Validators.required],
      documentNumber: ['', Validators.required],
      validFrom: [''],
      validTo: [''],
      photoUrl: ['']
    });
  }

  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.vehicleServcie.uploadVehiclePhoto(file)
      .subscribe((res: any) => {
        this.selectedPhotoUrl = res.photoUrl;
        this.documentForm.patchValue({
          photoUrl: res.photoUrl
        });
      });
  }


  addDocument() {
    if (this.documentForm.invalid) return;

    this.showSpinner = true;
    const formValue = this.documentForm.value;

    const payload = {
      vehicleId: Number(this.vehicleId),
      documentType: formValue.documentType,
      documentNumber: formValue.documentNumber,
      validFrom: formValue.validFrom? formValue.validFrom.toDate().toISOString() : null,
      validTo: formValue.validTo ? formValue.validTo.toDate().toISOString(): null,
      photoUrl: formValue.photoUrl || null
    };

    this.vehicleServcie.createVehicleDocument(payload).subscribe({
      next: () => {
        this.documentForm.reset();
        this.showSpinner = false;
        this.openSnackBar('Document added successfully', 'Close');
        this.loadDocuments();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.showSpinner = false;
        console.error('Server Error (500):', err);
        this.openSnackBar('Failed to add document', 'Close');
        this.cdr.detectChanges();
      }
    });
  }

  loadDocuments() {
    this.vehicleServcie.getVehicleDocuments(this.vehicleId)
      .subscribe({
        next: (res) => {
          this.documents = res || [];
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading documents:', err);
        }
      });
  }
  deleteDocument(id: number) {
    this.vehicleServcie.deleteVehicleDocument(id)
      .subscribe(() => this.loadDocuments());
       this.openSnackBar('Document deleted successfully', 'Close');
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

