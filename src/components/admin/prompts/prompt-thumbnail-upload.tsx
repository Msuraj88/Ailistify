"use client";

import { useState } from "react";
import { deleteImageKitAsset } from "@/actions/admin/imagekit";
import { ImageKitUpload } from "@/components/admin/tools/imagekit-upload";

const PROMPT_THUMB_FOLDER = "/ailistify/prompts/thumbnails";

type PromptThumbnailUploadProps = {
  value?: string | null;
  onChange: (url: string) => void;
  disabled?: boolean;
};

export function PromptThumbnailUpload({
  value,
  onChange,
  disabled = false,
}: PromptThumbnailUploadProps) {
  const [fileId, setFileId] = useState<string | null>(null);

  async function handleDeleteRemote(remoteFileId: string) {
    await deleteImageKitAsset(remoteFileId);
    setFileId(null);
  }

  return (
    <ImageKitUpload
      folder={PROMPT_THUMB_FOLDER}
      value={value}
      fileId={fileId}
      disabled={disabled}
      label="Thumbnail"
      description="Upload a landscape thumbnail. JPG, PNG, or WEBP up to 5MB."
      previewPreset="thumbnail"
      onChange={(next) => {
        if (next) {
          setFileId(next.fileId);
          onChange(next.url);
          return;
        }
        onChange("");
      }}
      onDeleteRemote={handleDeleteRemote}
    />
  );
}
