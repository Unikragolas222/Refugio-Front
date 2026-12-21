import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Dog, DogData, NewDog, Option } from '../services/dog';

@Component({
  selector: 'app-dogs',
  imports: [FormsModule],
  template: `

    <div class="p-6">
      <div class="mb-6 flex items-center justify-between">
        <h2 class="text-2xl font-bold">
          Perros del refugio
        </h2>
        @if (!showCreateForm()) {
          <button
            type="button"
            (click)="openCreateForm()"
            class="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            + Añadir perro
          </button>
        }
      </div>

      @if (showCreateForm()) {

        <form
          (ngSubmit)="create()"
          #dogForm="ngForm"
          class="mb-8 flex max-w-md flex-col gap-3 rounded-lg border p-5 shadow-sm"
        >

          <h3 class="text-xl font-bold">
            Nuevo perro
          </h3>

          <label class="font-medium">Nombre</label>

          <input
            name="name"
            [(ngModel)]="name"
            placeholder="Nombre del perro"
            required
            class="rounded border p-2"
          />

          <label class="font-medium">Edad</label>

          <input
            name="age"
            [(ngModel)]="age"
            type="number"
            min="0"
            step="1"
            placeholder="Edad"
            class="rounded border p-2"
          />

          <label class="font-medium">Raza</label>

          <select
            name="breed"
            [(ngModel)]="breed"
            required
            class="rounded border p-2"
          >

            <option value="">
              Selecciona una raza
            </option>

            @for (b of breeds(); track b._id) {
              <option [value]="b._id">
                {{ b.name }}
              </option>
            }

            <option value="__new__">
              + Registrar nueva raza
            </option>

          </select>

          @if (breed === '__new__') {
            <label class="font-medium">
              Nombre de la nueva raza
            </label>
            <input
              name="newBreed"
              [(ngModel)]="newBreed"
              placeholder="Escribe la nueva raza"
              required
              class="rounded border p-2"
            />
          }

          <label class="font-medium">Veterinario</label>
          <select
            name="vet"
            [(ngModel)]="vet"
            class="rounded border p-2"
          >
            <option value="">
              Sin veterinario
            </option>
            @for (v of vets(); track v._id) {
              <option [value]="v._id">
                {{ v.name }}
              </option>
            }
          </select>

          @if (error()) {
            <p class="text-red-600">
              {{ error() }}
            </p>
          }
          <div class="mt-3 flex gap-3">

            <button
              type="submit"
              [disabled]="saving() || !dogForm.valid"
              class="flex-1 rounded bg-blue-600 p-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {{ saving() ? 'Guardando...' : 'Crear perro' }}
            </button>

            <button
              type="button"
              (click)="cancelCreate()"
              class="rounded border px-4 py-2 hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>
        </form>
      }

      @if (success()) {
        <p class="mb-4 text-green-600">
          {{ success() }}
        </p>
      }
      @if (loadError()) {
        <p class="mb-4 text-red-600">
          {{ loadError() }}
        </p>
      }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (dog of dogs(); track dog._id) {
          <div class="rounded-lg border border-gray-200 p-4 shadow-sm">
            <h3 class="text-xl font-bold">
              {{ dog.name }}
            </h3>
            <p class="text-gray-600">
              Raza: {{ dog.breed.name }}
            </p>
            <p class="text-gray-600">
              Edad: {{ dog.age ?? 'Desconocida' }}
            </p>
            <p class="text-gray-600">
              Veterinario: {{ dog.vet?.name ?? 'Sin asignar' }}
            </p>

            @if (dog.adopted) {
              <span class="mt-2 inline-block rounded bg-green-100 px-2 py-1 text-sm text-green-700">
                Adoptado
              </span>
            } @else {
              <span class="mt-2 inline-block rounded bg-blue-100 px-2 py-1 text-sm text-blue-700">
                Disponible
              </span>
            }
          </div>

        } @empty {
          <p class="text-gray-500">
            Todavía no hay perros registrados.
          </p>
        }
      </div>
    </div>

  `
})

