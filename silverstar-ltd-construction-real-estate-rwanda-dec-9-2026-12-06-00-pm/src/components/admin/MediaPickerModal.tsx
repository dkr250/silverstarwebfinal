import React, { useRef, useState } from 'react';
import { AlertCircle, Check, Upload, X } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { uploadImageFileToCmsStorage } from '../../utils/imageUpload';
import { ResilientImage } from '../ResilientImage';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  title?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  title = 'Choose or Upload Image',
}) => {
  const { cmsState, isSupabaseReady, addMediaAsset } = useSiteData();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const publicUrl = await uploadImageFileToCmsStorage(file, {
        folder: 'media',
        maxDimension: 1600,
        quality: 0.82,
      });
      addMediaAsset({
        id: `med-${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, ''),
        url: publicUrl,
        category: 'Uploaded',
        addedAt: new Date().toISOString(),
      });
      onSelect(publicUrl);
      onClose();
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Failed to upload image to Supabase Storage bucket "cms-media".',
      );
    } finally {
      e.target.value = '';
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0C0E12]/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white rounded-lg border border-[#DCE0E7] shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE0E7] flex items-center justify-between gap-4 bg-[#F5F6F8]">
          <h2 className="font-display text-lg font-semibold text-[#13161C]">{title}</h2>
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              onClose();
            }}
            className="p-1.5 rounded text-[#5E6775] hover:bg-[#E7EBEF] hover:text-[#13161C] transition-colors"
            aria-label="Close media picker"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg bg-[#F5F6F8] border border-[#DCE0E7]">
            <div>
              <div className="text-sm font-semibold text-[#13161C]">Upload From Computer</div>
              <div className="text-xs text-[#5E6775]">
                {isSupabaseReady
                  ? 'Compresses JPG, PNG, WebP, or SVG and uploads to Supabase Storage (cms-media).'
                  : 'Supports JPG, PNG, WebP, or SVG. Stored locally in your browser session.'}
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded charcoal-metallic-btn text-xs font-semibold disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5 text-[#C8CFD9]" />
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{uploadError}</div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {cmsState.mediaLibrary.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  onSelect(asset.url);
                  onClose();
                }}
                className="group text-left rounded-lg border border-[#DCE0E7] overflow-hidden hover:border-[#13161C] transition-colors bg-white"
              >
                <div className="aspect-[4/3] bg-[#F1F3F6] relative overflow-hidden">
                  <ResilientImage src={asset.url} alt={asset.name} />
                  <div className="absolute inset-0 bg-[#13161C]/0 group-hover:bg-[#13161C]/35 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white text-[#13161C] text-xs font-semibold shadow-sm">
                      <Check className="w-3.5 h-3.5 text-[#13161C]" />
                      Select
                    </span>
                  </div>
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-medium text-[#13161C] truncate">{asset.name}</div>
                  <div className="text-[11px] text-[#5E6775]">{asset.category}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
