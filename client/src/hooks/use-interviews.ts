import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, GenerateInterviewInput, EvaluateInterviewInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

// Fetch list of interviews
export function useInterviews() {
  return useQuery({
    queryKey: [api.interviews.list.path],
    queryFn: async () => {
      const res = await fetch(api.interviews.list.path);
      if (!res.ok) throw new Error("Failed to fetch interviews");
      // Use the Zod schema from responses to validate if needed, 
      // but here we just return the JSON assuming API is correct
      return await res.json();
    },
  });
}

// Fetch single interview (with optional evaluation)
export function useInterview(id: number) {
  return useQuery({
    queryKey: [api.interviews.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.interviews.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error("Failed to fetch interview");
      }
      return await res.json();
    },
    enabled: !!id,
  });
}

// Generate new interview
export function useGenerateInterview() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (data: GenerateInterviewInput) => {
      const res = await fetch(api.interviews.generate.path, {
        method: api.interviews.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error("Failed to generate interview. Please try again.");
      }
      return await res.json();
    },
    onSuccess: (data) => {
      // Invalidate list
      queryClient.invalidateQueries({ queryKey: [api.interviews.list.path] });
      // Redirect to the new interview page
      setLocation(`/interview/${data.id}`);
      toast({
        title: "Interview Generated",
        description: "Your custom questions are ready. Good luck!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Evaluate interview
export function useEvaluateInterview(id: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: EvaluateInterviewInput) => {
      const url = buildUrl(api.interviews.evaluate.path, { id });
      const res = await fetch(url, {
        method: api.interviews.evaluate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error("Failed to submit evaluation.");
      }
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate the specific interview query to refetch with evaluation
      queryClient.invalidateQueries({ queryKey: [api.interviews.get.path, id] });
      // Also invalidate list to show updated status/score if applicable
      queryClient.invalidateQueries({ queryKey: [api.interviews.list.path] });
      toast({
        title: "Evaluation Complete",
        description: "Your answers have been analyzed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
