import React, { useState } from "react";
import Editor from "@react-page/editor";
import slate from "@react-page/plugins-slate";
import image from "@react-page/plugins-image";
import "@react-page/editor/lib/index.css";
import { Button } from "../ui/button";

const cellPlugins = [slate(), image()];

function BlogEditor({ initialContent = null, onSave }) {
  const [editorValue, setEditorValue] = useState(initialContent || {});

  const handleSave = () => {
    onSave(editorValue); // send to backend
  };

  return (
    <div>
      <Editor
        cellPlugins={cellPlugins}
        value={editorValue}
        onChange={setEditorValue}
      />
      <div className="mt-4 flex gap-2">
        <Button onClick={handleSave}>Save Blog</Button>
      </div>
    </div>
  );
}

export default BlogEditor;
