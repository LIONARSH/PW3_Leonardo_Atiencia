import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  public layoutService = inject(LayoutService);

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.email, Validators.required]),
    password: new FormControl('', Validators.required),
    rememberMe: new FormControl(false)
  });

  ngOnInit() {
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      this.loginForm.patchValue({ email: savedEmail, rememberMe: true });
    }
  }

  funIngresar() {
    if (this.loginForm.invalid) return;

    this.authService.loginConNest(this.loginForm.value).subscribe({
      next: (res: any) => {
        const token = res?.access_token || res?.token || res?.data?.access_token;
        if (typeof token === 'string' && token.trim().length > 0) {
          localStorage.setItem('access_token', token);
        }
        const email = this.loginForm.get('email')?.value;
        if (this.loginForm.get('rememberMe')?.value && email) {
          localStorage.setItem('rememberedEmail', email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        this.router.navigate(['/admin']);
      },
      error: (error: any) => {
        Swal.fire({
          icon: 'error',
          title: 'Error al iniciar sesión',
          text: error.error?.message || 'Correo o contraseña incorrectos'
        });
      }
    });
  }
}
