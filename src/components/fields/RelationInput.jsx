import * as React from "react";
import { Button } from "../ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover";
import {
  IconChevronDown,
  IconSearch,
  IconArrowUp,
  IconArrowDown,
  IconX,
  IconCheck,
  IconLoader2,
  IconLink,
} from "@tabler/icons-react";

function getOptionLabel(opt, nameKey) {
  if (!opt) return "";
  if (nameKey && opt[nameKey] != null) return String(opt[nameKey]);
  const raw = opt._raw || {};
  return String(
    opt.name ??
      opt.title ??
      opt.label ??
      opt.tag ??
      opt.monthTag ??
      raw.title ??
      raw.name ??
      opt.id ??
      opt._id ??
      ""
  );
}

// One short line of context under a name (place, status), never a raw ID
function getOptionMeta(opt) {
  const raw = opt?._raw || opt || {};
  const parts = [];
  const where = raw.place || raw.location || raw.country || raw.region;
  if (where && typeof where === "string") parts.push(where);
  if (raw.status && typeof raw.status === "string") {
    parts.push(raw.status.charAt(0).toUpperCase() + raw.status.slice(1));
  }
  return parts.join(" · ");
}

function getOptionId(opt) {
  return opt?.id ?? opt?._id ?? null;
}

const shortId = (id) => {
  const s = String(id || "");
  return s.length > 10 ? `…${s.slice(-6)}` : s;
};

