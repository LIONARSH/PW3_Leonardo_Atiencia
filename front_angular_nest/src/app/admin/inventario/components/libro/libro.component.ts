import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LibroService } from '../../services/libro.service';
import { CategoriaService } from '../../services/categoria.service';
import { environment } from '../../../../../environments/environment.development';
import Swal from 'sweetalert2';

interface Libro {
  id?: number;
  titulo: string;
  autor: string;
  isbn: string;
  disponible: boolean;
  imagen?: string;
  categoriaId?: number;
  categoria?: { id: number; nombre: string };
}

@Component({
  selector: 'app-libro',
  templateUrl: './libro.component.html',
  styleUrl: './libro.component.scss'
})
export class LibroComponent implements OnInit {

  private libroService = inject(LibroService);
  private categoriaService = inject(CategoriaService);
  baseUrl = environment.urlServidor;

  libros: Libro[] = [];
  categorias: any[] = [];
  cols: any[] = [];

  loading: boolean = false;
  totalRecords: number = 0;
  buscador: string = '';
  currentPage: number = 1;
  currentLimit: number = 10;
  currentSort: string = '';

  dialog_visible: boolean = false;
  libro_id: number = -1;

  visibleImagen: boolean = false;
  libroImagenId: number = -1;
  uploadedFiles: any[] = [];

  libroForm = new FormGroup({
    titulo: new FormControl('', [Validators.required]),
    autor: new FormControl('', [Validators.required]),
    isbn: new FormControl('', [Validators.required]),
    categoriaId: new FormControl<number | null>(null),
    disponible: new FormControl<boolean>(true)
  });

  ngOnInit(): void {
    this.cols = [
      { field: 'id', header: 'Id' },
      { field: 'titulo', header: 'Título' },
      { field: 'autor', header: 'Autor' },
      { field: 'isbn', header: 'ISBN' },
      { field: 'categoria.nombre', header: 'Categoría' },
      { field: 'disponible', header: 'Estado' }
    ];

    this.getCategorias();
  }

  loadLibros(event: any) {
    const rows = event.rows || 10;
    const first = event.first || 0;
    const page = Math.floor(first / rows) + 1;
    const sort = event.sortField === 'titulo' ? (event.sortOrder === 1 ? 'asc' : 'desc') : '';

    this.currentPage = page;
    this.currentLimit = rows;
    this.currentSort = sort;

    this.getLibros(page, rows, sort);
  }

  getLibros(page: number = this.currentPage, limit: number = this.currentLimit, sort: string = this.currentSort) {
    this.loading = true;
    this.libroService.funListarPaginado(page, limit, this.buscador, sort).subscribe({
      next: (res: any) => {
        this.libros = res.data || [];
        this.totalRecords = res.total ?? this.libros.length;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al cargar libros:', error);
        this.loading = false;
      }
    });
  }

  buscar(event: KeyboardEvent) {
    if (event.key === 'Enter' || this.buscador === '') {
      this.currentPage = 1;
      this.getLibros(1, this.currentLimit, this.currentSort);
    }
  }

  getCategorias() {
    this.categoriaService.funListar().subscribe({
      next: (res: any) => {
        this.categorias = res;
      },
      error: (error: any) => {
        console.error('Error al cargar categorías:', error);
      }
    });
  }

  openNew() {
    this.libro_id = -1;
    this.libroForm.reset({
      titulo: '',
      autor: '',
      isbn: '',
      categoriaId: null,
      disponible: true
    });
    this.dialog_visible = true;
  }

  editLibro(libro: Libro) {
    this.libro_id = libro.id!;
    this.libroForm.setValue({
      titulo: libro.titulo,
      autor: libro.autor,
      isbn: libro.isbn,
      categoriaId: libro.categoria ? libro.categoria.id : (libro.categoriaId || null),
      disponible: libro.disponible !== undefined ? libro.disponible : true
    });
    this.dialog_visible = true;
  }

  guardarLibro() {
    if (this.libroForm.invalid) {
      this.libroForm.markAllAsTouched();
      this.alerta('CAMPOS INCOMPLETOS', 'Por favor llena los campos requeridos.', 'warning');
      return;
    }

    const payload: any = {
      titulo: this.libroForm.value.titulo,
      autor: this.libroForm.value.autor,
      isbn: this.libroForm.value.isbn,
      disponible: this.libroForm.value.disponible ?? true
    };
    if (this.libroForm.value.categoriaId) {
      payload.categoriaId = this.libroForm.value.categoriaId;
    }

    if (this.libro_id > 0) {
      this.libroService.funModificar(this.libro_id, payload).subscribe({
        next: () => {
          this.dialog_visible = false;
          this.getLibros();
          this.libro_id = -1;
          this.libroForm.reset({ disponible: true });
          this.alerta('ACTUALIZADO', '¡El libro se modificó con éxito!', 'success');
        },
        error: (error: any) => {
          const msg = Array.isArray(error.error?.message)
            ? error.error.message.join(', ')
            : (error.error?.message || '¡Verifica los datos del libro!');
          this.alerta('ERROR AL ACTUALIZAR', msg, 'error');
        }
      });
    } else {
      this.libroService.funGuardar(payload).subscribe({
        next: () => {
          this.dialog_visible = false;
          this.getLibros();
          this.libroForm.reset({ disponible: true });
          this.alerta('REGISTRADO', '¡El libro se registró con éxito en la biblioteca!', 'success');
        },
        error: (error: any) => {
          const msg = Array.isArray(error.error?.message)
            ? error.error.message.join(', ')
            : (error.error?.message || '¡Verifica los datos del libro!');
          this.alerta('ERROR AL REGISTRAR', msg, 'error');
        }
      });
    }
  }

  deleteLibro(libro: Libro) {
    Swal.fire({
      title: '¿Está seguro de eliminar este libro?',
      text: `"${libro.titulo}" será eliminado del catálogo de la biblioteca.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: '¡Sí, eliminar!',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.libroService.funEliminar(libro.id!).subscribe({
          next: () => {
            this.alerta('ELIMINADO', 'El libro fue retirado del catálogo.', 'success');
            this.getLibros();
            this.libro_id = -1;
          },
          error: () => {
            this.alerta('ERROR', 'No se pudo eliminar el libro.', 'error');
          }
        });
      }
    });
  }

  alerta(title: string, text: string, icon: 'success' | 'error' | 'info' | 'warning' | 'question') {
    Swal.fire({ title, text, icon });
  }

  openDialogImagen(id: number) {
    this.visibleImagen = true;
    this.libroImagenId = id;
    this.uploadedFiles = [];
  }

  subirImagen(event: any) {
    if (!event.files || event.files.length === 0) return;

    const formData = new FormData();
    formData.append('imagen', event.files[0]);

    this.libroService.actualizarImagen(formData, this.libroImagenId).subscribe({
      next: () => {
        this.visibleImagen = false;
        this.libroImagenId = -1;
        this.uploadedFiles = [];
        this.alerta('¡Portada actualizada!', 'La imagen del libro se subió correctamente.', 'success');
        this.getLibros();
      },
      error: (err: any) => {
        this.alerta(
          'Error al subir portada',
          err.error?.message || 'Verifica que la imagen sea PNG/JPG/JPEG y menor a 4MB.',
          'error'
        );
      }
    });
  }
}
