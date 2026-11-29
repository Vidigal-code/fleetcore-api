import '@testing-library/jest-dom';

HTMLDialogElement.prototype.showModal = function (): void {
  this.setAttribute('open', '');
};

HTMLDialogElement.prototype.close = function (): void {
  this.removeAttribute('open');
};

class LocalStorageMock {
  private store: Record<string, string> = {};

  clear() {
    this.store = {};
  }

  getItem(key: string) {
    return this.store[key] ?? null;
  }

  setItem(key: string, value: string) {
    this.store[key] = value;
  }

  removeItem(key: string) {
    delete this.store[key];
  }
}

Object.defineProperty(window, 'localStorage', {
  value: new LocalStorageMock(),
});
