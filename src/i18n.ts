import type { Locale } from './types';

const zhCN: Record<string, string> = {
  'common.loading': '加载中...',
  'common.error': '加载失败',
  'common.retry': '重试',
  'common.copy': '复制',
  'common.copied': '已复制',
  'common.submit': '提交申请',
  'common.cancel': '取消申请',
  'common.confirm': '确认',
  'common.close': '关闭',
  'common.expand': '展开详情',
  'common.collapse': '收起详情',
  'common.required': '必填',
  'common.optional': '选填',

  'return.type.return': '退货退款',
  'return.type.exchange': '换货',
  'return.type.refund_only': '仅退款',

  'status.pending': '待审核',
  'status.approved': '审核通过',
  'status.rejected': '审核拒绝',
  'status.shipping': '待收货',
  'status.received': '已收货',
  'status.processing': '处理中',
  'status.completed': '已完成',
  'status.cancelled': '已取消',

  'node.apply': '提交申请',
  'node.audit': '商家审核',
  'node.ship': '寄回商品',
  'node.receive': '商家收货',
  'node.refund': '退款处理',
  'node.complete': '完成',

  'refund.apply': '申请退款',
  'refund.audit': '审核通过',
  'refund.refund': '退款到账',

  'logistics.status.pending': '待揽收',
  'logistics.status.transit': '运输中',
  'logistics.status.delivered': '已签收',
  'logistics.status.exception': '异常',

  'card.title': '退换货进度',
  'card.orderNo': '订单号',
  'card.returnOrderNo': '退换货单号',
  'card.estimatedTime': '预计完成时间',
  'card.currentStatus': '当前状态',
  'card.productInfo': '商品信息',
  'card.refundAmount': '退款金额',
  'card.totalAmount': '订单金额',
  'card.amount.hidden': '******',

  'progress.title': '进度时间线',
  'progress.description': '流程说明',

  'audit.title': '审核结果',
  'audit.approved': '审核通过',
  'audit.rejected': '审核拒绝',
  'audit.auditor': '审核人',
  'audit.time': '审核时间',
  'audit.reason': '拒绝原因',
  'audit.remark': '备注说明',

  'address.title': '寄回地址',
  'address.name': '收件人',
  'address.phone': '联系电话',
  'address.detail': '详细地址',
  'address.zipCode': '邮编',
  'address.copyAll': '复制全部地址',

  'logistics.title': '物流信息',
  'logistics.company': '快递公司',
  'logistics.trackingNo': '快递单号',
  'logistics.copyTrackingNo': '复制单号',
  'logistics.noTracking': '暂无物流信息',
  'logistics.viewMore': '查看更多轨迹',
  'logistics.viewLess': '收起轨迹',

  'refund.title': '退款进度',
  'refund.channel': '退款方式',
  'refund.amount': '退款金额',
  'refund.time': '到账时间',

  'actions.urge': '催处理',
  'actions.urgeSuccess': '已催促，客服会尽快处理',
  'actions.urgeCooldown': '操作太频繁，请稍后再试',
  'actions.urgeMaxTimes': '已达到最大催促次数',
  'actions.urgeDisabled': '暂不可催促',
  'actions.cancel': '取消申请',
  'actions.cancelConfirm': '确定要取消退换货申请吗？',
  'actions.cancelReason': '请选择取消原因',
  'actions.cancelSuccess': '申请已取消',
  'actions.newReturn': '新建退换货申请',
  'product.reason.label': '退换货原因（商品 {{index}}）',

  'reason.title': '退换货原因',
  'reason.placeholder': '请选择退换货原因',
  'reason.subPlaceholder': '请选择具体原因',
  'reason.quality': '商品质量问题',
  'reason.mismatch': '商品与描述不符',
  'reason.size': '尺码/规格不合适',
  'reason.damage': '商品破损/漏发',
  'reason.wrong': '发错商品',
  'reason.fake': '怀疑假货',
  'reason.notWant': '不想要了',
  'reason.other': '其他原因',

  'remark.title': '补充说明',
  'remark.placeholder': '请输入详细说明，有助于商家更快处理（选填）',
  'remark.maxLength': '最多输入500字',

  'upload.title': '上传凭证',
  'upload.hint': '请上传商品问题图片，最多{{maxCount}}张',
  'upload.maxSize': '单张图片不能超过{{maxSize}}MB',
  'upload.accept': '支持 {{accept}} 格式',
  'upload.tooMany': '最多只能上传{{maxCount}}张图片',
  'upload.tooLarge': '图片大小不能超过{{maxSize}}MB',
  'upload.invalidType': '不支持的图片格式',
  'upload.failed': '上传失败，请重试',
  'upload.remove': '删除',
  'upload.preview': '预览',
  'upload.uploading': '上传中...',

  'error.network': '网络错误，请检查网络连接',
  'error.submit': '提交失败，请重试',
  'error.cancel': '取消失败，请重试',
  'error.fetch': '获取进度失败',
  'error.validation': '表单验证失败',
  'error.unknown': '未知错误',
  'error.mapping': '数据格式错误',
  'error.mappingField': '错误字段',
  'error.mappingMsg': '错误信息',
  'error.mappingSection': '数据模块',
  'error.mappingHint': '请检查 dataMapping 配置是否正确，或联系客服系统管理员',

  'note.badge': '内部备注',
  'note.addTitle': '添加内部备注',
  'note.sectionTitle': '客服处理记录',
  'note.placeholder': '请输入备注内容，仅客服工作台可见',
  'note.addBtn': '追加备注',
  'note.emptyHint': '备注内容不能为空',
  'note.addSuccess': '备注添加成功',
  'note.addFailed': '备注添加失败',

  'lang.switch': '切换语言',
  'lang.zh-CN': '简体中文',
  'lang.en-US': 'English',
  'lang.ja-JP': '日本語'
};

