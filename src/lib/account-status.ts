/** Dipakai halaman depan untuk memilih tombol yang tepat. */
export type AccountStatus = {
  isSignedIn: boolean;
  hasInvitations: boolean;
  /** Ada undangan yang belum pernah terbit */
  hasDraft: boolean;
};

export const visitorStatus: AccountStatus = {
  isSignedIn: false,
  hasInvitations: false,
  hasDraft: false,
};
