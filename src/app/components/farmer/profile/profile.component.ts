import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FarmerService } from '../../../services/farmer.service';
import { FarmerResponse } from '../../../models/farmer.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  profile = signal<FarmerResponse | null>(null);
  loading = signal(true);
  errorMsg = signal('');

  constructor(private farmerService: FarmerService) {}

  ngOnInit(): void {
    this.farmerService.getProfile().subscribe({
      next: (data) => { this.profile.set(data); this.loading.set(false); },
      error: () => { this.errorMsg.set('Could not load your profile.'); this.loading.set(false); }
    });
  }

  statusClass(status: string | undefined): string {
    switch (status) {
      case 'APPROVED': return 'badge badge-success';
      case 'PENDING': return 'badge badge-warning';
      case 'REJECTED': return 'badge badge-danger';
      default: return 'badge';
    }
  }
}