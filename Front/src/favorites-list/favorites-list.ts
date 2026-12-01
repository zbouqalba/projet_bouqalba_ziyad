import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { FavoritesState } from '../app/core/states/favorites/favorites.state';
import { ClearFavorites, RemoveFavorite } from '../app/core/states/favorites/favorites.actions';
import { ToastService } from '../services/Toast/toast.service';
import { PollutionLevelPipe } from '../pipes/pollution-level.pipe';
import { HighlightPollutionDirective } from '../directives/highlight-pollution.directive';

@Component({
  selector: 'app-favorites-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PollutionLevelPipe, HighlightPollutionDirective],
  templateUrl: './favorites-list.html',
  styleUrl: './favorites-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavoritesList {
  private store = inject(Store);
  private router = inject(Router);
  private toastService = inject(ToastService);

  favorites = this.store.selectSignal(FavoritesState.getFavorites);
  count = this.store.selectSignal(FavoritesState.countFavorites);

  onRemoveFavorite(id: number): void {
    this.store.dispatch(new RemoveFavorite(id));
    this.toastService.show('Retiré des favoris');
  }

  onClearAll(): void {
    if (window.confirm('Voulez-vous vraiment vider tous vos favoris ?')) {
      this.store.dispatch(new ClearFavorites());
      this.toastService.show('Tous les favoris ont été supprimés');
    }
  }

  onViewDetail(id: number): void {
    this.router.navigate(['/pollutions', id]);
  }
}
