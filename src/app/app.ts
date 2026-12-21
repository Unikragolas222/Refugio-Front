import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Auth } from './services/auth/auth';
import { Login } from './components/login/login';
import { Dogs } from './pages/dog';

@Component({
  imports: [Dogs, Login],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('refugio-frontend');
  auth = inject(Auth);

  logout() {
    this.auth.logout();
  }

  ngOnInit() {
    this.auth.checkSession();
  }
}