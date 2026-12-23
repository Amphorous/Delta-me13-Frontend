import { useEffect, useState } from 'react';
import { getBuilds } from '../../../utils/buildsApi';
import { mergeBuilds } from '../../../utils/phoneBuilds';

const MAX_PAGES = 100; // 2000 builds: only there to stop a server that always says "more"

// All visible builds of a player. The server sends 20 at a time, so the first page shows at once and the rest follows.
// A refresh keeps the old list on screen until the new one is complete.
export function usePhoneBuilds(uid, refreshKey) {
  const [state, setState] = useState({ uid: null, builds: null, complete: false, failed: false });

  useEffect(() => {
    const request = new AbortController();
    async function load() {
      let all = [];
      try {
        for (let page = 1, more = true; more && page <= MAX_PAGES; page++) {
          const data = await getBuilds(uid, page, { order: 'DESC', signal: request.signal });
          all = mergeBuilds(all, data.builds ?? []);
          more = !!data.hasMore;
          const next = { uid, builds: all, complete: !more, failed: false };
          setState(old => more && old.uid === uid && old.complete ? old : next);
        }
      } catch {
        if (request.signal.aborted) return;
        setState(old => old.uid === uid && old.builds ? { ...old, failed: true } : { uid, builds: null, complete: false, failed: true });
      }
    }
    load();
    return () => request.abort();
  }, [uid, refreshKey]);

  return state.uid === uid ? state : { uid, builds: null, complete: false, failed: false };
}
