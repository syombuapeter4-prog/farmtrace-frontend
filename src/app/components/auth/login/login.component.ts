import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  showPassword = signal(false);
  loading = signal(false);
  errorMsg = signal('');
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      mockRole: ['FARMER'] // TEMPORARY — MOCK LOGIN (remove once backend is ready)
    });
  }

  togglePassword(): void {
    this.showPassword.set(!this.showPassword());
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.errorMsg.set('');
    const { email, password, mockRole } = this.form.value;

    this.auth.login(email!, password!, mockRole).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.forcePasswordChange) {
          this.router.navigate(['/change-password']);
        } else if (res.role === 'FARMER') {
          this.router.navigate(['/farmer']);
        } else if (res.role === 'CLERK') {
          this.router.navigate(['/clerk']);
        }
      },
      error: (err: any) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Invalid email or password.');
      }
    });
  }
}