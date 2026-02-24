import { Component } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { MaterialModule } from 'src/app/material.module';


interface stats {
    id: number;
    time: string;
    color: string;
    title?: string;
    subtext?: string;
    link?: string;
}

@Component({
    selector: 'app-recent-transactions',
    standalone: true,
    imports: [NgApexchartsModule, MaterialModule],
    templateUrl: './recent-transactions.component.html',
})
export class AppRecentTransactionsComponent {
    stats: stats[] = [
        {
            id: 1,
            time: '09.30 am',
            color: 'primary',
            subtext: 'Trip started for Trivandrum_20Feb26',
        },
        {
            id: 2,
            time: '10.30 am',
            color: 'accent',
            title: 'New trip scheduled',
            link: '#Kottayam_20Mar26',
        },
        {
            id: 3,
            time: '12.30 pm',
            color: 'success',
            subtext: 'Trip was dropped off #Kottayam_27Mar26',
        },
        {
            id: 4,
            time: '12.30 pm',
            color: 'warning',
            title: 'New trip scheduled',
            link: '#Kottayam_29Mar26',
        },
        {
            id: 5,
            time: '12.30 pm',
            color: 'error',
            title: 'New trip scheduled',
            link: '#Kottayam_28Mar26',
        },
        {
            id: 6,
            time: '12.30 pm',
            color: 'success',
            subtext: 'Trip Completed',
        },
    ];
}
