import { Eye, EyeOff, FolderOpen, KeyRound, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useBoard } from "../context/BoardContext";
import { useDefaultEditorFallback } from "../context/SettingsContext";
import {
  CREDENTIAL_ENV_PRESETS,
  isAbsolutePath,
  type Credential,
  type EditorType,
  type ProjectCard,
  type CardMetadata,
} from "../types/board";
import {
  getStoredRoot,
  joinPath,
  pickFolder,
  setStoredRoot,
  supportsDirectoryPicker,
} from "../lib/folderPicker";
import { Modal } from "./ui/Modal";
import { Field, Input, Select } from "./ui/Field";
import { Button } from "./ui/Button";

type CardFormModalProps = {
  open: boolean;
  onClose: () => void;
  initial?: ProjectCard;
};

type CredentialDraft = {
  id: string;
  env: string;
  username: string;
  password: string;
};

type FormState = {
  name: string;
  path: string;
  editor: EditorType;
  color: string;
  stagingUrl: string;
  productionUrl: string;
  credentials: CredentialDraft[];
};

const COLOR_PRESETS = [
  "#7c5cff",
  "#3dd68c",
  "#ffb454",
  "#ff5470",
  "#54a0ff",
  "#ff7088",
  "#a78bfa",
  "#34d399",
];

