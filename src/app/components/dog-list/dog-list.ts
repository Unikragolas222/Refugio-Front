import { Component, inject, signal } from '@angular/core';
import { Dog, DogData } from '../../services/dog';

@Component({
  selector: 'app-dog-list',
  templateUrl: './dog-list.html',
})
export class DogList {
  private dogService = inject(Dog);
  dogs = signal<DogData[]>([]);

  ngOnInit() {
    this.dogService.getDogs().subscribe((dogs) => this.dogs.set(dogs));
  }
}