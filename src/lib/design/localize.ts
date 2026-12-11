/** Portuguese copy when the site is in PT and the field is filled, English otherwise. */
export const pickLocalized = (isPt: boolean, en?: string | null, pt?: string | null) =>
  (isPt && pt?.trim() ? pt : en) ?? ''
