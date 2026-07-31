import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FarmerService } from '../../../services/farmer.service';
import { FarmerResponse, FarmPhoto } from '../../../models/farmer.model';

@Component({
  selector: 'app-farm-information',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './farm-information.component.html',
  styleUrl: './farm-information.component.css'
})
export class FarmInformationComponent implements OnInit {
  profile = signal<FarmerResponse | null>(null);
  loading = signal(true);
  errorMsg = signal('');
  uploadError = signal('');

  constructor(private farmerService: FarmerService) {}

  ngOnInit(): void {
    this.farmerService.getProfile().subscribe({
      next: (data) => { this.profile.set(data); this.loading.set(false); },
      error: () => { this.errorMsg.set('Could not load farm information.'); this.loading.set(false); }
    });
  }

  mapsLink(lat: number, lng: number): string {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  }

  // TEMPORARY - MOCK PHOTO UPLOAD (replace with real upload API call once backend is ready)
  onFileSelected(event: Event): void {
    this.uploadError.set('');
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files || files.length === 0) return;

    const currentPhotos = this.profile()?.photos ?? [];
    if (currentPhotos.length + files.length > 5) {
      this.uploadError.set('You can upload a maximum of 5 photos.');
      input.value = '';
      return;
    }

    Array.from(files).forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        this.uploadError.set(`${file.name} exceeds 5MB limit.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const newPhoto: FarmPhoto = {
          id: 'photo-' + Date.now() + '-' + Math.random().toString(36).slice(2),
          fileUrl: reader.result as string,
          uploadedAt: new Date().toISOString()
        };
        const current = this.profile();
        if (current) {
          this.profile.set({ ...current, photos: [...current.photos, newPhoto] });
        }
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  removePhoto(photoId: string): void {
    const current = this.profile();
    if (current) {
      this.profile.set({ ...current, photos: current.photos.filter(p => p.id !== photoId) });
    }
  }
  // END TEMPORARY MOCK PHOTO UPLOAD
}