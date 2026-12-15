import { useEffect, useState } from 'react';
import { useAuth } from '../store/auth';
import { api } from './client';
export function useData(path) {
  const token = useAuth((state) => state.token);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({});
  const key = path + '#' + version;
  useEffect(() => {
    let current = true;
    api(path, { token })
      .then((data) => {
        if (current) setResult({ data, key });
      })
      .catch((error) => {
        if (current) setResult({ error: error.message, key });
      });
    return () => {
      current = false;
    };
  }, [path, key, token]);
  return {
    ...(result.key === key ? result : { loading: true }),
    reload: () => setVersion((v) => v + 1),
  };
}
