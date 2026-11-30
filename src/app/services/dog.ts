import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface DogData {
  _id: string;
  name: string;
  age?: number;
  adopted: boolean;
  breed: { _id: string; name: string };
  vet?: { _id: string; name: string };
}

@Injectable({ providedIn: 'root' })
export class Dog {
  private http = inject(HttpClient);

  getDogs() {
    return this.http.get<DogData[]>('/dogs');
  }
}