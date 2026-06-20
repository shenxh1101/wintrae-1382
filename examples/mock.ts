import type { OrderInfo, ReturnProgress, ReturnReason, UploadedImage, InternalNote, ProgressNodeKey } from '../src/types';

export const mockOrder: OrderInfo = {
  orderId: 'ORD10086',
  orderNo: '2024062000010086',
  returnOrderNo: 'RT202406210001',
  returnType: 'return',
  products: [
    {
      id: 'SKU001',
      name: '【热销款】经典圆领纯棉短袖T恤男夏季新款宽松休闲透气半袖上衣',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=T-Shirt',
      sku: 'SKU001-WHITE-L',
      spec: '颜色：白色 / 尺码：L',
      quantity: 1,
      price: 99.0
    },
    {
      id: 'SKU002',
      name: '男士牛仔裤直筒宽松2024春季新款潮流百搭休闲长裤',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Jeans',
      sku: 'SKU002-BLUE-32',
      spec: '颜色：蓝色 / 尺码：32',
      quantity: 1,
      price: 199.0
    }
  ],
  totalAmount: 298.0,
  refundAmount: 298.0,
  createdAt: '2024-06-20T10:30:00+08:00',
  currency: 'CNY'
};

export const mockProgress: ReturnProgress = {
  status: 'shipping',
  estimatedCompletionTime: '2024-06-28T18:00:00+08:00',
  progressNodes: [
    {
      key: 'apply',
      status: 'done',
      title: '提交申请',
      time: '2024-06-21T09:15:00+08:00',
      description: '用户提交退货退款申请',
      operator: '张三 (买家)'
    },
    {
      key: 'audit',
      status: 'done',
      title: '商家审核',
      time: '2024-06-21T14:30:00+08:00',
      description: '商家已同意您的退货申请，请在7天内寄出商品',
      operator: '客服小美'
    },
    {
      key: 'ship',
      status: 'active',
      title: '寄回商品',
      time: '2024-06-22T16:20:00+08:00',
      description: '等待商家签收'
    },
    {
      key: 'receive',
      status: 'pending',
      title: '商家收货'
    },
    {
      key: 'refund',
      status: 'pending',
      title: '退款处理'
    },
    {
      key: 'complete',
      status: 'pending',
      title: '完成'
    }
  ],
  audit: {
    status: 'approved',
    auditor: '客服小美',
    auditTime: '2024-06-21T14:30:00+08:00',
    remark: '请妥善包装并在寄出后填写物流单号'
  },
  returnAddress: {
    name: '售后部-李经理',
    phone: '13800138000',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    detail: '文三路90号东部软件园科技大厦A座12层1201室',
    zipCode: '310012'
  },
  logistics: {
    company: '顺丰速运',
    companyCode: 'SF',
    trackingNo: 'SF1234567890123',
    status: 'transit',
    events: [
      {
        time: '2024-06-22T16:20:00+08:00',
        status: '快递已揽收',
        description: '快件已被【杭州西湖区营业点】揽收',
        location: '杭州市'
      },
      {
        time: '2024-06-22T19:45:00+08:00',
        status: '运输中',
        description: '快件已到达【杭州转运中心】，正在分拣中',
        location: '杭州市'
      },
      {
        time: '2024-06-22T23:10:00+08:00',
        status: '运输中',
        description: '快件已从【杭州转运中心】发出，下一站【上海转运中心】',
        location: '杭州市'
      },
      {
        time: '2024-06-23T04:20:00+08:00',
        status: '运输中',
        description: '快件已到达【上海转运中心】',
        location: '上海市'
      },
      {
        time: '2024-06-23T08:30:00+08:00',
        status: '派送中',
        description: '快件正在派送中，派送员：王师傅 13800138999',
        location: '上海市浦东新区'
      }
    ]
  },
  refundNodes: [
    {
      key: 'apply',
      title: '申请退款',
      status: 'done',
      time: '2024-06-21T09:15:00+08:00',
      amount: 298.0
    },
    {
      key: 'audit',
      title: '审核通过',
      status: 'done',
      time: '2024-06-21T14:30:00+08:00'
    },
    {
      key: 'refund',
      title: '退款到账',
      status: 'pending',
      channel: '原路退回 (支付宝)'
    }
  ],
  canUrge: true,
  canCancel: true
};

export const mockPendingProgress: ReturnProgress = {
  status: 'pending',
  estimatedCompletionTime: '2024-06-30T18:00:00+08:00',
  progressNodes: [
    {
      key: 'apply',
      status: 'done',
      title: '提交申请',
      time: '2024-06-21T09:15:00+08:00'
    },
    {
      key: 'audit',
      status: 'active',
      title: '商家审核',
      description: '预计24小时内处理'
    },
    {
      key: 'ship',
      status: 'pending',
      title: '寄回商品'
    },
    {
      key: 'receive',
      status: 'pending',
      title: '商家收货'
    },
    {
      key: 'refund',
      status: 'pending',
      title: '退款处理'
    },
    {
      key: 'complete',
      status: 'pending',
      title: '完成'
    }
  ],
  refundNodes: [
    {
      key: 'apply',
      title: '申请退款',
      status: 'done',
      amount: 298.0
    },
    {
      key: 'audit',
      title: '审核通过',
      status: 'active'
    },
    {
      key: 'refund',
      title: '退款到账',
      status: 'pending'
    }
  ],
  canUrge: true,
  canCancel: true
};

