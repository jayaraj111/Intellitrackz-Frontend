import { Component, Output, EventEmitter, Input, ViewEncapsulation, inject, } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, NgForOf } from '@angular/common';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ChangePasswordComponent } from 'src/app/pages/extra/change-password/change-password.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, CommonModule, NgScrollbarModule, TablerIconsModule, MaterialModule],
  templateUrl: './header.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class HeaderComponent {
  userDetails: any = null;
  username!: string | null;
  userType: string | null = null;
  userData: any = null;
  readonly dialog = inject(MatDialog);
  @Input() showToggle = true;
  @Input() toggleChecked = false;
  @Output() toggleMobileNav = new EventEmitter<void>();
  @Output() toggleMobileFilterNav = new EventEmitter<void>();
  @Output() toggleCollapsed = new EventEmitter<void>();

  constructor(public router: Router, public authService: AuthenticationService, private snackbar: MatSnackBar) {
  }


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

  onLogOut(event: Event) {
    event.preventDefault();
    if (this.username != null) {
      this.authService.onLogOut();
      history.pushState(null, '', '/authentication/login');
      this.openSnackBar("Logout Successful", "Done");
    } else {
      this.openSnackBar("Logout failed", "Retry");
    }
    
  }

  openChangePassword(event: Event) {
    event.preventDefault();

    const user = this.authService.getuserDetails();

    this.dialog.open(ChangePasswordComponent, {
      width: '450px',
      data: {
        userId: user?.UserId,
        requireOldPassword: user?.IsFirstLogin !== 'Y'
      }
    }).afterClosed().subscribe(res => {
      if (res) {
        this.snackbar.open('Password changed successfully', 'OK', { duration: 3000 });
      }
    });
  }



  openMyProfile(event: Event) {
    event.preventDefault();
    this.router.navigate(['/my-profile']);
  }

  //  openRouteMap(event: Event) {
  //   event.preventDefault();
  //   this.router.navigate(['/route-map']);
  // }

  //  openUserManagement(event: Event) {
  //   event.preventDefault();
  //   this.router.navigate(['/user-management']);
  // }

  openSnackBar(message: string, action: string) {
    this.snackbar.open(message, action, {
      duration: 3000,
      panelClass: ['snack-style'],
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }


}

