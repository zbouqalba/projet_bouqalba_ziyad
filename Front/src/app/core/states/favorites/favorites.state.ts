import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import type { Pollution } from '../../../../types/types';
import {
  AddFavorite,
  ClearFavorites,
  RemoveFavorite,
  ToggleFavorite,
} from './favorites.actions';

export interface FavoritesStateModel {
  items: Pollution[];
}

@State<FavoritesStateModel>({
  name: 'favorites',
  defaults: {
    items: [],
  },
})
@Injectable()
export class FavoritesState {
  @Selector()
  static getFavorites(state: FavoritesStateModel): Pollution[] {
    return state.items;
  }

  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  @Selector()
  static isFavorite(state: FavoritesStateModel) {
    return (id: number | string): boolean =>
      state.items.some((p) => String(p.id) === String(id));
  }

  @Action(AddFavorite)
  add(ctx: StateContext<FavoritesStateModel>, action: AddFavorite): void {
    const state = ctx.getState();
    if (!state.items.some((p) => p.id === action.payload.id)) {
      ctx.patchState({ items: [...state.items, action.payload] });
    }
  }

  @Action(RemoveFavorite)
  remove(ctx: StateContext<FavoritesStateModel>, action: RemoveFavorite): void {
    const state = ctx.getState();
    ctx.patchState({
      items: state.items.filter((p) => String(p.id) !== String(action.payloadId)),
    });
  }

  @Action(ClearFavorites)
  clear(ctx: StateContext<FavoritesStateModel>): void {
    ctx.patchState({ items: [] });
  }

  @Action(ToggleFavorite)
  toggle(ctx: StateContext<FavoritesStateModel>, action: ToggleFavorite): void {
    const state = ctx.getState();
    const exists = state.items.some((p) => p.id === action.payload.id);

    if (exists) {
      ctx.patchState({
        items: state.items.filter((p) => p.id !== action.payload.id),
      });
    } else {
      ctx.patchState({
        items: [...state.items, action.payload],
      });
    }
  }
}
