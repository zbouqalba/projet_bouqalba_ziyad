import { ChangeDetectionStrategy, Component, computed, EventEmitter, inject, OnInit, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { PollutionService } from '../services/Pollution/pollution-service';
import { PollutionLevelPipe } from '../pipes/pollution-level.pipe';
import { HighlightPollutionDirective } from '../directives/highlight-pollution.directive';
import { FavoritesState } from '../app/core/states/favorites/favorites.state';
import { RemoveFavorite, ToggleFavorite } from '../app/core/states/favorites/favorites.actions';
import { ToastService } from '../services/Toast/toast.service';
import type { PollutionData } from '../types/types';

@Component({
  selector: 'app-pollution-list',
  standalone: true,
  imports: [CommonModule, PollutionLevelPipe, HighlightPollutionDirective],
  templateUrl: './pollution-list.html',
  styleUrl: './pollution-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PollutionList implements OnInit {
  private pollutionService = inject(PollutionService);
  private router = inject(Router);
  private store = inject(Store);
  private toastService = inject(ToastService);

  private isFavoriteSelector = this.store.selectSignal(FavoritesState.isFavorite);

  pollutions = signal<PollutionData[]>([]);
  searchTerm = signal<string>('');
  selectedType = signal<string>('');

  filteredPollutions = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const type = this.selectedType();

    return this.pollutions().filter((pollution) => {
      const matchesTerm =
        !term ||
        pollution.title.toLowerCase().includes(term) ||
        pollution.lieu.toLowerCase().includes(term) ||
        pollution.description.toLowerCase().includes(term);

      const matchesType = !type || pollution.typePollution === type;

      return matchesTerm && matchesType;
    });
  });

  @Output() addPollution = new EventEmitter<void>();
  @Output() viewDetail = new EventEmitter<number>();
  @Output() update = new EventEmitter<number>();
  @Output() viewUsers = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  ngOnInit(): void {
    this.loadPollutions();
  }

  loadPollutions(): void {
    this.pollutionService.listPollutions().subscribe({
      next: (response: PollutionData[]) => {
        this.pollutions.set([...(response || [])]);
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des pollutions', err);
      }
    });
  }

  isFavorite(id: number): boolean {
    return this.isFavoriteSelector()(id);
  }

  onToggleFavorite(pollution: PollutionData): void {
    const alreadyFav = this.isFavorite(pollution.id);
    this.store.dispatch(new ToggleFavorite(pollution));
    this.toastService.show(alreadyFav ? 'Retiré des favoris' : 'Ajouté aux favoris ★');
  }

  deletePollution(id: number): void {
    this.pollutionService.deletePollution(id).subscribe({
      next: () => {
        this.pollutions.update((items) => items.filter((p) => p.id !== id));
        this.store.dispatch(new RemoveFavorite(id));
      },
      error: (err) => {
        console.error('Erreur lors de la suppression', err);
      }
    });
  }

  onUpdate(id: number): void {
    this.update.emit(id);
    this.router.navigate(['/pollutions', id, 'edit']);
  }

  onViewDetail(id: number): void {
    this.viewDetail.emit(id);
    this.router.navigate(['/pollutions', id]);
  }

  onAddPollution(): void {
    this.addPollution.emit();
    this.router.navigate(['/pollutions', 'new']);
  }

  onViewUsers(): void {
    this.viewUsers.emit();
    this.router.navigate(['/users']);
  }

  onLogout(): void {
    this.logout.emit();
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  onTypeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedType.set(target.value);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedType.set('');
  }
}
