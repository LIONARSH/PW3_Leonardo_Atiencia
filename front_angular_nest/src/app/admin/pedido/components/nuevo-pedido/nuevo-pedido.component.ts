import { Component, OnInit, inject } from '@angular/core';
import { ProductoService } from '../../../inventario/services/producto.service';
import { ClienteService } from '../../service/cliente.service';
import { PedidoService } from '../../service/pedido.service';
import { environment } from '../../../../../environments/environment.development';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-nuevo-pedido',
  templateUrl: './nuevo-pedido.component.html',
  styleUrl: './nuevo-pedido.component.scss'
})
export class NuevoPedidoComponent implements OnInit {
  private productoService = inject(ProductoService);
  private clienteService = inject(ClienteService);
  private pedidoService = inject(PedidoService);
  baseUrl = environment.urlServidor;

  carrito: any[] = [];

  loading: boolean = false;
  totalRecords: number = 0;
  buscador: string = '';
  products: any[] = [];
  cols: any[] = [];

  currentPage: number = 1;
  currentLimit: number = 10;
  currentSort: string = '';

  buscar_cliente: string = '';
  cliente: any = {};
  cliente_seleccionado: any = {};
  visible_nuevoCliente: boolean = false;
  submitted: boolean = false;

  ngOnInit(): void {
    this.cols = [
      { field: 'id', header: 'Id' },
      { field: 'nombre', header: 'Nombre' },
      { field: 'precio', header: 'Precio' },
      { field: 'categoria_id', header: 'Categoria' },
      { field: 'stock', header: 'Stock' }
    ];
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
    this.productoService.funListar(page, limit, this.buscador, sort).subscribe({
      next: (res: any) => {
        this.products = res.data || [];
        this.totalRecords = res.total ?? this.products.length;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error al listar productos:', err);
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

  addcarrito(prod: any) {
    const existente = this.carrito.find((item) => item.producto_id === prod.id);
    if (existente) {
      this.aumentarCantidad(existente);
    } else {
      const item = {
        producto_id: prod.id,
        nombre: prod.nombre,
        precio: prod.precio,
        cantidad: 1,
        stock: prod.stock
      };
      this.carrito.push(item);
    }
  }

  aumentarCantidad(prod: any) {
    if (prod.cantidad < prod.stock) {
      prod.cantidad++;
    } else {
      Swal.fire('Stock máximo', `Solo hay ${prod.stock} unidades disponibles de ${prod.nombre}.`, 'info');
    }
  }

  reducirCantidad(prod: any) {
    if (prod.cantidad > 1) {
      prod.cantidad--;
    }
  }

  quitarCarrito(prod: any) {
    const pos = this.carrito.indexOf(prod);
    if (pos !== -1) {
      this.carrito.splice(pos, 1);
    }
  }

  buscarCliente(event: KeyboardEvent) {
    if (event.key === 'Enter' && this.buscar_cliente.trim()) {
      this.clienteService.buscarCliente(this.buscar_cliente.trim()).subscribe({
        next: (res: any) => {
          this.cliente_seleccionado = res;
        },
        error: () => {
          this.cliente_seleccionado = {};
          Swal.fire('No encontrado', 'No se encontró ningún cliente con ese DNI o nombre.', 'info');
        }
      });
    }
  }

  nuevoClienteDialog() {
    this.cliente = {};
    this.submitted = false;
    this.visible_nuevoCliente = true;
  }

  guardarCliente() {
    this.submitted = true;
    if (!this.cliente.nombre_completo || !this.cliente.dni) {
      return;
    }

    this.clienteService.funGuardar(this.cliente).subscribe({
      next: (res: any) => {
        this.cliente_seleccionado = res;
        this.visible_nuevoCliente = false;
        this.cliente = {};
        this.submitted = false;
        Swal.fire('Cliente registrado', 'El cliente se guardó y seleccionó correctamente.', 'success');
      },
      error: (err: any) => {
        Swal.fire('Error', err.error?.message || 'No se pudo registrar el cliente.', 'error');
      }
    });
  }

  generarPedido() {
    if (!this.cliente_seleccionado?.id) {
      Swal.fire('Cliente requerido', 'Busca o registra un cliente antes de generar el pedido.', 'warning');
      return;
    }
    if (this.carrito.length === 0) {
      Swal.fire('Carrito vacío', 'Agrega al menos un producto al carrito.', 'warning');
      return;
    }

    const pedido = {
      cliente_id: this.cliente_seleccionado.id,
      productos: this.carrito
    };

    this.pedidoService.funGuardar(pedido).subscribe({
      next: (res: any) => {
        console.log('Pedido generado:', res);
        this.carrito = [];
        this.cliente_seleccionado = {};
        this.buscar_cliente = '';
        Swal.fire('¡Pedido generado!', `Pedido #${res.id} registrado con éxito.`, 'success');
      },
      error: (err: any) => {
        Swal.fire('Error', err.error?.message || 'No se pudo generar el pedido.', 'error');
      }
    });
  }
}
