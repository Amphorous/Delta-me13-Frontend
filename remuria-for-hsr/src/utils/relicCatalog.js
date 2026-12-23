import { useEffect, useState } from 'react';
import axios from 'axios';
import { namesByTid } from './relicNames';

const EMPTY = { sets: [], relics: [], names: new Map() };

// locale -> Promise of the catalogue. It holds every relic and set name of a language, so one request
// replaces one per relic. A failed or empty answer is forgotten, so the next page tries again.
const catalogs = new Map();

function loadCatalog(locale) {
  if (!catalogs.has(locale)) {
    catalogs.set(locale, axios.get(`${import.meta.env.VITE_TRANSLATION_API_URL}/hsr/relic-catalog/${locale}`)
      .then(({ data }) => {
        if (!data.relics?.length) catalogs.delete(locale);
        return { sets: data.sets ?? [], relics: data.relics ?? [], names: namesByTid(data) };
      })
      .catch(() => {
        catalogs.delete(locale);
        return EMPTY;
      }));
  }
  return catalogs.get(locale);
}

export function useRelicCatalog(locale) {
  const [state, setState] = useState({ ...EMPTY, loading: true });
  useEffect(() => {
    let cancelled = false;
    setState(prev => ({ ...prev, loading: true }));
    loadCatalog(locale).then(catalog => { if (!cancelled) setState({ ...catalog, loading: false }); });
    return () => { cancelled = true; };
  }, [locale]);
  return state;
}
