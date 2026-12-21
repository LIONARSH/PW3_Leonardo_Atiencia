import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar(page: number = 1, limit: number = 10, q: string = '', sort: string = '', categoriaId?: number | null) {
    let url = `${this.baseUrl}/producto/back?page=${page}&limit=${limit}&q=${encodeURIComponent(q)}`;
    if (sort) {
      url += `&sort=${sort}`;
    }
    if (categoriaId) {
      url += `&categoriaId=${categoriaId}`;
    }
    return this.http.get(url);
  }

  funListar2(params?: any) {
    return this.http.get(`${this.baseUrl}/producto/back`, { params });
  }

  funGuardar(registro: any) {
    return this.http.post(`${this.baseUrl}/producto`, registro);
  }

  funModificar(id: number, registro: any) {
    return this.http.patch(`${this.baseUrl}/producto/${id}`, registro);
  }

  funEliminar(id: number) {
    return this.http.delete(`${this.baseUrl}/producto/${id}`);
  }

  actualizarImagen(formdata: FormData, id: number) {
    return this.http.post(`${this.baseUrl}/producto/${id}/actualizar-img`, formdata);
  }
}
