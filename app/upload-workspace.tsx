"use client";
import { useState } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Alert } from "@/app/components/atoms/Alert";
import { PhotoPicker } from "@/app/components/molecules/PhotoPicker";
import { BatchQueueList } from "@/app/components/organisms/BatchQueueList";
import { ManualDestination } from "@/app/components/organisms/ManualDestination";
import { UploadTemplate } from "@/app/components/templates/UploadTemplate";
import { useUploadQueue } from "@/app/store/use-upload-queue";
import { useLocalHistory } from "@/app/store/use-local-history";
import { LIMITS } from "@/app/lib/schemas";
export function UploadWorkspace() {
  const queue = useUploadQueue();
  const history = useLocalHistory();
  const [timemark, setTimemark] = useState(true);
  return (
    <UploadTemplate
      manual={<ManualDestination historyReady={history.ready} />}
      picker={
        <>
          <PhotoPicker
            remaining={LIMITS.batchPhotos - queue.items.length}
            onPick={(files) => queue.add(files, timemark)}
          />
          <div className="space-y-3 border-t border-line px-4 py-4 sm:px-6">
            <label className="flex min-h-12 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={timemark}
                onChange={(event) => setTimemark(event.target.checked)}
                className="size-5 shrink-0 cursor-pointer accent-brand"
              />
              <span className="text-sm">
                <strong className="block font-semibold">Foto Timemark</strong>
                <span className="text-muted">Baca bagian bawah foto terlebih dahulu.</span>
              </span>
            </label>
            {queue.error && <Alert error>{queue.error}</Alert>}
            {history.error && <Alert error>{history.error}</Alert>}
          </div>
          <p className="flex items-start gap-2 border-t border-line bg-slate-50 px-4 py-3 text-[0.8125rem] leading-5 text-muted sm:px-6">
            <Icon name="lock" className="mt-0.5 size-4" />
            Foto tidak disimpan. Riwayat hanya berisi teks, koordinat, dan tautan.
          </p>
        </>
      }
      queue={
        <BatchQueueList
          items={queue.items}
          history={history.entries}
          onRemove={queue.remove}
          onSave={(id) => {
            if (history.ready) void queue.save(id);
          }}
          onEdit={queue.edit}
        />
      }
    />
  );
}
