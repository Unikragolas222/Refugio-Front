import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';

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