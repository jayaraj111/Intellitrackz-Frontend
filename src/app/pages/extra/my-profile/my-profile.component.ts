import { Component, inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { EditProfileComponent } from '../edit-profile/edit-profile.component';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule,CommonModule],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss'
})
export class MyProfileComponent implements OnInit {
  constructor(public authService: AuthenticationService) { }
  userData: any = null;
  username!: string | null;
  userType: string | null = null;
  readonly dialog = inject(MatDialog);

  ngOnInit() {
    this.authService.username$.subscribe(name => {
      this.username = name ?? '';
    });

    this.loadFullProfile();
  }

  loadFullProfile() {
    const session = this.authService.getuserDetails();
    if (session && session.UserId) {
      this.authService.getUserDetailsById(session.UserId).subscribe({
        next: (fullUser) => {
          this.userData = fullUser;
          this.username = fullUser.fullName;
          this.userType = fullUser.userType;
          this.authService.usernameSubject.next(fullUser.fullName);
        },
        error: (err) => console.error('Could not load profile', err)
      });
    }
  }

   EditProfile(id: number): void {
      const dialogRef = this.dialog.open(EditProfileComponent, {
        data: id,
        width: '900px'
      });
      dialogRef.afterClosed().subscribe(result => {
        this.loadFullProfile();
      });
    }

}





