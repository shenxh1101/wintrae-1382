export type Locale = 'zh-CN' | 'en-US' | 'ja-JP';

export type ReturnType = 'return' | 'exchange' | 'refund_only';

export type ProgressStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'shipping'
  | 'received'
  | 'processing'
  | 'completed'
  | 'cancelled';

export type ProgressNodeKey =
  | 'apply'
  | 'audit'
  | 'ship'
  | 'receive'
  | 'refund'
  | 'complete';

export interface ProductInfo {
  id: string;
  name: string;
  image: string;
  sku?: string;
  spec?: string;
  quantity: number;
  price: number;
}

export interface OrderInfo {
  orderId: string;
  orderNo: string;
  returnOrderNo?: string;
  returnType: ReturnType;
  products: ProductInfo[];
  totalAmount: number;
  refundAmount?: number;
  createdAt: string;
  currency?: string;
}

export interface ProgressNode {
  key: ProgressNodeKey;
  status: 'done' | 'active' | 'pending' | 'rejected';
  title: string;
  time?: string;
  description?: string;
  operator?: string;
  internalNotes?: InternalNote[];
}

export interface AuditResult {
  status: 'approved' | 'rejected';
  auditor?: string;
  auditTime?: string;
  reason?: string;
  remark?: string;
}

export interface ReturnAddress {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  zipCode?: string;
}

export interface LogisticsEvent {
  time: string;
  status: string;
  description: string;
  location?: string;
}

export interface LogisticsInfo {
  company: string;
  companyCode?: string;
  trackingNo: string;
  status: 'pending' | 'transit' | 'delivered' | 'exception';
  events: LogisticsEvent[];
}

export interface RefundNode {
  key: 'apply' | 'audit' | 'refund';
  title: string;
  status: 'done' | 'active' | 'pending';
  time?: string;
  amount?: number;
  channel?: string;
}

export interface ReturnProgress {
  status: ProgressStatus;
  estimatedCompletionTime?: string;
  progressNodes: ProgressNode[];
  audit?: AuditResult;
  returnAddress?: ReturnAddress;
  logistics?: LogisticsInfo;
  refundNodes: RefundNode[];
  internalNotes?: InternalNote[];
  canUrge?: boolean;
  canCancel?: boolean;
  canAddNote?: boolean;
}

export interface ReturnReason {
  value: string;
  label: string;
  requiredImages?: boolean;
  requiredRemark?: boolean;
  subReasons?: ReturnReason[];
}

export interface UploadedImage {
  id: string;
  url: string;
  name?: string;
  size?: number;
  type?: string;
}

export interface ProductReturnData {
  productId: string;
  returnType: ReturnType;
  quantity: number;
  reasonValue: string;
  subReasonValue?: string;
  remark?: string;
  images: UploadedImage[];
}

export interface InternalNote {
  id: string;
  nodeKey?: ProgressNodeKey;
  content: string;
  operator?: string;
  createdAt: string;
  isInternal?: boolean;
}

export interface ReturnSubmitData {
  orderId: string;
  productReturns: ProductReturnData[];
  reasonValue?: string;
  subReasonValue?: string;
  remark?: string;
  images?: UploadedImage[];
}

export interface DataMappingConfig {
  order?: Partial<Record<keyof OrderInfo, string>>;
  product?: Partial<Record<keyof ProductInfo, string>>;
  progress?: Partial<Record<keyof ReturnProgress, string>>;
  progressNode?: Partial<Record<keyof ProgressNode, string>>;
  audit?: Partial<Record<keyof AuditResult, string>>;
  address?: Partial<Record<keyof ReturnAddress, string>>;
  logistics?: Partial<Record<keyof LogisticsInfo, string>>;
  logisticsEvent?: Partial<Record<keyof LogisticsEvent, string>>;
  refundNode?: Partial<Record<keyof RefundNode, string>>;
  internalNote?: Partial<Record<keyof InternalNote, string>>;
}

export interface UrgeState {
  timestamps: number[];
}

export type SDKEventType =
  | 'ready'
  | 'click'
  | 'submit'
  | 'cancel'
  | 'urge'
  | 'copyTrackingNo'
  | 'copyReturnOrderNo'
  | 'uploadImage'
  | 'removeImage'
  | 'expand'
  | 'collapse'
  | 'changeLanguage'
  | 'switchOrder'
  | 'addNote'
  | 'error';

export interface SDKEventData {
  orderId?: string;
  element?: string;
  value?: unknown;
  timestamp: number;
}

export interface SDKEventCallback {
  (type: SDKEventType, data: SDKEventData): void;
}

export interface UploadOptions {
  maxCount?: number;
  maxSize?: number;
  accept?: string[];
  uploadHandler?: (file: File) => Promise<UploadedImage>;
}

export interface URGEConfig {
  enabled: boolean;
  cooldownMinutes?: number;
  maxTimes?: number;
  urgeHandler?: (orderId: string) => Promise<void>;
}

export interface SDKConfig {
  locale?: Locale;
  customLocales?: Partial<Record<Locale, Record<string, string>>>;
  hideAmount?: boolean;
  currency?: string;
  reasons?: ReturnReason[];
  upload?: UploadOptions;
  urge?: URGEConfig;
  theme?: Partial<ThemeConfig>;
  dataMapping?: DataMappingConfig;
  perProductReason?: boolean;
  workspaceMode?: boolean;
  showInternalNotes?: boolean;
  addNoteHandler?: (orderId: string, note: { nodeKey?: ProgressNodeKey; content: string }) => Promise<InternalNote>;
  fetchProgress?: (orderId: string) => Promise<ReturnProgress | null | undefined>;
  submitReturn?: (data: ReturnSubmitData) => Promise<void>;
  cancelReturn?: (orderId: string, reason?: string) => Promise<void>;
  onEvent?: SDKEventCallback;
}

export interface ThemeConfig {
  primaryColor: string;
  successColor: string;
  warningColor: string;
  dangerColor: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  bgPrimary: string;
  bgSecondary: string;
  borderColor: string;
  borderRadius: string;
}

export interface RenderOptions {
  container: HTMLElement | string;
  order: OrderInfo;
  progress?: ReturnProgress;
  showSubmitPanel?: boolean;
  mode?: 'card' | 'full';
}

export interface SDKInstance {
  init(config: SDKConfig): void;
  bindOrder(order: OrderInfo, progress?: ReturnProgress): void;
  render(options: RenderOptions): void;
  switchOrder(order: OrderInfo, progress?: ReturnProgress): void;
  setLocale(locale: Locale): void;
  destroy(): void;
  updateProgress(progress: ReturnProgress): void;
  show(): void;
  hide(): void;
  on(handler: Parameters<typeof import('./event').eventManager.on>[0]): () => void;
}