const enUS: Record<string, string> = {
  'common.loading': 'Loading...',
  'common.error': 'Failed to load',
  'common.retry': 'Retry',
  'common.copy': 'Copy',
  'common.copied': 'Copied',
  'common.submit': 'Submit',
  'common.cancel': 'Cancel',
  'common.confirm': 'Confirm',
  'common.close': 'Close',
  'common.expand': 'Expand',
  'common.collapse': 'Collapse',
  'common.required': 'Required',
  'common.optional': 'Optional',

  'return.type.return': 'Return & Refund',
  'return.type.exchange': 'Exchange',
  'return.type.refund_only': 'Refund Only',

  'status.pending': 'Pending Review',
  'status.approved': 'Approved',
  'status.rejected': 'Rejected',
  'status.shipping': 'Awaiting Receipt',
  'status.received': 'Received',
  'status.processing': 'Processing',
  'status.completed': 'Completed',
  'status.cancelled': 'Cancelled',

  'node.apply': 'Submit Application',
  'node.audit': 'Seller Review',
  'node.ship': 'Ship Back',
  'node.receive': 'Seller Receipt',
  'node.refund': 'Refund Processing',
  'node.complete': 'Complete',

  'refund.apply': 'Apply for Refund',
  'refund.audit': 'Approved',
  'refund.refund': 'Refund Received',

  'logistics.status.pending': 'Awaiting Pickup',
  'logistics.status.transit': 'In Transit',
  'logistics.status.delivered': 'Delivered',
  'logistics.status.exception': 'Exception',

  'card.title': 'Return & Refund Progress',
  'card.orderNo': 'Order No.',
  'card.returnOrderNo': 'RMA No.',
  'card.estimatedTime': 'Est. Completion',
  'card.currentStatus': 'Status',
  'card.productInfo': 'Product',
  'card.refundAmount': 'Refund Amount',
  'card.totalAmount': 'Order Amount',
  'card.amount.hidden': '******',

  'progress.title': 'Progress Timeline',
  'progress.description': 'Description',

  'audit.title': 'Review Result',
  'audit.approved': 'Approved',
  'audit.rejected': 'Rejected',
  'audit.auditor': 'Reviewer',
  'audit.time': 'Review Time',
  'audit.reason': 'Rejection Reason',
  'audit.remark': 'Remark',

  'address.title': 'Return Address',
  'address.name': 'Recipient',
  'address.phone': 'Phone',
  'address.detail': 'Address',
  'address.zipCode': 'ZIP',
  'address.copyAll': 'Copy Address',

  'logistics.title': 'Tracking Info',
  'logistics.company': 'Carrier',
  'logistics.trackingNo': 'Tracking No.',
  'logistics.copyTrackingNo': 'Copy No.',
  'logistics.noTracking': 'No tracking info yet',
  'logistics.viewMore': 'View More',
  'logistics.viewLess': 'View Less',

  'refund.title': 'Refund Progress',
  'refund.channel': 'Refund Method',
  'refund.amount': 'Refund Amount',
  'refund.time': 'Arrival Time',

  'actions.urge': 'Urge',
  'actions.urgeSuccess': 'Urged successfully, we will process ASAP',
  'actions.urgeCooldown': 'Too frequent, please try again later',
  'actions.urgeMaxTimes': 'Max urge times reached',
  'actions.urgeDisabled': 'Not available now',
  'actions.cancel': 'Cancel Application',
  'actions.cancelConfirm': 'Are you sure to cancel?',
  'actions.cancelReason': 'Please select a reason',
  'actions.cancelSuccess': 'Cancelled successfully',
  'actions.newReturn': 'New Return Application',
  'product.reason.label': 'Return Reason (Product {{index}})',

  'reason.title': 'Reason',
  'reason.placeholder': 'Please select a reason',
  'reason.subPlaceholder': 'Please select a specific reason',
  'reason.quality': 'Quality Issue',
  'reason.mismatch': 'Not as Described',
  'reason.size': 'Wrong Size/Spec',
  'reason.damage': 'Damaged/Missing',
  'reason.wrong': 'Wrong Item',
  'reason.fake': 'Suspected Counterfeit',
  'reason.notWant': 'Changed Mind',
  'reason.other': 'Other',

  'remark.title': 'Additional Info',
  'remark.placeholder': 'Please enter details to help faster processing (optional)',
  'remark.maxLength': 'Max 500 characters',

  'upload.title': 'Upload Evidence',
  'upload.hint': 'Upload up to {{maxCount}} images',
  'upload.maxSize': 'Each image up to {{maxSize}}MB',
  'upload.accept': 'Supported formats: {{accept}}',
  'upload.tooMany': 'Max {{maxCount}} images allowed',
  'upload.tooLarge': 'Image exceeds {{maxSize}}MB limit',
  'upload.invalidType': 'Unsupported image format',
  'upload.failed': 'Upload failed, please retry',
  'upload.remove': 'Remove',
  'upload.preview': 'Preview',
  'upload.uploading': 'Uploading...',

  'error.network': 'Network error, please check connection',
  'error.submit': 'Submit failed, please retry',
  'error.cancel': 'Cancel failed, please retry',
  'error.fetch': 'Failed to fetch progress',
  'error.validation': 'Validation failed',
  'error.unknown': 'Unknown error',
  'error.mapping': 'Data format error',
  'error.mappingField': 'Invalid field',
  'error.mappingMsg': 'Error message',
  'error.mappingSection': 'Data section',
  'error.mappingHint': 'Please check your dataMapping configuration, or contact your system administrator',

  'note.badge': 'Internal Note',
  'note.addTitle': 'Add Internal Note',
  'note.sectionTitle': 'Service Records',
  'note.placeholder': 'Enter note content, only visible in service workspace',
  'note.addBtn': 'Add Note',
  'note.emptyHint': 'Note content cannot be empty',
  'note.addSuccess': 'Note added successfully',
  'note.addFailed': 'Failed to add note',

  'lang.switch': 'Language',
  'lang.zh-CN': '简体中文',
  'lang.en-US': 'English',
  'lang.ja-JP': '日本語'
};

