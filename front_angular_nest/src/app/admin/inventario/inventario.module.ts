import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { PrimengModule } from '../../primeng/primeng.module';

import { ProductoComponent } from './components/producto/producto.component';
import { CategoriaComponent } from './components/categoria/categoria.component';
import { LibroComponent } from './components/libro/libro.component';
import { CategoriaService } from './services/categoria.service';
import { LibroService } from './services/libro.service';
import { ProductoService } from './services/producto.service';

@NgModule({
  declarations: [
    ProductoComponent,
    CategoriaComponent,
    LibroComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimengModule
  ],
  providers: [
    CategoriaService,
    LibroService,
    ProductoService
  ],
  exports: [
    ProductoComponent,
    CategoriaComponent,
    LibroComponent
  ]
})
export class InventarioModule { }
