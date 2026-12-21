import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { PrimengModule } from '../../primeng/primeng.module';
import { ListaPedidoComponent } from './components/lista-pedido/lista-pedido.component';
import { NuevoPedidoComponent } from './components/nuevo-pedido/nuevo-pedido.component';

@NgModule({
  declarations: [
    ListaPedidoComponent,
    NuevoPedidoComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    PrimengModule
  ],
  exports: [
    ListaPedidoComponent,
    NuevoPedidoComponent
  ]
})
export class PedidoModule { }
