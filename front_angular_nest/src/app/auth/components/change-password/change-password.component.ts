import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  public layoutService = inject(LayoutService);

  changePasswordForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required])
  });

  funCambiarPassword() {
    if (this.changePasswordForm.invalid) return;

    const val = this.changePasswordForm.value;
    if (val.newPassword !== val.confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Contraseñas no coinciden',
        text: 'La nueva contraseña y su confirmación deben ser iguales.'
      });
      return;
    }

    const payload = {
      email: val.email,
      newPassword: val.newPassword
    };

    this.authService.forgotPassword(payload).subscribe({
      next: (res: any) => {
        Swal.fire({
          icon: 'success',
          title: '¡Contraseña actualizada!',
          text: 'Tu contraseña ha sido restablecida exitosamente.'
        }).then(() => {
          this.router.navigate(['/auth/login']);
        });
      },
      error: (error: any) => {
        Swal.fire({
          icon: 'error',
          title: 'Error al cambiar contraseña',
          text: error.error?.message || 'No se pudo actualizar la contraseña. Verifica tu correo.'
        });
      }
    });
  }
}