const jaJP: Record<string, string> = {
  'common.loading': '読み込み中...',
  'common.error': '読み込み失敗',
  'common.retry': '再試行',
  'common.copy': 'コピー',
  'common.copied': 'コピーしました',
  'common.submit': '申請送信',
  'common.cancel': 'キャンセル',
  'common.confirm': '確認',
  'common.close': '閉じる',
  'common.expand': '詳細を見る',
  'common.collapse': '折りたたむ',
  'common.required': '必須',
  'common.optional': '任意',

  'return.type.return': '返品・返金',
  'return.type.exchange': '交換',
  'return.type.refund_only': '返金のみ',

  'status.pending': '審査待ち',
  'status.approved': '承認済み',
  'status.rejected': '却下',
  'status.shipping': '返送待ち',
  'status.received': '受領済み',
  'status.processing': '処理中',
  'status.completed': '完了',
  'status.cancelled': 'キャンセル済み',

  'node.apply': '申請提出',
  'node.audit': '店舗審査',
  'node.ship': '返送手続き',
  'node.receive': '店舗受領',
  'node.refund': '返金処理',
  'node.complete': '完了',

  'refund.apply': '返金申請',
  'refund.audit': '承認済み',
  'refund.refund': '返金完了',

  'logistics.status.pending': '集荷待ち',
  'logistics.status.transit': '輸送中',
  'logistics.status.delivered': '配達完了',
  'logistics.status.exception': '異常',

  'card.title': '返品・返金の進捗',
  'card.orderNo': '注文番号',
  'card.returnOrderNo': 'RMA番号',
  'card.estimatedTime': '完了予定日',
  'card.currentStatus': '現在の状態',
  'card.productInfo': '商品情報',
  'card.refundAmount': '返金額',
  'card.totalAmount': '注文金額',
  'card.amount.hidden': '******',

  'progress.title': '進捗タイムライン',
  'progress.description': '説明',

  'audit.title': '審査結果',
  'audit.approved': '承認済み',
  'audit.rejected': '却下',
  'audit.auditor': '審査者',
  'audit.time': '審査日時',
  'audit.reason': '却下理由',
  'audit.remark': '備考',

  'address.title': '返送先住所',
  'address.name': '受取人',
  'address.phone': '電話番号',
  'address.detail': '住所',
  'address.zipCode': '郵便番号',
  'address.copyAll': '住所をコピー',

  'logistics.title': '配送情報',
  'logistics.company': '配送業者',
  'logistics.trackingNo': '追跡番号',
  'logistics.copyTrackingNo': '番号をコピー',
  'logistics.noTracking': '配送情報はまだありません',
  'logistics.viewMore': 'もっと見る',
  'logistics.viewLess': '折りたたむ',

  'refund.title': '返金の進捗',
  'refund.channel': '返金方法',
  'refund.amount': '返金額',
  'refund.time': '入金日時',

  'actions.urge': '催促する',
  'actions.urgeSuccess': '催促しました。できるだけ早く対応します',
  'actions.urgeCooldown': '操作が頻繁です。しばらくしてからお試しください',
  'actions.urgeMaxTimes': '催促の上限に達しました',
  'actions.urgeDisabled': '現在利用できません',
  'actions.cancel': '申請をキャンセル',
  'actions.cancelConfirm': '本当にキャンセルしますか？',
  'actions.cancelReason': 'キャンセル理由を選択してください',
  'actions.cancelSuccess': 'キャンセルしました',
  'actions.newReturn': '新規返品申請',
  'product.reason.label': '返品理由（商品 {{index}}）',

  'reason.title': '返品理由',
  'reason.placeholder': '返品理由を選択してください',
  'reason.subPlaceholder': '具体的な理由を選択してください',
  'reason.quality': '品質に問題あり',
  'reason.mismatch': '説明と異なる',
  'reason.size': 'サイズ/仕様が合わない',
  'reason.damage': '破損/不足',
  'reason.wrong': '商品が間違っている',
  'reason.fake': '偽物の疑い',
  'reason.notWant': '不要になった',
  'reason.other': 'その他',

  'remark.title': '補足説明',
  'remark.placeholder': '詳細を入力してください（任意）',
  'remark.maxLength': '最大500文字',

  'upload.title': '証拠をアップロード',
  'upload.hint': '最大{{maxCount}}枚までアップロード可能',
  'upload.maxSize': '1枚あたり{{maxSize}}MBまで',
  'upload.accept': '対応形式：{{accept}}',
  'upload.tooMany': '最大{{maxCount}}枚までです',
  'upload.tooLarge': '{{maxSize}}MBを超えています',
  'upload.invalidType': '対応していない形式です',
  'upload.failed': 'アップロード失敗、再試行してください',
  'upload.remove': '削除',
  'upload.preview': 'プレビュー',
  'upload.uploading': 'アップロード中...',

  'error.network': 'ネットワークエラー',
  'error.submit': '送信失敗、再試行してください',
  'error.cancel': 'キャンセル失敗、再試行してください',
  'error.fetch': '進捗の取得に失敗しました',
  'error.validation': '入力に誤りがあります',
  'error.unknown': '不明なエラー',
  'error.mapping': 'データ形式エラー',
  'error.mappingField': '不正なフィールド',
  'error.mappingMsg': 'エラーメッセージ',
  'error.mappingSection': 'データセクション',
  'error.mappingHint': 'dataMapping設定を確認するか、システム管理者にお問い合わせください',

  'note.badge': '内部メモ',
  'note.addTitle': '内部メモを追加',
  'note.sectionTitle': 'カスタマーサービス記録',
  'note.placeholder': 'メモ内容を入力してください（サービスワークスペースのみ表示）',
  'note.addBtn': 'メモを追加',
  'note.emptyHint': 'メモ内容は空にできません',
  'note.addSuccess': 'メモを追加しました',
  'note.addFailed': 'メモの追加に失敗しました',

  'lang.switch': '言語',
  'lang.zh-CN': '简体中文',
  'lang.en-US': 'English',
  'lang.ja-JP': '日本語'
};

