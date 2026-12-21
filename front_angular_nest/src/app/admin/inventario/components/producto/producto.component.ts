import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { environment } from '../../../../../environments/environment.development';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.component.html',
  styleUrl: './producto.component.scss'
})
export class ProductoComponent implements OnInit {

  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  baseUrl = environment.urlServidor;

  loading: boolean = false;
  totalRecords: number = 0;
  buscador: string = '';
  categoriaFiltro: number | null = null;
  visible: boolean = false;
  dialogProductoVisible: boolean = false;
  producto_id: number = -1;
  editando_id: number = -1;
  uploadedFiles: any[] = [];

  currentPage: number = 1;
  currentLimit: number = 10;
  currentSort: string = '';

  categorias: any[] = [];
  products: any[] = [];
  cols: any[] = [];

  productoForm = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    precio: new FormControl<string | number>('', [Validators.required]),
    stock: new FormControl<number>(0, [Validators.required, Validators.min(0)]),
    categoriaId: new FormControl<number | null>(null, [Validators.required]),
    descripcion: new FormControl(''),
    estado: new FormControl<boolean>(true)
  });

  ngOnInit(): void {
    this.cols = [
      { field: 'id', header: 'Id' },
      { field: 'nombre', header: 'Nombre' },
      { field: 'precio', header: 'Precio' },
      { field: 'categoria_id', header: 'Categoria' },
      { field: 'stock', header: 'Stock' },
      { field: 'estado', header: 'Estado' }
    ];
    this.cargarCategorias();
  }

  cargarCategorias() {
    this.categoriaService.funListar().subscribe({
      next: (res: any) => {
        this.categorias = Array.isArray(res) ? res : [];
      },
      error: (err: any) => {
        console.error('Error al cargar categorías:', err);
      }
    });
  }

  loadProductos(event: any) {
    const rows = event.rows || 10;
    const first = event.first || 0;
    const page = Math.floor(first / rows) + 1;
    const sort = event.sortField === 'precio' ? (event.sortOrder === 1 ? 'asc' : 'desc') : '';

    this.currentPage = page;
    this.currentLimit = rows;
    this.currentSort = sort;

    this.listar(page, rows, sort);
  }

  listar(page: number = this.currentPage, limit: number = this.currentLimit, sort: string = this.currentSort) {
    this.loading = true;
    this.productoService.funListar(page, limit, this.buscador, sort, this.categoriaFiltro).subscribe({
      next: (res: any) => {
        this.products = res.data || [];
        this.totalRecords = res.total ?? this.products.length;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error al listar productos con back:', err);
        this.loading = false;
      }
    });
  }

  buscar(event: KeyboardEvent) {
    if (event.key === 'Enter' || this.buscador === '') {
      this.currentPage = 1;
      this.listar(1, this.currentLimit, this.currentSort);
    }
  }

  filtrarPorCategoria() {
    this.currentPage = 1;
    this.listar(1, this.currentLimit, this.currentSort);
  }

  openNew() {
    this.editando_id = -1;
    this.productoForm.reset({
      nombre: '',
      precio: '',
      stock: 0,
      categoriaId: null,
      descripcion: '',
      estado: true
    });
    this.dialogProductoVisible = true;
  }

  editProduct(product: any) {
    this.editando_id = product.id;
    this.productoForm.setValue({
      nombre: product.nombre || '',
      precio: product.precio !== undefined ? Number(product.precio).toFixed(2) : '',
      stock: product.stock ?? 0,
      categoriaId: product.categoria?.id || product.categoria_id || null,
      descripcion: product.descripcion || '',
      estado: product.estado !== undefined ? Boolean(product.estado) : true
    });
    this.dialogProductoVisible = true;
  }

  guardarProducto() {
    if (this.productoForm.invalid) {
      this.productoForm.markAllAsTouched();
      Swal.fire('Campos incompletos', 'Por favor completa nombre, precio, stock y categoría.', 'warning');
      return;
    }

    const val = this.productoForm.value;
    const precioNum = Number(val.precio);
    if (isNaN(precioNum) || precioNum < 0) {
      Swal.fire('Precio inválido', 'Ingresa un precio numérico válido (ej: 15.50).', 'warning');
      return;
    }

    const payload: any = {
      nombre: String(val.nombre).trim(),
      precio: precioNum.toFixed(2),
      stock: Number(val.stock),
      categoriaId: Number(val.categoriaId),
      descripcion: val.descripcion || '',
      estado: val.estado ?? true
    };

    if (this.editando_id > 0) {
      this.productoService.funModificar(this.editando_id, payload).subscribe({
        next: () => {
          this.dialogProductoVisible = false;
          this.editando_id = -1;
          this.productoForm.reset({ estado: true, stock: 0 });
          Swal.fire('ACTUALIZADO', 'Producto actualizado con éxito.', 'success');
          this.listar();
        },
        error: (err: any) => {
          const msg = Array.isArray(err.error?.message)
            ? err.error.message.join(', ')
            : (err.error?.message || 'No se pudo actualizar el producto.');
          Swal.fire('Error al actualizar', msg, 'error');
        }
      });
    } else {
      this.productoService.funGuardar(payload).subscribe({
        next: () => {
          this.dialogProductoVisible = false;
          this.productoForm.reset({ estado: true, stock: 0 });
          Swal.fire('REGISTRADO', 'Producto creado con éxito.', 'success');
          this.listar();
        },
        error: (err: any) => {
          const msg = Array.isArray(err.error?.message)
            ? err.error.message.join(', ')
            : (err.error?.message || 'No se pudo crear el producto.');
          Swal.fire('Error al registrar', msg, 'error');
        }
      });
    }
  }

  deleteProduct(product: any) {
    Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará el producto ${product.nombre}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.productoService.funEliminar(product.id).subscribe({
          next: () => {
            Swal.fire('Eliminado', 'Producto eliminado con éxito', 'success');
            this.listar();
          },
          error: (err: any) => {
            console.error(err);
            Swal.fire('Error', err.error?.message || 'No se pudo eliminar el producto', 'error');
          }
        });
      }
    });
  }

  openDialogImagen(id: number) {
    this.visible = true;
    this.producto_id = id;
    this.uploadedFiles = [];
  }

  subirImagen(event: any) {
    if (!event.files || event.files.length === 0) return;

    const formData = new FormData();
    formData.append('imagen', event.files[0]);

    this.productoService.actualizarImagen(formData, this.producto_id).subscribe({
      next: (res: any) => {
        console.log(res);
        this.visible = false;
        this.producto_id = -1;
        this.uploadedFiles = [];
        Swal.fire('Imagen actualizada', 'La imagen se subió correctamente.', 'success');
        this.listar();
      },
      error: (err: any) => {
        console.error('Error al subir imagen:', err);
        Swal.fire(
          'Error al subir imagen',
          err.error?.message || 'Verifica que la imagen sea PNG/JPG/JPEG y menor a 4MB.',
          'error'
        );
      }
    });
  }
}
