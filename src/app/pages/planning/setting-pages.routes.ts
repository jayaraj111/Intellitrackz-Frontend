import { Routes } from '@angular/router';
import { TripListComponent } from './trip-list/trip-list.component';
import { TripScheduleComponent } from './trip-schedule/trip-schedule.component';
import { TripScheduleListComponent } from './trip-schedule-list/trip-schedule-list.component';

export const SettingPagesRoutes: Routes = [
 {
     path: '',
     children: [
       {
         path: 'trip',
         component: TripListComponent,
       },
        {
         path: 'trip-schedule',
         component: TripScheduleListComponent,
       },
     ],
   },
 ];
