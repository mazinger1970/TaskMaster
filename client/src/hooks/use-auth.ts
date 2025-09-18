import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'manager' | 'member';
  avatar?: string | null;
}

interface AuthResponse {
  user: AuthUser;
}

export function useAuth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check current authentication status
  const { data: authData, isLoading, error } = useQuery<AuthResponse | null>({
    queryKey: ['/api/auth/me'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            return null; // Not authenticated
          }
          throw new Error(`${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      } catch (error) {
        console.error('Auth check error:', error);
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/logout");
      return response.json();
    },
    onSuccess: () => {
      // Clear auth data from cache
      queryClient.setQueryData(['/api/auth/me'], null);
      
      // Invalidate all queries to clear cached data
      queryClient.invalidateQueries();
      
      toast({
        title: "로그아웃 완료",
        description: "성공적으로 로그아웃되었습니다.",
      });
      
      // Redirect to login
      setLocation("/login");
    },
    onError: (error: Error) => {
      console.error('Logout error:', error);
      toast({
        variant: "destructive",
        title: "로그아웃 오류",
        description: "로그아웃 중 오류가 발생했습니다.",
      });
    },
  });

  const user = authData?.user;
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';

  return {
    user,
    isAuthenticated,
    isAdmin,
    isManager,
    isLoading,
    error,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}