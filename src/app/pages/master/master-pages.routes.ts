import { Routes } from '@angular/router';
import { UsersListComponent } from './users-list/users-list.component';
import { CompanyListComponent } from './company-list/company-list.component';
import { VehiclesListComponent } from './vehicles-list/vehicles-list.component';
import { RouteStopListComponent } from './route-stop-list/route-stop-list.component';
import { RoutesListComponent } from './routes-list/routes-list.component';
import { PassengerAllocationListComponent } from './passenger-allocation-list/passenger-allocation-list.component';
import { RouteStopMappingComponent } from './route-stop-mapping/route-stop-mapping.component';
import { RouteStopMappingListComponent } from './route-stop-mapping-list/route-stop-mapping-list.component';
import { PassengerAllocationBoardComponent } from './passenger-allocation-board/passenger-allocation-board.component';


export const MasterPagesRoutes: Routes = [
 {
     path: '',
     children: [
       {
         path: 'users',
         component: UsersListComponent,
       },
       {
         path: 'company',
         component: CompanyListComponent,
       },
       {
         path: 'vehicles',
         component: VehiclesListComponent,
       },
       {
         path: 'routes',
         component: RoutesListComponent,
       },
       {
         path: 'route-stop',
         component: RouteStopListComponent,
       },
        {
         path: 'passenger-allocation',
         component: PassengerAllocationBoardComponent, //PassengerAllocationListComponent
       },
        {
         path: 'route-stop-mapping',
         component: RouteStopMappingListComponent,
       },
     ],
   },
 ];
