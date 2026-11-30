import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DogList } from './components/dog-list/dog-list';
import { Auth } from './services/auth/auth';

@Component({
  imports: [RouterOutlet, DogList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('refugio-frontend');
  auth = inject(Auth);

  ngOnInit() {
    this.auth.checkSession();
  }
}