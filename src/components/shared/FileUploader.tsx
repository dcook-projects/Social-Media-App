import { useDropzone, type FileRejection } from "react-dropzone";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { MAX_FILES } from "@/lib/validation";

interface UploadProps {
  value: File[];
  onChange: (files: File[]) => void; 
  maxFiles?: number;
  disabled?: boolean
};

function FileUploader({ value, onChange, maxFiles = MAX_FILES, disabled }: UploadProps) {
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    // create a url that points to an image file
    const urls = value.map((file) => URL.createObjectURL(file));

    // update the previews whenever the files to add changes
    setPreviews(urls);

    //free the memory from the urls whenever the files to add changes
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [value]);

  const onDrop = useCallback(
    // accepted and rejected are provided by react-dropzone
    (accepted: File[], rejected: FileRejection[]) => {
      const spaceRemaining = maxFiles - value.length

      // accepted only counts the files in the last drop
      if(accepted.length > spaceRemaining)
        toast.error("Maximum of 8 files are allowed");

      // create an array of files to add, up to how much room is left
      const toAdd = accepted.slice(0, Math.max(spaceRemaining, 0));
      if(toAdd.length != 0)
        onChange([...value, ...toAdd]);

      rejected.forEach(({ file }) => 
        toast.error(`${file.name}: Error uploading this file`)
      );
    },
    [value, onChange, maxFiles]
  );

  const { isDragActive, getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/gif": [".gif"],
    },
    multiple: true,
    disabled: disabled || (value.length >= maxFiles),
  });

  // this is called whenever the user uses the thumbnail to remove a file
  const remove = (index: number) =>
    onChange(value.filter((file, i) => i !== index));
  
  return (
    <div className="space-y-3">

      {/* space to drag images */}
      <div 
        {...getRootProps()}
        className="cursor-pointer border-dashed p-6"
      >
        <input {...getInputProps()} />
        <p>
          {isDragActive
            ? "Drop images here"
            : `Drag images here or click here ${value.length}/${maxFiles}`}
        </p>
      </div>

      {/* space for file previews */}
      {previews.length > 0 && (
        <ul className="grid grid-cols-3 gap-1.5">
          {previews.map((src, i) => (
            <li key={src} className="relative">
              <img 
                src={src}
                className="rounded object-cover"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                disabled={disabled}
                className="absolute right-1 top-1 rounded-full"
              >
                X
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileUploader;