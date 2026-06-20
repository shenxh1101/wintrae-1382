import type {
  DataMappingConfig,
  OrderInfo,
  ProductInfo,
  ReturnProgress,
  ProgressNode,
  AuditResult,
  ReturnAddress,
  LogisticsInfo,
  LogisticsEvent,
  RefundNode
} from './types';

export class MappingError extends Error {
  constructor(
    message: string,
    public field?: string,
    public sourceData?: unknown
  ) {
    super(message);
    this.name = 'MappingError';
  }
}

function getValueByPath(obj: unknown, path: string): unknown {
  if (obj == null) return undefined;
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function mapObject<T>(
  source: unknown,
  mapping: Partial<Record<keyof T, string>> | undefined,
  defaults: Partial<T>
): T {
  const result: Record<string, unknown> = {};

  for (const [targetKey, sourcePath] of Object.entries(mapping || {})) {
    const value = getValueByPath(source, sourcePath as string);
    if (value !== undefined) {
      result[targetKey] = value;
    }
  }

  for (const [key, value] of Object.entries(defaults)) {
    if (result[key] === undefined) {
      result[key] = value;
    }
  }

  return result as unknown as T;
}

export function validateOrderInfo(order: Partial<OrderInfo>): asserts order is OrderInfo {
  const requiredFields: (keyof OrderInfo)[] = ['orderId', 'orderNo', 'returnType', 'products', 'totalAmount', 'createdAt'];
  const missing = requiredFields.filter((f) => order[f] == null);
  if (missing.length > 0) {
    throw new MappingError(
      `订单数据缺少必填字段：${missing.join('、')}`,
      missing.join(','),
      order
    );
  }

  if (!Array.isArray(order.products) || order.products.length === 0) {
    throw new MappingError('订单商品列表不能为空', 'products', order);
  }
}

export function validateReturnProgress(progress: Partial<ReturnProgress>): asserts progress is ReturnProgress {
  const requiredFields: (keyof ReturnProgress)[] = ['status', 'progressNodes', 'refundNodes'];
  const missing = requiredFields.filter((f) => progress[f] == null);
  if (missing.length > 0) {
    throw new MappingError(
      `进度数据缺少必填字段：${missing.join('、')}`,
      missing.join(','),
      progress
    );
  }
}

export class DataAdapter {
  private config: DataMappingConfig;

  constructor(config: DataMappingConfig = {}) {
    this.config = config;
  }

  mapOrder(source: unknown): OrderInfo {
    const sourceObj = source as Record<string, unknown>;

    const productsSource = sourceObj?.products
      || getValueByPath(source, this.config.order?.products || 'products')
      || [];

    const products = Array.isArray(productsSource)
      ? productsSource.map((p, idx) => this.mapProduct(p, idx))
      : [];

    const order = mapObject<OrderInfo>(source, this.config.order, {
      orderId: sourceObj?.orderId as string,
      orderNo: sourceObj?.orderNo as string,
      returnOrderNo: (sourceObj?.returnOrderNo as string) || undefined,
      returnType: sourceObj?.returnType as OrderInfo['returnType'],
      products,
      totalAmount: sourceObj?.totalAmount as number,
      refundAmount: (sourceObj?.refundAmount as number) || undefined,
      createdAt: sourceObj?.createdAt as string,
      currency: (sourceObj?.currency as string) || undefined
    });

    validateOrderInfo(order);
    return order;
  }

  mapProduct(source: unknown, index = 0): ProductInfo {
    const product = mapObject<ProductInfo>(source, this.config.product, {
      id: (source as Record<string, unknown>)?.id as string || `product_${index}`,
      name: (source as Record<string, unknown>)?.name as string || '',
      image: (source as Record<string, unknown>)?.image as string || '',
      sku: ((source as Record<string, unknown>)?.sku as string) || undefined,
      spec: ((source as Record<string, unknown>)?.spec as string) || undefined,
      quantity: (source as Record<string, unknown>)?.quantity as number || 1,
      price: (source as Record<string, unknown>)?.price as number || 0
    });

    if (!product.id) {
      product.id = `product_${index}_${Date.now()}`;
    }
    if (!product.name) {
      throw new MappingError(`第 ${index + 1} 个商品缺少名称`, 'name', source);
    }

    return product;
  }

  mapProgress(source: unknown): ReturnProgress {
    const sourceObj = source as Record<string, unknown>;

    const progressNodesSource = sourceObj?.progressNodes
      || getValueByPath(source, this.config.progress?.progressNodes || 'progressNodes')
      || [];

    const refundNodesSource = sourceObj?.refundNodes
      || getValueByPath(source, this.config.progress?.refundNodes || 'refundNodes')
      || [];

    const progress = mapObject<ReturnProgress>(source, this.config.progress, {
      status: sourceObj?.status as ReturnProgress['status'],
      estimatedCompletionTime: (sourceObj?.estimatedCompletionTime as string) || undefined,
      progressNodes: Array.isArray(progressNodesSource)
        ? progressNodesSource.map((n) => this.mapProgressNode(n))
        : [],
      audit: sourceObj?.audit ? this.mapAudit(sourceObj.audit) : undefined,
      returnAddress: sourceObj?.returnAddress ? this.mapAddress(sourceObj.returnAddress) : undefined,
      logistics: sourceObj?.logistics ? this.mapLogistics(sourceObj.logistics) : undefined,
      refundNodes: Array.isArray(refundNodesSource)
        ? refundNodesSource.map((n) => this.mapRefundNode(n))
        : [],
      canUrge: (sourceObj?.canUrge as boolean) || undefined,
      canCancel: (sourceObj?.canCancel as boolean) || undefined
    });

    validateReturnProgress(progress);
    return progress;
  }

  mapProgressNode(source: unknown): ProgressNode {
    return mapObject<ProgressNode>(source, this.config.progressNode, {
      key: (source as Record<string, unknown>)?.key as ProgressNode['key'] || 'apply',
      status: (source as Record<string, unknown>)?.status as ProgressNode['status'] || 'pending',
      title: (source as Record<string, unknown>)?.title as string || '',
      time: ((source as Record<string, unknown>)?.time as string) || undefined,
      description: ((source as Record<string, unknown>)?.description as string) || undefined,
      operator: ((source as Record<string, unknown>)?.operator as string) || undefined
    });
  }

  mapAudit(source: unknown): AuditResult {
    return mapObject<AuditResult>(source, this.config.audit, {
      status: (source as Record<string, unknown>)?.status as AuditResult['status'] || 'pending',
      auditor: ((source as Record<string, unknown>)?.auditor as string) || undefined,
      auditTime: ((source as Record<string, unknown>)?.auditTime as string) || undefined,
      reason: ((source as Record<string, unknown>)?.reason as string) || undefined,
      remark: ((source as Record<string, unknown>)?.remark as string) || undefined
    });
  }

  mapAddress(source: unknown): ReturnAddress {
    const address = mapObject<ReturnAddress>(source, this.config.address, {
      name: (source as Record<string, unknown>)?.name as string || '',
      phone: (source as Record<string, unknown>)?.phone as string || '',
      province: (source as Record<string, unknown>)?.province as string || '',
      city: (source as Record<string, unknown>)?.city as string || '',
      district: (source as Record<string, unknown>)?.district as string || '',
      detail: (source as Record<string, unknown>)?.detail as string || '',
      zipCode: ((source as Record<string, unknown>)?.zipCode as string) || undefined
    });

    if (!address.name || !address.phone || !address.province || !address.city || !address.detail) {
      throw new MappingError('寄回地址信息不完整', 'returnAddress', source);
    }

    return address;
  }

  mapLogistics(source: unknown): LogisticsInfo {
    const sourceObj = source as Record<string, unknown>;
    const eventsSource = sourceObj?.events
      || getValueByPath(source, this.config.logistics?.events || 'events')
      || [];

    return mapObject<LogisticsInfo>(source, this.config.logistics, {
      company: sourceObj?.company as string || '',
      companyCode: (sourceObj?.companyCode as string) || undefined,
      trackingNo: sourceObj?.trackingNo as string || '',
      status: (sourceObj?.status as LogisticsInfo['status']) || 'pending',
      events: Array.isArray(eventsSource)
        ? eventsSource.map((e) => this.mapLogisticsEvent(e))
        : []
    });
  }

  mapLogisticsEvent(source: unknown): LogisticsEvent {
    return mapObject<LogisticsEvent>(source, this.config.logisticsEvent, {
      time: (source as Record<string, unknown>)?.time as string || '',
      status: (source as Record<string, unknown>)?.status as string || '',
      description: (source as Record<string, unknown>)?.description as string || '',
      location: ((source as Record<string, unknown>)?.location as string) || undefined
    });
  }

  mapRefundNode(source: unknown): RefundNode {
    return mapObject<RefundNode>(source, this.config.refundNode, {
      key: (source as Record<string, unknown>)?.key as RefundNode['key'] || 'apply',
      title: (source as Record<string, unknown>)?.title as string || '',
      status: (source as Record<string, unknown>)?.status as RefundNode['status'] || 'pending',
      time: ((source as Record<string, unknown>)?.time as string) || undefined,
      amount: ((source as Record<string, unknown>)?.amount as number) || undefined,
      channel: ((source as Record<string, unknown>)?.channel as string) || undefined
    });
  }
}

export const dataAdapter = new DataAdapter();
export default DataAdapter;
