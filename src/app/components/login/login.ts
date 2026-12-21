import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(Auth);

  isRegister = signal(false);
  name = '';
  specialty = '';
  email = '';
  password = '';
  error = signal('');
  loading = signal(false);

  toggleMode() {
    this.isRegister.update((v) => !v);
    this.error.set('');
  }

  onSubmit() {
    this.error.set('');
    const email = this.email.trim().toLowerCase();

    if (!email || !this.password) {
      this.error.set('Rellena email y contraseña');
      return;
    }

    if (this.isRegister()) {
      const name = this.name.trim();
      const specialty = this.specialty.trim();

      if (!name) {
        this.error.set('Introduce tu nombre');
        return;
      }

      this.loading.set(true);
      this.auth
        .register({
          name,
          email,
          password: this.password,
          ...(specialty ? { specialty } : {}),
        })
        .subscribe({
          next: () => this.loading.set(false),
          error: (err) => {
            this.loading.set(false);
            if (err.status === 409) {
              this.error.set('Ese email ya está registrado');
            } else if (err.status === 400) {
              this.error.set(err.error?.error ?? 'Revisa los datos introducidos');
            } else {
              this.error.set('No se pudo crear la cuenta');
            }
          },
        });
      return;
    }

    this.loading.set(true);
    this.auth.login(email, this.password).subscribe({
      next: () => this.loading.set(false),
      error: () => {
        this.loading.set(false);
        this.error.set('Email o contraseña incorrectos');
      },
    });
  }
}
