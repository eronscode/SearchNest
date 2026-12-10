import { useState } from 'react';
import { readDismissedImportIds, saveDismissedImportIds } from '@/utils/dismissedImports';

export const useDismissedImports = () => {
  const [ids, setIds] = useState(readDismissedImportIds);

  const dismiss = (id: string) => {
    const next = [...ids.filter((item) => item !== id), id];
    saveDismissedImportIds(next);
    setIds(next);
  };

  return { isDismissed: (id: string) => ids.includes(id), dismiss };
};
