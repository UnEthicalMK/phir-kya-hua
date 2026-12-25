// What this browser keeps between visits. There is no login and no database.
//
// Some browsers keep nothing. Then every visit is like the first one.

export function recall(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function remember(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing to do.
  }
}
