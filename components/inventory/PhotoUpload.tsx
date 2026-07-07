"use client";

import { useRef } from "react";
import { uploadPhotoAction } from "@/lib/actions";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchInput } from "@/components/ui/SketchInput";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { Camera } from "lucide-react";

interface PhotoUploadProps {
  packetId: string;
}

export function PhotoUpload({ packetId }: PhotoUploadProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (formData: FormData) => {
    await uploadPhotoAction(formData);
    formRef.current?.reset();
  };

  return (
    <WobblyCard postIt>
      <div className="flex items-center gap-2">
        <Camera className="h-5 w-5" strokeWidth={2.5} />
        <h2 className="font-heading text-xl font-bold">Add photo</h2>
      </div>
      <form ref={formRef} action={handleSubmit} className="mt-4 space-y-4">
        <input type="hidden" name="packetId" value={packetId} />
        <SketchInput label="Photo" name="file" type="file" accept="image/*" required />
        <SketchInput label="Caption (optional)" name="caption" />
        <SketchButton type="submit" className="w-full">
          Upload
        </SketchButton>
      </form>
    </WobblyCard>
  );
}
