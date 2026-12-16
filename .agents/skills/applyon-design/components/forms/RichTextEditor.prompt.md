# RichTextEditor

A WYSIWYG text editor: a contentEditable body with a formatting toolbar above it. Toolbar is intentionally minimal — undo/redo, bold, italic, underline, bulleted list, numbered list — each its own `enable*` boolean prop. Turning one off removes that tool from the toolbar entirely (not just disables it). If every group is disabled the toolbar itself doesn't render, leaving a plain editable body.

Use for compliance-reviewed drafting surfaces (adverse action letters, member correspondence) where formatting should be scoped to simple, unambiguous tools.

Toolbar buttons reflect live selection state (bold/italic/list highlight when the cursor is inside formatted text) via `document.queryCommandState`.
