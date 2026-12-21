import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Option {
  _id: string;
  name: string;
}

export interface NewDog {
  name: string;
  age?: number;
  breed: string;
  vet?: string;
}

export interface DogData {
  _id: string;
  name: string;
  age?: number;
  adopted: boolean;
  breed: Option;
  vet?: Option;
}

@Injectable({
  providedIn: 'root'
})
export class Dog {

  private http = inject(HttpClient);

  getDogs() {
    return this.http.get<DogData[]>('/dogs');
  }

  createDog(dog: NewDog) {
    return this.http.post<{ _id: string }>('/dogs', dog, {
      withCredentials: true
    });
  }

  getBreeds() {
    return this.http.get<Option[]>('/breeds');
  }

  getVets() {
    return this.http.get<Option[]>('/vets');
  }

  createBreed(name: string) {
    return this.http.post<Option>('/breeds', { name }, {
      withCredentials: true
    });
  }
}