function blankCredential(): CredentialDraft {
  return {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `cred-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    env: CREDENTIAL_ENV_PRESETS[0],
    username: "",
    password: "",
  };
}

const emptyForm = (defaultEditor: EditorType): FormState => ({
  name: "",
  path: "",
  editor: defaultEditor,
  color: "#7c5cff",
  stagingUrl: "",
  productionUrl: "",
  credentials: [],
});

function toCredentials(drafts: CredentialDraft[]): Credential[] {
  return drafts
    .filter((draft) => draft.username.trim() || draft.password)
    .map((draft) => ({
      id: draft.id,
      env: draft.env.trim() || CREDENTIAL_ENV_PRESETS[0],
      username: draft.username.trim(),
      password: draft.password,
    }));
}

function toMetadata(form: FormState): CardMetadata | undefined {
  const meta: CardMetadata = {};
  if (form.stagingUrl.trim()) meta.stagingUrl = form.stagingUrl.trim();
  if (form.productionUrl.trim()) meta.productionUrl = form.productionUrl.trim();
  const credentials = toCredentials(form.credentials);
  if (credentials.length > 0) meta.credentials = credentials;
  return Object.keys(meta).length > 0 ? meta : undefined;
}

/** Derive a project name from the tail of an absolute path. */
export function nameFromPath(path: string): string {
  const trimmed = path.trim().replace(/\/+$/, "");
  const tail = trimmed.split("/").filter(Boolean).pop();
  return tail ?? "";
}

export function CardFormModal({ open, onClose, initial }: CardFormModalProps) {
  const { addCard, updateCard } = useBoard();
  const defaultEditor = useDefaultEditorFallback();
  const [form, setForm] = useState<FormState>(() => emptyForm(defaultEditor));
  const [revealedPasswords, setRevealedPasswords] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [customEnvs, setCustomEnvs] = useState<Set<string>>(new Set());
  const [nameEdited, setNameEdited] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        name: initial.name,
        path: initial.path,
        editor: initial.editor,
        color: initial.color ?? "#7c5cff",
        stagingUrl: initial.metadata?.stagingUrl ?? "",
        productionUrl: initial.metadata?.productionUrl ?? "",
        credentials: (initial.metadata?.credentials ?? []).map((credential) => ({
          id: credential.id,
          env: credential.env,
          username: credential.username,
          password: credential.password,
        })),
      });
      setCustomEnvs(
        new Set(
          (initial.metadata?.credentials ?? [])
            .map((credential) => credential.env)
            .filter((env) => !(CREDENTIAL_ENV_PRESETS as readonly string[]).includes(env))
        )
      );
      setNameEdited(true);
    } else {
      setForm(emptyForm(defaultEditor));
      setCustomEnvs(new Set());
      setNameEdited(false);
    }
    setRevealedPasswords(new Set());
    setErrors({});
  }, [open, initial, defaultEditor]);

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.path.trim()) next.path = "Path is required";
    else if (!isAbsolutePath(form.path.trim())) next.path = "Must be an absolute path (start with /)";
    return next;
  };

  const handlePathChange = (value: string) => {
    setForm((prev) => {
      const next = { ...prev, path: value };
      // Auto-fill the name from the folder name until the user edits it.
      if (!nameEdited) {
        const derived = nameFromPath(value);
        if (derived) next.name = derived;
      }
      return next;
    });
  };

  const handleBrowse = async () => {
    const picked = await pickFolder();
    if (!picked) return;

    let path = picked.path;
    if (!picked.exact) {
      const parent = window.prompt(
        `Browser cannot expose absolute paths.\n\nEnter the parent folder that contains "${picked.name}":`,
        getStoredRoot()
      );
      if (parent === null) return;
      const normalized = parent.trim().replace(/\/+$/, "") || "/";
      setStoredRoot(normalized);
      path = joinPath(normalized, picked.name);
    }

    handlePathChange(path);
  };

  const handleSubmit = () => {
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload: Omit<ProjectCard, "id" | "order"> = {
      name: form.name.trim(),
      path: form.path.trim(),
      editor: form.editor,
      color: form.color,
      metadata: toMetadata(form),
    };

    if (initial) {
      updateCard(initial.id, payload);
    } else {
      addCard(payload);
    }
    onClose();
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateCredential = (id: string, patch: Partial<CredentialDraft>) =>
    setForm((prev) => ({
      ...prev,
      credentials: prev.credentials.map((credential) =>
        credential.id === id ? { ...credential, ...patch } : credential
      ),
    }));

  const removeCredential = (id: string) =>
    setForm((prev) => ({
      ...prev,
      credentials: prev.credentials.filter((credential) => credential.id !== id),
    }));

  const handleEnvChange = (id: string, value: string) => {
    if (value === "__custom__") {
      setCustomEnvs((prev) => new Set(prev).add(id));
      updateCredential(id, { env: "" });
      return;
    }
    setCustomEnvs((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    updateCredential(id, { env: value });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit project" : "Add project"}
      description={
        initial ? "Update project details and launch targets." : "Add a new project to your board."
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            {initial ? "Save changes" : "Add project"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Path" hint="absolute path">
          <div className="flex items-center gap-2">
            <Input
              value={form.path}
              onChange={(e) => handlePathChange(e.target.value)}
              placeholder="/Users/you/dev/project"
              className="font-mono text-xs"
              aria-invalid={!!errors.path}
            />
            <button
              type="button"
              className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-hover)] focus-ring disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handleBrowse}
              title={
                supportsDirectoryPicker()
                  ? "Choose folder"
                  : "Folder picker needs Chrome or Edge"
              }
              aria-label="Choose folder"
              disabled={!supportsDirectoryPicker()}
            >
              <FolderOpen className="h-4 w-4" />
            </button>
          </div>
          {errors.path ? <p className="text-xs text-[var(--danger)]">{errors.path}</p> : null}
        </Field>

        <Field label="Name" hint="required">
          <Input
            value={form.name}
            onChange={(e) => {
              setNameEdited(true);
              set("name", e.target.value);
            }}
            placeholder="my-project"
            autoFocus
            aria-invalid={!!errors.name}
          />
          {errors.name ? <p className="text-xs text-[var(--danger)]">{errors.name}</p> : null}
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Default editor">
            <Select
              value={form.editor}
              onChange={(e) => set("editor", e.target.value as EditorType)}
            >
              <option value="cursor">Cursor</option>
              <option value="vscode">VS Code</option>
              <option value="finder">Finder</option>
              <option value="terminal">Terminal</option>
            </Select>
          </Field>

          <Field label="Accent color">
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 focus-ring ${
                    form.color === color ? "border-white" : "border-transparent"
                  }`}
                  style={{ background: color }}
                  onClick={() => set("color", color)}
                  aria-label={`Select color ${color}`}
                />
              ))}
              <input
                type="color"
                className="h-6 w-6 cursor-pointer rounded-full border border-[var(--border-default)] bg-transparent"
                value={form.color}
                onChange={(e) => set("color", e.target.value)}
                aria-label="Custom color"
              />
            </div>
          </Field>
        </div>

        {/* URLs */}
        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Environment URLs
            </h3>
            <span className="text-[10px] text-[var(--text-muted)]">optional</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Staging URL">
              <Input
                value={form.stagingUrl}
                onChange={(e) => set("stagingUrl", e.target.value)}
                placeholder="https://staging.example.com"
                className="text-xs"
              />
            </Field>
            <Field label="Production URL">
              <Input
                value={form.productionUrl}
                onChange={(e) => set("productionUrl", e.target.value)}
                placeholder="https://app.example.com"
                className="text-xs"
              />
            </Field>
          </div>
        </div>

        {/* Credentials */}
        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Credentials
              </h3>
            </div>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium text-[var(--accent-hover)] transition-colors hover:bg-[var(--accent-soft)] focus-ring"
              onClick={() => set("credentials", [...form.credentials, blankCredential()])}
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>

          {form.credentials.length === 0 ? (
            <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] px-3 py-4 text-center text-xs text-[var(--text-muted)]">
              No credentials yet — add test and production accounts separately.
            </p>
          ) : (
            <div className="space-y-2">
              {form.credentials.map((credential) => {
                const revealed = revealedPasswords.has(credential.id);
                const isCustom = customEnvs.has(credential.id);
                return (
                  <div
                    key={credential.id}
                    className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="min-w-0 flex-1">
                        {isCustom ? (
                          <Input
                            value={credential.env}
                            onChange={(e) => updateCredential(credential.id, { env: e.target.value })}
                            placeholder="自定义环境名"
                            className="text-xs"
                            aria-label="Environment attribute"
                          />
                        ) : (
                          <Select
                            value={credential.env}
                            onChange={(e) => handleEnvChange(credential.id, e.target.value)}
                            className="text-xs"
                            aria-label="Environment attribute"
                          >
                            {CREDENTIAL_ENV_PRESETS.map((env) => (
                              <option key={env} value={env}>
                                {env}
                              </option>
                            ))}
                            <option value="__custom__">自定义…</option>
                          </Select>
                        )}
                      </div>
                      <button
                        type="button"
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] focus-ring"
                        onClick={() => removeCredential(credential.id)}
                        aria-label="Remove credential"
                        title="Remove credential"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={credential.username}
                        onChange={(e) =>
                          updateCredential(credential.id, { username: e.target.value })
                        }
                        placeholder="Username"
                        className="text-xs"
                        aria-label="Username"
                      />
                      <div className="relative">
                        <Input
                          type={revealed ? "text" : "password"}
                          value={credential.password}
                          onChange={(e) =>
                            updateCredential(credential.id, { password: e.target.value })
                          }
                          placeholder="Password"
                          className="pr-9 text-xs"
                          aria-label="Password"
                        />
                        <button
                          type="button"
                          className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-ring"
                          onClick={() =>
                            setRevealedPasswords((current) => {
                              const next = new Set(current);
                              if (next.has(credential.id)) {
                                next.delete(credential.id);
                              } else {
                                next.add(credential.id);
                              }
                              return next;
                            })
                          }
                          aria-label={revealed ? "Hide password" : "Show password"}
                          title={revealed ? "Hide password" : "Show password"}
                          tabIndex={-1}
                        >
                          {revealed ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
