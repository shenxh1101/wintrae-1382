import type { SDKEventType, SDKEventData, SDKEventCallback } from './types';

type EventHandler = (type: SDKEventType, data: SDKEventData) => void;

class EventManager {
  private handlers: Set<EventHandler> = new Set();
  private globalCallback: SDKEventCallback | null = null;
  private readonly DEBUG_PREFIX = '[ReturnProgressSDK]';

  setGlobalCallback(callback: SDKEventCallback | null): void {
    this.globalCallback = callback;
  }

  on(handler: EventHandler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  off(handler: EventHandler): void {
    this.handlers.delete(handler);
  }

  emit(type: SDKEventType, data: Omit<SDKEventData, 'timestamp'> & { timestamp?: number }): void {
    const eventData: SDKEventData = {
      ...data,
      timestamp: data.timestamp ?? Date.now()
    };

    if (this.globalCallback) {
      try {
        this.globalCallback(type, eventData);
      } catch (e) {
        console.warn(`${this.DEBUG_PREFIX} Global event callback error:`, e);
      }
    }

    this.handlers.forEach((handler) => {
      try {
        handler(type, eventData);
      } catch (e) {
        console.warn(`${this.DEBUG_PREFIX} Event handler error:`, e);
      }
    });
  }

  emitClick(element: string, orderId?: string, value?: unknown): void {
    this.emit('click', { element, orderId, value });
  }

  emitSubmit(orderId: string, value?: unknown): void {
    this.emit('submit', { element: 'submit', orderId, value });
  }

  emitCancel(orderId: string, value?: unknown): void {
    this.emit('cancel', { element: 'cancel', orderId, value });
  }

  emitUrge(orderId: string, value?: unknown): void {
    this.emit('urge', { element: 'urge', orderId, value });
  }

  emitCopyTrackingNo(orderId: string, trackingNo: string): void {
    this.emit('copyTrackingNo', { element: 'copyTrackingNo', orderId, value: trackingNo });
  }

  emitCopyReturnOrderNo(orderId: string, returnOrderNo: string): void {
    this.emit('copyReturnOrderNo', { element: 'copyReturnOrderNo', orderId, value: returnOrderNo });
  }

  emitUploadImage(orderId: string, image: unknown): void {
    this.emit('uploadImage', { element: 'uploadImage', orderId, value: image });
  }

  emitRemoveImage(orderId: string, imageId: string): void {
    this.emit('removeImage', { element: 'removeImage', orderId, value: imageId });
  }

  emitExpand(orderId: string, section: string): void {
    this.emit('expand', { element: 'expand', orderId, value: section });
  }

  emitCollapse(orderId: string, section: string): void {
    this.emit('collapse', { element: 'collapse', orderId, value: section });
  }

  emitChangeLanguage(locale: string): void {
    this.emit('changeLanguage', { element: 'changeLanguage', value: locale });
  }

  emitError(orderId: string | undefined, error: Error | string, code?: string): void {
    this.emit('error', {
      orderId,
      element: 'error',
      value: {
        message: typeof error === 'string' ? error : error.message,
        code,
        stack: typeof error === 'string' ? undefined : error.stack
      }
    });
  }

  emitReady(orderId?: string): void {
    this.emit('ready', { element: 'ready', orderId });
  }

  clear(): void {
    this.handlers.clear();
    this.globalCallback = null;
  }

  getHandlerCount(): number {
    return this.handlers.size + (this.globalCallback ? 1 : 0);
  }
}

export const eventManager = new EventManager();
export default EventManager;