const locales: Record<Locale, Record<string, string>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'ja-JP': jaJP
};

type LocaleMessages = Record<string, string>;

class I18n {
  private currentLocale: Locale;
  private customLocales: Partial<Record<Locale, LocaleMessages>> = {};

  constructor(defaultLocale: Locale = 'zh-CN') {
    this.currentLocale = defaultLocale;
  }

  setLocale(locale: Locale): void {
    this.currentLocale = locale;
  }

  getLocale(): Locale {
    return this.currentLocale;
  }

  setCustomMessages(locale: Locale, messages: LocaleMessages): void {
    this.customLocales[locale] = {
      ...this.customLocales[locale],
      ...messages
    };
  }

  setCustomLocales(custom: Partial<Record<Locale, LocaleMessages>>): void {
    Object.keys(custom).forEach((key) => {
      const locale = key as Locale;
      if (custom[locale]) {
        this.setCustomMessages(locale, custom[locale]!);
      }
    });
  }

  t(key: string, params?: Record<string, string | number>): string {
    const defaultMessages = locales[this.currentLocale] || zhCN;
    const customMessages = this.customLocales[this.currentLocale] || {};
    const template = customMessages[key] || defaultMessages[key] || key;
    if (!params) return template;
    return template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
      return String(params[name] != null ? params[name] : `{{${name}}}`);
    });
  }

  formatNumber(num: number, options?: Intl.NumberFormatOptions): string {
    const localeMap: Record<Locale, string> = {
      'zh-CN': 'zh-CN',
      'en-US': 'en-US',
      'ja-JP': 'ja-JP'
    };
    return new Intl.NumberFormat(localeMap[this.currentLocale], options).format(num);
  }

  formatCurrency(amount: number, currency: string = 'CNY'): string {
    const localeMap: Record<Locale, string> = {
      'zh-CN': 'zh-CN',
      'en-US': 'en-US',
      'ja-JP': 'ja-JP'
    };
    return new Intl.NumberFormat(localeMap[this.currentLocale], {
      style: 'currency',
      currency
    }).format(amount);
  }

  formatDate(dateStr: string, options?: Intl.DateTimeFormatOptions): string {
    const localeMap: Record<Locale, string> = {
      'zh-CN': 'zh-CN',
      'en-US': 'en-US',
      'ja-JP': 'ja-JP'
    };
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat(localeMap[this.currentLocale], {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      ...options
    }).format(date);
  }
}

export const i18n = new I18n();
export default I18n;
