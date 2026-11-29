import { QueryClient, type UseMutationOptions } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
      staleTime: 60_000,
    },
  },
});

export type ApiFnReturnType<Fn extends (...args: never[]) => Promise<unknown>> = Awaited<
  ReturnType<Fn>
>;

export type MutationConfig<MutationFn extends (...args: never[]) => Promise<unknown>> =
  UseMutationOptions<ApiFnReturnType<MutationFn>, Error, Parameters<MutationFn>[0]>;
