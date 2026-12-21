import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';

export const peticionInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const rawToken = localStorage.getItem('access_token');
  const token =
    rawToken && rawToken !== 'null' && rawToken !== 'undefined' && rawToken.trim().length > 0
      ? rawToken.trim()
      : null;

  const headers: Record<string, string> = {
    'Accept': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const peticion = req.clone({
    setHeaders: headers
  });

  return next(peticion).pipe(
    catchError((error: any) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        const esRutaAuth =
          req.url.includes('/auth/login') ||
          req.url.includes('/auth/register') ||
          req.url.includes('/auth/forgot-password');

        if (!esRutaAuth) {
          localStorage.removeItem('access_token');
          Swal.fire({
            icon: 'warning',
            title: 'Sesión expirada',
            text: 'Por favor, inicia sesión nuevamente.'
          });
          router.navigate(['/auth/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
