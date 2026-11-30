import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DogList } from './components/dog-list/dog-list';

@Component({
  imports: [RouterOutlet, DogList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('refugio-frontend');
}
