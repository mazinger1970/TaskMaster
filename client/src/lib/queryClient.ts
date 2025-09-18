import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

// Global 401 handler for session expiry
let isRedirectingToLogin = false;

function handle401Error() {
  if (isRedirectingToLogin) return;
  isRedirectingToLogin = true;
  
  // Clear auth data
  queryClient.setQueryData(['/api/auth/me'], null);
  queryClient.invalidateQueries();
  
  // Navigate to login page
  window.location.href = '/login';
  
  // Reset flag after navigation
  setTimeout(() => {
    isRedirectingToLogin = false;
  }, 1000);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
      onError: (error) => {
        if (error.message.includes('401')) {
          handle401Error();
        }
      },
    },
  },
});

// Global query error handler
queryClient.getQueryCache().subscribe((event) => {
  if (event?.type === 'updated' && event?.query?.state?.error) {
    const error = event.query.state.error as Error;
    if (error.message.includes('401')) {
      handle401Error();
    }
  }
});
