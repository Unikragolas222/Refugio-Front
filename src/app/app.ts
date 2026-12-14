import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DogList } from './components/dog-list/dog-list';
import { Auth } from './services/auth/auth';
import { Login } from './components/login/login';

@Component({
  imports: [RouterOutlet, DogList, Login],
  selector: 'app-root',
  styleUrl: './app.css',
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