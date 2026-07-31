import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FarmerService } from '../../../services/farmer.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent implements OnInit {
  hasUnread = signal(false);
  status = signal<string>('');

  constructor(
    private farmerService: FarmerService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.hasUnread.set(!!this.auth.currentUser()?.hasUnreadNotification);
    this.status.set(this.auth.currentUser()?.status ?? '');
  }

  acknowledge(): void {
    this.farmerService.acknowledgeNotification().subscribe({
      next: () => {
        this.auth.acknowledgeNotificationLocally();
        this.hasUnread.set(false);
      }
    });
  }

  statusMessage(): string {
    switch (this.status()) {
      case 'APPROVED': return 'Your registration has been approved. You now have full access.';
      case 'REJECTED': return 'Your registration was rejected. Contact your cooperative for details.';
      case 'PENDING': return 'Your registration is awaiting clerk approval.';
      default: return 'Please verify your email to proceed.';
    }
  }
}