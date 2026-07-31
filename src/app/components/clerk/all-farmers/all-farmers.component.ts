import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClerkService } from '../../../services/clerk.service';
import { FarmerResponse } from '../../../models/farmer.model';
import { FarmerCardComponent } from '../../shared/farmer-card/farmer-card.component';

@Component({
  selector: 'app-all-farmers',
  standalone: true,
  imports: [CommonModule, FarmerCardComponent],
  templateUrl: './all-farmers.component.html',
  styleUrl: './all-farmers.component.css'
})
export class AllFarmersComponent implements OnInit {
  farmers = signal<FarmerResponse[]>([]);
  loading = signal(true);
  errorMsg = signal('');
  searchTerm = signal('');

  filtered = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.farmers();
    return this.farmers().filter(f =>
      f.fullName.toLowerCase().includes(term) ||
      f.county.toLowerCase().includes(term) ||
      f.cooperativeName.toLowerCase().includes(term)
    );
  });

  constructor(private clerkService: ClerkService) {}

  ngOnInit(): void {
    this.clerkService.getAllFarmers().subscribe({
      next: (data) => { this.farmers.set(data); this.loading.set(false); },
      error: () => { this.errorMsg.set('Could not load farmers.'); this.loading.set(false); }
    });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }
}