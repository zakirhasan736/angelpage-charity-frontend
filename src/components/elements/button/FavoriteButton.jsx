'use client';

import React from 'react';
import { FavoriteOutlineIcon } from '@/icons';
import { useSession } from 'next-auth/react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite } from '../../../store/favoritesSlice';
import { ToastService } from '../notifications/ToastService';

/**
 * Heart toggle for products and charities. Updates instantly (optimistic, in
 * favoritesSlice) everywhere the item appears and in the header count; rolls
 * back with a message if the server refuses.
 */
const FavoriteButton = ({ itemId, type }) => {
  const { data: session } = useSession() || {};
  const dispatch = useDispatch();
  const isFavorite = useSelector(state =>
    state.favorites.items.includes(itemId)
  );

  const handleFavoriteToggle = async event => {
    // cards are links: don't navigate when tapping the heart
    event.preventDefault();
    event.stopPropagation();
    if (!session?.user?.id) {
      ToastService.error('Sign in to save favourites');
      return;
    }
    const adding = !isFavorite;
    try {
      await dispatch(
        toggleFavorite({
          userId: session.user.id,
          itemId,
          type,
          token: session.token,
        })
      ).unwrap();
      ToastService.success(
        adding ? 'Saved to favourites' : 'Removed from favourites'
      );
    } catch {
      ToastService.error('Couldn’t update favourites. Please try again.');
    }
  };

  const label = isFavorite ? 'Remove from favourites' : 'Save to favourites';
  return (
    <button
      type="button"
      className="favorite-btn-item cursor-pointer p-3 transition active:scale-90"
      onClick={handleFavoriteToggle}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
    >
      <FavoriteOutlineIcon
        fillColor={isFavorite ? '#611192' : 'none'}
        strokeColor={isFavorite ? '#611192' : '#131313'}
      />
    </button>
  );
};

export default FavoriteButton;
