import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { CooperativeService } from '../../../services/cooperative.service';
import { Cooperative } from '../../../models/cooperative.model';

const MAX_PHOTOS = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  cooperatives = signal<Cooperative[]>([]);
  selectedPhotos: File[] = [];
  loading = signal(false);
  errorMsg = signal('');
  successMsg = signal('');
  locating = signal(false);
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private coopService: CooperativeService,
    private router: Router
  ) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      nationalId: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      phone: ['', Validators.required],
      farmSizeAcres: [null as number | null, [Validators.required, Validators.min(0.1)]],
      cropType: ['TEA', Validators.required],
      county: ['', Validators.required],
      location: ['', Validators.required],
      cooperativeId: ['', Validators.required],
      customCooperativeName: [''],
      gpsLatitude: [null as number | null, Validators.required],
      gpsLongitude: [null as number | null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.coopService.getAll().subscribe({
      next: (data) => this.cooperatives.set(data),
      error: () => this.errorMsg.set('Could not load cooperatives.')
    });

    this.form.get('cooperativeId')?.valueChanges.subscribe(value => {
      const customControl = this.form.get('customCooperativeName');
      if (value === 'OTHER') {
        customControl?.setValidators([Validators.required]);
      } else {
        customControl?.clearValidators();
      }
      customControl?.updateValueAndValidity();
    });
  }

  isOtherSelected(): boolean {
    return this.form.get('cooperativeId')?.value === 'OTHER';
  }

  useMyLocation(): void {
    if (!navigator.geolocation) return;
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.form.patchValue({
          gpsLatitude: pos.coords.latitude,
          gpsLongitude: pos.coords.longitude
        });
        this.locating.set(false);
      },
      () => this.locating.set(false)
    );
  }

  onPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length > MAX_PHOTOS) {
      this.errorMsg.set(`Maximum ${MAX_PHOTOS} photos allowed.`); return;
    }
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        this.errorMsg.set('Only JPG and PNG photos are allowed.'); return;
      }
      if (file.size > MAX_FILE_SIZE) {
        this.errorMsg.set('Each photo must be 5MB or smaller.'); return;
      }
    }
    this.errorMsg.set('');
    this.selectedPhotos = files;
  }

  // TEMPORARY - converts File objects to base64 data URLs for mock storage
  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.selectedPhotos.length === 0) {
      this.errorMsg.set('Please attach at least one farm photo.'); return;
    }

    this.loading.set(true);
    this.errorMsg.set('');

    const formData = new FormData();
    Object.entries(this.form.value).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    // TEMPORARY - convert selected photos to data URLs and attach as JSON so the mock service can store them
    const photoDataUrls = await Promise.all(
      this.selectedPhotos.map(photo => this.readFileAsDataUrl(photo))
    );
    formData.append('photoDataUrls', JSON.stringify(photoDataUrls));
    this.selectedPhotos.forEach(photo => formData.append('farmPhotos', photo));

    this.auth.register(formData).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMsg.set('Registration successful! Check your email to verify your account.');
        setTimeout(() => this.router.navigate(['/login']), 2500);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Registration failed. Please check your details.');
      }
    });
  }
}