// Pure rule: does a listing satisfy a saved search? Used for alerts and easy to unit test.
export type SearchCriteria = { transactionType: string; city: string; propertyType?: string | null };
export type ListingFacts = { transactionType?: string; city?: string; propertyType?: string };

export function matchesSavedSearch(search: SearchCriteria, listing: ListingFacts): boolean {
  if (listing.transactionType !== search.transactionType) return false;
  if (listing.city !== search.city) return false;
  if (search.propertyType && listing.propertyType !== search.propertyType) return false;
  return true;
}
