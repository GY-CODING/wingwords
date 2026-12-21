/** A page of a paginated resource, as the app's `/api` routes return it. */
export interface Page<TItem> {
  items: TItem[];
  hasNext: boolean;
}
