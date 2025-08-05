import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGoalSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { X, Plus, Trash2 } from "lucide-react";
import { z } from "zod";

const formSchema = insertGoalSchema.extend({
  initialMaterials: z.array(z.object({
    title: z.string().min(1, "Material name is required"),
    type: z.enum(["book", "video", "article", "practice", "documentation"]),
    url: z.string().optional(),
  })).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface NewGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewGoalModal({ isOpen, onClose }: NewGoalModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [materials, setMaterials] = useState([{ title: "", type: "book" as const, url: "" }]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      startDate: new Date().toISOString().split('T')[0],
      endDate: "",
      priority: "medium",
      studyHoursPerWeek: "5-10 hours",
      status: "not_started",
      progress: 0,
    },
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { initialMaterials, ...goalData } = data;
      const response = await apiRequest("POST", "/api/goals", goalData);
      const goal = await response.json();

      // Create initial materials if any
      if (initialMaterials && initialMaterials.length > 0) {
        for (const material of initialMaterials.filter(m => m.title.trim())) {
          await apiRequest("POST", "/api/materials", {
            ...material,
            goalId: goal.id,
            status: "not_started",
          });
        }
      }

      return goal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Goal created",
        description: "Your learning goal has been successfully created.",
      });
      onClose();
      form.reset();
      setMaterials([{ title: "", type: "book", url: "" }]);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create goal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: FormData) => {
    const filteredMaterials = materials.filter(m => m.title.trim());
    createGoalMutation.mutate({
      ...data,
      initialMaterials: filteredMaterials,
    });
  };

  const addMaterial = () => {
    setMaterials([...materials, { title: "", type: "book", url: "" }]);
  };

  const removeMaterial = (index: number) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  const updateMaterial = (index: number, field: string, value: string) => {
    const updated = [...materials];
    updated[index] = { ...updated[index], [field]: value };
    setMaterials(updated);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Create New Learning Goal
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Goal Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Learn React.js Fundamentals" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe what you want to achieve with this goal..."
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target End Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="studyHoursPerWeek"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Study Hours per Week</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="5-10 hours">5-10 hours</SelectItem>
                      <SelectItem value="10-15 hours">10-15 hours</SelectItem>
                      <SelectItem value="15-20 hours">15-20 hours</SelectItem>
                      <SelectItem value="20+ hours">20+ hours</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority Level</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="low" id="low" />
                        <Label htmlFor="low">Low</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="medium" id="medium" />
                        <Label htmlFor="medium">Medium</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="high" id="high" />
                        <Label htmlFor="high">High</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <Label className="text-sm font-medium text-slate-900 mb-2 block">
                Initial Study Materials (Optional)
              </Label>
              <div className="space-y-3">
                {materials.map((material, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <Input
                      placeholder="Material name or URL"
                      value={material.title}
                      onChange={(e) => updateMaterial(index, "title", e.target.value)}
                      className="flex-1"
                    />
                    <Select
                      value={material.type}
                      onValueChange={(value) => updateMaterial(index, "type", value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="book">Book</SelectItem>
                        <SelectItem value="video">Video Course</SelectItem>
                        <SelectItem value="article">Article</SelectItem>
                        <SelectItem value="practice">Practice</SelectItem>
                        <SelectItem value="documentation">Documentation</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMaterial(index)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={addMaterial}
                  className="flex items-center space-x-2 text-primary hover:text-blue-600"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Another Material</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createGoalMutation.isPending}
                className="bg-primary hover:bg-blue-600"
              >
                {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
