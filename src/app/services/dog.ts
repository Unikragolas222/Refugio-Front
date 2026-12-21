import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface ApiBreed {
  name: string;
  apiName: string;
}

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
  image?: string;
  description?: string;
  routines: { task: string; time: string }[];
  care: { note: string; date: string }[];
  breed: Option;
  vet?: Option;
}

@Injectable({
  providedIn: 'root'
})
export class Dog {
  private http = inject(HttpClient);

  getApiBreeds() {
    return this.http.get<ApiBreed[]>('/breeds/available');
  }

  getBreeds() {
    return this.http.get<Option[]>('/breeds');
  }

  createBreed(breed: ApiBreed) {
    return this.http.post<Option>('/breeds', breed, {
      withCredentials: true
    });
  }

  getDogs() {
    return this.http.get<DogData[]>('/dogs');
  }

  getDog(id: string) {
    return this.http.get<DogData>(`/dogs/${id}`);
  }

  createDog(dog: NewDog) {
    return this.http.post<{ _id: string }>('/dogs', dog, {
      withCredentials: true
    });
  }

  updateDog(id: string, data: Partial<DogData>) {
    return this.http.put<DogData>(`/dogs/${id}`, data, {
      withCredentials: true
    });
  }

  getVets() {
    return this.http.get<Option[]>('/vets');
  }
}