export class Dogs implements OnInit {
  private dogService = inject(Dog);
  // Datos
  dogs = signal<DogData[]>([]);
  breeds = signal<Option[]>([]);
  vets = signal<Option[]>([]);

  // Estados
  showCreateForm = signal(false);
  saving = signal(false);

  error = signal('');
  success = signal('');
  loadError = signal('');

  // Formulario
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

    this.dogService.getVets().subscribe({
      next: (v) => this.vets.set(v),
      error: () => this.loadError.set('No se pudieron cargar los veterinarios.')
    });
  }

  // Abrir formulario
  openCreateForm() {
    this.showCreateForm.set(true);
    this.error.set('');
    this.success.set('');
  }

  // Cancelar formulario
  cancelCreate() {
    this.showCreateForm.set(false);
    this.resetForm();
    this.error.set('');
  }

  // Cargar perros
  loadDogs() {
    this.dogService.getDogs().subscribe({
      next: (d) => {
        this.dogs.set(d);
        this.loadError.set('');
      },
      error: () => {
        this.loadError.set('No se pudieron cargar los perros.');
      }
    });
  }

  // Crear perro
  create() {
    this.error.set('');
    this.success.set('');
    const dogName = this.name.trim();
    if (!dogName) {
      this.error.set('Introduce el nombre del perro.');
      return;
    }
    if (!this.breed) {
      this.error.set('Selecciona una raza.');
      return;
    }
    if (
      this.age !== null &&
      (!Number.isInteger(this.age) || this.age < 0)
    ) {
      this.error.set('Introduce una edad válida.');
      return;
    }
    this.saving.set(true);

    // Si se quiere registrar una nueva raza
    if (this.breed === '__new__') {
      const breedName = this.newBreed.trim();
      if (!breedName) {
        this.error.set('Introduce el nombre de la nueva raza.');
        this.saving.set(false);
        return;
      }
      // Comprobar si ya existe esa raza
      const existingBreed = this.breeds().find(
        b => b.name.trim().toLowerCase() === breedName.toLowerCase()
      );
      if (existingBreed) {
        this.saveDog(existingBreed._id);
        return;
      }

      // Registrar nueva raza en MongoDB
      this.dogService.createBreed(breedName).subscribe({
        next: (createdBreed) => {
          this.breeds.update(current => [
            ...current,
            createdBreed
          ]);
          // Crear perro utilizando el ID de la nueva raza
          this.saveDog(createdBreed._id);
        },
        error: (err) => {
          this.saving.set(false);
          if (err.status === 401) {
            this.error.set('Tu sesión ha caducado.');
          } else {
            this.error.set('No se pudo registrar la nueva raza.');
          }
        }
      });
    } else {
      // Utilizar raza existente
      this.saveDog(this.breed);

    }

  }
  // Guardar perro en MongoDB
  private saveDog(breedId: string) {

    const dog: NewDog = {
      name: this.name.trim(),
      breed: breedId
    };
    if (this.age !== null) {
      dog.age = this.age;
    }
    if (this.vet) {
      dog.vet = this.vet;
    }

    this.dogService.createDog(dog).subscribe({

      next: () => {
        this.saving.set(false);
        this.resetForm();
        this.showCreateForm.set(false);
        this.success.set('¡Perro añadido correctamente!');
        this.loadDogs();

      },
      error: (err) => {
        this.saving.set(false);
        if (err.status === 401) {
          this.error.set('Tu sesión ha caducado.');
        } else if (err.status === 0) {
          this.error.set('No se pudo conectar con el servidor.');
        } else {
          this.error.set('No se pudo crear el perro.');
        }

      }

    });
  }
  // Limpiar formulario
  private resetForm() {

    this.name = '';
    this.age = null;
    this.breed = '';
    this.vet = '';
    this.newBreed = '';

  }

}