export default function RelationInput({
  multiple = false,
  value,
  onChange,
  fieldKey,
  label,
  placeholder,
  listMaxHeight = "16rem",
  disabled = false,
  pages,
  nameKey,
  getOptions,
  searchOptions,
  options,
  searchQuery,
}) {
  const targetKey = fieldKey || label;
  const noun = String(label || "items").trim();

  const [open, setOpen] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(pages);
  const [loading, setLoading] = React.useState(false);
  const [searching, setSearching] = React.useState(false);
  const [query, setQuery] = React.useState(searchQuery || "");
  const [active, setActive] = React.useState(0);
  const searchTimer = React.useRef(null);

  const selectedIds = React.useMemo(() => {
    if (multiple) return Array.isArray(value) ? value.filter(Boolean) : [];
    return value ? [value] : [];
  }, [value, multiple]);

  React.useEffect(() => {
    if (pages) setTotalPages(pages);
  }, [pages]);

  // Remember every option ever seen, so selected names survive a search
  const [known, setKnown] = React.useState(() => new Map());
  React.useEffect(() => {
    if (!Array.isArray(options) || options.length === 0) return;
    setKnown((prev) => {
      let changed = false;
      const next = new Map(prev);
      for (const o of options) {
        const id = getOptionId(o);
        if (id && next.get(id) !== o) {
          next.set(id, o);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [options]);

  const isSelectedId = React.useCallback(
    (id) => selectedIds.includes(id),
    [selectedIds]
  );

  const list = Array.isArray(options) ? options : [];
  const firstLoad = options === undefined;

  const toggleId = (id) => {
    if (!onChange || !id) return;
    if (multiple) {
      if (isSelectedId(id)) {
        const next = selectedIds.filter((x) => x !== id);
        onChange(targetKey, next.length ? next : null);
      } else {
        onChange(targetKey, [...selectedIds, id]);
      }
    } else {
      onChange(targetKey, isSelectedId(id) ? null : id);
      setOpen(false);
    }
  };

  const removeIndex = (index) => {
    if (!onChange) return;
    if (multiple) {
      const next = selectedIds.slice();
      next.splice(index, 1);
      onChange(targetKey, next.length > 0 ? next : null);
    } else {
      onChange(targetKey, null);
    }
  };

  const move = (index, dir) => {
    if (!onChange || !multiple) return;
    const next = selectedIds.slice();
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(targetKey, next);
  };

  React.useEffect(() => {
    getOptions && getOptions();
    // load once on mount; the parent caches the request
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => () => clearTimeout(searchTimer.current), []);

  const loadMoreData = () => {
    if (loading || page >= totalPages || !searchOptions) return;
    setLoading(true);
    const nextPage = page + 1;
    Promise.resolve(searchOptions(query, { page: nextPage }))
      .then((res) => {
        if (res?.totalPages) setTotalPages(res.totalPages);
        setPage(nextPage);
      })
      .finally(() => setLoading(false));
  };

  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 30) loadMoreData();
  };

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setQuery(q);
    setActive(0);
    if (!searchOptions) return;
    clearTimeout(searchTimer.current);
    setSearching(true);
    searchTimer.current = setTimeout(() => {
      Promise.resolve(searchOptions(q, { page: 1 }))
        .then((res) => {
          setPage(1);
          setTotalPages(res?.totalPages || 1);
        })
        .finally(() => setSearching(false));
    }, 300);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, list.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const opt = list[active];
      if (opt) toggleId(getOptionId(opt));
    }
  };

  const labelOf = (id) => {
    const opt = known.get(id) || list.find((o) => getOptionId(o) === id);
    return opt ? getOptionLabel(opt, nameKey) : "";
  };

  const triggerText = multiple
    ? selectedIds.length
      ? `${selectedIds.length} selected · add more`
      : placeholder || `Select ${noun}`
    : selectedIds[0]
      ? labelOf(selectedIds[0]) || "1 selected"
      : placeholder || `Select ${noun}`;

  return (
    <div className="w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={`Select ${noun}`}
            className="h-10 w-full justify-between bg-card px-3 font-normal"
          >
            <span
              className={`inline-flex min-w-0 items-center gap-2 ${
                selectedIds.length ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              <IconLink className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{triggerText}</span>
            </span>
            <IconChevronDown className="h-4 w-4 shrink-0 opacity-60" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[min(30rem,92vw)] overflow-hidden border border-border p-0"
          align="start"
        >
          <div className="flex items-center gap-2 border-b border-border px-3">
            {searching ? (
              <IconLoader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
            ) : (
              <IconSearch className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <input
              type="text"
              autoFocus
              placeholder={`Search ${noun.toLowerCase()}…`}
              value={query}
              onChange={handleSearchChange}
              onKeyDown={onKeyDown}
              aria-label={`Search ${noun}`}
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {multiple && selectedIds.length > 0 && (
              <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {selectedIds.length}
              </span>
            )}
          </div>

          <div
            className="overflow-y-auto custom-y-scroll p-1"
            style={{ maxHeight: listMaxHeight }}
            onScroll={handleScroll}
            role="listbox"
            aria-multiselectable={multiple || undefined}
          >
            {firstLoad ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <IconLoader2 className="h-4 w-4 animate-spin" /> Loading…
              </div>
            ) : list.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {query ? `No ${noun.toLowerCase()} match “${query}”` : `No ${noun.toLowerCase()} yet`}
              </div>
            ) : (
              list.map((opt, i) => {
                const id = getOptionId(opt);
                const selected = isSelectedId(id);
                const meta = getOptionMeta(opt);
                return (
                  <button
                    type="button"
                    key={id || i}
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => toggleId(id)}
                    className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                      i === active ? "bg-muted" : ""
                    }`}
                  >
                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center border transition-colors ${
                        multiple ? "rounded" : "rounded-full"
                      } ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background"
                      }`}
                    >
                      {selected && <IconCheck className="h-3 w-3" stroke={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">
                        {getOptionLabel(opt, nameKey)}
                      </span>
                      {meta && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {meta}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })
            )}

            {loading && (
              <div className="flex items-center justify-center py-2">
                <IconLoader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>

          {multiple && (
            <div className="flex items-center justify-between border-t border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              <span>Click to add or remove · ↑↓ Enter</span>
              <Button type="button" size="sm" className="h-7" onClick={() => setOpen(false)}>
                Done
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {multiple && selectedIds.length > 0 && (
        <div className="mt-2 rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-xs text-muted-foreground">
            <span>
              {selectedIds.length} linked{selectedIds.length > 1 ? " · use the arrows to reorder" : ""}
            </span>
            <button
              type="button"
              className="font-medium text-muted-foreground hover:text-destructive"
              onClick={() => onChange && onChange(targetKey, null)}
            >
              Clear all
            </button>
          </div>
          <ul
            className="divide-y divide-border overflow-y-auto custom-y-scroll"
            style={{ maxHeight: listMaxHeight }}
          >
            {selectedIds.map((id, i) => {
              const name = labelOf(id);
              return (
                <li
                  key={`${id}-${i}`}
                  className="group flex items-center gap-2 px-3 py-1.5"
                >
                  <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">
                    {i + 1}.
                  </span>
                  <span
                    className={`min-w-0 flex-1 truncate text-sm ${
                      name ? "font-medium text-foreground" : "italic text-muted-foreground"
                    }`}
                    title={String(id)}
                  >
                    {name || (firstLoad ? "Loading…" : `Not found (${shortId(id)})`)}
                  </span>
                  <span className="flex shrink-0 items-center opacity-60 transition-opacity group-hover:opacity-100">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      aria-label="Move up"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                    >
                      <IconArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      aria-label="Move down"
                      onClick={() => move(i, 1)}
                      disabled={i === selectedIds.length - 1}
                    >
                      <IconArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 hover:text-destructive"
                      aria-label={`Remove ${name || "item"}`}
                      onClick={() => removeIndex(i)}
                    >
                      <IconX className="h-3.5 w-3.5" />
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {!multiple && selectedIds[0] && (
        <div className="mt-1.5 flex items-center justify-end">
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-destructive"
            onClick={() => removeIndex(0)}
          >
            Remove link
          </button>
        </div>
      )}
    </div>
  );
}
