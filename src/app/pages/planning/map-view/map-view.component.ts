import { Component, Inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Required for *ngIf
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { TripService } from 'src/app/services/trip.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-map-view',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule
  ],
  templateUrl: './map-view.component.html',
  styleUrl: './map-view.component.scss'
})
export class MapViewComponent implements AfterViewInit {
  map!: L.Map;
  showSpinner: boolean = false; // Define showSpinner

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<MapViewComponent>, 
    private tripService: TripService
  ) {}

  ngAfterViewInit() {
    setTimeout(() => {
      this.map = L.map('map').setView([10.5276, 76.2144], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(this.map);
  this.map.invalidateSize();
      this.loadTripPath();
    }, 200);
  }

  loadTripPath() {
    if (!this.data) return;
    
    this.showSpinner = true;
    this.tripService.getTripPath(this.data).subscribe({
      next: (points) => {
        const latlngs: L.LatLngTuple[] = points.map((p: any) => [
          Number(p.latitude),
          Number(p.longitude)
        ]);

        if (latlngs.length > 0) {
          const line = L.polyline(latlngs, { color: '#00b9c0', weight: 5 }).addTo(this.map);
          this.map.fitBounds(line.getBounds());
        }
        this.showSpinner = false;
      },
      error: (err) => {
        console.error(err);
        this.showSpinner = false;
      }
    });
  }
}