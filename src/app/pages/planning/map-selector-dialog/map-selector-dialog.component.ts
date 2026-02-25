import { ChangeDetectorRef, Component } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-control-geocoder';
import { AfterViewInit } from '@angular/core';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { Inject } from '@angular/core';

@Component({
  selector: 'app-map-selector-dialog',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, MatTableModule, MatDialogModule, MatSnackBarModule, CommonModule],
  templateUrl: './map-selector-dialog.component.html',
  styleUrl: './map-selector-dialog.component.scss'
})

export class MapSelectorDialogComponent
  implements AfterViewInit {

  map!: L.Map;
  marker!: L.Marker;

  selectedLat!: number;
  selectedLng!: number;
  stopName: string = '';

  constructor(
    private dialogRef: MatDialogRef<MapSelectorDialogComponent>, private cdr: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  // ngAfterViewInit() {

  //   setTimeout(() => {

  //     this.map = L.map('map')
  //       .setView([10.5276, 76.2144], 13);

  //     L.tileLayer(
  //       'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  //     ).addTo(this.map);

  //     // ⭐ SEARCH BAR
  //     (L.Control as any).geocoder({
  //       defaultMarkGeocode: false
  //     })
  //       .on('markgeocode', (e: any) => {

  //         const loc = e.geocode.center;

  //         this.map.setView(loc, 16);
  //         this.setMarker(loc);
  //         this.stopName = e.geocode.name;

  //       })
  //       .addTo(this.map);

  //     // CLICK MAP
  //     this.map.on('click', (e: any) => {
  //       this.setMarker(e.latlng);
  //       this.reverseGeocode(
  //         e.latlng.lat,
  //         e.latlng.lng
  //       );
  //     });

  //     this.map.invalidateSize();

  //   }, 200);
  // }

  ngAfterViewInit() {

  setTimeout(() => {

    const lat =
      this.data?.latitude ?? 10.5276;

    const lng =
      this.data?.longitude ?? 76.2144;

    this.map = L.map('map')
      .setView([lat, lng], 15);

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    ).addTo(this.map);

    // ⭐ LOAD EXISTING LOCATION
    if (this.data?.latitude &&
        this.data?.longitude) {

      const existing =
        L.latLng(
          this.data.latitude,
          this.data.longitude
        );

      this.setMarker(existing);

      this.reverseGeocode(
        this.data.latitude,
        this.data.longitude
      );
    }

    // SEARCH
    (L.Control as any).geocoder({
      defaultMarkGeocode:false
    })
    .on('markgeocode',(e:any)=>{

      const loc = e.geocode.center;

      this.map.setView(loc,16);
      this.setMarker(loc);
      this.stopName = e.geocode.name;
      this.cdr.detectChanges();

    })
    .addTo(this.map);

    // CLICK
    this.map.on('click',(e:any)=>{
      this.setMarker(e.latlng);
      this.reverseGeocode(
        e.latlng.lat,
        e.latlng.lng
      );
    });

    this.map.invalidateSize();

  },200);
}

  // ⭐ PLACE MARKER
  setMarker(latlng: any) {

    this.selectedLat = latlng.lat;
    this.selectedLng = latlng.lng;

    if (this.marker) {
      this.map.removeLayer(this.marker);
    }

    this.marker =
      L.marker(latlng)
        .addTo(this.map);
  }



  reverseGeocode(lat: number, lng: number) {

    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    )
      .then(res => res.json())
      .then(data => {

        const addr = data.address;

        this.stopName =
          addr?.road ||
          addr?.neighbourhood ||
          addr?.suburb ||
          addr?.village ||
          addr?.town ||
          addr?.city ||
          'Selected Stop';

        this.cdr.detectChanges();
      });
  }


  confirmLocation() {

    this.dialogRef.close({
      stopName: this.stopName,
      latitude: this.selectedLat,
      longitude: this.selectedLng
    });
  }
}