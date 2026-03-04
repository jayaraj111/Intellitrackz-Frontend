import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MaterialModule } from 'src/app/material.module'; 
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

// Services
import { PassengerAllocationService } from 'src/app/services/master/passenger-allocation.service';
import { RouteService } from 'src/app/services/master/route.service';
import { UserService } from 'src/app/services/master/user.service';
import { RouteStopMappingService } from 'src/app/services/master/route-stop-mapping.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-passenger-allocation-board',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    MaterialModule,
    ReactiveFormsModule,MatDialogModule
  ],
  templateUrl: './passenger-allocation-board.component.html',
  styleUrl: './passenger-allocation-board.component.scss'
})
export class PassengerAllocationBoardComponent implements OnInit {
  
 selectedRouteId = new FormControl<number | null>(null, Validators.required);
  
  routes: any[] = [];
  stopColumns: any[] = [];
  showSpinner = false;
  filteredRoutes: any[] = [];
  passengers: any[] = [];


  constructor(
    private service: PassengerAllocationService,
    private routeService: RouteService,
    private userService: UserService,
    private routeStopMappingService: RouteStopMappingService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
  this.loadRoutes();
  this.fetchPassengers();
}

 

 loadRoutes() {
    this.routeService.getAllRoutes().subscribe(res => {
      this.routes = res;
      this.filteredRoutes = res;
    });
  }

  fetchPassengers(): void {
    this.userService.getAllPassengers().subscribe(data => {
      this.passengers = data || [];
    });
  }

  onRouteSearch(event: any) {
    const search = event.target.value.toLowerCase();
    this.filteredRoutes = this.routes.filter(r =>
      r.routeName.toLowerCase().includes(search)
    );
  }

  onRouteSelected(routeId: number) {
    // FIX: Use .setValue() instead of direct assignment
    this.selectedRouteId.setValue(routeId); 
    this.loadRouteBoardData(routeId);
  }

  loadRouteBoardData(routeId: number) {
    this.showSpinner = true;
    
    forkJoin({
      stopsRes: this.routeStopMappingService.getRouteStopById(routeId),
      allocations: this.service.getByRoute(routeId)
    }).subscribe({
      next: (result) => {
        // Handle both possible API structures
        const stops = result.stopsRes?.stops || result.stopsRes || [];
        this.buildBoard(stops, this.passengers, result.allocations);
        this.showSpinner = false;
      },
      error: () => {
        this.showSpinner = false;
        this.openSnackBar('Error loading board data', 'Close');
      }
    });
  }

  buildBoard(stops: any[], passengers: any[], allocations: any[]) {
    this.stopColumns = [];

    // 1. Unassigned Column
    this.stopColumns.push({ stopId: 0, stopName: 'Unassigned', passengers: [] });

    // 2. Route Stop Columns
    stops.forEach((s: any) => {
      this.stopColumns.push({
        stopId: s.stopId,
        stopName: s.stopName || s.stop?.stopName || 'Unknown Stop',
        passengers: []
      });
    });

    // 3. Distribute Passengers
    passengers.forEach(p => {
      const existingAlloc = allocations.find(a => a.userId === p.userId);
      const targetStopId = existingAlloc ? existingAlloc.stopId : 0;
      const column = this.stopColumns.find(c => c.stopId === targetStopId);
      if (column) {
        column.passengers.push(p);
      } else {
        this.stopColumns[0].passengers.push(p);
      }
    });
  }

  drop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  save() {
    const routeId = this.selectedRouteId.value;
    if (!routeId) return;

    const allocations: any[] = [];
    this.stopColumns.forEach(column => {
      if (column.stopId !== 0) { // Only save actual stop assignments
        column.passengers.forEach((p: any) => {
          allocations.push({
            userId: p.userId,
            stopId: column.stopId
          });
        });
      }
    });

    const payload = { routeId, allocations };

    this.showSpinner = true;
    this.service.createBulk(payload).subscribe({
      next: () => {
        this.showSpinner = false;
        this.openSnackBar('Allocations saved successfully', 'Close');
      },
      error: () => {
        this.showSpinner = false;
        this.openSnackBar('Error saving allocations', 'Close');
      }
    });
  }

  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, { duration: 3000 });
  }


getRouteNameById(id: any): string {
    // Check for null or object (FormControl)
    const routeId = id instanceof FormControl ? id.value : id;
    if (!routeId) return '';
    return this.routes.find(r => r.routeId === routeId)?.routeName || '';
  }
}