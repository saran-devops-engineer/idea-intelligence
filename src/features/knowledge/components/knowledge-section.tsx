"use client";

import { memo, useCallback } from "react";
import { Copy, ChevronDown } from "lucide-react";
import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Typography } from "@/components/ui/typography";
import {
  formatFieldValue,
  parseStringArrayInput,
  sectionToCopyText,
  stringifyStringArray,
  type KnowledgeFieldConfig,
  type KnowledgeSectionConfig,
} from "@/features/knowledge/knowledge-sections";

interface KnowledgeSectionProps {
  section: KnowledgeSectionConfig;
  document: KnowledgeDocument;
  mode: "read" | "edit";
  defaultOpen?: boolean;
  onFieldChange: <K extends keyof KnowledgeDocument>(key: K, value: KnowledgeDocument[K]) => void;
}

function FieldReadView({
  field,
  document,
}: {
  field: KnowledgeFieldConfig;
  document: KnowledgeDocument;
}) {
  const raw = document[field.key];

  if (field.key === "confidenceScore" || field.key === "completenessScore") {
    return (
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-[var(--primary)]">{String(raw)}</span>
        <Typography variant="caption">/ 10</Typography>
      </div>
    );
  }

  if (field.type === "stringArray") {
    const items = Array.isArray(raw) ? raw : [];
    if (!items.length) {
      return (
        <Typography variant="body" className="text-[var(--muted)]">
          —
        </Typography>
      );
    }
    return (
      <ul className="list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item} className="text-[15px] leading-relaxed text-[var(--foreground)]">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (field.key === "priority") {
    return (
      <span className="inline-flex rounded-full bg-[var(--secondary)] px-3 py-1 text-sm font-medium capitalize">
        {String(raw)}
      </span>
    );
  }

  const text = formatFieldValue(raw);
  return (
    <Typography variant="body" className="leading-relaxed whitespace-pre-wrap">
      {text || "—"}
    </Typography>
  );
}

function FieldEditView({
  field,
  document,
  onFieldChange,
}: {
  field: KnowledgeFieldConfig;
  document: KnowledgeDocument;
  onFieldChange: KnowledgeSectionProps["onFieldChange"];
}) {
  const raw = document[field.key];

  if (field.key === "confidenceScore" || field.key === "completenessScore") {
    return <FieldReadView field={field} document={document} />;
  }

  if (field.type === "stringArray") {
    return (
      <Textarea
        value={stringifyStringArray(Array.isArray(raw) ? raw : [])}
        onChange={(e) =>
          onFieldChange(
            field.key,
            parseStringArrayInput(e.target.value) as KnowledgeDocument[typeof field.key],
          )
        }
        placeholder="One item per line"
        aria-label={field.label}
      />
    );
  }

  if (field.type === "priority") {
    return (
      <select
        value={String(raw)}
        onChange={(e) => onFieldChange(field.key, e.target.value as KnowledgeDocument["priority"])}
        className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 text-base"
        aria-label={field.label}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
    );
  }

  if (field.type === "textarea") {
    return (
      <Textarea
        value={formatFieldValue(raw)}
        onChange={(e) =>
          onFieldChange(field.key, e.target.value as KnowledgeDocument[typeof field.key])
        }
        aria-label={field.label}
      />
    );
  }

  return (
    <Input
      value={formatFieldValue(raw)}
      onChange={(e) =>
        onFieldChange(field.key, e.target.value as KnowledgeDocument[typeof field.key])
      }
      aria-label={field.label}
    />
  );
}

export const KnowledgeSection = memo(function KnowledgeSection({
  section,
  document,
  mode,
  defaultOpen = true,
  onFieldChange,
}: KnowledgeSectionProps) {
  const copySection = useCallback(async () => {
    const text = sectionToCopyText(section, document);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard may be unavailable
    }
  }, [document, section]);

  return (
    <section
      id={`section-${section.id}`}
      className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
      aria-labelledby={`heading-${section.id}`}
    >
      <details open={defaultOpen} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0">
            <Typography variant="subtitle" id={`heading-${section.id}`}>
              {section.title}
            </Typography>
            <Typography variant="caption" className="mt-0.5 text-[var(--muted)]">
              {section.description}
            </Typography>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                void copySection();
              }}
              aria-label={`Copy ${section.title} section`}
            >
              <Copy className="h-4 w-4" />
            </Button>
            <ChevronDown className="h-4 w-4 text-[var(--muted)] transition-transform group-open:rotate-180" />
          </div>
        </summary>

        <div className="space-y-5 border-t border-[var(--border)] px-4 py-4">
          {section.fields.map((field) => (
            <div key={field.key}>
              <Typography variant="label" className="mb-2 block text-[var(--muted)]">
                {field.label}
              </Typography>
              {mode === "edit" ? (
                <FieldEditView field={field} document={document} onFieldChange={onFieldChange} />
              ) : (
                <FieldReadView field={field} document={document} />
              )}
            </div>
          ))}
        </div>
      </details>
    </section>
  );
});
