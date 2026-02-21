import { Component, OnInit } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss'
})
export class MyProfileComponent implements OnInit {
  constructor(public authService: AuthenticationService) { }
  userData: any = null;
  username!: string | null;
  userType: string | null = null;

  ngOnInit() {
    this.authService.username$.subscribe(name => {
      this.username = name ?? '';
    });

    const user = this.authService.getuserDetails();
    if (user) {
      this.username = user.FullName;
      this.userType = user.UserType;   // <- load only once
      this.authService.usernameSubject.next(user.FullName);
    }
  }

}





