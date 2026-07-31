import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FarmerResponse } from '../../../models/farmer.model';

@Component({
  selector: 'app-farmer-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './farmer-card.component.html',
  styleUrl: './farmer-card.component.css'
})
export class FarmerCardComponent {
  @Input({ required: true }) farmer!: FarmerResponse;
  @Input() showActions = false;
  @Input() actionLoading = false;
  @Output() approve = new EventEmitter<string>();
  @Output() reject = new EventEmitter<string>();

  statusClass(status: string): string {
    switch (status) {
      case 'APPROVED': return 'badge badge-success';
      case 'PENDING': return 'badge badge-warning';
      case 'REJECTED': return 'badge badge-danger';
      default: return 'badge';
    }
  }
}