export function storagePrefix(slug: string) {
  return `byggkalkylator:projekt:${encodeURIComponent(slug)}:`;
}

export function projectNames(storage: Storage, slug: string) {
  const prefix = storagePrefix(slug);
  const names: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(prefix) && key.length > prefix.length)
      names.push(key.slice(prefix.length));
  }
  return names.sort((a, b) => a.localeCompare(b, "sv"));
}

export function projectStorage(slug: string) {
  const prefix = storagePrefix(slug);
  return {
    names: () => projectNames(window.localStorage, slug),
    read: (name: string) => window.localStorage.getItem(prefix + name),
    save: (name: string, json: string) =>
      window.localStorage.setItem(prefix + name, json),
    remove: (name: string) => window.localStorage.removeItem(prefix + name),
  };
}
