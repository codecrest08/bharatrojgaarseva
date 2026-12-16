"use client";

import * as React from "react";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";
import { Button } from "@/components/ui/button";

const controls = [
  { command: "bold", label: "Bold", icon: Bold },
  { command: "italic", label: "Italic", icon: Italic },
  { command: "underline", label: "Underline", icon: Underline },
  { command: "insertUnorderedList", label: "Bulleted list", icon: List },
  { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
];

export function RichTextField({
  name,
  value,
  disabled,
  required,
}: {
  name: string;
  value: string;
  disabled: boolean;
  required?: boolean;
}) {
  const [html, setHtml] = React.useState(value);
  const editorRef = React.useRef<HTMLDivElement>(null);

  function apply(command: string) {
    editorRef.current?.focus();
    document.execCommand(command);
    setHtml(editorRef.current?.innerHTML || "");
  }

  return (
    <div className="overflow-hidden rounded-xl border border-input bg-white">
      <div role="toolbar" aria-label="Text formatting" className="flex flex-wrap gap-1 border-b bg-muted/40 p-2">
        {controls.map(({ command, label, icon: Icon }) => (
          <Button
            key={command}
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            aria-label={label}
            title={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => apply(command)}
          >
            <Icon />
          </Button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-label={name.replace(/\./g, " ")}
        aria-multiline="true"
        aria-required={required}
        className="min-h-36 space-y-2 px-3 py-3 text-sm focus:outline-none"
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={(event) => setHtml(event.currentTarget.innerHTML)}
      />
      <input type="hidden" name={name} value={html} disabled={disabled} />
    </div>
  );
}
