import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  public layoutService = inject(LayoutService);

  registerForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required])
  });

  funRegister() {
    if (this.registerForm.invalid) return;

    const val = this.registerForm.value;
    if (val.password !== val.confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Contraseñas no coinciden',
        text: 'Por favor, asegúrate de que ambas contraseñas sean idénticas.'
      });
      return;
    }

    const payload = {
      name: val.name,
      email: val.email,
      password: val.password
    };

    this.authService.registroConNest(payload).subscribe({
      next: (res: any) => {
        Swal.fire({
          icon: 'success',
          title: '¡Registro exitoso!',
          text: 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.'
        }).then(() => {
          this.router.navigate(['/auth/login']);
        });
      },
      error: (error: any) => {
        Swal.fire({
          icon: 'error',
          title: 'Error al registrarse',
          text: error.error?.message || 'Ocurrió un error al crear la cuenta.'
        });
      }
    });
  }
}
