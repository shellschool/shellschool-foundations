// The little that modules for the browser need when a test loads them in node
globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {} }; globalThis.document ??= { head: { append() {} }, addEventListener() {}, createElement: () => ({ style: {}, append() {}, setAttribute() {} }) };
