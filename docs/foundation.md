# Current UI foundation

Toolbar: File / Edit / View / Settings menus group existing actions. File contains Save As and Print/PDF, and Edit contains image and table insertion; Open / Save remain visible. Native details/summary controls support keyboard focus. Only one menu stays open; selection, outside click and Escape close menus. No new features, persistence, editor styling or document-state changes.

Image insertion: DocumentStore.current_path owns the destination. Selected images and clipboard file/image data are copied to `<document stem>.assets/` with generated names and URL-encoded relative Markdown references. PNG/JPEG/GIF/WebP/BMP only; 12 MB follows the existing local-preview limit. Clipboard images become PNG. Unsaved documents must be saved first. Undo removes the reference only; no automatic asset deletion or Save As asset relocation. Windows clipboard access uses the existing pythonnet/WinForms runtime in an STA worker.

Released product: local Markdown reading, focused editing and limited sharing/printing. DocumentStore owns document identity, encoding and save lifecycle. EditorAPI owns native dialogs and clipboard; public bridge methods are explicitly listed in tests/test_app_api_surface.py. Window references stay private.

Editor text is the current editable content. Preview, heading outline and search results are projections. Syntax examples are static, read-only help and never replace the current document.

In split view, scrolling either pane into a new document section brings its heading into view in the other pane. The renderer supplies source positions, and the editor measures wrapped heading positions at its current width. The driving pane keeps its scroll position, focus and selection.

Table actions edit the current pipe table in the textarea. Tab navigates cells and extends the header, Enter moves down or adds a row, and the cell context menu inserts or deletes rows and columns. Each structural action uses one native undo step. Cell navigation preserves source formatting.

Window order: editor → preview → outline → syntax. Editor and preview are independently toggled, with at least one visible. Outline follows preview visibility. Syntax defaults closed. Adjacent visible panes resize in the current window; no layout persistence. Existing colors, buttons and separator primitives are retained.

List continuation applies only to unmodified Enter at an unselected list-line end outside fenced code. Preserve indentation and bullet style, increment numeric markers, reset new tasks to unchecked; an empty list item removes its marker. Shift+Enter and IME composition keep native behavior. Changes flow through the existing input/dirty/render path and native undo; save semantics remain unchanged.

Decision: native Chromium editing command | direct textarea replacement considered | use insertText to retain undo | existing WebView2 runtime | deprecated browser API, verified against Edge; recheck on runtime change or undo failure.

Printing renders the current editor text through the existing renderer, then calls window.print. Print CSS exposes only reading content, including when its pane is hidden. Native print dialog selection belongs to the user; no Word export, custom pagination engine or PDF library.
