import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class LibroService {

  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar() {
    return this.http.get(`${this.baseUrl}/libros`);
  }

  funListarPaginado(page: number = 1, limit: number = 10, q: string = '', sort: string = '') {
    let url = `${this.baseUrl}/libros/back?page=${page}&limit=${limit}&q=${encodeURIComponent(q)}`;
    if (sort) {
      url += `&sort=${sort}`;
    }
    return this.http.get(url);
  }

  funGuardar(registro: any) {
    return this.http.post(`${this.baseUrl}/libros`, registro);
  }

  funModificar(id: number, registro: any) {
    return this.http.patch(`${this.baseUrl}/libros/${id}`, registro);
  }

  funEliminar(id: number) {
    return this.http.delete(`${this.baseUrl}/libros/${id}`);
  }

  actualizarImagen(formdata: FormData, id: number) {
    return this.http.post(`${this.baseUrl}/libros/${id}/actualizar-img`, formdata);
  }
}
