import type { RejectedFileResponse } from '@searchnest/contracts';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import { i18n } from '@/lib/i18n';
import { getProblem, handleApiError } from '@/utils/api';

type ImportIds = { workspaceId: string; indexId: string; importId: string };

const getRejectedFile = async ({
  workspaceId,
  indexId,
  importId,
}: ImportIds): Promise<RejectedFileResponse> => {
  const response = await api.get<RejectedFileResponse>(
    ApiRoutes.imports.rejectedFile(workspaceId, indexId, importId),
  );
  return response.data;
};

export const useDownloadRejectedFile = () =>
  useMutation({
    mutationFn: getRejectedFile,
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => {
      if (getProblem(error)?.status === 410) toast.error(i18n.t('imports:detail.file-gone'));
      else handleApiError(error);
    },
  });