export const mockCustomReasons: ReturnReason[] = [
  {
    value: 'quality',
    label: '商品质量问题',
    requiredImages: true,
    subReasons: [
      { value: 'quality_defect', label: '做工瑕疵', requiredImages: true },
      { value: 'quality_fabric', label: '面料问题', requiredImages: true },
      { value: 'quality_color', label: '褪色/染色', requiredImages: true }
    ]
  },
  { value: 'size', label: '尺码不合身' },
  { value: 'wrong_size', label: '商家发错尺码', requiredImages: true },
  { value: 'not_matching', label: '与描述不符', requiredImages: true },
  { value: 'not_want', label: '不想要了/拍错了' },
  { value: 'other', label: '其他原因', requiredRemark: true }
];

export function mockUploadHandler(file: File): Promise<UploadedImage> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      setTimeout(() => {
        resolve({
          id: 'img_' + Math.random().toString(36).slice(2, 10),
          url: reader.result as string,
          name: file.name,
          size: file.size,
          type: file.type
        });
      }, 800);
    };
    reader.readAsDataURL(file);
  });
}

export async function mockFetchProgress(orderId: string): Promise<ReturnProgress> {
  await new Promise((r) => setTimeout(r, 1000));
  if (Math.random() < 0.3) {
    return mockPendingProgress;
  }
  return mockProgress;
}

export async function mockSubmit(data: unknown): Promise<void> {
  console.log('Submit return data:', data);
  await new Promise((r) => setTimeout(r, 1500));
}

export async function mockCancel(orderId: string): Promise<void> {
  console.log('Cancel return for order:', orderId);
  await new Promise((r) => setTimeout(r, 800));
}

export async function mockUrge(orderId: string): Promise<void> {
  console.log('Urge processing for order:', orderId);
  await new Promise((r) => setTimeout(r, 500));
}

export const mockMultiProductOrder: OrderInfo = {
  orderId: 'ORD20088',
  orderNo: '2024062200010088',
  returnType: 'return',
  products: [
    {
      id: 'SKU101',
      name: '夏季纯棉短袖T恤男宽松半袖',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=T-Shirt',
      spec: '白色 / L',
      quantity: 1,
      price: 89.9
    },
    {
      id: 'SKU102',
      name: '男士休闲直筒牛仔裤春秋款',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Jeans',
      spec: '深蓝 / 31',
      quantity: 1,
      price: 179.0
    },
    {
      id: 'SKU103',
      name: '透气网面运动跑步鞋',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Shoes',
      spec: '黑色 / 42',
      quantity: 1,
      price: 359.0
    }
  ],
  totalAmount: 627.9,
  refundAmount: 627.9,
  createdAt: '2024-06-22T14:20:00+08:00',
  currency: 'CNY'
};

export async function mockFetchProgressEmpty(orderId: string): Promise<ReturnProgress | null> {
  await new Promise((r) => setTimeout(r, 800));
  return null;
}

export const mockBackendOrderData = {
  id: 'ORD99999',
  order_sn: 'BH20240625-99999',
  return_type: 'refund_only',
  items: [
    {
      sku_id: 'P001',
      goods_name: '无线蓝牙耳机',
      image_url: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Earphone',
      spec_info: '黑色 / 标准版',
      count: 1,
      unit_price: 299.0
    }
  ],
  pay_amount: 299.0,
  create_time: '2024-06-25 10:30:00'
};

export const mockBackendMappingConfig = {
  order: {
    orderId: 'id',
    orderNo: 'order_sn',
    returnType: 'return_type',
    products: 'items',
    totalAmount: 'pay_amount',
    createdAt: 'create_time'
  },
  product: {
    id: 'sku_id',
    name: 'goods_name',
    image: 'image_url',
    price: 'unit_price',
    spec: 'spec_info',
    quantity: 'count'
  },
  progress: {
    status: 'current_status',
    estimatedCompletionTime: 'estimate_time',
    progressNodes: 'process_list',
    audit: 'audit_info',
    returnAddress: 'return_addr',
    logistics: 'delivery_info',
    refundNodes: 'refund_list',
    canUrge: 'allow_urge',
    canCancel: 'allow_cancel',
    canAddNote: 'allow_add_note',
    internalNotes: 'op_logs'
  },
  progressNode: {
    key: 'node_code',
    status: 'node_status',
    title: 'node_name',
    time: 'operate_time',
    description: 'node_desc',
    operator: 'operator_name'
  },
  audit: {
    status: 'audit_result',
    auditor: 'auditor_name',
    auditTime: 'audit_time',
    reason: 'reject_reason',
    remark: 'audit_remark'
  },
  address: {
    name: 'receiver',
    phone: 'mobile',
    province: 'province_name',
    city: 'city_name',
    district: 'district_name',
    detail: 'address_detail',
    zipCode: 'postal_code'
  },
  logistics: {
    company: 'express_company',
    companyCode: 'express_code',
    trackingNo: 'waybill_no',
    status: 'delivery_status',
    events: 'track_list'
  },
  logisticsEvent: {
    time: 'track_time',
    status: 'track_status',
    description: 'track_desc',
    location: 'track_location'
  },
  refundNode: {
    key: 'refund_stage',
    title: 'refund_title',
    status: 'refund_status',
    time: 'refund_time',
    amount: 'refund_money',
    channel: 'pay_way'
  },
  internalNote: {
    id: 'log_id',
    nodeKey: 'node_code',
    content: 'remark_content',
    operator: 'operator',
    createdAt: 'create_time',
    isInternal: 'is_inner'
  }
};

