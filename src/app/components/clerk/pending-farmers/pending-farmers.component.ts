import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClerkService } from '../../../services/clerk.service';
import { FarmerResponse } from '../../../models/farmer.model';
import { FarmerCardComponent } from '../../shared/farmer-card/farmer-card.component';

@Component({
  selector: 'app-pending-farmers',
  standalone: true,
  imports: [CommonModule, FarmerCardComponent],
  templateUrl: './pending-farmers.component.html',
  styleUrl: './pending-farmers.component.css'
})
export class PendingFarmersComponent implements OnInit {
  farmers = signal<FarmerResponse[]>([]);
  loading = signal(true);
  errorMsg = signal('');
  actioningId = signal<string | null>(null);

  constructor(private clerkService: ClerkService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.clerkService.getPendingFarmers().subscribe({
      next: (data) => { this.farmers.set(data); this.loading.set(false); },
      error: () => { this.errorMsg.set('Could not load pending farmers.'); this.loading.set(false); }
    });
  }

  onApprove(id: string): void {
    this.actioningId.set(id);
    this.clerkService.approveFarmer(id).subscribe({
      next: () => { this.actioningId.set(null); this.load(); },
      error: () => this.actioningId.set(null)
    });
  }

  onReject(id: string): void {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    this.actioningId.set(id);
    this.clerkService.rejectFarmer(id, reason).subscribe({
      next: () => { this.actioningId.set(null); this.load(); },
      error: () => this.actioningId.set(null)
    });
  }
}