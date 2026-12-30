import { useSWRConfig } from 'swr';

export default function useListCache(endpoint) {
  const { mutate } = useSWRConfig();
  const matches = (key) => typeof key === 'string' && key.startsWith(`${endpoint}?`);

  return {
    // Keep visible rows while refreshing, but discard outdated data on other screens.
    refresh: () => mutate(matches, undefined, { populateCache: false }),
    clear: () => mutate(matches, undefined),
  };
}
