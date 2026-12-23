import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from '../store/authSlice';
import { fetchBindings } from '../store/bindingsSlice';

// Asks once per page load who is logged in, and then which UIDs belong to them.
export function useAuthCheck() {
  const dispatch = useDispatch();
  const auth = useSelector(state => state.auth);

  useEffect(() => { dispatch(checkAuth()); }, [dispatch]);
  useEffect(() => {
    if (auth?.authenticated) dispatch(fetchBindings());
  }, [auth?.authenticated, dispatch]);

  return auth;
}
