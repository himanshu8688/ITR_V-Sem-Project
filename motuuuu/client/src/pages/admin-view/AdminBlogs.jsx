import React, { useState } from "react";
import BlogEditor from "@/components/admin-view/BlogEditor";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function AdminBlogs() {
  const [title, setTitle] = useState("");

  const handleSaveBlog = async (content) => {
    const response = await fetch("http://localhost:5000/api/admin/blogs/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        title,
        content,
        status: "published",
      }),
    });

    const data = await response.json();
    if (data.success) alert("Blog saved successfully!");
    else alert("Error saving blog.");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Create a New Blog</h1>
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Blog Title"
        className="mb-4"
      />
      <BlogEditor onSave={handleSaveBlog} />
    </div>
  );
}

export default AdminBlogs;
