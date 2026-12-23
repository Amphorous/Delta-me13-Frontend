import axios from 'axios';

// While Celestia loads new game data it answers {"maintenance": true}. Older versions did that with
// status 200, which looked like a normal answer and broke the relics page. Treat it as a failure.
axios.interceptors.response.use(res =>
  res.data?.maintenance === true
    ? Promise.reject(Object.assign(new Error('Maintenance'), { response: { ...res, status: 503 } }))
    : res
);
