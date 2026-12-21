import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap, switchMap } from 'rxjs';
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  specialty?: string;
}
@Injectable({
  providedIn: 'root',
})
export class Auth {

  private http = inject(HttpClient);

  loggedIn = signal(false);

  login(email: string, password: string) {
    return this.http
      .post<{ loggedIn: boolean }>(
        '/auth/login',
        { email, password },
        { withCredentials: true }
      )
      .pipe(
        tap(() => this.loggedIn.set(true))
      );
  }
    register(data: RegisterData) {
    return this.http
      .post<{ id: string }>('/auth/register', data, {
        withCredentials: true,
      })
      .pipe(switchMap(() => this.login(data.email, data.password)));
  }
  logout() {
    this.http.post('/auth/logout', {}, {
      withCredentials: true
    }).subscribe({
      next: () => this.loggedIn.set(false),
    });
  }

  checkSession() {
    this.http.get('/auth/profile', {
      withCredentials: true
    }).subscribe({
      next: () => this.loggedIn.set(true),
      error: () => this.loggedIn.set(false),
    });
  }
}