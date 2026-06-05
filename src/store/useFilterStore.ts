import { create } from 'zustand';

export type PremiumFilter = 'all' | 'premium' | 'free';
export type EnrolledFilter = 'all' | 'enrolled' | 'not_enrolled';
export type SortOption = 'rating' | 'price' | 'duration';

export interface FilterState {
  search: string;
  filterPremium: PremiumFilter;
  filterEnrolled: EnrolledFilter;
  sort: SortOption;
}

interface FilterActions {
  setSearch: (search: string) => void;
  setFilterPremium: (filterPremium: PremiumFilter) => void;
  setFilterEnrolled: (filterEnrolled: EnrolledFilter) => void;
  setSort: (sort: SortOption) => void;
  resetFilters: () => void;
}

const initialState: FilterState = {
  search: '',
  filterPremium: 'all',
  filterEnrolled: 'all',
  sort: 'rating',
};

export const useFilterStore = create<FilterState & FilterActions>((set) => ({
  ...initialState,
  setSearch: (search) => set({ search }),
  setFilterPremium: (filterPremium) => set({ filterPremium }),
  setFilterEnrolled: (filterEnrolled) => set({ filterEnrolled }),
  setSort: (sort) => set({ sort }),
  resetFilters: () => set(initialState),
}));
