import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class Dog {
  private http = inject(HttpClient);

  getDogs() {
    return this.http.get<any[]>('/dogs');
  }
}