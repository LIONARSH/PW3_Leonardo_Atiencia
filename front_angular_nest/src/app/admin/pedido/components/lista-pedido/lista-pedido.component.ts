import { Component, OnInit, inject } from '@angular/core';
import { PedidoService } from '../../service/pedido.service';

@Component({
  selector: 'app-lista-pedido',
  templateUrl: './lista-pedido.component.html',
  styleUrl: './lista-pedido.component.scss'
})
export class ListaPedidoComponent implements OnInit {
  private pedidoService = inject(PedidoService);

  mostrar_pedido: boolean = false;
  detalle_pedido: any;
  pedidos: any[] = [];

  ngOnInit(): void {
    this.getPedidos();
  }

  getPedidos() {
    this.pedidoService.funListar().subscribe({
      next: (res: any) => {
        this.pedidos = res || [];
      },
      error: (err: any) => {
        console.error('Error al listar pedidos:', err);
      }
    });
  }

  showDialogPedido(pedido: any) {
    this.mostrar_pedido = true;
    this.detalle_pedido = pedido;
  }
}
