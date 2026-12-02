import { useCallback, useEffect, useState } from 'react';
import { getEmployee } from '../api/employees';
import { getErrorMessage, getStatus, isCanceled } from '../api/errors';

/**
 * Loads one employee by id and turns API failures into friendly messages:
 * 403 = another user's employee, 404/400 = no such employee. (401 is handled globally.)
 */
export default function useEmployee(id) {
  const [employee, setEmployee] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [error, setError] = useState({ title: '', message: '', notFound: false });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    getEmployee(id, controller.signal)
      .then((result) => {
        setEmployee(result);
        setStatus('success');
      })
      .catch((requestError) => {
        if (isCanceled(requestError)) return;
        const code = getStatus(requestError);
        if (code === 403) {
          setError({
            notFound: true,
            title: 'Access denied',
            message: 'This employee belongs to another user. You can only view and change your own employees.',
          });
        } else if (code === 404 || code === 400) {
          setError({
            notFound: true,
            title: 'Employee not found',
            message: 'This employee does not exist or may have been deleted.',
          });
        } else {
          setError({ notFound: false, title: 'Could not load employee', message: getErrorMessage(requestError) });
        }
        setStatus('error');
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { employee, status, error, reload };
}
