"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { queueReducer } from "@/app/store/queue-reducer";
import {
  extractPhoto,
  matchLocation,
  uncheckedMatch,
} from "@/app/lib/queue-pipeline";
import { imageMimeSchema, LIMITS } from "@/app/lib/schemas";
import { saveLocation } from "@/app/lib/local-history";
import type { ExtractedLocation, QueueItemStatus } from "@/app/types/survey";

type Job = { id: string; file: File; timemark: boolean };
export function useUploadQueue() {
  const [items, dispatch] = useReducer(queueReducer, []);
  const [error, setError] = useState("");
  const jobs = useRef<Job[]>([]);
  const running = useRef(false);
  const mounted = useRef(true);
  const count = useRef(0);
  const revisions = useRef(new Map<string, number>());
  const controllers = useRef(new Set<AbortController>());
  const saving = useRef(new Set<string>());
  useEffect(() => {
    mounted.current = true;
    const activeControllers = controllers.current;
    return () => {
      mounted.current = false;
      jobs.current = [];
      for (const controller of activeControllers) controller.abort();
      activeControllers.clear();
    };
  }, []);

  function setStatus(id: string, status: QueueItemStatus, revision?: number) {
    if (mounted.current) dispatch({ type: "set", id, status, revision });
  }
  function checkAddress(id: string, data: ExtractedLocation, revision: number) {
    const controller = new AbortController();
    controllers.current.add(controller);
    void matchLocation(data, controller.signal)
      .then((match) => {
        if (mounted.current) dispatch({ type: "match", id, match, revision });
      })
      .finally(() => controllers.current.delete(controller));
  }
  function ready(id: string, data: ExtractedLocation) {
    const revision = (revisions.current.get(id) ?? 0) + 1;
    revisions.current.set(id, revision);
    setStatus(
      id,
      { stage: "ready", data, match: uncheckedMatch, isDuplicate: false },
      revision,
    );
    checkAddress(id, data, revision);
  }
  async function pump() {
    if (running.current) return;
    running.current = true;
    try {
      while (mounted.current && jobs.current.length) {
        const job = jobs.current.shift()!;
        const controller = new AbortController();
        controllers.current.add(controller);
        try {
          const data = await extractPhoto(
            job.file,
            job.timemark,
            controller.signal,
            (stage) => setStatus(job.id, { stage }),
          );
          if (!mounted.current) break;
          if (data.latitude === undefined || data.longitude === undefined) {
            setStatus(job.id, {
              stage: "needs_manual",
              partial: data,
              reason:
                "Koordinat belum terbaca. Periksa alamat atau isi koordinat secara manual.",
            });
          } else {
            setStatus(job.id, { stage: "matching", data });
            ready(job.id, data);
          }
        } catch (error) {
          if (mounted.current)
            setStatus(job.id, {
              stage: "error",
              message:
                error instanceof Error
                  ? error.message
                  : "Foto gagal dibaca. Unggah ulang atau isi manual.",
              retryable: true,
            });
        } finally {
          controllers.current.delete(controller);
        }
      }
    } finally {
      running.current = false;
    }
  }
  function add(files: File[], timemark: boolean) {
    setError("");
    if (files.length > LIMITS.batchPhotos - count.current) {
      setError(
        `Antrean maksimal ${LIMITS.batchPhotos} foto. Hapus item selesai untuk menambah foto.`,
      );
      return;
    }
    if (files.some((file) => !imageMimeSchema.safeParse(file.type).success)) {
      setError("Pilih foto JPEG, PNG, atau WebP.");
      return;
    }
    const added = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      timemark,
    }));
    count.current += added.length;
    jobs.current.push(...added);
    dispatch({
      type: "add",
      items: added.map((job) => ({
        id: job.id,
        name: job.file.name,
        revision: 0,
        status: { stage: "queued" },
      })),
    });
    void pump();
  }
  function remove(id: string) {
    if (saving.current.has(id)) return;
    jobs.current = jobs.current.filter((job) => job.id !== id);
    revisions.current.delete(id);
    count.current = Math.max(0, count.current - 1);
    dispatch({ type: "remove", id });
  }
  async function save(id: string) {
    const item = items.find((item) => item.id === id);
    if (!item || item.status.stage !== "ready" || saving.current.has(id))
      return;
    const status = item.status;
    saving.current.add(id);
    setError("");
    setStatus(id, { stage: "saving", data: status.data, match: status.match });
    try {
      const { entry, isDuplicate } = await saveLocation(
        status.data,
        status.match,
      );
      if (isDuplicate)
        setError("Kode foto sudah ada di riwayat. Entri sebelumnya digunakan.");
      setStatus(id, {
        stage: "saved",
        id: entry.id,
        mapsSearchUrl: entry.mapsSearchUrl,
        mapsDirUrl: entry.mapsDirUrl,
      });
    } catch (error) {
      setStatus(id, status);
      setError(
        error instanceof Error
          ? error.message
          : "Riwayat gagal disimpan. Coba lagi.",
      );
    } finally {
      saving.current.delete(id);
    }
  }
  return { items, error, add, remove, save, edit: ready };
}
