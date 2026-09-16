// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Trash2,
  Edit,
  Save,
  FolderPlus,
  Type,
  RefreshCw,
  Brain,
  AlertCircle,
  Loader,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { generatePreliminariesWithAI } from "@/utils/preliminariesAIService";

interface PrelimItem {
  itemNo: string;
  description: string;
  amount: number;
  isHeader?: boolean;
  source: "ai" | "user";
}

interface PrelimSection {
  title: string;
  items: PrelimItem[];
}

interface PreliminariesBuilderProps {
  quoteData: any;
  onPreliminariesUpdate: (sections: PrelimSection[]) => void;
  onSaveToQuote: (sections: PrelimSection[]) => void;
}

const PreliminariesBuilder = ({
  quoteData,
  onPreliminariesUpdate,
  onSaveToQuote,
}: PreliminariesBuilderProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<{
    sectionIndex: number;
    itemIndex: number;
  } | null>(null);

  // Initialize sections from quoteData, falling back to the step-3
  // preliminary options (so click-through quotes arrive with items that
  // still need QS review), then to a single empty section.
  // Saved builder sections with items always win; clearing everything
  // re-seeds from step-3 options on revisit (untick there to truly remove).
  const initialSections: PrelimSection[] = useMemo(() => {
    const prelims = quoteData?.preliminaries;
    if (
      Array.isArray(prelims) &&
      prelims.some((s: any) => Array.isArray(s.items) && s.items.length > 0)
    ) {
      return JSON.parse(JSON.stringify(prelims));
    }
    const opts = Array.isArray(quoteData?.preliminaryOptions)
      ? quoteData.preliminaryOptions
      : [];
    if (opts.length > 0) {
      return [
        {
          title: "General Preliminaries",
          items: opts.map((o: any, i: number) => ({
            itemNo: `P${i + 1}`,
            description: o.name || "Preliminary item",
            amount:
              (typeof o.totalCost === "number" ? o.totalCost : o.price) || 0,
            source: "user",
          })),
        },
      ];
    }
    if (Array.isArray(prelims) && prelims.length > 0) {
      return JSON.parse(JSON.stringify(prelims));
    }
    return [{ title: "General Preliminaries", items: [] }];
  }, [quoteData?.preliminaries, quoteData?.preliminaryOptions, user]);

  const [sections, setSections] = useState<PrelimSection[]>(initialSections);

  // Update local state when initialSections changes (on quoteData change)
  useEffect(() => {
    // Only load preliminaries from quoteData on first mount
    if (sections.length === 0 && initialSections.length > 0) {
      setSections(initialSections);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    onSaveToQuote(sections);
  }, [sections]);

  const generateWithAI = async () => {
    if (!quoteData || Object.keys(quoteData).length === 0) {
      setLastError("No project data available for generation");
      toast({
        title: "Preliminaries Generation Error",
        description: "No project data available for generation",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setLastError(null);

    try {
      const aiSections = await generatePreliminariesWithAI(quoteData);

      // Merge AI sections with existing user sections
      const mergedSections = mergeSectionsWithAI(sections, aiSections);

      setSections(mergedSections);
      updateSections(mergedSections);
    } catch (error) {
      console.error("AI generation failed:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Generation failed";
      setLastError(errorMessage);
      toast({
        title: "Preliminaries Generation Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const mergeSectionsWithAI = (
    existingSections: PrelimSection[],
    aiSections: PrelimSection[],
  ): PrelimSection[] => {
    // For each existing section, keep user items and replace AI items
    const mergedSections = existingSections.map((section) => {
      const userItems = section.items.filter((item) => item.source === "user");
      const aiSection = aiSections?.find(
        (aiSec) => aiSec.title === section.title,
      );

      if (aiSection) {
        return {
          ...section,
          items: [...userItems, ...aiSection.items],
        };
      }
      return section;
    });

    // Add any new AI sections that don't exist in current sections
    aiSections?.forEach((aiSection) => {
      if (!mergedSections.find((sec) => sec.title === aiSection.title)) {
        mergedSections.push(aiSection);
      }
    });

    return mergedSections;
  };

  const calculateSectionTotal = (items: PrelimItem[]): number =>
    items.reduce((sum, i) => (i.isHeader ? sum : sum + (i.amount || 0)), 0);

  const calculateGrandTotal = (): number =>
    sections.reduce((sum, s) => sum + calculateSectionTotal(s.items), 0);

  const updateSectionTitle = (sectionIndex: number, title: string) => {
    const newSections = [...sections];
    newSections[sectionIndex].title = title;
    setSections(newSections);
    updateSections(newSections);
  };

  const updateItem = (
    sectionIndex: number,
    itemIndex: number,
    field: keyof PrelimItem,
    value: any,
  ) => {
    const newSections = [...sections];
    const item = newSections[sectionIndex].items[itemIndex];

    if (field === "amount") {
      item.amount = parseFloat(value) || 0;
    } else {
      (item as any)[field] = value;
    }

    // Mark as user input when edited
    if (field !== "source") {
      item.source = "user";
    }

    setSections(newSections);
    updateSections(newSections);
  };

  const updateSections = (newSections: PrelimSection[]) => {
    onPreliminariesUpdate(newSections);
    onSaveToQuote(newSections);
  };

  const addItem = (sectionIndex: number) => {
    const newSections = [...sections];
    const newItemNo = `P${
      newSections[sectionIndex].items.filter((i) => !i.isHeader).length + 1
    }`;
    newSections[sectionIndex].items.push({
      itemNo: newItemNo,
      description: "",
      amount: 0,
      source: "user",
    });
    setSections(newSections);
    updateSections(newSections);
  };

  const addHeader = (sectionIndex: number) => {
    const newSections = [...sections];
    const newItemNo = `HDR-${
      newSections[sectionIndex].items.filter((i) => i.isHeader).length + 1
    }`;
    newSections[sectionIndex].items.push({
      itemNo: newItemNo,
      description: "New Heading/Note",
      amount: 0,
      isHeader: true,
      source: "user",
    });
    setSections(newSections);
    updateSections(newSections);
  };

  const addSection = () => {
    const newSections = [
      ...sections,
      { title: `Section ${sections.length + 1}`, items: [] },
    ];
    setSections(newSections);
    updateSections(newSections);
  };

  const removeItem = (sectionIndex: number, itemIndex: number) => {
    const newSections = [...sections];
    newSections[sectionIndex].items.splice(itemIndex, 1);
    setSections(newSections);
    updateSections(newSections);
  };

  const removeSection = (sectionIndex: number) => {
    if (sections.length <= 1) return;
    const newSections = [...sections];
    newSections.splice(sectionIndex, 1);
    setSections(newSections);
    updateSections(newSections);
  };

  const toggleEdit = (sectionIndex: number, itemIndex: number) => {
    setEditingItem((prev) => {
      if (
        prev?.sectionIndex === sectionIndex &&
        prev?.itemIndex === itemIndex
      ) {
        // When saving edits, ensure item is marked as user input
        const newSections = [...sections];
        const item = newSections[sectionIndex].items[itemIndex];
        if (item.source === "ai") {
          item.source = "user";
          updateSections(newSections);
        }
        return null;
      }
      return { sectionIndex, itemIndex };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          <Button onClick={addSection} className="text-white">
            <FolderPlus className="w-4 h-4 mr-2" /> Add Section
          </Button>
          <Button
            onClick={generateWithAI}
            disabled={isGenerating}
            variant="outline"
          >
            {isGenerating ? (
              <Loader className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Brain className="w-4 h-4 mr-2" />
            )}
            {isGenerating ? "Generating..." : "Generate"}
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          {lastError && (
            <div className="flex items-center text-amber-600 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {lastError}
            </div>
          )}
        </div>
      </div>

      {isGenerating && (
        <div className="flex justify-center items-center p-4">
          <Loader className="w-6 h-6 animate-spin mr-2" />
          <span>Generating preliminaries...</span>
        </div>
      )}

      {sections.map((section, sectionIndex) => (
        <div key={sectionIndex}>
          <div className="flex flex-row items-center justify-between gap-2">
            <Input
              value={section.title}
              onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
              className="bg-background text-lg  border-none focus:ring-0"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeSection(sectionIndex)}
              disabled={sections.length <= 1}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <div className="mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item No.</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount (KSh)</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {section.items.map((item, itemIndex) => {
                  const isEditing =
                    editingItem?.sectionIndex === sectionIndex &&
                    editingItem?.itemIndex === itemIndex;
                  return (
                    <TableRow
                      key={`${sectionIndex}-${itemIndex}-${item.itemNo}`}
                      className={
                        item.isHeader
                          ? "bg-gray-100 dark:bg-[#1a1b22] rounded-lg "
                          : ""
                      }
                    >
                      <TableCell>{item.isHeader ? "" : item.itemNo}</TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Input
                            value={item.description}
                            onChange={(e) =>
                              updateItem(
                                sectionIndex,
                                itemIndex,
                                "description",
                                e.target.value,
                              )
                            }
                          />
                        ) : (
                          <span>{item.description}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {item.isHeader ? (
                          ""
                        ) : isEditing ? (
                          <Input
                            type="number"
                            value={item.amount || 0}
                            onChange={(e) =>
                              updateItem(
                                sectionIndex,
                                itemIndex,
                                "amount",
                                e.target.value,
                              )
                            }
                          />
                        ) : (
                          `KSh ${(item.amount || 0).toLocaleString()}`
                        )}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            item.source === "ai"
                              ? "bg-primary/10 text-primary"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {item.source === "ai" ? "Jtech" : "User"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleEdit(sectionIndex, itemIndex)}
                          >
                            {isEditing ? (
                              <Save size={16} />
                            ) : (
                              <Edit size={16} />
                            )}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => removeItem(sectionIndex, itemIndex)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {section.items.length > 0 && (
                  <TableRow className="bg-muted/50 ">
                    <TableCell colSpan={2} className="text-right">
                      Section Total:
                    </TableCell>
                    <TableCell>
                      KSh{" "}
                      {calculateSectionTotal(section.items).toLocaleString()}
                    </TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            <div className="grid grid-cols-1 sm:grid-cols-2 sm:space-x-2 sm:space-y-0 space-y-1 mt-4">
              <Button variant="outline" onClick={() => addItem(sectionIndex)}>
                <Plus className="w-4 h-4 mr-2" /> Add Item
              </Button>
              <Button variant="outline" onClick={() => addHeader(sectionIndex)}>
                <Type className="w-4 h-4 mr-2" /> Add Header/Note
              </Button>
            </div>
          </div>
        </div>
      ))}

      {sections.length > 0 && sections.some((s) => s.items.length > 0) && (
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
            Grand Total
          </h3>
          <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
            Total preliminaries amount
          </p>
          <div>
            <div className="text-2xl font-bold">
              KSh {calculateGrandTotal().toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreliminariesBuilder;