export const mockProgressWithNotes: ReturnProgress = {
  ...mockProgress,
  internalNotes: [
    {
      id: 'note_001',
      content: '客户催单，已联系仓库优先处理',
      operator: '客服小王',
      createdAt: '2024-06-22T11:30:00+08:00',
      isInternal: true
    },
    {
      id: 'note_002',
      content: '用户反馈商品颜色发错，已核实补发',
      operator: '客服小李',
      createdAt: '2024-06-22T15:45:00+08:00',
      isInternal: true
    }
  ],
  progressNodes: mockProgress.progressNodes.map((node) => {
    if (node.key === 'audit') {
      return {
        ...node,
        internalNotes: [
          {
            id: 'note_audit_001',
            nodeKey: 'audit',
            content: '加急审核，备注客户是 VIP',
            operator: '主管-张经理',
            createdAt: '2024-06-21T13:00:00+08:00',
            isInternal: true
          }
        ]
      };
    }
    return node;
  }),
  canAddNote: true
};

export const mockOrder2: OrderInfo = {
  orderId: 'ORD30099',
  orderNo: '2024062300010099',
  returnOrderNo: 'RT202406230002',
  returnType: 'exchange',
  products: [
    {
      id: 'SKU201',
      name: '女士连衣裙夏季新款法式复古',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Dress',
      spec: '黑色 / M',
      quantity: 1,
      price: 259.0
    }
  ],
  totalAmount: 259.0,
  refundAmount: 0,
  createdAt: '2024-06-23T09:10:00+08:00',
  currency: 'CNY'
};

export const mockProgress2: ReturnProgress = {
  status: 'pending',
  estimatedCompletionTime: '2024-07-02T18:00:00+08:00',
  progressNodes: [
    {
      key: 'apply',
      status: 'done',
      title: '提交申请',
      time: '2024-06-23T09:10:00+08:00',
      description: '用户提交换货申请',
      operator: '李四 (买家)'
    },
    {
      key: 'audit',
      status: 'active',
      title: '商家审核',
      description: '审核中，请耐心等待'
    },
    {
      key: 'ship',
      status: 'pending',
      title: '寄回商品'
    },
    {
      key: 'receive',
      status: 'pending',
      title: '商家收货'
    },
    {
      key: 'refund',
      status: 'pending',
      title: '换货发出'
    },
    {
      key: 'complete',
      status: 'pending',
      title: '完成'
    }
  ],
  refundNodes: [
    {
      key: 'apply',
      title: '申请换货',
      status: 'done',
      time: '2024-06-23T09:10:00+08:00'
    },
    {
      key: 'audit',
      title: '审核通过',
      status: 'active'
    },
    {
      key: 'refund',
      title: '换货发出',
      status: 'pending'
    }
  ],
  internalNotes: [
    {
      id: 'note_ord2_001',
      content: '换货订单，库存充足可直接发',
      operator: '客服小周',
      createdAt: '2024-06-23T10:00:00+08:00',
      isInternal: true
    }
  ],
  canUrge: true,
  canCancel: true,
  canAddNote: true
};

export const mockOrder3: OrderInfo = {
  orderId: 'ORD40100',
  orderNo: '2024062400010100',
  returnType: 'refund_only',
  products: [
    {
      id: 'SKU301',
      name: '智能手表运动监测心率血氧',
      image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Watch',
      spec: '银色 / 标准版',
      quantity: 1,
      price: 599.0
    }
  ],
  totalAmount: 599.0,
  refundAmount: 599.0,
  createdAt: '2024-06-24T16:40:00+08:00',
  currency: 'CNY'
};

let noteCounter = 100;

export async function mockAddNote(
  orderId: string,
  note: { nodeKey?: ProgressNodeKey; content: string }
): Promise<InternalNote> {
  console.log('Add note for order:', orderId, note);
  await new Promise((r) => setTimeout(r, 500));
  noteCounter++;
  return {
    id: `note_new_${noteCounter}`,
    nodeKey: note.nodeKey,
    content: note.content,
    operator: '当前客服',
    createdAt: new Date().toISOString(),
    isInternal: true
  };
}

