"use client";
import { useState, type ReactNode } from "react";
import { Alert } from "@/app/components/atoms/Alert";
import { PhotoPicker } from "@/app/components/molecules/PhotoPicker";
import { BatchQueueList } from "@/app/components/organisms/BatchQueueList";
import { ManualDestination } from "@/app/components/organisms/ManualDestination";
import { UploadTemplate } from "@/app/components/templates/UploadTemplate";
import { useUploadQueue } from "@/app/store/use-upload-queue";
import { useLocalHistory } from "@/app/store/use-local-history";
import { LIMITS } from "@/app/lib/schemas";
export function UploadWorkspace({ homeAction }: { homeAction: ReactNode }) {
  const queue = useUploadQueue();
  const history = useLocalHistory();
  const [timemark, setTimemark] = useState(true);
  return (
    <UploadTemplate
      manual={<ManualDestination historyReady={history.ready} homeAction={homeAction} />}
      picker={
        <>
          <PhotoPicker
            maxPhotos={LIMITS.batchPhotos}
            remaining={LIMITS.batchPhotos - queue.items.length}
            onPick={(files) => queue.add(files, timemark)}
          />
          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-1">
            <span className="text-sm font-semibold">Foto Timemark</span>
            <span className="sr-only">Baca bagian bawah foto terlebih dahulu</span>
            <input
              type="checkbox"
              role="switch"
              checked={timemark}
              onChange={(event) => setTimemark(event.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex h-6 w-11 shrink-0 items-center rounded-full bg-muted p-[3px] transition-colors duration-150 peer-checked:justify-end peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
            >
              <span className="size-[18px] rounded-full bg-white" />
            </span>
          </label>
          {queue.error && <Alert error>{queue.error}</Alert>}
          {history.error && <Alert error>{history.error}</Alert>}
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
