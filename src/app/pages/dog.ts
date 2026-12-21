import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiBreed, Dog, DogData, NewDog, Option } from '../services/dog';

@Component({
  selector: 'app-dogs',
  imports: [FormsModule],
  template: `
    <div class="p-6">
      <div class="mb-6 flex items-center justify-between">
        <h2 class="text-2xl font-bold">Perros del refugio</h2>
        @if (!showForm()) {
          <button type="button" (click)="showForm.set(true); error.set(''); success.set('')"
            class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">+ Añadir perro</button>
        }
      </div>

      @if (showForm()) {
        <form (ngSubmit)="create()" #dogForm="ngForm"
          class="mb-8 flex max-w-md flex-col gap-3 rounded-lg border p-5 shadow-sm">
          <h3 class="text-xl font-bold">Nuevo perro</h3>

          <label class="font-medium">Nombre</label>
          <input name="name" [(ngModel)]="name" placeholder="Nombre del perro" required class="rounded border p-2" />

          <label class="font-medium">Edad</label>
          <input name="age" [(ngModel)]="age" type="number" min="0" step="1" placeholder="Edad" class="rounded border p-2" />

          <label class="font-medium">Raza</label>
          <select name="breed" [(ngModel)]="breed" (change)="breedError.set('')" required class="rounded border p-2">
            <option value="">Selecciona una raza</option>
            @for (b of breeds(); track b._id) {
              <option [value]="b._id">{{ b.name }}</option>
            }
            <option value="__new__">+ Registrar nueva raza</option>
          </select>

          @if (breed === '__new__') {
            <div class="flex gap-2">
              <select name="newBreed" [(ngModel)]="newBreed" (change)="breedError.set('')" class="flex-1 rounded border p-2">
                <option value="">Elige raza de Dog API...</option>
                @for (b of apiBreeds(); track b.apiName) {
                  <option [value]="b.apiName">{{ b.name }}</option>
                }
              </select>
              <button type="button" (click)="addBreed()" [disabled]="saving() || !newBreed"
                class="rounded bg-blue-600 px-3 text-white hover:bg-blue-700 disabled:opacity-50">Añadir</button>
            </div>
            @if (breedError()) { <p class="text-sm text-red-600">{{ breedError() }}</p> }
          }

          <label class="font-medium">Veterinario</label>
          <select name="vet" [(ngModel)]="vet" class="rounded border p-2">
            <option value="">Sin veterinario</option>
            @for (v of vets(); track v._id) {
              <option [value]="v._id">{{ v.name }}</option>
            }
          </select>

          @if (error()) { <p class="text-red-600">{{ error() }}</p> }

          <div class="mt-3 flex gap-3">
            <button type="submit" [disabled]="saving() || !dogForm.valid || breed === '__new__'"
              class="flex-1 rounded bg-blue-600 p-2 text-white hover:bg-blue-700 disabled:opacity-50">
              {{ saving() ? 'Guardando...' : 'Crear perro' }}
            </button>
            <button type="button" (click)="closeForm()" class="rounded border px-4 py-2 hover:bg-gray-100">Cancelar</button>
          </div>
        </form>
      }

      @if (success()) { <p class="mb-4 text-green-600">{{ success() }}</p> }
      @if (loadError()) { <p class="mb-4 text-red-600">{{ loadError() }}</p> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (dog of dogs(); track dog._id) {
          <div class="rounded-lg border border-gray-200 p-4 shadow-sm">
            @if (dog.image) {
              <img [src]="dog.image" [alt]="dog.name" class="mb-3 h-48 w-full rounded object-cover" />
            }
            <h3 class="text-xl font-bold">{{ dog.name }}</h3>
            <p class="text-gray-600">Raza: {{ dog.breed.name }}</p>
            <p class="text-gray-600">Edad: {{ dog.age ?? 'Desconocida' }}</p>
            <p class="text-gray-600">Veterinario: {{ dog.vet?.name ?? 'Sin asignar' }}</p>
            <span class="mt-2 inline-block rounded px-2 py-1 text-sm"
              [class]="dog.adopted ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'">
              {{ dog.adopted ? 'Adoptado' : 'Disponible' }}
            </span>
          </div>
        } @empty {
          <p class="text-gray-500">Todavía no hay perros registrados.</p>
        }
      </div>
    </div>
  `
})
export class Dogs implements OnInit {
  private dogService = inject(Dog);

  dogs = signal<DogData[]>([]);
  breeds = signal<Option[]>([]);
  apiBreeds = signal<ApiBreed[]>([]);
  vets = signal<Option[]>([]);

  showForm = signal(false);
  saving = signal(false);
  error = signal('');
  breedError = signal('');
  success = signal('');
  loadError = signal('');

  name = '';
  age: number | null = null;
  breed = '';
  vet = '';
  newBreed = '';

  ngOnInit() {
    this.loadDogs();
    this.dogService.getBreeds().subscribe({
      next: (b) => this.breeds.set(b),
      error: () => this.loadError.set('No se pudieron cargar las razas.')
    });
    this.dogService.getApiBreeds().subscribe({
      next: (b) => this.apiBreeds.set(b),
      error: () => this.breedError.set('No se pudo cargar la lista de Dog API.')
    });
    this.dogService.getVets().subscribe({
      next: (v) => this.vets.set(v),
      error: () => this.loadError.set('No se pudieron cargar los veterinarios.')
    });
  }

  loadDogs() {
    this.dogService.getDogs().subscribe({
      next: (d) => { this.dogs.set(d); this.loadError.set(''); },
      error: () => this.loadError.set('No se pudieron cargar los perros.')
    });
  }

  closeForm() {
    this.showForm.set(false);
    this.name = this.breed = this.vet = this.newBreed = '';
    this.age = null;
    this.error.set('');
    this.breedError.set('');
  }

  addBreed() {
    const selected = this.apiBreeds().find((b) => b.apiName === this.newBreed);
    if (!selected) return;

    this.breedError.set('');
    this.saving.set(true);
    this.dogService.createBreed(selected).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.newBreed = '';
        this.breeds.update((list) => [...list, created]);
        this.breed = created._id;
      },
      error: (err) => {
        this.saving.set(false);
        this.breedError.set(this.errText(err, 'No se pudo registrar la nueva raza.', true));
      }
    });
  }

  create() {
    const dogName = this.name.trim();
    if (!dogName || !this.breed || this.breed === '__new__') return;
    if (this.age !== null && (!Number.isInteger(this.age) || this.age < 0)) {
      this.error.set('Introduce una edad válida.');
      return;
    }

    const dog: NewDog = {
      name: dogName,
      breed: this.breed,
      ...(this.age !== null ? { age: this.age } : {}),
      ...(this.vet ? { vet: this.vet } : {})
    };

    this.error.set('');
    this.saving.set(true);
    this.dogService.createDog(dog).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.success.set('¡Perro añadido correctamente!');
        this.loadDogs();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(this.errText(err, 'No se pudo crear el perro.'));
      }
    });
  }

  private errText(err: { status?: number }, fallback: string, isBreed = false) {
    if (err.status === 401) return 'Tu sesión ha caducado.';
    if (err.status === 0) return 'No se pudo conectar con el servidor.';
    if (isBreed && (err.status === 409 || err.status === 400)) return 'Esa raza ya existe.';
    return fallback;
  }
}
