import { useEffect } from 'react';

const APP_NAME = 'Employee Management System';

/** Sets the browser tab title for the current page. */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME;
  }, [title]);
}
