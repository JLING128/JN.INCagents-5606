import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Modal } from "./ui/modal";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { api } from "../lib/api";

export function NewMeetingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: async () => {
      const res = await api.meetings.$post({ json: { title, transcript, source: "manual" } });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setTitle("");
      setTranscript("");
      onClose();
    },
  });

  return (
    <Modal open={open} onClose={onClose} title="Add meeting content">
      <div className="flex flex-col gap-3">
        <Input placeholder="Meeting title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea
          placeholder="Paste meeting notes or transcript text..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="min-h-40"
        />
        <Button
          disabled={!title.trim() || create.isPending}
          onClick={() => create.mutate()}
          className="mt-1 w-full"
        >
          {create.isPending && <Loader2 className="size-4 animate-spin" />}
          Save meeting
        </Button>
      </div>
    </Modal>
  );
}
